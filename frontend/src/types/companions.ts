// frontend/src/types/companions.ts
// MediVault AI — Hospital Companions (Non-Medical Patient Support Assistants) Type Definitions

export type HospitalAreaId =
  | 'all'
  | 'tuth'
  | 'patan'
  | 'bir'
  | 'norvic-grande'
  | 'pokhara';

export type SupportNeedId =
  | 'opd-registration'
  | 'lab-xray-escort'
  | 'wheelchair-mobility'
  | 'pharmacy-line'
  | 'elder-wait-support';

export type VisitStage = 'scheduled' | 'met-at-gate' | 'at-opd-lab' | 'returned-safely';

export interface HospitalCompanion {
  id: string;
  nameEn: string;
  nameNe: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  cityEn: string;
  cityNe: string;
  hospitalAreas: Exclude<HospitalAreaId, 'all'>[];
  familiarHospitalsEn: string[];
  familiarHospitalsNe: string[];
  languagesEn: string[];
  languagesNe: string[];
  supportSkills: SupportNeedId[];
  completedVisits: number;
  verifiedYear: number;
  availabilityEn: string;
  availabilityNe: string;
  bioEn: string;
  bioNe: string;
  credentialsEn: string[];
  credentialsNe: string[];
}

export interface CompanionVisit {
  id: string;
  companionId: string;
  companionNameEn: string;
  companionNameNe: string;
  companionInitials: string;
  hospitalEn: string;
  hospitalNe: string;
  dateDisplayEn: string;
  dateDisplayNe: string;
  timeSlotEn: string;
  timeSlotNe: string;
  meetingPoint: string;
  supportNeeds: SupportNeedId[];
  gateCode: string;
  stage: VisitStage;
  shareStatusWithFamily: boolean;
  status: 'upcoming' | 'cancelled';
}
