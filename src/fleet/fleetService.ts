import { ClientNode, ClientLog, UpdatePackage, FleetCommand, FleetSummaryMetrics } from './types';

const FLEET_NODES_KEY = 'danial_steel_fleet_nodes_v1';
const FLEET_LOGS_KEY = 'danial_steel_fleet_logs_v1';
const FLEET_UPDATES_KEY = 'danial_steel_fleet_updates_v1';
const FLEET_COMMANDS_KEY = 'danial_steel_fleet_commands_v1';

// Initial realistic workstations across Danial Steel Complex
const INITIAL_NODES: ClientNode[] = [
  {
    id: 'node-01',
    serialNumber: 'SN-DS-PTW-8821-X9',
    name: 'ترمینال خط ۲ نورد سرد (Rolling Mill #2)',
    department: 'واحد نورد و تولید',
    installedLocation: 'سالن نورد سرد - ایستگاه مانیتورینگ خط ۲',
    ipAddress: '192.168.10.45',
    hostname: 'DS-WS-ROLL02',
    macAddress: '00:1A:2B:3C:4D:5E',
    os: 'Windows 11 Enterprise (64-bit)',
    appVersion: 'v3.0.0',
    targetVersion: 'v3.2.0',
    status: 'ONLINE',
    licenseStatus: 'ACTIVE',
    licenseExpiresAt: '2027-12-29T23:59:59Z',
    lastHeartbeat: new Date().toISOString(),
    registeredAt: '2025-01-15T08:30:00Z',
    telemetry: {
      cpuUsagePercent: 18,
      memoryUsagePercent: 42,
      diskFreeSpaceGb: 184.5,
      networkLatencyMs: 4,
      syncDelaySeconds: 2,
      databaseConnectionStatus: 'CONNECTED'
    },
    metrics: {
      activePermitsCount: 3,
      totalPermitsGenerated: 142,
      lotoLocksActive: 2,
      pendingSyncRecords: 0,
      lastSyncTimestamp: new Date().toISOString()
    },
    assignedPersonnel: ['مهندس حمید رافعیان', 'مهندس علیرضا حسینی'],
    tags: ['نورد سرد', 'تولید', 'شیفت A']
  },
  {
    id: 'node-02',
    serialNumber: 'SN-DS-PTW-1049-H2',
    name: 'ایستگاه مرکزی ایمنی و بهداشت (Central HSE Hub)',
    department: 'واحد ایمنی و بهداشت (HSE)',
    installedLocation: 'ساختمان مدیریت ایمنی - دفتر بازرسی و صدور مجوز',
    ipAddress: '192.168.10.12',
    hostname: 'DS-HSE-MASTER',
    macAddress: '3C:52:82:11:9A:88',
    os: 'Windows 11 Pro (64-bit)',
    appVersion: 'v3.0.0',
    status: 'ONLINE',
    licenseStatus: 'ACTIVE',
    licenseExpiresAt: '2028-01-01T00:00:00Z',
    lastHeartbeat: new Date().toISOString(),
    registeredAt: '2024-11-01T09:00:00Z',
    telemetry: {
      cpuUsagePercent: 12,
      memoryUsagePercent: 36,
      diskFreeSpaceGb: 412.0,
      networkLatencyMs: 2,
      syncDelaySeconds: 0,
      databaseConnectionStatus: 'CONNECTED'
    },
    metrics: {
      activePermitsCount: 8,
      totalPermitsGenerated: 480,
      lotoLocksActive: 5,
      pendingSyncRecords: 0,
      lastSyncTimestamp: new Date().toISOString()
    },
    assignedPersonnel: ['دکتر سهراب مرادی (سرپرست HSE)', 'مهندس پوریا کاظمی'],
    tags: ['HSE', 'مرکزی', 'صاحب امضا']
  },
  {
    id: 'node-03',
    serialNumber: 'SN-DS-PTW-3392-F1',
    name: 'ترمینال واحد کوره، ذوب و ریخته‌گری (Furnace & Casting)',
    department: 'واحد کوره و متالورژی',
    installedLocation: 'سکوی کنترل کوره قوس الکتریکی و ذوب #1',
    ipAddress: '192.168.10.78',
    hostname: 'DS-WS-FURN01',
    macAddress: '70:85:C2:55:6E:10',
    os: 'Windows 10 IoT Enterprise',
    appVersion: 'v2.4.0',
    targetVersion: 'v3.0.0',
    status: 'BUSY',
    licenseStatus: 'ACTIVE',
    licenseExpiresAt: '2026-10-15T00:00:00Z',
    lastHeartbeat: new Date(Date.now() - 3 * 60000).toISOString(),
    registeredAt: '2025-02-10T11:20:00Z',
    telemetry: {
      cpuUsagePercent: 64,
      memoryUsagePercent: 78,
      diskFreeSpaceGb: 45.2,
      networkLatencyMs: 12,
      syncDelaySeconds: 45,
      databaseConnectionStatus: 'CONNECTED'
    },
    metrics: {
      activePermitsCount: 2,
      totalPermitsGenerated: 89,
      lotoLocksActive: 3,
      pendingSyncRecords: 1,
      lastSyncTimestamp: new Date(Date.now() - 5 * 60000).toISOString()
    },
    assignedPersonnel: ['مهندس کاظم رحمانی', 'محسن شریفی'],
    tags: ['کوره', 'کار گرم', 'محیط با دمای بالا']
  },
  {
    id: 'node-04',
    serialNumber: 'SN-DS-PTW-7740-M3',
    name: 'تبلت همراه کارگاه مکانیک و نت (Maintenance Workshop Tab)',
    department: 'تعمیرات و نگهداری (نت)',
    installedLocation: 'کارگاه مکانیک مرکزی / سیار در کارخانه',
    ipAddress: '192.168.10.155',
    hostname: 'DS-TAB-NET-03',
    macAddress: 'F4:D4:88:AC:21:99',
    os: 'Android 14 (Rugged Industrial Tablet)',
    appVersion: 'v3.0.0',
    status: 'ONLINE',
    licenseStatus: 'ACTIVE',
    licenseExpiresAt: '2027-06-30T00:00:00Z',
    lastHeartbeat: new Date().toISOString(),
    registeredAt: '2025-03-01T14:15:00Z',
    telemetry: {
      cpuUsagePercent: 28,
      memoryUsagePercent: 55,
      diskFreeSpaceGb: 32.4,
      networkLatencyMs: 35,
      syncDelaySeconds: 5,
      databaseConnectionStatus: 'CONNECTED'
    },
    metrics: {
      activePermitsCount: 4,
      totalPermitsGenerated: 215,
      lotoLocksActive: 4,
      pendingSyncRecords: 0,
      lastSyncTimestamp: new Date().toISOString()
    },
    assignedPersonnel: ['مهندس فرزاد تقوی', 'علی اکبری'],
    tags: ['نت', 'مکانیک', 'سیار']
  },
  {
    id: 'node-05',
    serialNumber: 'SN-DS-PTW-9901-EX',
    name: 'ترمینال مدیریت عامل و مدیر کارخانه (Executive Terminal)',
    department: 'مدیریت ارشد کارخانه',
    installedLocation: 'ساختمان اداری مرکزی - اتاق ریاست',
    ipAddress: '192.168.10.5',
    hostname: 'DS-EXEC-PC',
    macAddress: 'A0:B1:C2:D3:E4:F5',
    os: 'Windows 11 Pro 64-bit',
    appVersion: 'v3.0.0',
    status: 'STANDBY',
    licenseStatus: 'ACTIVE',
    licenseExpiresAt: '2030-01-01T00:00:00Z',
    lastHeartbeat: new Date().toISOString(),
    registeredAt: '2024-09-01T08:00:00Z',
    telemetry: {
      cpuUsagePercent: 6,
      memoryUsagePercent: 22,
      diskFreeSpaceGb: 780.0,
      networkLatencyMs: 1,
      syncDelaySeconds: 0,
      databaseConnectionStatus: 'CONNECTED'
    },
    metrics: {
      activePermitsCount: 0,
      totalPermitsGenerated: 12,
      lotoLocksActive: 0,
      pendingSyncRecords: 0,
      lastSyncTimestamp: new Date().toISOString()
    },
    assignedPersonnel: ['مدیریت محترم کارخانه'],
    tags: ['مدیریت', 'تایید نهایی', 'گزارش‌گیری']
  },
  {
    id: 'node-06',
    serialNumber: 'SN-DS-PTW-5509-WH',
    name: 'ایستگاه انبار مرکزی و بارگیری (Warehouse & Logistics)',
    department: 'انبار و لجستیک',
    installedLocation: 'انبار قطعات و سالن بارگیری شمش و ورق',
    ipAddress: '192.168.10.180',
    hostname: 'DS-WS-WAREHOUSE',
    macAddress: '54:E1:AD:77:88:22',
    os: 'Windows 10 Pro',
    appVersion: 'v2.3.5',
    targetVersion: 'v3.0.0',
    status: 'OFFLINE',
    licenseStatus: 'ACTIVE',
    licenseExpiresAt: '2026-12-31T00:00:00Z',
    lastHeartbeat: new Date(Date.now() - 48 * 3600000).toISOString(), // 2 days ago
    registeredAt: '2025-01-20T10:00:00Z',
    telemetry: {
      cpuUsagePercent: 0,
      memoryUsagePercent: 0,
      diskFreeSpaceGb: 120.0,
      networkLatencyMs: 999,
      syncDelaySeconds: 86400,
      databaseConnectionStatus: 'DISCONNECTED'
    },
    metrics: {
      activePermitsCount: 0,
      totalPermitsGenerated: 45,
      lotoLocksActive: 0,
      pendingSyncRecords: 3,
      lastSyncTimestamp: new Date(Date.now() - 48 * 3600000).toISOString()
    },
    assignedPersonnel: ['مرتضی حسنی'],
    tags: ['انبار', 'لجستیک', 'نیازمند بررسی']
  }
];

const INITIAL_LOGS: ClientLog[] = [
  {
    id: 'log-01',
    clientSerialNumber: 'SN-DS-PTW-8821-X9',
    clientName: 'ترمینال خط ۲ نورد سرد',
    department: 'واحد نورد و تولید',
    level: 'INFO',
    module: 'SQL_SYNC',
    message: 'همگام‌سازی دوره‌ای ۳ رکورد پرمیت جدید با پایگاه داده مرکزی با موفقیت انجام شد.',
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    isResolved: true
  },
  {
    id: 'log-02',
    clientSerialNumber: 'SN-DS-PTW-3392-F1',
    clientName: 'ترمینال واحد کوره و ذوب',
    department: 'واحد کوره و متالورژی',
    level: 'WARN',
    module: 'PERMIT_LIFECYCLE',
    message: 'هشدار اتمام مهلت پرمیت شماره PTW-2026-088 (کار در فضای بسته داخل کوره) قبل از بستن صادر شد.',
    timestamp: new Date(Date.now() - 35 * 60000).toISOString(),
    isResolved: false
  },
  {
    id: 'log-03',
    clientSerialNumber: 'SN-DS-PTW-7740-M3',
    clientName: 'تبلت همراه کارگاه مکانیک',
    department: 'تعمیرات و نگهداری (نت)',
    level: 'INFO',
    module: 'BIOMETRIC_AUTH',
    message: 'احراز هویت بیومتریک اثر انگشت سرپرست متقاضی (فرزاد تقوی) با موفقیت تایید شد.',
    timestamp: new Date(Date.now() - 85 * 60000).toISOString(),
    isResolved: true
  },
  {
    id: 'log-04',
    clientSerialNumber: 'SN-DS-PTW-5509-WH',
    clientName: 'ایستگاه انبار مرکزی',
    department: 'انبار و لجستیک',
    level: 'ERROR',
    module: 'NETWORK_INTERFACE',
    message: 'ارتباط سوئیچ شبکه سالن انبار قطع شد. برنامه به حالت ذخیره محلی (Local Cache Mode) سوئیچ کرد.',
    details: 'Socket timeout on 192.168.10.180 port 1433: Connection refused after 3 retries.',
    stackTrace: 'Error: ConnectionTimeout\n  at SqlServerAdapter.connect (/src/adapters/sql.ts:142:15)\n  at SyncEngine.pushQueue (/src/sync/engine.ts:88:9)',
    timestamp: new Date(Date.now() - 180 * 60000).toISOString(),
    isResolved: false
  },
  {
    id: 'log-05',
    clientSerialNumber: 'SN-DS-PTW-1049-H2',
    clientName: 'ایستگاه مرکزی ایمنی و بهداشت',
    department: 'واحد ایمنی و بهداشت (HSE)',
    level: 'INFO',
    module: 'N8N_DISPATCH',
    message: 'رویداد PermitStatusChanged برای پرمیت PTW-2026-095 به وب‌بوک n8n با موفقیت مخابره شد.',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    isResolved: true
  },
  {
    id: 'log-06',
    clientSerialNumber: 'SN-DS-PTW-3392-F1',
    clientName: 'ترمینال واحد کوره و ذوب',
    department: 'واحد کوره و متالورژی',
    level: 'WARN',
    module: 'HARDWARE_TELEMETRY',
    message: 'میزان مصرف حافظه رم (RAM) این ترمینال به بیش از ۷۸٪ رسید.',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    isResolved: false
  }
];

const INITIAL_UPDATES: UpdatePackage[] = [
  {
    id: 'upd-01',
    version: 'v3.2.0',
    buildNumber: 320,
    title: 'ارتقای جامع نسخه ۳.۲.۰: انیمیشن‌های روان ناوبری ناوگان، گیت امنیتی دولوپر و موتور همزمانی پایدار',
    releaseDate: '2026-09-02T00:00:00Z',
    releaseType: 'MINOR',
    targetPlatforms: ['windows', 'android'],
    minRequiredVersion: 'v3.0.0',
    changelog: [
      'ترنزیشن‌ها و افکت‌های انیمیشنی روان مبتنی بر فیزیک حرکت (Motion) در تب‌های Fleet Manager',
      'تقویت پایداری همزمانی چندکاربره (Multi-User Mutex Queue) و حل خطای ظرفیت درخواست‌های حجیم (50MB)',
      'گیت احراز هویت امنیتی محرمانه توسعه‌دهنده (Developer Gate) با کد پرسنلی ۹۹۹۹',
      'سامانه اعلانات هدفمند لحظه‌ای صادرکنندگان و صاحبان امضا (Signatories Targeted Broadcast)',
      'سیستم رسمی بستن و اختتام پرمیت کاری، نظافت کارگاه و سنکرون با وب‌بوک n8n'
    ],
    isMandatory: true,
    packageUrl: 'https://releases.danialsteel.com/ptw/v3.2.0/DanialSteel_PTW_v3.2.0_Setup.exe',
    fileSizeBytes: 49150000, // ~49.1 MB
    sha256Checksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    rolloutStatus: 'PUBLISHED',
    targetSerialNumbers: 'ALL',
    deployedNodesCount: 3,
    successRatePercent: 100
  },
  {
    id: 'upd-02',
    version: 'v3.0.1-hotfix',
    buildNumber: 301,
    title: 'پچ امنیتی رفع اشکال کش لوکال درایوهای شبکه مشترک',
    releaseDate: '2026-08-10T12:00:00Z',
    releaseType: 'HOTFIX',
    targetPlatforms: ['windows'],
    minRequiredVersion: 'v3.0.0',
    changelog: [
      'رفع باگ عدم ذخیره خودکار هنگام قطعی کوتاه‌مدت کابل شبکه',
      'بهینه‌سازی ذخیره‌سازی امضاهای با وضوح بالا در دیتابیس SQL'
    ],
    isMandatory: false,
    packageUrl: 'https://releases.danialsteel.com/ptw/v3.0.1/DanialSteel_PTW_Hotfix_3.0.1.exe',
    fileSizeBytes: 12500000,
    sha256Checksum: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    rolloutStatus: 'PUBLISHED',
    targetSerialNumbers: ['SN-DS-PTW-8821-X9', 'SN-DS-PTW-3392-F1'],
    deployedNodesCount: 2,
    successRatePercent: 100
  }
];

export const fleetService = {
  getNodes(): ClientNode[] {
    try {
      const raw = localStorage.getItem(FLEET_NODES_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    localStorage.setItem(FLEET_NODES_KEY, JSON.stringify(INITIAL_NODES));
    return INITIAL_NODES;
  },

  saveNodes(nodes: ClientNode[]) {
    localStorage.setItem(FLEET_NODES_KEY, JSON.stringify(nodes));
  },

  registerNode(node: Omit<ClientNode, 'id' | 'registeredAt'>): ClientNode {
    const nodes = this.getNodes();
    const existingIndex = nodes.findIndex(n => n.serialNumber === node.serialNumber);
    const now = new Date().toISOString();
    
    if (existingIndex >= 0) {
      const updated = {
        ...nodes[existingIndex],
        ...node,
        lastHeartbeat: now
      };
      nodes[existingIndex] = updated;
      this.saveNodes(nodes);
      return updated;
    }

    const newNode: ClientNode = {
      ...node,
      id: `node-${Date.now()}`,
      registeredAt: now,
      lastHeartbeat: now
    };
    nodes.push(newNode);
    this.saveNodes(nodes);
    return newNode;
  },

  updateNodeStatus(serialNumber: string, status: ClientNode['status'], telemetry?: Partial<ClientNode['telemetry']>) {
    const nodes = this.getNodes();
    const node = nodes.find(n => n.serialNumber === serialNumber);
    if (node) {
      node.status = status;
      node.lastHeartbeat = new Date().toISOString();
      if (telemetry) {
        node.telemetry = { ...node.telemetry, ...telemetry };
      }
      this.saveNodes(nodes);
    }
  },

  getLogs(): ClientLog[] {
    try {
      const raw = localStorage.getItem(FLEET_LOGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    localStorage.setItem(FLEET_LOGS_KEY, JSON.stringify(INITIAL_LOGS));
    return INITIAL_LOGS;
  },

  saveLogs(logs: ClientLog[]) {
    localStorage.setItem(FLEET_LOGS_KEY, JSON.stringify(logs));
  },

  addLog(log: Omit<ClientLog, 'id' | 'timestamp'>): ClientLog {
    const logs = this.getLogs();
    const newLog: ClientLog = {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      isResolved: false
    };
    logs.unshift(newLog);
    this.saveLogs(logs);
    return newLog;
  },

  resolveLog(logId: string, resolvedBy: string) {
    const logs = this.getLogs();
    const log = logs.find(l => l.id === logId);
    if (log) {
      log.isResolved = true;
      log.resolvedAt = new Date().toISOString();
      log.resolvedBy = resolvedBy;
      this.saveLogs(logs);
    }
  },

  getUpdates(): UpdatePackage[] {
    try {
      const raw = localStorage.getItem(FLEET_UPDATES_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    localStorage.setItem(FLEET_UPDATES_KEY, JSON.stringify(INITIAL_UPDATES));
    return INITIAL_UPDATES;
  },

  saveUpdates(updates: UpdatePackage[]) {
    localStorage.setItem(FLEET_UPDATES_KEY, JSON.stringify(updates));
  },

  createUpdatePackage(pkg: Omit<UpdatePackage, 'id' | 'deployedNodesCount' | 'successRatePercent'>): UpdatePackage {
    const updates = this.getUpdates();
    const newPkg: UpdatePackage = {
      ...pkg,
      id: `upd-${Date.now()}`,
      deployedNodesCount: 0,
      successRatePercent: 0
    };
    updates.unshift(newPkg);
    this.saveUpdates(updates);
    return newPkg;
  },

  pushUpdateToFleet(updateId: string, targetSerials: string[] | 'ALL') {
    const updates = this.getUpdates();
    const pkg = updates.find(u => u.id === updateId);
    if (!pkg) return;

    pkg.rolloutStatus = 'ROLLING_OUT';
    pkg.targetSerialNumbers = targetSerials;
    this.saveUpdates(updates);

    // Apply targetVersion to matching nodes
    const nodes = this.getNodes();
    nodes.forEach(node => {
      if (targetSerials === 'ALL' || targetSerials.includes(node.serialNumber)) {
        node.targetVersion = pkg.version;
        if (node.appVersion !== pkg.version) {
          node.status = 'UPDATING';
        }
      }
    });
    this.saveNodes(nodes);

    // Also add FleetCommand
    this.dispatchCommand({
      clientSerialNumber: typeof targetSerials === 'string' ? 'ALL_FLEET' : targetSerials.join(','),
      clientName: typeof targetSerials === 'string' ? 'کلیه ترمینال‌های فعال' : 'ترمینال‌های منتخب',
      commandType: 'PUSH_UPDATE',
      payload: { updateVersion: pkg.version, downloadUrl: pkg.packageUrl, isMandatory: pkg.isMandatory },
      issuedBy: 'مدیریت مرکزی سامانه (Admin)'
    });
  },

  getCommands(): FleetCommand[] {
    try {
      const raw = localStorage.getItem(FLEET_COMMANDS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    return [];
  },

  saveCommands(commands: FleetCommand[]) {
    localStorage.setItem(FLEET_COMMANDS_KEY, JSON.stringify(commands));
  },

  dispatchCommand(cmd: Omit<FleetCommand, 'id' | 'status' | 'issuedAt'>): FleetCommand {
    const commands = this.getCommands();
    const newCmd: FleetCommand = {
      ...cmd,
      id: `cmd-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'PENDING',
      issuedAt: new Date().toISOString()
    };
    commands.unshift(newCmd);
    this.saveCommands(commands);

    // Simulate instant execution for demonstration
    setTimeout(() => {
      newCmd.status = 'COMPLETED';
      newCmd.completedAt = new Date().toISOString();
      newCmd.resultMessage = `دستور ${cmd.commandType} با موفقیت توسط کلاینت دریافت و اجرا گردید.`;
      this.saveCommands(this.getCommands());
    }, 2000);

    return newCmd;
  },

  getMetrics(): FleetSummaryMetrics {
    const nodes = this.getNodes();
    const logs = this.getLogs();
    const updates = this.getUpdates();

    return {
      totalNodes: nodes.length,
      onlineNodes: nodes.filter(n => n.status === 'ONLINE' || n.status === 'BUSY').length,
      offlineNodes: nodes.filter(n => n.status === 'OFFLINE').length,
      errorNodes: nodes.filter(n => n.status === 'ERROR').length,
      activePermitsAcrossFleet: nodes.reduce((sum, n) => sum + (n.metrics?.activePermitsCount || 0), 0),
      activeLotoLocksAcrossFleet: nodes.reduce((sum, n) => sum + (n.metrics?.lotoLocksActive || 0), 0),
      pendingUpdatesCount: nodes.filter(n => n.targetVersion && n.targetVersion !== n.appVersion).length,
      criticalErrorsCount: logs.filter(l => (l.level === 'ERROR' || l.level === 'FATAL') && !l.isResolved).length
    };
  },

  generateSerialNumber(departmentCode: string = 'PTW'): string {
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const randNum = Math.floor(1000 + Math.random() * 9000);
    return `SN-DS-${departmentCode.toUpperCase()}-${randNum}-${randomHex}`;
  }
};
