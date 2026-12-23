// frontend/src/services/patientProfile.api.ts
// MediVault AI — Patient Profile & Accessibility Preferences API Client

import { getCachedCsrfToken, fetchCsrfToken } from './auth.api';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export interface PatientProfilePayload {
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  preferredLanguage?: 'en' | 'ne';
  audioSlowMode?: boolean;
}

export interface PatientProfileResponse {
  success: boolean;
  profile: {
    bloodGroup: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    preferredLanguage: 'en' | 'ne';
    audioSlowMode: boolean;
    updatedAt: string | null;
  };
}

async function getCsrfHeader(): Promise<Record<string, string>> {
  let token = getCachedCsrfToken();
  if (!token) {
    token = await fetchCsrfToken();
  }
  return token ? { 'X-CSRF-Token': token } : {};
}

export const patientProfileApi = {
  async getProfile(): Promise<PatientProfileResponse> {
    const res = await fetch(`${API_BASE}/v1/patient/profile`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to load patient profile (${res.status})`);
    }
    return data as PatientProfileResponse;
  },

  async updateProfile(payload: PatientProfilePayload): Promise<PatientProfileResponse> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/patient/profile`, {
      method: 'PUT',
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
      throw new Error(data.message || `Failed to save patient profile (${res.status})`);
    }
    return data as PatientProfileResponse;
  },
};
