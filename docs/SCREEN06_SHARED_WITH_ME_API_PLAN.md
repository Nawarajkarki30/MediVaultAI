# MEDIVAULT AI — SCREEN 06: API & DATA ARCHITECTURE PLAN
## Recipient Shared Documents Workspace ("Shared With Me")
### Document Version: 1.0.0 | Milestone: Phase 3 Family Sharing

---

## 1. Existing Backend Endpoints vs. Screen 06 Requirements

| Existing Endpoint | Method | Current Capability | Limitations for Screen 06 | Recommended Action |
| :--- | :---: | :--- | :--- | :--- |
| `/api/v1/sharing/shared-with-me` | `GET` | Returns `GrantDTO[]` with `documentIds: string[]`. | Returns zero document titles, categories, or file sizes. Hardcodes `status: ACTIVE` and `expiresAt: { gt: now }`. | Retain for backwards compatibility; add dedicated document list endpoint. |
| `/api/v1/sharing/documents/:id/metadata` | `GET` | Returns single document safe metadata. Enforces 6-point gateway. | Fetches only 1 document at a time (N+1 bottleneck if called in loop). Doesn't resolve multi-grant precedence gracefully. | Harden `verifyFamilyDocumentAccess` to resolve multi-grant precedence. |
| `/api/v1/sharing/documents/:id/download` | `GET` | Streams decrypted attachment if `VIEW_AND_DOWNLOAD`. | `findFirst` can match a revoked/view-only grant before an active view-and-download grant. | **RESOLVED:** Hardened `verifyFamilyDocumentAccess` query to prioritize active `VIEW_AND_DOWNLOAD` grants with furthest expiration. |
| `/api/v1/sharing/shared-documents` | `GET` | Bulk listing of shared documents with metadata, metrics, and multi-grant resolution. | Previously missing. | **IMPLEMENTED & VERIFIED:** Implemented in Checkpoint 2 (20/20 tests passing). |

---

## 2. Proposed Endpoint: `GET /api/v1/sharing/shared-documents`

### Purpose:
Provides a high-performance, deduplicated, server-authorized list of medical documents explicitly shared with the authenticated recipient, along with summary metrics, filter facets, and resolved permissions.

### Request Specification:
- **Route:** `GET /api/v1/sharing/shared-documents`
- **Authentication:** Required (`authenticate` session cookie middleware)
- **Email Verification:** Required (`req.user.emailVerified === true`)
- **Rate Limit:** Standard authenticated rate limit (100 req/min)

### Query Parameters (Optional):
```typescript
interface SharedDocumentsQueryParams {
  status?: 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'ALL'; // Default: 'ACTIVE'
  category?: DocumentCategory | 'ALL';              // Default: 'ALL'
  sharingMemberId?: string;                         // Specific patient UUID
  permission?: 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';  // Filter by permission
  search?: string;                                  // Case-insensitive title / file search
  sortBy?: 'newest' | 'oldest' | 'title' | 'expiry';// Default: 'newest'
  sortOrder?: 'asc' | 'desc';                       // Default: 'desc'
}
```

### Response Contract (200 OK):
```typescript
interface SharedDocumentsApiResponse {
  success: boolean;
  summary: {
    totalAccessibleDocuments: number;
    totalSharingMembers: number;
    accessTypesCount: {
      viewOnly: number;
      viewAndDownload: number;
    };
    earliestExpiresAt: string | null;  // ISO timestamp of earliest expiring active grant
    earliestExpiryDays: number | null; // Rounded whole days until earliest expiry
  };
  sharingMembers: Array<{
    patientId: string;
    patientName: string;
    documentCount: number;
  }>;
  categories: Array<{
    category: string;
    count: number;
  }>;
  documents: Array<SharedDocumentItemDTO>;
}

interface SharedDocumentItemDTO {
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
  effectivePermission: 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';
  effectiveStatus: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  expiresAt: string;        // Furthest expiration date among active authorizing grants
  expiryDaysRemaining: number;
  grantId: string;          // Authorizing grant ID for audit attribution
  canDownload: boolean;     // Shorthand: effectiveStatus === 'ACTIVE' && effectivePermission === 'VIEW_AND_DOWNLOAD'
  isUnavailable?: boolean;  // True if document soft-deleted by patient
  grantsCount: number;      // Total grants covering this document for this recipient
}
```

---

## 3. Hardening `verifyFamilyDocumentAccess` in Checkpoint 2

Currently, `familySharing.service.ts` uses:
```typescript
const grantDoc = await this.db.familySharingDocumentGrant.findFirst({
  where: {
    documentId,
    grant: { recipientUserId },
  },
  include: { grant: true, document: { include: { storageMetadata: true } } },
});
```

### Proposed Multi-Grant Hardened Query:
To correctly resolve multiple grants, the service will query all grants linking the recipient to the document:
```typescript
const grantDocs = await this.db.familySharingDocumentGrant.findMany({
  where: {
    documentId,
    grant: { recipientUserId },
  },
  include: {
    grant: true,
    document: { include: { storageMetadata: true } },
  },
  orderBy: [
    { grant: { status: 'asc' } },      // ACTIVE comes before EXPIRED/REVOKED
    { grant: { permissionLevel: 'desc' } }, // VIEW_AND_DOWNLOAD before VIEW_ONLY
    { grant: { expiresAt: 'desc' } },  // Longest duration first
  ],
});
```
The service will then evaluate:
1. Is there any active grant where `now < expiresAt` and `status === ACTIVE`?
2. If so, select the one satisfying `requiredLevel` (e.g. `VIEW_AND_DOWNLOAD` if downloading).
3. If only `VIEW_ONLY` exists and download is requested, throw 403 `SHARING_PERMISSION_DENIED`.
4. If only expired grants exist, throw 403 `SHARING_GRANT_EXPIRED`.
5. If only revoked grants exist, throw 403 `SHARING_GRANT_REVOKED`.

---

## 4. Error Code Specification

| HTTP Status | Error Code | Client Message | Trigger Condition |
| :---: | :--- | :--- | :--- |
| **401** | `AUTH_REQUIRED` | Authentication required to access shared documents. | Missing or invalid session cookie. |
| **403** | `AUTH_EMAIL_UNVERIFIED` | Email verification required to access shared records. | Recipient email not verified. |
| **403** | `SHARING_ACCESS_DENIED` | Unauthorized access to shared document workspace. | Identity mismatch or unauthorized access. |
| **403** | `SHARING_PERMISSION_DENIED` | You do not have permission to download this document (View Only grant). | Attempted download on `VIEW_ONLY` grant. |
| **403** | `SHARING_GRANT_EXPIRED` | Document access under this sharing grant has expired. | Attempted access on expired grant. |
| **403** | `SHARING_GRANT_REVOKED` | Document access under this sharing grant has been revoked by the patient. | Attempted access on revoked grant. |
| **404** | `SHARING_DOCUMENT_UNAVAILABLE` | This document is no longer available in the patient's Health Vault. | Document soft-deleted or removed. |
| **500** | `CRYPTO_INTEGRITY_FAILED` | Document integrity check failed. | Bitwise SHA-256 verification mismatch on decrypted buffer. |

---

## 5. Database Schema Evaluation & Non-Destructive Decision

### Schema Verdict: **ZERO NEW MIGRATIONS REQUIRED**
All necessary entities exist in PostgreSQL 16:
- `FamilySharingGrant`: stores `patientId`, `recipientUserId`, `permissionLevel`, `status`, `expiresAt`, `revokedAt`, `relationship`.
- `FamilySharingDocumentGrant`: stores `grantId`, `documentId`.
- `MedicalDocument`: stores `ownerId`, `title`, `category`, `fileSize`, `mimeType`, `deletedAt`, `status`.
- `FamilySharingAuditLog`: stores `patientId`, `actorUserId`, `grantId`, `documentId`, `action`, `recordHash`.

No columns or tables need to be added or modified. The entire Screen 06 capability is achieved via server-side service queries and authorization rules.

