// backend/src/types/familySharing.ts
// MediVault AI — Family Sharing Types, DTOs & Validation Schemas

import { z } from 'zod';
import {
  SharingPermissionLevel,
  SharingInvitationStatus,
  SharingGrantStatus,
  SharingAuditEventType,
  DocumentCategory,
} from '@medivault/database';

export const createInvitationSchema = z.object({
  recipientEmail: z
    .string({ required_error: 'Recipient email is required.' })
    .trim()
    .email('Please enter a valid email address.')
    .max(120, 'Email must not exceed 120 characters.'),
  relationship: z.string().trim().max(50, 'Relationship label must not exceed 50 characters.').optional().nullable(),
  invitationNote: z.string().trim().max(250, 'Note must be under 250 characters.').optional().nullable(),
  documentIds: z
    .array(z.string().uuid('Invalid document ID format.'), {
      required_error: 'Select at least one document.',
    })
    .min(1, 'Select at least one document.')
    .max(20, 'You can share up to 20 documents per invitation.'),
  permissionLevel: z.nativeEnum(SharingPermissionLevel).default(SharingPermissionLevel.VIEW_ONLY),
  grantDurationDays: z.coerce.number().int().min(1, 'Duration must be at least 1 day.').max(365, 'Duration cannot exceed 365 days.').default(30),
  patientConsent: z
    .literal(true, {
      errorMap: () => ({ message: 'You must confirm patient authorization to proceed.' }),
    })
    .optional()
    .default(true),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export const acceptInvitationSchema = z.object({
  token: z.string({ required_error: 'Invitation token is required.' }).trim().min(10, 'Invalid invitation token format.'),
  confirmConsent: z.boolean().optional().default(true),
});

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;

export const reviewInvitationSchema = z.object({
  token: z.string({ required_error: 'Invitation token is required.' }).trim().min(10, 'Invalid invitation token format.'),
});

export type ReviewInvitationInput = z.infer<typeof reviewInvitationSchema>;

export const declineInvitationSchema = z.object({
  token: z.string({ required_error: 'Invitation token is required.' }).trim().min(10, 'Invalid invitation token format.'),
  reason: z.string().trim().max(250, 'Reason must not exceed 250 characters.').optional().nullable(),
});

export type DeclineInvitationInput = z.infer<typeof declineInvitationSchema>;

export const revokeGrantSchema = z.object({
  reason: z.string().trim().max(250, 'Reason must not exceed 250 characters.').optional().nullable(),
});

export type RevokeGrantInput = z.infer<typeof revokeGrantSchema>;

export const updateGrantSchema = z
  .object({
    permissionLevel: z.nativeEnum(SharingPermissionLevel).optional(),
    expiresAt: z
      .string()
      .datetime({ message: 'expiresAt must be a valid ISO-8601 datetime string.' })
      .optional(),
    extendDays: z.coerce
      .number()
      .int()
      .min(1, 'extendDays must be at least 1 day.')
      .max(365, 'extendDays cannot exceed 365 days.')
      .optional(),
    confirmExpansion: z.boolean().optional(),
    reason: z
      .string()
      .trim()
      .max(250, 'Reason must not exceed 250 characters.')
      .optional()
      .nullable(),
  })
  .strict()
  .refine(
    (data) =>
      data.permissionLevel !== undefined ||
      data.expiresAt !== undefined ||
      data.extendDays !== undefined,
    {
      message:
        'At least one modification field (permissionLevel, expiresAt, or extendDays) must be provided.',
    }
  );

export type UpdateGrantInput = z.infer<typeof updateGrantSchema>;

export const listPatientGrantsQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'EXPIRED', 'REVOKED', 'ALL']).default('ALL'),
  recipientUserId: z.string().uuid('Invalid recipient user ID format.').optional(),
  search: z.string().trim().max(100, 'Search query must not exceed 100 characters.').optional(),
  page: z.coerce.number().int().min(1, 'Page must be at least 1.').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1.')
    .max(50, 'Limit cannot exceed 50.')
    .default(20),
});

export type ListPatientGrantsQueryInput = z.infer<typeof listPatientGrantsQuerySchema>;

export const listPatientInvitationsQuerySchema = z.object({
  status: z
    .enum(['PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'EXPIRED', 'REVOKED', 'ALL'])
    .default('ALL'),
  search: z.string().trim().max(100, 'Search query must not exceed 100 characters.').optional(),
  page: z.coerce.number().int().min(1, 'Page must be at least 1.').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1.')
    .max(50, 'Limit cannot exceed 50.')
    .default(20),
});

export type ListPatientInvitationsQueryInput = z.infer<typeof listPatientInvitationsQuerySchema>;

export const listSharingHistoryQuerySchema = z.object({
  action: z.nativeEnum(SharingAuditEventType).or(z.literal('ALL')).default('ALL'),
  grantId: z.string().uuid('Invalid grant ID format.').optional(),
  invitationId: z.string().uuid('Invalid invitation ID format.').optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1, 'Page must be at least 1.').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1.')
    .max(50, 'Limit cannot exceed 50.')
    .default(20),
});

export type ListSharingHistoryQueryInput = z.infer<typeof listSharingHistoryQuerySchema>;

export interface GrantSharedDocumentDTO {
  id: string;
  title: string;
  originalFileName: string;
  category: DocumentCategory;
  mimeType: string;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
}

export type PatientGrantAvailableAction =
  | 'VIEW_ACCESS'
  | 'UPDATE_PERMISSION'
  | 'UPDATE_EXPIRATION'
  | 'REVOKE_GRANT';

export type PatientInvitationAvailableAction = 'CANCEL_INVITATION' | 'RESEND_INVITATION';

export interface InvitationDTO {
  id: string;
  recipientName?: string | null;
  recipientEmail: string;
  relationship: string | null;
  invitationNote: string | null;
  status: SharingInvitationStatus;
  persistedStatus?: SharingInvitationStatus;
  effectiveStatus?: SharingInvitationStatus;
  isActiveAccess?: boolean;
  permissionLevel: SharingPermissionLevel;
  tokenExpiresAt: string;
  grantDurationDays: number;
  acceptedAt?: string | null;
  declinedAt?: string | null;
  declineReason?: string | null;
  documentCount: number;
  documentIds?: string[];
  documents?: GrantSharedDocumentDTO[];
  availableActions?: PatientInvitationAvailableAction[];
  createdAt: string;
  updatedAt: string;
}

export interface GrantDTO {
  id: string;
  patientId: string;
  patientName?: string;
  recipientUserId: string;
  recipientName?: string;
  recipientEmail?: string;
  invitationId: string;
  status: SharingGrantStatus;
  persistedStatus?: SharingGrantStatus;
  effectiveStatus?: SharingGrantStatus;
  isCurrentlyActive?: boolean;
  permissionLevel: SharingPermissionLevel;
  relationship: string | null;
  expiresAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
  createdAt: string;
  updatedAt?: string;
  documentCount: number;
  documentIds?: string[];
  documents?: GrantSharedDocumentDTO[];
  availableActions?: PatientGrantAvailableAction[];
  actions?: {
    targetGrantId: string;
    canRevoke: boolean;
    canUpdatePermission: boolean;
    canUpdateExpiration: boolean;
  };
}

export interface PatientRecipientSharingGroupDTO {
  recipientUserId: string;
  recipientName: string;
  recipientEmail: string;
  relationship: string | null;
  activeGrantsCount: number;
  totalGrantsCount: number;
  grants: GrantDTO[];
}

export interface PatientGrantsResponseDTO {
  success: boolean;
  grants: GrantDTO[];
  recipients: PatientRecipientSharingGroupDTO[];
  summary: {
    totalGrants: number;
    activeGrantsCount: number;
    expiredGrantsCount: number;
    revokedGrantsCount: number;
    activeRecipientsCount: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PatientInvitationsResponseDTO {
  success: boolean;
  invitations: InvitationDTO[];
  summary: {
    totalInvitations: number;
    pendingCount: number;
    acceptedCount: number;
    declinedCount: number;
    cancelledCount: number;
    expiredCount: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SharingHistoryEventDTO {
  id: string;
  sequenceNumber: number;
  action: SharingAuditEventType;
  eventSubtype: string | null;
  description: string;
  timestamp: string;
  actor: {
    id: string;
    displayName: string;
    role: 'PATIENT' | 'RECIPIENT';
  };
  grantId: string | null;
  invitationId: string | null;
  document: {
    id: string;
    title: string;
    category: DocumentCategory;
  } | null;
  metadata: Record<string, string | number | boolean | null>;
}

export interface PatientSharingHistoryResponseDTO {
  success: boolean;
  events: SharingHistoryEventDTO[];
  chainIntegrity: {
    verified: boolean;
    totalPatientEvents: number;
    verificationNote: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SharedDocumentMetadataDTO {
  id: string;
  title: string;
  originalFileName: string;
  mimeType: string;
  category: DocumentCategory;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
  permissionLevel: SharingPermissionLevel;
  grantExpiresAt: string;
  patientName?: string;
  grantId: string;
  relationship?: string | null;
  effectivePermission?: SharingPermissionLevel;
  effectiveStatus?: SharingGrantStatus;
  canDownload?: boolean;
  metadataExpiresAt?: string;
  downloadExpiresAt?: string | null;
  nextPermissionTransition?: {
    transitionTo: 'VIEW_ONLY' | 'EXPIRED';
    transitionAt: string;
  } | null;
  restrictions?: {
    viewOnlyBlocksDownload: boolean;
    viewOnlyDoesNotPreventScreenshots: boolean;
    revocationCannotRecallDownloadedFiles: boolean;
    patientCanRevokeAnytime: boolean;
  };
}

export interface SharableDocumentDTO {
  id: string;
  title: string;
  originalFileName: string;
  category: DocumentCategory;
  mimeType: string;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
}

export interface InvitationReviewDocumentDTO {
  id: string;
  title: string;
  originalFileName: string;
  category: DocumentCategory;
  mimeType: string;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
}

export interface InvitationReviewDTO {
  id: string;
  inviterName: string;
  recipientEmail: string;
  relationship: string | null;
  invitationNote: string | null;
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  tokenExpiresAt: string;
  status: SharingInvitationStatus;
  documents: InvitationReviewDocumentDTO[];
  restrictions: {
    viewOnlyDoesNotPreventScreenshots: boolean;
    revocationCannotRecallDownloadedFiles: boolean;
    patientCanRevokeAnytime: boolean;
  };
}

// ============================================================================
// Screen 06: Recipient Shared Documents Workspace Types & Schemas
// ============================================================================

export const listSharedDocumentsQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'EXPIRED', 'REVOKED', 'ALL']).default('ACTIVE'),
  category: z.nativeEnum(DocumentCategory).or(z.literal('ALL')).default('ALL'),
  sharingMemberId: z.string().uuid('Invalid patient ID format.').optional(),
  permission: z.nativeEnum(SharingPermissionLevel).optional(),
  search: z.string().trim().max(100, 'Search query must not exceed 100 characters.').optional(),
  sortBy: z.enum(['newest', 'oldest', 'title', 'expiry']).default('newest'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1, 'Page must be at least 1.').default(1),
  limit: z.coerce.number().int().min(1, 'Limit must be at least 1.').max(50, 'Limit cannot exceed 50.').default(20),
});

export type ListSharedDocumentsQueryInput = z.infer<typeof listSharedDocumentsQuerySchema>;

export interface SharedDocumentItemDTO {
  documentId: string;
  title: string;
  originalFileName: string;
  mimeType: string;
  category: DocumentCategory;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
  patientId: string;
  patientName: string;
  relationship: string | null;
  effectivePermission: SharingPermissionLevel;
  effectiveStatus: SharingGrantStatus;
  metadataExpiresAt: string;
  downloadExpiresAt: string | null;
  nextPermissionTransition: {
    transitionTo: 'VIEW_ONLY' | 'EXPIRED';
    transitionAt: string;
  } | null;
  canDownload: boolean;
  authorizingGrantId: string;
  downloadGrantId: string | null;
  isUnavailable?: boolean;
  grantsCount: number;
}

export interface SharedDocumentsSummaryDTO {
  totalAccessibleDocuments: number;
  totalSharingMembers: number;
  accessTypesCount: {
    viewOnly: number;
    viewAndDownload: number;
  };
  earliestExpiresAt: string | null;
  earliestExpiryDays: number | null;
}

export interface SharedDocumentsResponseDTO {
  success: boolean;
  summary: SharedDocumentsSummaryDTO;
  sharingMembers: Array<{
    patientId: string;
    patientName: string;
    documentCount: number;
  }>;
  categories: Array<{
    category: DocumentCategory;
    count: number;
  }>;
  documents: SharedDocumentItemDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}


