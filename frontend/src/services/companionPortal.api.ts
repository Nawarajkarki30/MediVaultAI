// frontend/src/services/companionPortal.api.ts
// MediVault AI — Hospital Companion Portal API Client (Role.COMPANION)

export type CompanionVerificationStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED';
export type CompanionVisitStageClient = 'scheduled' | 'met-at-gate' | 'at-opd' | 'completed';
export type CompanionVisitStatusClient = 'upcoming' | 'completed' | 'cancelled';

export interface CompanionPortalProfile {
  id: string;
  nameEn: string;
  nameNe: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  cityEn: string;
  cityNe: string;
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
  cityEn: string;
  cityNe?: string;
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

async function fetchCsrfToken(): Promise<string> {
  const res = await fetch('/api/auth/csrf', {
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
    const res = await fetch('/api/v1/companion/apply', {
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
    const res = await fetch('/api/v1/companion/me', {
      method: 'GET',
      credentials: 'include',
    });
    return handleJsonResponse(res, 'Unable to load companion profile.');
  },

  async updateProfile(payload: {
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
    const res = await fetch('/api/v1/companion/profile', {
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

  async listAssignedVisits(): Promise<{ visits: CompanionAssignedVisit[] }> {
    const res = await fetch('/api/v1/companion/visits', {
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
    const res = await fetch(`/api/v1/companion/visits/${visitId}/verify-gate`, {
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
    const res = await fetch(`/api/v1/companion/visits/${visitId}/stage`, {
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
};
