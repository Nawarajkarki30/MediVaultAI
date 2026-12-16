// frontend/src/types/family.ts
// MediVault AI — Screen 03: Patient Family Sharing Overview Types
// Strict TypeScript definitions for family sharing grants, invitations, activity, and UI states.

export type FamilySharingTabId = 'shared' | 'pending' | 'requests' | 'history';

export type SharingPermission = 'view_only' | 'view_and_download';

export type MemberStatus = 'active' | 'pending' | 'revoked';

export interface SharedDocumentItem {
  id: string;
  title: string;
  category: string;
  sharedDate: string;
}

export interface SharedMember {
  id: string;
  name: string;
  email: string;
  relationship: string;
  initials: string;
  avatarBg: string;
  avatarUrl?: string;
  sharedDocumentsCount: number;
  permissions: SharingPermission;
  status: MemberStatus;
  documents?: SharedDocumentItem[];
  joinedDate: string;
  lastActive?: string;
}

export interface PendingInvitation {
  id: string;
  name: string;
  email: string;
  relationship: string;
  sharedDocumentsCount: number;
  permissions: SharingPermission;
  invitedAt: string;
  expiresIn: string;
  status: 'pending';
}

export interface AccessRequest {
  id: string;
  requesterName: string;
  requesterEmail: string;
  relationship: string;
  documentTitle: string;
  requestedAt: string;
  note?: string;
  status: 'pending';
}

export interface SharingActivityItem {
  id: string;
  actorName: string;
  actionType: 'viewed' | 'downloaded' | 'granted' | 'revoked' | 'accepted';
  targetDocument: string;
  timestamp: string;
  dateFormatted: string;
}

export interface PrivacyPrinciple {
  id: string;
  title: string;
  description: string;
  iconName: 'shield' | 'lock' | 'users';
}

export interface HowItWorksStep {
  stepNumber: number;
  title: string;
  description: string;
}

