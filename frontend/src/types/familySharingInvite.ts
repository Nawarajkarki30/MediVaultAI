// frontend/src/types/familySharingInvite.ts
// MediVault AI — Screen 04: Family Sharing Invitation Wizard Types & Data Contracts

export type SharingWizardStep = 1 | 2 | 3 | 4;

export type DocumentCategoryFilter =
  | 'ALL'
  | 'LAB_REPORT'
  | 'IMAGING'
  | 'PRESCRIPTION'
  | 'OTHER';

export type SharingPermissionLevel = 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';

export type SharingDurationOption = 7 | 30 | 90 | 365 | 'custom';

export interface SharableDocument {
  id: string;
  title: string;
  originalFileName: string;
  category: 'LAB_REPORT' | 'IMAGING' | 'PRESCRIPTION' | 'OTHER';
  mimeType: string;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
  notes?: string | null;
}

export interface SharingWizardState {
  currentStep: SharingWizardStep;
  selectedDocumentIds: string[];
  recipientEmail: string;
  relationship: string;
  invitationNote: string;
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  customDurationDate?: string;
  patientConsent: boolean;
}

export interface SharingWizardErrors {
  documents?: string;
  recipientEmail?: string;
  relationship?: string;
  invitationNote?: string;
  permissionLevel?: string;
  grantDurationDays?: string;
  patientConsent?: string;
  general?: string;
}

export interface CreateInvitationPayload {
  recipientEmail: string;
  relationship?: string | null;
  invitationNote?: string | null;
  documentIds: string[];
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  patientConsent: boolean;
}

export interface CreatedInvitationSummary {
  id: string;
  recipientEmail: string;
  relationship: string | null;
  status: 'PENDING';
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  tokenExpiresAt: string;
  documentCount: number;
  createdAt: string;
  rawTokenForDev?: string;
}

// ============================================================================
// Screen 05: Invitation Acceptance & Review Contracts
// ============================================================================

export interface InvitationReviewDocumentDTO {
  id: string;
  title: string;
  category: 'LABORATORY_REPORT' | 'IMAGING_REPORT' | 'PRESCRIPTION' | 'DISCHARGE_SUMMARY' | 'OTHER';
  fileSizeBytes: number;
  mimeType: string;
}

export interface InvitationReviewDTO {
  id: string;
  inviterName: string;
  recipientEmail: string;
  relationship: string | null;
  invitationNote: string | null;
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  status: 'PENDING' | 'ACCEPTED' | 'CANCELLED' | 'EXPIRED' | 'REVOKED' | 'DECLINED';
  tokenExpiresAt: string;
  documents: InvitationReviewDocumentDTO[];
  restrictions: {
    viewOnlyDoesNotPreventScreenshots: boolean;
    attachmentDownloadPermitted: boolean;
  };
}

export interface InvitationReviewResponse {
  success: boolean;
  invitation?: InvitationReviewDTO;
  message?: string;
  code?: string;
}

export interface DeclineInvitationPayload {
  token: string;
  reason?: string;
}

export interface DeclineInvitationResponse {
  success: boolean;
  message: string;
  invitation?: {
    id: string;
    status: 'DECLINED';
  };
}

export interface AcceptInvitationResponse {
  success: boolean;
  message: string;
  grant?: {
    id: string;
    patientId: string;
    recipientUserId: string;
    invitationId: string;
    status: string;
    permissionLevel: SharingPermissionLevel;
    relationship: string | null;
    expiresAt: string;
    documentCount: number;
  };
}


