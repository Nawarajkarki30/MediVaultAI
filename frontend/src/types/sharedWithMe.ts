// frontend/src/types/sharedWithMe.ts
// MediVault AI — Screen 06: Recipient Shared Documents Workspace Types

export type SharedPermissionLevel = 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';
export type SharedAccessStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED';

export interface NextPermissionTransition {
  transitionTo: 'VIEW_ONLY' | 'EXPIRED';
  transitionAt: string;
}

export interface SharedDocumentItem {
  documentId: string;
  title: string;
  originalFileName: string;
  mimeType: string;
  category: string;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
  patientId: string;
  patientName: string;
  relationship: string | null;
  effectivePermission: SharedPermissionLevel;
  effectiveStatus: SharedAccessStatus;
  metadataExpiresAt: string;
  downloadExpiresAt: string | null;
  nextPermissionTransition: NextPermissionTransition | null;
  canDownload: boolean;
  authorizingGrantId: string;
  downloadGrantId: string | null;
  isUnavailable?: boolean;
  grantsCount: number;
}

export interface SharedDocumentsSummary {
  totalAccessibleDocuments: number;
  totalSharingMembers: number;
  accessTypesCount: {
    viewOnly: number;
    viewAndDownload: number;
  };
  earliestExpiresAt: string | null;
  earliestExpiryDays: number | null;
}

export interface SharingMemberFacet {
  patientId: string;
  patientName: string;
  documentCount: number;
}

export interface CategoryFacet {
  category: string;
  count: number;
}

export interface SharedDocumentsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SharedDocumentsResponse {
  success: boolean;
  summary: SharedDocumentsSummary;
  sharingMembers: SharingMemberFacet[];
  categories: CategoryFacet[];
  documents: SharedDocumentItem[];
  pagination: SharedDocumentsPagination;
}

export interface SharedDocumentsFilterState {
  search: string;
  sharingMemberId?: string;
  permission?: SharedPermissionLevel;
  status: SharedAccessStatus | 'ALL';
  category: string;
  sortBy: 'newest' | 'oldest' | 'title' | 'expiry';
  sortOrder: 'asc' | 'desc';
  page: number;
  limit: number;
}

export interface SharedDocumentDetailMetadata {
  id: string;
  title: string;
  originalFileName: string;
  mimeType: string;
  category: string;
  fileSize: number;
  documentDate: string | null;
  createdAt: string;
  permissionLevel: SharedPermissionLevel;
  grantExpiresAt: string;
  patientName?: string;
  grantId: string;
  relationship?: string | null;
  effectivePermission?: SharedPermissionLevel;
  effectiveStatus?: SharedAccessStatus;
  canDownload?: boolean;
  metadataExpiresAt?: string;
  downloadExpiresAt?: string | null;
  nextPermissionTransition?: NextPermissionTransition | null;
  restrictions?: {
    viewOnlyBlocksDownload: boolean;
    viewOnlyDoesNotPreventScreenshots: boolean;
    revocationCannotRecallDownloadedFiles: boolean;
    patientCanRevokeAnytime: boolean;
  };
}

export type DownloadStatusState =
  | 'idle'
  | 'preparing'
  | 'initiated'
  | 'permission_denied'
  | 'expired'
  | 'revoked'
  | 'unavailable'
  | 'network_error'
  | 'server_error';

export type DetailAuthorizationLossReason =
  | 'expired'
  | 'revoked'
  | 'unavailable'
  | 'session_expired';


