// frontend/src/data/demoFamilySharing.ts
// MediVault AI — Screen 03: Patient Family Sharing Synthetic Fixtures
// Strictly synthetic demonstration data matching approved Screen 03 wireframe.
// Used for UI prototype evaluation and isolated from production patient data.

import {
  SharedMember,
  PendingInvitation,
  AccessRequest,
  SharingActivityItem,
  PrivacyPrinciple,
  HowItWorksStep,
} from '../types/family';

export const DEMO_SHARED_MEMBERS: SharedMember[] = [
  {
    id: 'fam-member-mother',
    name: 'Mother',
    email: 'mother@medivault.ai',
    relationship: 'Family',
    initials: 'MO',
    avatarBg: 'bg-amber-100 text-amber-800 border-amber-200',
    sharedDocumentsCount: 5,
    permissions: 'view_only',
    status: 'active',
    joinedDate: 'Oct 15, 2026',
    lastActive: 'Nov 2, 2026 • 3:14 PM',
    documents: [
      {
        id: 'doc-lft-01',
        title: 'Liver Function Panel (LFT)',
        category: 'LABORATORY_REPORT',
        sharedDate: 'Oct 15, 2026',
      },
      {
        id: 'doc-cbc-02',
        title: 'Complete Blood Count (CBC)',
        category: 'LABORATORY_REPORT',
        sharedDate: 'Oct 15, 2026',
      },
      {
        id: 'doc-lip-03',
        title: 'Lipid Profile Report',
        category: 'LABORATORY_REPORT',
        sharedDate: 'Oct 20, 2026',
      },
      {
        id: 'doc-thy-04',
        title: 'Thyroid Function Test (TSH)',
        category: 'LABORATORY_REPORT',
        sharedDate: 'Oct 22, 2026',
      },
      {
        id: 'doc-xry-05',
        title: 'Chest X-Ray PA View',
        category: 'IMAGING_REPORT',
        sharedDate: 'Oct 28, 2026',
      },
    ],
  },
  {
    id: 'fam-member-brother',
    name: 'Brother',
    email: 'brother@medivault.ai',
    relationship: 'Family',
    initials: 'BR',
    avatarBg: 'bg-blue-100 text-blue-800 border-blue-200',
    sharedDocumentsCount: 3,
    permissions: 'view_only',
    status: 'active',
    joinedDate: 'Oct 20, 2026',
    lastActive: 'Oct 30, 2026 • 7:48 PM',
    documents: [
      {
        id: 'doc-lft-01',
        title: 'Liver Function Panel (LFT)',
        category: 'LABORATORY_REPORT',
        sharedDate: 'Oct 20, 2026',
      },
      {
        id: 'doc-rx-06',
        title: 'Cardiology Prescription Note',
        category: 'PRESCRIPTION',
        sharedDate: 'Oct 25, 2026',
      },
      {
        id: 'doc-dis-07',
        title: 'Post-Surgery Discharge Summary',
        category: 'DISCHARGE_SUMMARY',
        sharedDate: 'Oct 29, 2026',
      },
    ],
  },
  {
    id: 'fam-member-sister',
    name: 'Sister',
    email: 'sister@medivault.ai',
    relationship: 'Family',
    initials: 'SI',
    avatarBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    sharedDocumentsCount: 2,
    permissions: 'view_and_download',
    status: 'active',
    joinedDate: 'Oct 25, 2026',
    lastActive: 'Oct 28, 2026 • 11:20 AM',
    documents: [
      {
        id: 'doc-dis-07',
        title: 'Post-Surgery Discharge Summary',
        category: 'DISCHARGE_SUMMARY',
        sharedDate: 'Oct 25, 2026',
      },
      {
        id: 'doc-lft-01',
        title: 'Liver Function Panel (LFT)',
        category: 'LABORATORY_REPORT',
        sharedDate: 'Oct 26, 2026',
      },
    ],
  },
];

export const DEMO_PENDING_INVITATIONS: PendingInvitation[] = [
  {
    id: 'inv-father-01',
    name: 'Father',
    email: 'father@medivault.ai',
    relationship: 'Family',
    sharedDocumentsCount: 2,
    permissions: 'view_only',
    invitedAt: 'Nov 1, 2026',
    expiresIn: 'in 6 days',
    status: 'pending',
  },
];

export const DEMO_ACCESS_REQUESTS: AccessRequest[] = [];

export const DEMO_RECENT_ACTIVITY: SharingActivityItem[] = [
  {
    id: 'act-01',
    actorName: 'Mother',
    actionType: 'viewed',
    targetDocument: 'Lab Report (LFT)',
    timestamp: '2026-11-02T15:14:00Z',
    dateFormatted: 'Nov 2, 2026 • 3:14 PM',
  },
  {
    id: 'act-02',
    actorName: 'Brother',
    actionType: 'downloaded',
    targetDocument: 'Prescription',
    timestamp: '2026-10-30T19:48:00Z',
    dateFormatted: 'Oct 30, 2026 • 7:48 PM',
  },
  {
    id: 'act-03',
    actorName: 'Sister',
    actionType: 'viewed',
    targetDocument: 'Discharge Summary',
    timestamp: '2026-10-28T11:20:00Z',
    dateFormatted: 'Oct 28, 2026 • 11:20 AM',
  },
  {
    id: 'act-04',
    actorName: 'Sister',
    actionType: 'granted',
    targetDocument: 'Discharge Summary',
    timestamp: '2026-10-28T10:00:00Z',
    dateFormatted: 'Oct 28, 2026 • 10:00 AM',
  },
  {
    id: 'act-05',
    actorName: 'Brother',
    actionType: 'accepted',
    targetDocument: '3 Shared Documents',
    timestamp: '2026-10-25T14:15:00Z',
    dateFormatted: 'Oct 25, 2026 • 2:15 PM',
  },
];

export const PRIVACY_PRINCIPLES: PrivacyPrinciple[] = [
  {
    id: 'your-control',
    title: 'Your Control',
    description: 'Choose exactly what to share.',
    iconName: 'shield',
  },
  {
    id: 'secure-sharing',
    title: 'Secure Sharing',
    description: 'Access is permission-controlled.',
    iconName: 'lock',
  },
  {
    id: 'trusted-access',
    title: 'Trusted Access',
    description: 'Family can view only what you allow.',
    iconName: 'users',
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: 1,
    title: 'Select documents',
    description: 'Choose specific reports to share.',
  },
  {
    stepNumber: 2,
    title: 'Invite a family member',
    description: 'Send a secure invitation via email or phone.',
  },
  {
    stepNumber: 3,
    title: 'Set permissions',
    description: 'Allow view only or view & download, with optional expiry.',
  },
  {
    stepNumber: 4,
    title: 'Review anytime',
    description: 'See shared members and revoke access if needed.',
  },
];

// Screen 04: Step 1 Sharable Documents Fixtures (Matches Approved Wireframe All: 8, Lab: 3, Imaging: 2, Presc: 1, Other: 2)
export const DEMO_SHARABLE_DOCUMENTS = [
  {
    id: 'demo-doc-01-lft',
    title: 'Lab Report (LFT)',
    originalFileName: 'LFT_Liver_Function_Test.pdf',
    category: 'LAB_REPORT' as const,
    mimeType: 'application/pdf',
    fileSize: 1258291, // 1.2 MB
    documentDate: '2026-10-28T00:00:00.000Z',
    createdAt: '2026-10-28T10:15:00.000Z',
    notes: 'Liver Function Test',
  },
  {
    id: 'demo-doc-02-xray',
    title: 'Chest X-Ray',
    originalFileName: 'Chest_XRay_PA.pdf',
    category: 'IMAGING' as const,
    mimeType: 'application/pdf',
    fileSize: 2936012, // 2.8 MB
    documentDate: '2026-10-20T00:00:00.000Z',
    createdAt: '2026-10-20T14:30:00.000Z',
    notes: 'Radiology',
  },
  {
    id: 'demo-doc-03-prescription',
    title: 'Prescription - Vitamin D',
    originalFileName: 'Prescription_VitD3_60k.pdf',
    category: 'PRESCRIPTION' as const,
    mimeType: 'application/pdf',
    fileSize: 419430, // 0.4 MB
    documentDate: '2026-10-15T00:00:00.000Z',
    createdAt: '2026-10-15T09:00:00.000Z',
    notes: 'Medication',
  },
  {
    id: 'demo-doc-04-discharge',
    title: 'Discharge Summary',
    originalFileName: 'Discharge_Summary_Kathmandu_Hospital.pdf',
    category: 'OTHER' as const,
    mimeType: 'application/pdf',
    fileSize: 1992294, // 1.9 MB
    documentDate: '2026-09-10T00:00:00.000Z',
    createdAt: '2026-09-10T16:45:00.000Z',
    notes: 'Hospital Record',
  },
  {
    id: 'demo-doc-05-cbc',
    title: 'Complete Blood Count (CBC)',
    originalFileName: 'CBC_Report_Pathology.pdf',
    category: 'LAB_REPORT' as const,
    mimeType: 'application/pdf',
    fileSize: 943718, // 0.9 MB
    documentDate: '2026-10-02T00:00:00.000Z',
    createdAt: '2026-10-02T11:20:00.000Z',
    notes: 'Hematology',
  },
  {
    id: 'demo-doc-06-mri',
    title: 'Brain MRI Scan',
    originalFileName: 'Brain_MRI_Axial_T2.pdf',
    category: 'IMAGING' as const,
    mimeType: 'application/pdf',
    fileSize: 5662310, // 5.4 MB
    documentDate: '2026-09-18T00:00:00.000Z',
    createdAt: '2026-09-18T08:00:00.000Z',
    notes: 'Neuro Imaging',
  },
  {
    id: 'demo-doc-07-vitals',
    title: 'Blood Pressure Log',
    originalFileName: 'BP_Tracking_Log_Monthly.pdf',
    category: 'OTHER' as const,
    mimeType: 'application/pdf',
    fileSize: 314572, // 0.3 MB
    documentDate: '2026-08-30T00:00:00.000Z',
    createdAt: '2026-08-30T17:10:00.000Z',
    notes: 'Cardiology',
  },
  {
    id: 'demo-doc-08-lipid',
    title: 'Lipid Profile Panel',
    originalFileName: 'Lipid_Profile_Fasting.pdf',
    category: 'LAB_REPORT' as const,
    mimeType: 'application/pdf',
    fileSize: 1153433, // 1.1 MB
    documentDate: '2026-08-14T00:00:00.000Z',
    createdAt: '2026-08-14T12:00:00.000Z',
    notes: 'Biochemistry',
  },
];

