// frontend/src/types/companions.ts
// MediVault AI — Hospital Companions (Non-Medical Patient Support Assistants) Type Definitions

export type HospitalAreaId =
  | 'all'
  | 'biratnagar'
  | 'tuth'
  | 'patan'
  | 'bir'
  | 'norvic-grande'
  | 'pokhara'
  | 'dharan'
  | 'bharatpur'
  | 'butwal';

export type SupportNeedId =
  | 'opd-registration'
  | 'lab-xray-escort'
  | 'wheelchair-mobility'
  | 'pharmacy-line'
  | 'elder-wait-support';

export type VisitStage = 'scheduled' | 'met-at-gate' | 'at-opd-lab' | 'returned-safely';

export type CompanionIncidentCategory =
  | 'THEFT_OR_MISSING_VALUABLES'
  | 'WENT_OUT_OF_CONTACT'
  | 'PHYSICAL_OR_VERBAL_THREAT'
  | 'ABANDONED_PATIENT'
  | 'FINANCIAL_FRAUD_OR_COERCION'
  | 'UNAUTHORIZED_MEDICAL_ADVICE'
  | 'PRIVACY_BOUNDARY_VIOLATION'
  | 'LATE_OR_NO_SHOW';

export interface PoliceEvidenceSummary {
  referenceId: string;
  companionName: string;
  companionBadgeCode: string | null;
  hospitalEn: string;
  meetingPoint: string;
  visitDate: string;
  gateVerifiedAt: string | null;
  nepalEmergencyContacts: {
    police: string;
    ambulance: string;
    womenSeniorHelpline: string;
  };
}

export interface SafetyIncidentResult {
  incidentId: string;
  visitId: string;
  category: CompanionIncidentCategory;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  autoSuspendedCompanion: boolean;
  visitCancelled: boolean;
  createdAt: string;
  policeEvidenceSummary: PoliceEvidenceSummary;
}

export interface HospitalCompanion {
  id: string;
  badgeCode?: string;
  nameEn: string;
  nameNe: string;
  gender?: 'female' | 'male' | 'other';
  initials: string;
  avatarBg: string;
  avatarText: string;
  cityEn: string;
  cityNe: string;
  baseLat?: number | null;
  baseLng?: number | null;
  serviceRadiusKm?: number;
  isOnline?: boolean;
  fixedFeeNpr?: number;
  verificationTagEn?: string;
  verificationTagNe?: string;
  distanceKm?: number | null;
  etaMinutes?: number | null;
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
  companionId: string | null;
  companionNameEn: string;
  companionNameNe: string;
  companionInitials: string;
  companionBadgeCode?: string | null;
  companionPhone?: string | null;
  fixedFeeNpr?: number;
  cityEn?: string;
  cityNe?: string;
  searchRadiusKm?: number;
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
  patientSafeConfirmedAt?: string | null;
  status: 'open' | 'upcoming' | 'completed' | 'cancelled';
}
