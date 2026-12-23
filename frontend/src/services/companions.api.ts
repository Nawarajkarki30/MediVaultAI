// frontend/src/services/companions.api.ts
// MediVault AI — Hospital Companions (Non-Medical Support) API Client

import { getCachedCsrfToken, fetchCsrfToken } from './auth.api';
import { HospitalCompanion, CompanionVisit } from '../types/companions';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function getCsrfHeader(): Promise<Record<string, string>> {
  let token = getCachedCsrfToken();
  if (!token) {
    token = await fetchCsrfToken();
  }
  return token ? { 'X-CSRF-Token': token } : {};
}

export interface CreateCompanionVisitPayload {
  companionId: string;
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
  async listCompanions(): Promise<{ success: boolean; companions: HospitalCompanion[] }> {
    const res = await fetch(`${API_BASE}/v1/companions`, {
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
    return { success: true, visits: (data.visits || []) as CompanionVisit[] };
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
    return { success: true, visit: data.visit as CompanionVisit };
  },

  async updateVisit(
    visitId: string,
    payload: { shareStatusWithFamily?: boolean; action?: 'cancel' }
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
    return { success: true, visit: data.visit as CompanionVisit };
  },
};
