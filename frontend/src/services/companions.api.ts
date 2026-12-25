// frontend/src/services/companions.api.ts
// MediVault AI — Hospital Companions (3 km Hyperlocal Dispatch & Safety SOS) API Client

import { getCachedCsrfToken, fetchCsrfToken } from './auth.api';
import {
  HospitalCompanion,
  CompanionVisit,
  CompanionIncidentCategory,
  SafetyIncidentResult,
} from '../types/companions';
import { formatVisitDate } from '../lib/nepaliDate';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function normalizeVisit(raw: CompanionVisit & { visitDate?: string }): CompanionVisit {
  const iso = raw.visitDate || '';
  return {
    ...raw,
    dateDisplayEn: raw.dateDisplayEn || (iso ? formatVisitDate(iso, 'en') : ''),
    dateDisplayNe: raw.dateDisplayNe || (iso ? formatVisitDate(iso, 'ne') : ''),
  };
}

async function getCsrfHeader(): Promise<Record<string, string>> {
  let token = getCachedCsrfToken();
  if (!token) {
    token = await fetchCsrfToken();
  }
  return token ? { 'X-CSRF-Token': token } : {};
}

export interface CreateCompanionVisitPayload {
  dispatchMode?: 'DIRECT' | 'NEARBY_RADIUS';
  companionId?: string;
  cityEn?: string;
  cityNe?: string;
  pickupLat?: number;
  pickupLng?: number;
  searchRadiusKm?: number;
  hospitalEn: string;
  hospitalNe: string;
  visitDate: string;
  timeSlotEn: string;
  timeSlotNe: string;
  meetingPoint: string;
  supportNeeds: string[];
  shareStatusWithFamily: boolean;
  acknowledgedNonMedicalBoundary: true;
}

export const companionsApi = {
  async listCompanions(params?: {
    lat?: number;
    lng?: number;
    radiusKm?: number;
    gender?: string;
    city?: string;
  }): Promise<{ success: boolean; companions: HospitalCompanion[] }> {
    const qs = new URLSearchParams();
    if (params?.lat !== undefined) qs.set('lat', String(params.lat));
    if (params?.lng !== undefined) qs.set('lng', String(params.lng));
    if (params?.radiusKm !== undefined) qs.set('radiusKm', String(params.radiusKm));
    if (params?.gender && params.gender !== 'all') qs.set('gender', params.gender);
    if (params?.city && params.city !== 'all') qs.set('city', params.city);
    const query = qs.toString() ? `?${qs.toString()}` : '';

    const res = await fetch(`${API_BASE}/v1/companions${query}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to load companions (${res.status})`);
    }
    return { success: true, companions: (data.companions || []) as HospitalCompanion[] };
  },

  async listVisits(): Promise<{ success: boolean; visits: CompanionVisit[] }> {
    const res = await fetch(`${API_BASE}/v1/companions/visits`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to load visits (${res.status})`);
    }
    return {
      success: true,
      visits: ((data.visits || []) as Array<CompanionVisit & { visitDate?: string }>).map(
        normalizeVisit
      ),
    };
  },

  async createVisit(
    payload: CreateCompanionVisitPayload
  ): Promise<{ success: boolean; visit: CompanionVisit }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/companions/visits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to schedule companion visit (${res.status})`);
    }
    return {
      success: true,
      visit: normalizeVisit(data.visit as CompanionVisit & { visitDate?: string }),
    };
  },

  async updateVisit(
    visitId: string,
    payload: { shareStatusWithFamily?: boolean; action?: 'cancel' | 'confirm-safe' }
  ): Promise<{ success: boolean; visit: CompanionVisit }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/companions/visits/${encodeURIComponent(visitId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to update visit (${res.status})`);
    }
    return {
      success: true,
      visit: normalizeVisit(data.visit as CompanionVisit & { visitDate?: string }),
    };
  },

  async triggerSos(
    visitId: string,
    payload: { category?: CompanionIncidentCategory; description?: string }
  ): Promise<{ success: boolean; report: SafetyIncidentResult }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(
      `${API_BASE}/v1/companions/visits/${encodeURIComponent(visitId)}/sos`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...csrfHeaders,
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to trigger SOS (${res.status})`);
    }
    return { success: true, report: data.report as SafetyIncidentResult };
  },

  async reportIncident(
    visitId: string,
    payload: {
      category: CompanionIncidentCategory;
      description: string;
      blockCompanion?: boolean;
    }
  ): Promise<{ success: boolean; report: SafetyIncidentResult }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(
      `${API_BASE}/v1/companions/visits/${encodeURIComponent(visitId)}/report`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...csrfHeaders,
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to report safety issue (${res.status})`);
    }
    return { success: true, report: data.report as SafetyIncidentResult };
  },
};
