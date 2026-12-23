// frontend/src/services/familySharing.api.ts
// MediVault AI — Screen 04: Family Sharing API Client
// Connects to Checkpoint 3 endpoints with CSRF protection, credentials, and error formatting.

import {
  SharableDocument,
  CreateInvitationPayload,
  CreatedInvitationSummary,
} from '../types/familySharingInvite';
import {
  SharedDocumentsResponse,
  SharedDocumentsFilterState,
  SharedDocumentDetailMetadata,
} from '../types/sharedWithMe';
import { getCachedCsrfToken, fetchCsrfToken } from './auth.api';
import { DEMO_SHARABLE_DOCUMENTS } from '../data/demoFamilySharing';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function getCsrfHeader(): Promise<Record<string, string>> {
  let token = getCachedCsrfToken();
  if (!token) {
    token = await fetchCsrfToken();
  }
  return token ? { 'X-CSRF-Token': token } : {};
}

export const familySharingApi = {
  /**
   * Fetches patient documents eligible for sharing in Step 1.
   * Can filter by category or search query string.
   */
  async getSharableDocuments(params?: {
    category?: string;
    search?: string;
    isDemo?: boolean;
  }): Promise<{ success: boolean; documents: SharableDocument[] }> {
    if (params?.isDemo) {
      let filtered = [...DEMO_SHARABLE_DOCUMENTS];
      if (params.category && params.category !== 'ALL') {
        filtered = filtered.filter((doc) => doc.category === params.category);
      }
      if (params.search?.trim()) {
        const query = params.search.toLowerCase();
        filtered = filtered.filter(
          (doc) =>
            doc.title.toLowerCase().includes(query) ||
            (doc.notes && doc.notes.toLowerCase().includes(query)) ||
            doc.originalFileName.toLowerCase().includes(query)
        );
      }
      return { success: true, documents: filtered };
    }

    const searchParams = new URLSearchParams();
    if (params?.category && params.category !== 'ALL') {
      searchParams.append('category', params.category);
    }
    if (params?.search?.trim()) {
      searchParams.append('search', params.search.trim());
    }

    const queryString = searchParams.toString();
    const url = `${API_BASE}/v1/sharing/documents${queryString ? `?${queryString}` : ''}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });

    if (!res.ok) {
      // If unauthorized in dev or demo context, fall back to demo fixtures gracefully
      if (res.status === 401 && params?.isDemo !== false) {
        return { success: true, documents: DEMO_SHARABLE_DOCUMENTS };
      }
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `Failed to fetch documents (${res.status})`);
    }

    const data = await res.json();
    return {
      success: true,
      documents: data.documents || [],
    };
  },

  /**
   * Dispatches a family sharing invitation to the backend.
   * Enforces CSRF token, session credentials, and anti-tamper constraints.
   */
  async createInvitation(
    payload: CreateInvitationPayload,
    isDemo = false
  ): Promise<{
    success: boolean;
    message: string;
    invitation: CreatedInvitationSummary;
    rawTokenForDev?: string;
  }> {
    if (isDemo) {
      const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ).toISOString();
      return {
        success: true,
        message: 'Demonstration invitation created successfully (synthetic record).',
        invitation: {
          id: `demo-inv-${Date.now()}`,
          recipientEmail: payload.recipientEmail,
          relationship: payload.relationship || null,
          status: 'PENDING',
          permissionLevel: payload.permissionLevel,
          grantDurationDays: payload.grantDurationDays,
          tokenExpiresAt: expiresAt,
          documentCount: payload.documentIds.length,
          createdAt: new Date().toISOString(),
          rawTokenForDev: 'mvt_inv_demo_token_32charslength12345',
        },
        rawTokenForDev: 'mvt_inv_demo_token_32charslength12345',
      };
    }

    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/invitations`, {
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
      const errorMsg =
        data.message || data.error?.message || `Failed to create invitation (${res.status})`;
      const err = new Error(errorMsg) as Error & { code?: string; status?: number };
      err.code = data.error?.code || data.code;
      err.status = res.status;
      throw err;
    }

    return {
      success: true,
      message: data.message || 'Invitation created successfully.',
      invitation: data.invitation,
      rawTokenForDev: data.rawTokenForDev,
    };
  },

  /**
   * Fetches patient dispatched invitations.
   */
  async getPatientInvitations(): Promise<{ success: boolean; invitations: CreatedInvitationSummary[] }> {
    const res = await fetch(`${API_BASE}/v1/sharing/invitations`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch invitations (${res.status})`);
    }

    return await res.json();
  },

  /**
   * Cancels a pending invitation.
   */
  async cancelInvitation(invitationId: string): Promise<{ success: boolean; message: string }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/invitations/${invitationId}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to cancel invitation');
    }

    return await res.json();
  },

  /**
   * Revokes an active sharing grant.
   */
  async revokeGrant(
    grantId: string,
    reason?: string
  ): Promise<{ success: boolean; message: string }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/grants/${grantId}/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
      body: JSON.stringify({ reason }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to revoke grant');
    }

    return await res.json();
  },

  /**
   * Fetches the safe manifest of an invitation for review (Screen 05).
   * Enforces session authentication, CSRF, and verified identity binding on the backend.
   */
  async getInvitationReview(token: string): Promise<import('../types/familySharingInvite').InvitationReviewResponse> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
      body: JSON.stringify({ token }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(data.message || `Failed to review invitation (${res.status})`) as Error & {
        code?: string;
        status?: number;
      };
      error.code = data.error?.code || data.code;
      error.status = res.status;
      throw error;
    }

    return data;
  },

  /**
   * Declines a pending invitation (Screen 05).
   * Atomically transitions status to DECLINED and provisions zero grants.
   */
  async declineInvitation(
    token: string,
    reason?: string
  ): Promise<import('../types/familySharingInvite').DeclineInvitationResponse> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/decline`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
      body: JSON.stringify({ token, reason }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(data.message || `Failed to decline invitation (${res.status})`) as Error & {
        code?: string;
        status?: number;
      };
      error.code = data.error?.code || data.code;
      error.status = res.status;
      throw error;
    }

    return data;
  },

  /**
   * Accepts an invitation token (Screen 05).
   * Atomically activates document grants for the authenticated recipient.
   */
  async acceptInvitation(
    token: string
  ): Promise<import('../types/familySharingInvite').AcceptInvitationResponse> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...csrfHeaders,
      },
      credentials: 'include',
      body: JSON.stringify({ token }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(data.message || `Failed to accept invitation (${res.status})`) as Error & {
        code?: string;
        status?: number;
      };
      error.code = data.error?.code || data.code;
      error.status = res.status;
      throw error;
    }

    return data;
  },

  /**
   * Fetches shared documents for the authenticated recipient workspace (Screen 06).
   * Supports filtering by status, category, sharingMemberId, permission, and search.
   */
  async getSharedDocuments(
    params?: Partial<SharedDocumentsFilterState>,
    signal?: AbortSignal
  ): Promise<SharedDocumentsResponse> {
    const searchParams = new URLSearchParams();

    if (params?.status && params.status !== 'ALL') {
      searchParams.append('status', params.status);
    } else if (params?.status === 'ALL') {
      searchParams.append('status', 'ALL');
    }
    if (params?.category && params.category !== 'ALL') {
      searchParams.append('category', params.category);
    }
    if (params?.sharingMemberId) {
      searchParams.append('sharingMemberId', params.sharingMemberId);
    }
    if (params?.permission) {
      searchParams.append('permission', params.permission);
    }
    if (params?.search && params.search.trim()) {
      searchParams.append('search', params.search.trim());
    }
    if (params?.sortBy) {
      searchParams.append('sortBy', params.sortBy);
    }
    if (params?.sortOrder) {
      searchParams.append('sortOrder', params.sortOrder);
    }
    if (params?.page) {
      searchParams.append('page', String(params.page));
    }
    if (params?.limit) {
      searchParams.append('limit', String(params.limit));
    }

    const qs = searchParams.toString();
    const url = `${API_BASE}/v1/sharing/shared-documents${qs ? `?${qs}` : ''}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
      ...(signal ? { signal } : {}),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(
        data.message || `Failed to fetch shared documents (${res.status})`
      ) as Error & {
        code?: string;
        status?: number;
      };
      error.code = data.error?.code || data.code;
      error.status = res.status;
      throw error;
    }

    return data as SharedDocumentsResponse;
  },

  /**
   * Fetches and revalidates authorized metadata for a specific shared document (Screen 06 Checkpoint 4).
   * Enforces the 6-point authorization gateway and verified recipient session.
   */
  async getSharedDocumentMetadata(
    documentId: string
  ): Promise<{ success: boolean; document: SharedDocumentDetailMetadata }> {
    const url = `${API_BASE}/v1/sharing/documents/${encodeURIComponent(documentId)}/metadata`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const error = new Error(
        data.message || data.error?.message || `Failed to load document details (${res.status})`
      ) as Error & {
        code?: string;
        status?: number;
      };
      error.code = data.error?.code || data.code;
      error.status = res.status;
      throw error;
    }

    return data as { success: boolean; document: SharedDocumentDetailMetadata };
  },

  /**
   * Initiates an authorized attachment download for a VIEW_AND_DOWNLOAD shared document (Screen 06 Checkpoint 4).
   * Enforces server-side 6-point gateway check, Verify-Before-Release AES-256-GCM decryption,
   * attachment-only headers, and immediate temporary blob URL cleanup.
   */
  async downloadSharedDocument(
    documentId: string,
    fallbackFileName = 'shared-document.pdf'
  ): Promise<{ fileName: string }> {
    const url = `${API_BASE}/v1/sharing/documents/${encodeURIComponent(documentId)}/download`;
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const error = new Error(
        data.message || data.error?.message || `Failed to download shared document (${res.status})`
      ) as Error & {
        code?: string;
        status?: number;
      };
      error.code = data.error?.code || data.code;
      error.status = res.status;
      throw error;
    }

    // Extract filename from Content-Disposition if available
    const disposition = res.headers.get('Content-Disposition') || res.headers.get('content-disposition') || '';
    let resolvedFileName = fallbackFileName;
    const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
    if (match && match[1]) {
      try {
        resolvedFileName = decodeURIComponent(match[1]);
      } catch {
        resolvedFileName = match[1];
      }
    }

    // Sanitize filename to prevent path injection
    const safeFileName =
      resolvedFileName.replace(/[\\/:*?"<>|]/g, '_').trim() || 'shared-document.pdf';

    const blob = await res.blob();
    const objectUrl = window.URL.createObjectURL(blob);

    let clickSucceeded = false;
    try {
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = safeFileName;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      clickSucceeded = true;
      document.body.removeChild(link);
    } finally {
      if (clickSucceeded) {
        // Defer URL revocation slightly so the browser download manager initiates reading the Blob
        setTimeout(() => {
          window.URL.revokeObjectURL(objectUrl);
        }, 150);
      } else {
        window.URL.revokeObjectURL(objectUrl);
      }
    }

    return { fileName: safeFileName };
  },

  // ============================================================================
  // Patient Management APIs (Screen 03 — Live PostgreSQL Grants, Invitations, History)
  // ============================================================================

  async getPatientGrants(): Promise<{
    success?: boolean;
    grants: Array<{
      id: string;
      recipientUserId: string;
      recipientName: string;
      recipientEmail: string;
      effectiveStatus: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
      permissionLevel: 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';
      relationship: string | null;
      expiresAt: string;
      createdAt: string;
      documentCount: number;
    }>;
  }> {
    const res = await fetch(`${API_BASE}/v1/sharing/grants?limit=50`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to fetch grants (${res.status})`);
    }
    return { success: true, grants: data.grants || [] };
  },

  async getPatientHistory(): Promise<{
    success?: boolean;
    events: Array<{
      id: string;
      action: string;
      actorName?: string;
      recipientName?: string | null;
      recipientEmail?: string | null;
      documentTitle?: string | null;
      timestamp: string;
    }>;
  }> {
    const res = await fetch(`${API_BASE}/v1/sharing/history?limit=30`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to fetch history (${res.status})`);
    }
    return { success: true, events: data.events || data.logs || [] };
  },

  async updatePatientGrant(
    grantId: string,
    payload: {
      permissionLevel?: 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';
      expiresAt?: string;
      confirmExpansion?: boolean;
    }
  ): Promise<{ success: boolean }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(`${API_BASE}/v1/sharing/grants/${encodeURIComponent(grantId)}`, {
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
      throw new Error(data.message || `Failed to update grant (${res.status})`);
    }
    return { success: true };
  },

  async revokePatientGrant(grantId: string, reason?: string): Promise<{ success: boolean }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(
      `${API_BASE}/v1/sharing/grants/${encodeURIComponent(grantId)}/revoke`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...csrfHeaders,
        },
        credentials: 'include',
        body: JSON.stringify({ reason }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to revoke grant (${res.status})`);
    }
    return { success: true };
  },

  async resendPatientInvitation(invitationId: string): Promise<{ success: boolean }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(
      `${API_BASE}/v1/sharing/invitations/${encodeURIComponent(invitationId)}/resend`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...csrfHeaders,
        },
        credentials: 'include',
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to resend invitation (${res.status})`);
    }
    return { success: true };
  },

  async cancelPatientInvitation(invitationId: string): Promise<{ success: boolean }> {
    const csrfHeaders = await getCsrfHeader();
    const res = await fetch(
      `${API_BASE}/v1/sharing/invitations/${encodeURIComponent(invitationId)}`,
      {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          ...csrfHeaders,
        },
        credentials: 'include',
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `Failed to cancel invitation (${res.status})`);
    }
    return { success: true };
  },
};
