export type PermitStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'ACTIVE'
  | 'EXTENDED'
  | 'CANCELLED'
  | 'CLOSED';

export type LotoStatus = 'NOT_REQUIRED' | 'LOCKED' | 'UNLOCKED';

export interface LotoDetails {
  required: boolean;
  equipment: string;
  lockNumber: string;
  appliedBy: string;
  appliedAt: string;
  removedBy: string;
  removedAt: string;
  status: LotoStatus;
}

export interface Permit {
  id: string;
  title: string;
  description: string;
  location: string;
  workTypes: string[];
  hazards: string[];
  specialConditions: string;

  loto: LotoDetails;

  requestedBy: string; // e.g. Contractor / Supervisor
  issuedBy: string; // Operations
  hseApprovedBy: string; // HSE

  startTime: string; // ISO String
  endTime: string; // ISO String
  extendedUntil?: string; // ISO String

  status: PermitStatus;
  
  createdAt: string;
  updatedAt: string;
  cancellationReason?: string;
  cancellationTime?: string;
}
