// frontend/src/services/admin.api.ts
// MediVault AI — Zero-PHI Trust & Safety Admin API Client (Role.ADMIN)

export type AdminCompanionStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED';
export type AdminIncidentSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM';
export type AdminIncidentStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED_BAN' | 'RESOLVED_DISMISSED';

export interface AdminPlatformOverview {
  pendingCompanions: number;
  verifiedCompanions: number;
  suspendedCompanions: number;
  openIncidents: number;
  criticalIncidents: number;
  completedVisits: number;
  totalUsers: number;
}

export interface AdminCompanionRecord {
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
  cityEn: string;
  cityNe: string;
  serviceRadiusKm: number;
  isOnline: boolean;
  fixedFeeNpr: number;
  familiarHospitalsEn: string[];
  languagesEn: string[];
  supportSkills: string[];
  completedVisits: number;
  verificationStatus: AdminCompanionStatus;
  nationalIdVerified: boolean;
  backgroundCheckedAt: string | null;
  safetyFlagCount: number;
  suspensionReason: string | null;
  bioEn: string;
  createdAt: string;
}

export interface AdminSafetyIncidentRecord {
  id: string;
  referenceId: string;
  visitId: string;
  companionId: string | null;
  companionName: string;
  companionBadgeCode: string | null;
  companionStatus: AdminCompanionStatus | null;
  hospitalEn: string;
  meetingPoint: string;
  visitDate: string;
  gateVerifiedAt: string | null;
  category: string;
  severity: AdminIncidentSeverity;
  description: string;
  isSosTrigger: boolean;
  autoSuspendedCompanion: boolean;
  status: AdminIncidentStatus;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AdminAuditEventRecord {
  id: string;
  actorAdminId: string;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  justification: string;
  integrityHash: string;
  createdAt: string;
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

async function handleJson<T>(res: Response, fallback: string): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || fallback);
  }
  return data as T;
}

export const adminApi = {
  async getOverview(): Promise<{ overview: AdminPlatformOverview }> {
    const res = await fetch(`${API_BASE}/v1/admin/overview`, { method: 'GET', credentials: 'include' });
    return handleJson(res, 'Unable to load platform overview.');
  },

  async listCompanions(params?: {
    status?: string;
    search?: string;
  }): Promise<{ companions: AdminCompanionRecord[] }> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const res = await fetch(`${API_BASE}/v1/admin/companions${query}`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleJson(res, 'Unable to load companion applications.');
  },

  async verifyOrSuspendCompanion(
    companionId: string,
    payload: {
      decision: 'APPROVE' | 'SUSPEND';
      citizenshipVerified?: boolean;
      opcrCleared?: boolean;
      justification: string;
    }
  ): Promise<{
    companion: { id: string; verificationStatus: AdminCompanionStatus; suspensionReason: string | null };
    auditEvent: AdminAuditEventRecord;
  }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/admin/companions/${encodeURIComponent(companionId)}/verify`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify(payload),
    });
    return handleJson(res, 'Unable to update companion verification status.');
  },

  async listSafetyIncidents(status?: string): Promise<{ incidents: AdminSafetyIncidentRecord[] }> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await fetch(`${API_BASE}/v1/admin/incidents${query}`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleJson(res, 'Unable to load safety incidents.');
  },

  async resolveSafetyIncident(
    incidentId: string,
    payload: {
      status: 'UNDER_REVIEW' | 'RESOLVED_BAN' | 'RESOLVED_DISMISSED';
      resolutionNote: string;
      reinstateCompanion?: boolean;
    }
  ): Promise<{
    incident: { id: string; status: AdminIncidentStatus; resolvedAt: string | null };
    auditEvent: AdminAuditEventRecord;
  }> {
    const csrfToken = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/v1/admin/incidents/${encodeURIComponent(incidentId)}/resolve`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify(payload),
    });
    return handleJson(res, 'Unable to adjudicate safety incident.');
  },

  async listAuditLogs(limit = 50): Promise<{ events: AdminAuditEventRecord[] }> {
    const res = await fetch(`${API_BASE}/v1/admin/audit-logs?limit=${limit}`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleJson(res, 'Unable to load admin audit log.');
  },
};
