import { useState, useEffect } from 'react';
import { Permit, UserRole, DatabaseConfig } from '../types';
import { getJalaliYear } from '../utils/dateUtils';

const STORAGE_KEY = 'ptw_permits_data';
const ROLE_KEY = 'ptw_user_role';
const DB_CONFIG_KEY = 'ptw_db_config';

const DEFAULT_DB_CONFIG: DatabaseConfig = {
  syncMode: 'SQL_SERVER',
  sqlServerHost: '192.168.1.100\\SQLEXPRESS',
  databaseName: 'DanialSteel_PTW',
  sqlUsername: 'hse_admin',
  sharedDrivePath: '\\\\HSE-SERVER\\PTW_ShareData\\permits.json',
  autoSyncInterval: 15,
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
    requestedBy: 'علی محمدی (سرپرست واحد تولید)',
    supervisorPersonnelCode: 'PER-4402',
    supervisorPhone: '09121112233',
    supervisorDeclarationConfirmed: true,
    issuedBy: 'حسین احمدی (فورمن شیفت)',
    issuedByRole: 'فورمن شیفت بهره‌برداری',
    issuedByPhone: '09123334455',
    hseApprovedBy: 'مهندس رضایی (مدیر HSE)',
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
      { id: 'a1', action: 'ایجاد درخواست اولیه واحد تولید', performedBy: 'علی محمدی (واحد تولید)', timestamp: new Date(Date.now() - 3600000 * 4).toISOString() },
      { id: 'a2', action: 'اعمال قفل ایمنی LOTO', performedBy: 'حسن رضایی', timestamp: new Date(Date.now() - 3600000 * 3).toISOString() },
      { id: 'a3', action: 'تایید و امضای مسئول ایمنی HSE', performedBy: 'مهندس رضایی (مدیر HSE)', timestamp: new Date(Date.now() - 3600000 * 2).toISOString() }
    ]
  }
];

export function usePermits() {
  const [permits, setPermits] = useState<Permit[]>([]);
  const [userRole, setUserRole] = useState<UserRole>('HSE');
  const [dbConfig, setDbConfig] = useState<DatabaseConfig>(DEFAULT_DB_CONFIG);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state from local storage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPermits(parsed);
        } else {
          setPermits(INITIAL_SAMPLE_PERMITS);
        }
      } catch (e) {
        setPermits(INITIAL_SAMPLE_PERMITS);
      }
    } else {
      setPermits(INITIAL_SAMPLE_PERMITS);
    }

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
  }, []);

  // Save to local storage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(permits));
    }
  }, [permits, isLoaded]);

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
    const newPermit = {
      ...permit,
      auditLog: [{
        id: crypto.randomUUID(),
        action: 'ثبت درخواست اولیه واحد تولید',
        performedBy: permit.requestedBy || `کاربر (${userRole})`,
        timestamp: new Date().toISOString()
      }]
    };
    setPermits((prev) => [newPermit, ...prev]);
  };

  const updatePermit = (id: string, updates: Partial<Permit>, actionMsg?: string) => {
    setPermits((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        
        let action = actionMsg || 'ویرایش اطلاعات پرمیت';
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

        return { 
          ...p, 
          ...updates, 
          updatedAt: new Date().toISOString(),
          auditLog: [...(p.auditLog || []), newLogEntry]
        };
      })
    );
  };

  const deletePermit = (id: string) => {
    setPermits((prev) => prev.filter((p) => p.id !== id));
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
    deletePermit,
    generateId,
    isLoaded
  };
}

