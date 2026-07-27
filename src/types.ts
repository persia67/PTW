export type PermitStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'ACTIVE'
  | 'EXTENDED'
  | 'CANCELLED'
  | 'CLOSED';

export type LotoStatus = 'NOT_REQUIRED' | 'LOCKED' | 'UNLOCKED';

export interface AuditLogEntry {
  id: string;
  action: string;
  performedBy: string;
  timestamp: string;
  details?: string;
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

  // Declarations & Signatures
  requestedBy: string; // e.g. Contractor / Supervisor
  supervisorPersonnelCode?: string;
  supervisorPhone?: string;
  supervisorDeclarationConfirmed?: boolean;

  issuedBy: string; // Operations / Shift Foreman
  issuedByRole?: string;
  issuedByPhone?: string;

  hseApprovedBy: string; // HSE
  hseSignature?: string;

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
}

