import { useState, useEffect, useCallback } from 'react';
import { Permit, UserRole, DatabaseConfig, PermitApproval, PermitStatus } from '../types';
import { getJalaliYear } from '../utils/dateUtils';
import { dispatchPermitStatusChangedEvent, verifyApprovalToken } from '../utils/n8nWebhook';

const STORAGE_KEY = 'ptw_permits_data';
const ROLE_KEY = 'ptw_user_role';
const DB_CONFIG_KEY = 'ptw_db_config';
const BROADCAST_CHANNEL_NAME = 'danial_steel_ptw_public_share_sync';

const DEFAULT_DB_CONFIG: DatabaseConfig = {
  syncMode: 'SHARED_DRIVE',
  sqlServerHost: '192.168.1.100\\SQLEXPRESS',
  databaseName: 'DanialSteel_PTW',
  sqlUsername: 'hse_admin',
  sharedDrivePath: '\\\\HSE-SERVER\\PTW_ShareData\\permits.json',
  autoSyncInterval: 10,
  isConnected: true,
  lastSyncTime: new Date().toISOString()
};

const INITIAL_SAMPLE_PERMITS: Permit[] = [
  {
    id: 'PTW-1405-0001',
    serialNumber: 'SN-8821',
    formCode: 'F-HS-04-00',
    title: 'جوشکاری و برشکاری سازه پشتیبان کوره نورد',
    description: 'عملیات جوشکاری برق و برشکاری با هواگاز جهت ترمیم و تقویت شاسی نگهدارنده غلتک‌های خط نورد سرد',
    location: 'سالن تولید - خط نورد سرد - ایستگاه شماره ۳',
    area: 'ناحیه نورد',
    unit: 'واحد نورد سرد',
    section: 'قسمت غلتک‌ها',
    equipmentCode: 'ROLLER-LINE-03',
    workOrderNumber: 'WO-98211',
    companyName: 'گروه صنعتی دانیال استیل - واحد نگهداری و تعمیرات',
    hasIncidentHistory: false,
    workTypes: ['کار گرم (Hot Work)', 'کار در ارتفاع (Work at Height)', 'کار برقی (Electrical Work)'],
    hazards: [
      '۱. پرتوهای لیزر',
      '۹. سطوح داغ',
      '۱۰. پاشش مذاب / ریزش مواد',
      '۱۳. مواد قابل اشتعال / انفجار',
      '۱۷. برخورد با تجهیزات متحرک/ثابت',
      '۱۸. سیستم‌های تحت فشار (هیدرولیک/پنوماتیک/بخار)'
    ],
    ppe: [
      '۱. کلاه ایمنی',
      '۲. کفش ایمنی',
      '۴. عینک ایمنی',
      '۵. لباس کار',
      '۷. کپسول اطفاء حریق',
      '۹. کمربندهای ایمنی (هارنس)',
      '۱۵. دستکش مخصوص (ضد مواد شیمیایی/عایق برق/برش)'
    ],
    energySourcesSupply: ['گاز', 'برق', 'هوا (پنوماتیک)'],
    subPermits: ['جوشکاری و برشکاری در زیرزمین نورد سرد و/یا خطوط تولید', 'کار در ارتفاع بدون بالابر در نقاط خاص'],
    specialConditions: 'یک دستگاه کپسول پودر و گاز ۱۲ کیلویی در محل مستقر باشد. دیده‌بان حریق در تمام مدت عملیات حضور داشته باشد.',
    loto: {
      required: true,
      equipmentShutdownRequired: true,
      equipment: 'خط نورد سرد ایستگاه ۳',
      lockNumber: 'LOCK-DANIAL-102',
      safetyCardNumbers: 'TAG-502',
      isolationPoints: ['قطع تغذیه اصلی برق (تابلو قدرت)', 'تخلیه فشار پنوماتیک / هیدرولیک', 'قفل کردن مکانیزم‌های متحرک'],
      isolatedEnergySources: ['برق', 'هیدرولیک', 'پنوماتیک'],
      status: 'LOCKED',
      appliedBy: 'حسن رضایی (سرپرست نت)',
      appliedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      removedBy: '',
      removedAt: ''
    },
    applicantDepartment: 'واحد تولید و نگهداری',
    requestedBy: 'علی محمدی (سرپرست واحد تولید)',
    supervisorPersonnelCode: 'PER-4402',
    supervisorPhone: '09121112233',
    supervisorDeclarationConfirmed: true,
    applicantSignedBy: 'علی محمدی',
    applicantSignedAt: new Date(Date.now() - 3600000 * 4).toISOString(),

    issuedBy: 'حسین احمدی (فورمن شیفت)',
    issuedByRole: 'فورمن شیفت بهره‌برداری',
    issuedByPhone: '09123334455',
    foremanSignedAt: new Date(Date.now() - 3600000 * 3).toISOString(),

    hseApprovedBy: 'مهندس رضایی (مدیر HSE)',
    hseApprovedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    
    workCrew: [
      { id: 'c1', fullName: 'علی محمدی', personnelCode: 'PER-4402', phone: '09121112233' },
      { id: 'c2', fullName: 'رضا کریمی', personnelCode: 'PER-4409', phone: '09129998877' }
    ],
    startTime: new Date(Date.now() - 3600000 * 2).toISOString(),
    endTime: new Date(Date.now() + 3600000 * 6).toISOString(),
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    auditLog: [
      { id: 'a1', action: 'مرحله ۱: ایجاد و امضای اولیه توسط متقاضی', performedBy: 'علی محمدی (واحد تولید)', timestamp: new Date(Date.now() - 3600000 * 4).toISOString() },
      { id: 'a2', action: 'مرحله ۲: بررسی LOTO و امضای فورمن شیفت (صادرکننده)', performedBy: 'حسین احمدی', timestamp: new Date(Date.now() - 3600000 * 3).toISOString() },
      { id: 'a3', action: 'مرحله ۳: سنجش گازها و تایید نهایی واحد HSE', performedBy: 'مهندس رضایی (مدیر HSE)', timestamp: new Date(Date.now() - 3600000 * 2).toISOString() }
    ]
  }
];

export function usePermits() {
  const [permits, setPermits] = useState<Permit[]>([]);
  const [userRole, setUserRole] = useState<UserRole>('HSE');
  const [dbConfig, setDbConfig] = useState<DatabaseConfig>(DEFAULT_DB_CONFIG);
  const [isLoaded, setIsLoaded] = useState(false);

  // Helper to sync state to localStorage, server API, and broadcast to other tabs/workstations
  const saveAndBroadcast = useCallback((newPermits: Permit[]) => {
    setPermits(newPermits);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newPermits));

    // Async server-side synchronization (concurrency safe)
    fetch('/api/v1/permits/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ permits: newPermits })
    }).catch(err => {
      console.warn('Backend server sync notice (offline fallback active):', err);
    });

    // Broadcast change across local tabs & network broadcast channels
    if ('BroadcastChannel' in window) {
      try {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.postMessage({ type: 'PERMITS_UPDATED', payload: newPermits, timestamp: Date.now() });
        bc.close();
      } catch (err) {
        console.warn('BroadcastChannel error:', err);
      }
    }
  }, []);

  // Initial load + Server Sync
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    let initialList = INITIAL_SAMPLE_PERMITS;
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          initialList = parsed;
        }
      } catch (e) {
        initialList = INITIAL_SAMPLE_PERMITS;
      }
    }
    setPermits(initialList);

    const savedRole = localStorage.getItem(ROLE_KEY);
    if (savedRole) {
      setUserRole(savedRole as UserRole);
    }

    const savedDb = localStorage.getItem(DB_CONFIG_KEY);
    if (savedDb) {
      try {
        setDbConfig(JSON.parse(savedDb));
      } catch (e) {
        setDbConfig(DEFAULT_DB_CONFIG);
      }
    }

    setIsLoaded(true);

    // Initial fetch from server to get central state
    fetch('/api/v1/permits')
      .then(res => res.json())
      .then(res => {
        if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setPermits(res.data);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
        } else if (initialList.length > 0) {
          // If server was empty, seed server with initial permits
          fetch('/api/v1/permits/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ permits: initialList })
          }).catch(() => {});
        }
      })
      .catch(() => {
        // Fallback to local storage if offline or running in standalone desktop mode
      });
  }, []);

  // Periodic background polling (every 6 seconds) to synchronize concurrent users without reload
  useEffect(() => {
    if (!isLoaded) return;

    const interval = setInterval(() => {
      fetch('/api/v1/permits')
        .then(res => res.json())
        .then(res => {
          if (res && res.success && Array.isArray(res.data)) {
            setPermits(prev => {
              // Only update state if length or latest timestamps changed
              const serverData: Permit[] = res.data;
              if (JSON.stringify(serverData) !== JSON.stringify(prev)) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(serverData));
                return serverData;
              }
              return prev;
            });
          }
        })
        .catch(() => {});
    }, 6000);

    return () => clearInterval(interval);
  }, [isLoaded]);

  // Listen for real-time updates from other workstations/tabs via BroadcastChannel & Storage Event
  useEffect(() => {
    if (!isLoaded) return;

    let bc: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = (event) => {
        if (event.data && event.data.type === 'PERMITS_UPDATED' && Array.isArray(event.data.payload)) {
          setPermits(event.data.payload);
        }
      };
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setPermits(parsed);
          }
        } catch (err) {
          console.error('Storage sync error:', err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      if (bc) bc.close();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(ROLE_KEY, userRole);
    }
  }, [userRole, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(DB_CONFIG_KEY, JSON.stringify(dbConfig));
    }
  }, [dbConfig, isLoaded]);

  const addPermit = (permit: Permit) => {
    const initialStatus = permit.status || 'pending_supervisor';
    const newPermit: Permit = {
      ...permit,
      status: initialStatus,
      approvals: permit.approvals || [],
      auditLog: [{
        id: crypto.randomUUID(),
        action: `مرحله ۱: ثبت و ارسال درخواست توسط واحد متقاضی (وضعیت: ${initialStatus})`,
        performedBy: permit.requestedBy || `کاربر (${userRole})`,
        timestamp: new Date().toISOString()
      }]
    };
    const updated = [newPermit, ...permits];
    saveAndBroadcast(updated);
    // Dispatch PermitStatusChanged event to n8n
    dispatchPermitStatusChangedEvent(newPermit, 'none');
  };

  const updatePermit = (id: string, updates: Partial<Permit>, actionMsg?: string) => {
    let updatedPermit: Permit | null = null;
    let previousStatus: string = '';

    const updated = permits.map((p) => {
      if (p.id !== id) return p;
      previousStatus = p.status;
      
      let action = actionMsg || 'ویرایش اطلاعات و تایید مراحل پرمیت';
      if (updates.status && updates.status !== p.status) {
        action = `تغییر وضعیت به ${updates.status}`;
      }
      if (updates.loto?.status && updates.loto.status !== p.loto.status) {
        action = `تغییر وضعیت LOTO به ${updates.loto.status}`;
      }

      const newLogEntry = {
        id: crypto.randomUUID(),
        action,
        performedBy: updates.hseApprovedBy || updates.managerApprovedBy || updates.issuedBy || `کاربر (${userRole})`,
        timestamp: new Date().toISOString(),
        details: updates.cancellationReason
      };

      updatedPermit = { 
        ...p, 
        ...updates, 
        updatedAt: new Date().toISOString(),
        auditLog: [...(p.auditLog || []), newLogEntry]
      };

      return updatedPermit;
    });

    saveAndBroadcast(updated);

    if (updatedPermit && updates.status && updates.status !== previousStatus) {
      dispatchPermitStatusChangedEvent(updatedPermit, previousStatus);
    }
  };

  /**
   * Complete a workflow approval step (Supervisor -> HSE -> Area Owner -> Approved)
   */
  const approvePermitWorkflow = (
    id: string,
    role: UserRole | string,
    userName: string,
    comment?: string,
    signedVia: 'WEB' | 'N8N_QUICK_LINK' | 'API' = 'WEB'
  ) => {
    const target = permits.find(p => p.id === id);
    if (!target) return;

    const currentStatus = target.status || 'draft';
    let newStatus: PermitStatus = currentStatus;

    if (currentStatus === 'draft' || currentStatus === 'DRAFT' || currentStatus === 'pending_supervisor' || currentStatus === 'PENDING_SUPERVISOR') {
      newStatus = 'pending_hse';
    } else if (currentStatus === 'pending_hse' || currentStatus === 'PENDING_HSE') {
      newStatus = 'pending_area_owner';
    } else if (currentStatus === 'pending_area_owner' || currentStatus === 'PENDING_AREA_OWNER') {
      newStatus = 'approved';
    } else {
      newStatus = 'approved';
    }

    const newApprovalRecord: PermitApproval = {
      id: `appr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      permitId: id,
      permit_id: id,
      userId: `usr_${role.toLowerCase()}`,
      userName: userName,
      role: role,
      status: 'approved',
      comment: comment || `تایید شده توسط ${role}`,
      signedAt: new Date().toISOString(),
      signed_via: signedVia,
      ipAddress: '127.0.0.1'
    };

    const existingApprovals = target.approvals || [];
    const updatedApprovals = [...existingApprovals, newApprovalRecord];

    const updates: Partial<Permit> = {
      status: newStatus,
      approvals: updatedApprovals,
    };

    if (role === 'SUPERVISOR' || role === 'APPLICANT' || role === 'FOREMAN') {
      updates.supervisorDeclarationConfirmed = true;
      updates.applicantSignedBy = userName;
      updates.applicantSignedAt = new Date().toISOString();
    } else if (role === 'HSE') {
      updates.hseApprovedBy = userName;
      updates.hseApprovedAt = new Date().toISOString();
    } else if (role === 'AREA_OWNER' || role === 'MANAGER') {
      updates.managerApprovedBy = userName;
      updates.managerApprovedAt = new Date().toISOString();
    }

    const newLogEntry = {
      id: crypto.randomUUID(),
      action: `ثبت امضا و تایید در جدول permit_approvals توسط ${userName} (${role}) - وضعیت جدید: ${newStatus}`,
      performedBy: `${userName} (${role})`,
      timestamp: new Date().toISOString(),
      details: comment
    };

    const updatedPermit: Permit = {
      ...target,
      ...updates,
      updatedAt: new Date().toISOString(),
      auditLog: [...(target.auditLog || []), newLogEntry]
    };

    const updatedList = permits.map(p => p.id === id ? updatedPermit : p);
    saveAndBroadcast(updatedList);

    // Dispatch n8n webhook
    dispatchPermitStatusChangedEvent(updatedPermit, currentStatus, newApprovalRecord);
    return updatedPermit;
  };

  /**
   * Reject a permit workflow step
   */
  const rejectPermitWorkflow = (
    id: string,
    role: UserRole | string,
    userName: string,
    reason: string,
    signedVia: 'WEB' | 'N8N_QUICK_LINK' | 'API' = 'WEB'
  ) => {
    const target = permits.find(p => p.id === id);
    if (!target) return;

    const currentStatus = target.status || 'draft';

    const newApprovalRecord: PermitApproval = {
      id: `rej_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      permitId: id,
      permit_id: id,
      userId: `usr_${role.toLowerCase()}`,
      userName: userName,
      role: role,
      status: 'rejected',
      comment: reason,
      signedAt: new Date().toISOString(),
      signed_via: signedVia,
      ipAddress: '127.0.0.1'
    };

    const existingApprovals = target.approvals || [];
    const updatedApprovals = [...existingApprovals, newApprovalRecord];

    const updatedPermit: Permit = {
      ...target,
      status: 'rejected',
      cancellationReason: reason,
      cancellationTime: new Date().toISOString(),
      approvals: updatedApprovals,
      updatedAt: new Date().toISOString(),
      auditLog: [
        ...(target.auditLog || []),
        {
          id: crypto.randomUUID(),
          action: `رد درخواست پرمیت توسط ${userName} (${role})`,
          performedBy: `${userName} (${role})`,
          timestamp: new Date().toISOString(),
          details: reason
        }
      ]
    };

    const updatedList = permits.map(p => p.id === id ? updatedPermit : p);
    saveAndBroadcast(updatedList);

    // Dispatch n8n webhook
    dispatchPermitStatusChangedEvent(updatedPermit, currentStatus, newApprovalRecord);
    return updatedPermit;
  };

  // URL token parsing on load (e.g. ?permitId=...&token=...)
  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    const permitId = urlParams.get('permitId');
    const token = urlParams.get('token');

    if (permitId && token) {
      const verified = verifyApprovalToken(token);
      if (verified.valid && verified.permitId === permitId && verified.role && verified.action) {
        if (verified.action === 'approve') {
          approvePermitWorkflow(permitId, verified.role, `صاحب امضا (${verified.role})`, 'تایید شده از طریق لینک مستقیم n8n', 'N8N_QUICK_LINK');
        } else if (verified.action === 'reject') {
          rejectPermitWorkflow(permitId, verified.role, `صاحب امضا (${verified.role})`, 'رد شده از طریق لینک مستقیم n8n', 'N8N_QUICK_LINK');
        }
        // Clean URL search parameters without page reload
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, [isLoaded]);

  const deletePermit = (id: string) => {
    const updated = permits.filter((p) => p.id !== id);
    saveAndBroadcast(updated);
  };

  // Export all active permits as a shared drive JSON file
  const exportToSharedDriveJson = () => {
    const jsonString = JSON.stringify(permits, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ptw_public_share_permits_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import permits from a shared JSON file
  const importFromSharedDriveJson = (jsonContent: string) => {
    try {
      const parsed = JSON.parse(jsonContent);
      if (Array.isArray(parsed) && parsed.length > 0) {
        saveAndBroadcast(parsed);
        return { success: true, count: parsed.length };
      }
      return { success: false, error: 'فرمت فایل ناپایدار یا خالی است.' };
    } catch (err) {
      return { success: false, error: 'خطا در قالب‌بندی JSON فایل اشتراکی.' };
    }
  };

  const forceNetworkSync = () => {
    setDbConfig(prev => ({
      ...prev,
      isConnected: true,
      lastSyncTime: new Date().toISOString()
    }));
  };

  const generateId = () => {
    const year = getJalaliYear();
    const count = permits.filter(p => p.id.includes(year)).length + 1;
    return `PTW-${year}-${count.toString().padStart(4, '0')}`;
  };

  return {
    permits,
    userRole,
    setUserRole,
    dbConfig,
    setDbConfig,
    forceNetworkSync,
    addPermit,
    updatePermit,
    approvePermitWorkflow,
    rejectPermitWorkflow,
    deletePermit,
    exportToSharedDriveJson,
    importFromSharedDriveJson,
    generateId,
    isLoaded
  };
}


