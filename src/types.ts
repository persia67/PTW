export type PermitStatus =
  | 'draft'
  | 'pending_supervisor'
  | 'pending_hse'
  | 'pending_area_owner'
  | 'approved'
  | 'rejected'
  | 'expired'
  | 'DRAFT'
  | 'PENDING'
  | 'PENDING_SUPERVISOR'
  | 'PENDING_HSE'
  | 'PENDING_AREA_OWNER'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'ACTIVE'
  | 'EXTENDED'
  | 'CANCELLED'
  | 'CLOSED';

export interface PermitApproval {
  id: string;
  permit_id?: string;
  permitId?: string;
  user_id?: string;
  userId?: string;
  user_name?: string;
  userName?: string;
  role: 'SUPERVISOR' | 'HSE' | 'AREA_OWNER' | 'MANAGER' | string;
  status: 'approved' | 'rejected' | 'APPROVED' | 'REJECTED';
  comment?: string;
  signed_at?: string;
  signedAt?: string;
  signed_via?: 'WEB' | 'N8N_QUICK_LINK' | 'API' | string;
  signedVia?: 'WEB' | 'N8N_QUICK_LINK' | 'API' | string;
  ip_address?: string;
  ipAddress?: string;
}

export type UserRole = 'APPLICANT' | 'PRODUCTION' | 'MAINTENANCE' | 'ELECTRICAL' | 'FOREMAN' | 'HSE' | 'MANAGER';

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  personnelCode: string;
  department: string;
  workstationName: string;
  passwordHash: string; // Password required for authentication and signature signing
  savedSignatureUrl?: string;
}

export interface AuthSession {
  user: UserAccount;
  loginTime: string;
  windowsDomainUser: string;
}

export type LotoStatus = 'NOT_REQUIRED' | 'LOCKED' | 'UNLOCKED';

export interface DatabaseConfig {
  syncMode: 'SQL_SERVER' | 'SHARED_DRIVE' | 'LOCAL';
  sqlServerHost: string;
  databaseName: string;
  sqlUsername: string;
  sharedDrivePath: string;
  autoSyncInterval: number; // in seconds
  isConnected: boolean;
  lastSyncTime: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}

export interface NotificationItem {
  id: string;
  permitId: string;
  permitTitle: string;
  type: 'APPROVED' | 'REJECTED' | 'PENDING' | 'CLOSED' | 'INFO';
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface WorkCrewMember {
  id: string;
  fullName: string;
  personnelCode: string;
  phone: string;
}

export interface LotoDetails {
  required: boolean;
  equipment: string;
  lockNumber: string;
  isolationPoints: string[];
  appliedBy: string;
  appliedAt: string;
  removedBy: string;
  removedAt: string;
  status: LotoStatus;
  
  // Extended fields from Danial Steel PTW form
  equipmentShutdownRequired?: boolean;
  isolatedEnergySources?: string[]; // آب, گاز, برق, هیدرولیک, پنوماتیک, سایر
  safetyCardNumbers?: string;
}

export interface Permit {
  id: string;
  serialNumber?: string; // شماره سریال
  formCode?: string; // کد فرم (e.g. F-HS-04-00)
  title: string;
  description: string;
  location: string;
  
  // General Info (اطلاعات عمومی)
  area?: string; // 1-1 ناحیه
  unit?: string; // 1-2 واحد
  section?: string; // 1-3 قسمت
  equipmentCode?: string; // 1-4 تجهیز
  workOrderNumber?: string; // 1-5 شماره دستور کار
  companyName?: string; // 1-7 نام شرکت / پیمانکار
  
  // Incident History (سابقه حادثه)
  hasIncidentHistory?: boolean;
  incidentCause?: string;

  // Work Categories & Safety Controls
  workTypes: string[];
  hazards: string[];
  ppe: string[];
  energySourcesSupply?: string[]; // محل تامین منابع انرژی: گاز، آب، برق، هوا، اکسیژن
  subPermits?: string[]; // دستورالعمل‌ها/مجوزهای مکمل مورد نیاز
  specialConditions: string;

  // LOTO details
  loto: LotoDetails;

  // Declarations & 3 Formal Stage Signatures
  applicantDepartment?: string; // واحد متقاضی پرمیت (تولید، نت، برق، مکانیک، تاسیسات،...)
  requestedBy: string; // نام سرپرست / درخواست‌کننده واحد متقاضی
  supervisorPersonnelCode?: string;
  supervisorPhone?: string;
  supervisorDeclarationConfirmed?: boolean;
  applicantSignature?: string; // امضای مرحله ۱: سرپرست واحد متقاضی
  applicantSignedAt?: string;
  applicantSignedBy?: string;
  productionSignature?: string; // (سازگاری با نسخه قبل)

  issuedBy: string; // Operations / Shift Foreman
  issuedByRole?: string;
  issuedByPhone?: string;
  foremanSignature?: string; // امضای مرحله ۲: مسئول شیفت (صادرکننده)
  foremanSignedAt?: string;

  hseApprovedBy: string; // HSE Safety Officer
  hseSignature?: string; // امضای مرحله ۳: واحد ایمنی HSE
  hseApprovedAt?: string;

  managerApprovedBy?: string; // مدیر تاییدکننده ارشد (مرحله اختیاری / تکمیلی)
  managerSignature?: string; // امضای مدیریت ارشد
  managerApprovedAt?: string;

  // Work Crew List (جدول اعضای گروه اجرایی)
  workCrew?: WorkCrewMember[];

  startTime: string; // ISO String
  endTime: string; // ISO String
  extendedUntil?: string; // ISO String

  status: PermitStatus;
  
  createdAt: string;
  updatedAt: string;
  cancellationReason?: string;
  cancellationTime?: string;
  auditLog: AuditLogEntry[];
  attachments?: string[];
  approvals?: PermitApproval[];
}


