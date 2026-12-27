// frontend/src/services/companionPortal.api.ts
// MediVault AI — Hospital Companion Portal API Client (Role.COMPANION)

export type CompanionVerificationStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED';
export type CompanionVisitStageClient = 'scheduled' | 'met-at-gate' | 'at-opd' | 'completed';
export type CompanionVisitStatusClient = 'open' | 'upcoming' | 'completed' | 'cancelled';

export interface CompanionPortalProfile {
  id: string;
  badgeCode: string;
  nameEn: string;
  nameNe: string;
  phoneNumber?: string;
  citizenshipNumber?: string;
  opcrReference?: string;
  optionalCredentialRef?: string | null;
  gender: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  cityEn: string;
  cityNe: string;
  baseLat: number | null;
  baseLng: number | null;
  serviceRadiusKm: number;
  isOnline: boolean;
  fixedFeeNpr: number;
  verificationTagEn: string;
  verificationTagNe: string;
  hospitalAreas: string[];
  familiarHospitalsEn: string[];
  familiarHospitalsNe: string[];
  languagesEn: string[];
  languagesNe: string[];
  supportSkills: string[];
  completedVisits: number;
  verificationStatus: CompanionVerificationStatus;
  nationalIdVerified: boolean;
  backgroundCheckedAt: string | null;
  suspensionReason: string | null;
  availabilityEn: string;
  availabilityNe: string;
  bioEn: string;
  bioNe: string;
  credentialsEn: string[];
  credentialsNe: string[];
}

export interface CompanionAssignedVisit {
  id: string;
  patientName: string;
  patientContactPhone?: string | null;
  patientEmergencyContactName?: string | null;
  cityEn?: string;
  cityNe?: string;
  pickupLat?: number | null;
  pickupLng?: number | null;
  searchRadiusKm?: number;
  distanceKm?: number | null;
  etaMinutes?: number | null;
  hospitalEn: string;
  hospitalNe: string;
  visitDate: string;
  timeSlotEn: string;
  timeSlotNe: string;
  meetingPoint: string;
  supportNeeds: string[];
  stage: CompanionVisitStageClient;
  shareStatusWithFamily: boolean;
  status: CompanionVisitStatusClient;
  verifiedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface CompanionApplicationPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  citizenshipNumber: string;
  opcrReference: string;
  optionalCredentialRef?: string;
  gender?: 'female' | 'male' | 'other';
  cityEn: string;
  cityNe?: string;
  baseLat?: number;
  baseLng?: number;
  serviceRadiusKm?: number;
  hospitalAreas: string[];
  familiarHospitalsEn: string[];
  familiarHospitalsNe?: string[];
  languagesEn: string[];
  languagesNe?: string[];
  supportSkills: string[];
  availabilityEn: string;
  availabilityNe?: string;
  bioEn: string;
  bioNe?: string;
  acknowledgedNonMedicalPledge: true;
}

export type CompanionEmergencyReason =
  | 'PATIENT_MEDICAL_EMERGENCY'
  | 'COMPANION_UNSAFE'
  | 'PATIENT_NO_SHOW';

export interface CompanionEmergencyAlertResult {
  referenceCode: string;
  visitId: string;
  reason: CompanionEmergencyReason;
  loggedAt: string;
  patientName: string;
  hospitalEn: string;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  nepalEmergencyNumbers: {
    ambulance: string;
    police: string;
    womensHelpline: string;
  };
  note: string | null;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function fetchCsrfToken(): Promise<string> {
  const res = await fetch(`${API_BASE}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  return data?.data?.csrfToken || '';
}

async function handleJsonResponse<T>(res: Response, fallbackMsg: string): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || fallbackMsg);
  }
  return data as T;
}

export const companionPortalApi = {
  async apply(payload: CompanionApplicationPayload): Promise<{
    success: boolean;
    message: string;
    profile: CompanionPortalProfile;
  }> {
    const res = await fetch(`${API_BASE}/v1/companion/apply`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleJsonResponse(res, 'Unable to submit companion application.');
  },

  async getMe(): Promise<{
    profile: CompanionPortalProfile;
    stats: { upcomingCount: number; completedCount: number };
  }> {
    const res = await fetch(`${API_BASE}/v1/companion/me`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleJsonResponse(res, 'Unable to load companion profile.');
  },

  async updateProfile(payload: {
    isOnline?: boolean;
    phoneNumber?: string;
    cityEn?: string;
    cityNe?: string;
    baseLat?: number;
    baseLng?: number;
    serviceRadiusKm?: number;
    availabilityEn?: string;
    availabilityNe?: string;
    hospitalAreas?: string[];
    familiarHospitalsEn?: string[];
    familiarHospitalsNe?: string[];
    languagesEn?: string[];
    languagesNe?: string[];
    supportSkills?: string[];
    bioEn?: string;
    bioNe?: string;
  }): Promise<{ profile: CompanionPortalProfile }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/companion/profile`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify(payload),
    });
    return handleJsonResponse(res, 'Unable to update companion profile.');
  },

  async listNearbyRequests(params?: {
    lat?: number;
    lng?: number;
    radiusKm?: number;
  }): Promise<{ requests: CompanionAssignedVisit[] }> {
    const qs = new URLSearchParams();
    if (params?.lat !== undefined) qs.set('lat', String(params.lat));
    if (params?.lng !== undefined) qs.set('lng', String(params.lng));
    if (params?.radiusKm !== undefined) qs.set('radiusKm', String(params.radiusKm));
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const res = await fetch(`${API_BASE}/v1/companion/nearby-requests${query}`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleJsonResponse(res, 'Unable to load nearby requests.');
  },

  async acceptNearbyRequest(visitId: string): Promise<{ visit: CompanionAssignedVisit }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/companion/visits/${visitId}/accept`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
    });
    return handleJsonResponse(res, 'Unable to accept this nearby request.');
  },

  async listAssignedVisits(): Promise<{ visits: CompanionAssignedVisit[] }> {
    const res = await fetch(`${API_BASE}/v1/companion/visits`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleJsonResponse(res, 'Unable to load assigned hospital visits.');
  },

  async verifyGateCode(
    visitId: string,
    gateCode: string
  ): Promise<{ visit: CompanionAssignedVisit }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/companion/visits/${visitId}/verify-gate`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify({ gateCode }),
    });
    return handleJsonResponse(res, 'Incorrect 4-digit Gate Handshake Code.');
  },

  async advanceStage(
    visitId: string,
    payload: {
      nextStage: 'at-opd' | 'completed';
      confirmedSafeHandoff?: boolean;
      confirmedNonMedicalBoundary?: boolean;
    }
  ): Promise<{ visit: CompanionAssignedVisit }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/companion/visits/${visitId}/stage`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify(payload),
    });
    return handleJsonResponse(res, 'Unable to update visit progress.');
  },

  async triggerEmergencySos(
    visitId: string,
    payload: { reason: CompanionEmergencyReason; note?: string }
  ): Promise<{ alert: CompanionEmergencyAlertResult }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/companion/visits/${visitId}/sos`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify(payload),
    });
    return handleJsonResponse(res, 'Unable to log emergency alert.');
  },
};
