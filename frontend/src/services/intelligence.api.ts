// frontend/src/services/intelligence.api.ts
// MediVault AI — Document Intelligence Frontend API Client

import { getCachedCsrfToken, fetchCsrfToken } from './auth.api';
import { DocumentIntelligenceData } from '../types/documentIntelligence';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function getCsrfHeader(): Promise<Record<string, string>> {
  let token = getCachedCsrfToken();
  if (!token) {
    token = await fetchCsrfToken();
  }
  return token ? { 'X-CSRF-Token': token } : {};
}

export interface IntelligenceResultResponse {
  success: boolean;
  data: {
    jobStatus:
      'NOT_REQUESTED' | 'QUEUED' | 'PROCESSING' | 'REVIEW_REQUIRED' | 'FAILED' | 'CANCELLED';
    data: DocumentIntelligenceData | null;
    revisionNumber: number;
    reviewedAt?: string;
  };
}

export interface RequestExtractionResponse {
  success: boolean;
  message: string;
  data: {
    jobId: string;
    documentId: string;
    status: string;
    engine: string;
    createdAt: string;
  };
}

export interface SubmitReviewResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    revisionNumber: number;
  };
}

export const intelligenceApi = {
  /**
   * Triggers local document extraction
   */
  async requestExtraction(documentId: string): Promise<RequestExtractionResponse> {
    const csrfHeader = await getCsrfHeader();
    const response = await fetch(`${API_BASE}/vault/${documentId}/intelligence`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...csrfHeader,
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || data.error || 'Failed to request document extraction.');
    }
    return data;
  },

  /**
   * Retrieves extracted intelligence results and patient review status
   */
  async getIntelligenceResult(documentId: string): Promise<IntelligenceResultResponse['data']> {
    const response = await fetch(`${API_BASE}/vault/${documentId}/intelligence`, {
      method: 'GET',
      credentials: 'include',
    });

    const resJson = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(resJson.message || resJson.error || 'Failed to fetch extraction results.');
    }
    return resJson.data;
  },

  /**
   * Polls status of a specific processing job
   */
  async getJobStatus(
    documentId: string,
    jobId: string
  ): Promise<{ id: string; status: string; errorMessage?: string }> {
    const response = await fetch(`${API_BASE}/vault/${documentId}/intelligence/jobs/${jobId}`, {
      method: 'GET',
      credentials: 'include',
    });

    const resJson = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(resJson.message || resJson.error || 'Failed to poll job status.');
    }
    return resJson.data;
  },

  /**
   * Cancels a queued or in-progress extraction job
   */
  async cancelJob(documentId: string): Promise<void> {
    const csrfHeader = await getCsrfHeader();
    const response = await fetch(`${API_BASE}/vault/${documentId}/intelligence/cancel`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...csrfHeader,
      },
    });

    const resJson = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(resJson.message || resJson.error || 'Failed to cancel job.');
    }
  },

  /**
   * Saves patient review corrections with optimistic concurrency control
   */
  async submitReview(
    documentId: string,
    payload: {
      expectedRevisionNumber: number;
      corrections: Record<string, unknown>;
      summary?: { fieldsEditedCount: number };
    }
  ): Promise<SubmitReviewResponse['data']> {
    const csrfHeader = await getCsrfHeader();
    const response = await fetch(`${API_BASE}/vault/${documentId}/intelligence/review`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...csrfHeader,
      },
      body: JSON.stringify(payload),
    });

    const resJson = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(resJson.message || resJson.error || 'Failed to save patient corrections.');
    }
    return resJson.data;
  },
};
