export type NodeStatus = 'ONLINE' | 'OFFLINE' | 'BUSY' | 'UPDATING' | 'ERROR' | 'STANDBY';
export type LicenseStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'TRIAL';
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
export type UpdateRolloutStatus = 'DRAFT' | 'ROLLING_OUT' | 'PUBLISHED' | 'PAUSED' | 'ARCHIVED';

export interface ClientNode {
  id: string;
  serialNumber: string; // e.g. SN-DS-PTW-8821-X9
  name: string; // e.g. ترمینال نورد سرد #1
  department: string; // e.g. واحد نورد و تولید
  installedLocation: string; // e.g. سالن نورد سرد - ایستگاه اپراتوری خط ۲
  ipAddress: string;
  hostname: string;
  macAddress: string;
  os: string; // e.g. Windows 11 Pro 64-bit / Android 14
  appVersion: string; // e.g. v3.0.0
  targetVersion?: string; // e.g. v3.1.0
  status: NodeStatus;
  licenseStatus: LicenseStatus;
  licenseExpiresAt: string;
  lastHeartbeat: string;
  registeredAt: string;
  
  // Hardware & Network Telemetry
  telemetry: {
    cpuUsagePercent: number;
    memoryUsagePercent: number;
    diskFreeSpaceGb: number;
    networkLatencyMs: number;
    syncDelaySeconds: number;
    databaseConnectionStatus: 'CONNECTED' | 'DISCONNECTED' | 'LOCAL_FALLBACK';
  };

  // Work Metrics
  metrics: {
    activePermitsCount: number;
    totalPermitsGenerated: number;
    lotoLocksActive: number;
    pendingSyncRecords: number;
    lastSyncTimestamp: string;
  };

  assignedPersonnel: string[]; // List of personnel names
  tags: string[];
}

export interface ClientLog {
  id: string;
  clientSerialNumber: string;
  clientName: string;
  department: string;
  level: LogLevel;
  module: string; // e.g. SQL_SYNC, BIOMETRIC_AUTH, LOTO_LOCK, N8N_DISPATCH, PRINTER
  message: string;
  details?: string;
  stackTrace?: string;
  timestamp: string;
  isResolved?: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface UpdatePackage {
  id: string;
  version: string; // e.g. v3.1.0
  buildNumber: number; // e.g. 310
  title: string;
  releaseDate: string;
  releaseType: 'MAJOR' | 'MINOR' | 'HOTFIX' | 'SECURITY_PATCH';
  targetPlatforms: ('windows' | 'android' | 'linux')[];
  minRequiredVersion: string;
  changelog: string[];
  isMandatory: boolean;
  packageUrl: string;
  fileSizeBytes: number;
  sha256Checksum: string;
  rolloutStatus: UpdateRolloutStatus;
  targetSerialNumbers: string[] | 'ALL'; // Specific serials or all
  deployedNodesCount: number;
  successRatePercent: number;
}

export interface FleetCommand {
  id: string;
  clientSerialNumber: string;
  clientName: string;
  commandType: 
    | 'FORCE_SYNC' 
    | 'PUSH_UPDATE' 
    | 'COLLECT_LOGS' 
    | 'BROADCAST_ALERT' 
    | 'LOCK_INSTANCE' 
    | 'UNLOCK_INSTANCE'
    | 'PUSH_SIGNATORIES_LIST' 
    | 'RESTART_APP' 
    | 'PURGE_TEMP_CACHE';
  payload?: any;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'FAILED';
  issuedAt: string;
  completedAt?: string;
  resultMessage?: string;
  issuedBy: string;
}

export interface FleetSummaryMetrics {
  totalNodes: number;
  onlineNodes: number;
  offlineNodes: number;
  errorNodes: number;
  activePermitsAcrossFleet: number;
  activeLotoLocksAcrossFleet: number;
  pendingUpdatesCount: number;
  criticalErrorsCount: number;
}
