# MEDIVAULT AI — SCREEN 04 DATA & API SPECIFICATION
## Patient Family Sharing Data Models, Prisma Schema & REST API Contract

**Document Version:** 2.0.0 (Post-Approval Refinement)  
**Phase:** Phase 3 — Screen 04 (Data Architecture & API Design)  
**Date:** November 2, 2026  
**Status:** APPROVED DESIGN — SPECIFICATION HARDENED PRIOR TO IMPLEMENTATION  
**Classification:** Final-Year University Project (FYP) Engineering & API Contract  

---

## 1. Refined Prisma Schema Extension

The following Prisma models extend `database/prisma/schema.prisma` without modifying existing core user or vault tables. Foreign keys cleanly link to existing `User` and `MedicalDocument` models with strict cascade and unique constraints for idempotent execution.

```prisma
// ============================================================================
// Phase 3: Patient Family Sharing & Access Control Models
// ============================================================================

/// Granular permission level granted to a family member.
enum SharingPermissionLevel {
  VIEW_ONLY          // In-browser preview & structured summary only; raw download is prohibited
  VIEW_AND_DOWNLOAD  // In-browser preview and decrypted file attachment download permitted
}

/// Status lifecycle for an outstanding family invitation.
enum SharingInvitationStatus {
  PENDING    // Token generated, awaiting recipient acceptance (ZERO access granted)
  ACCEPTED   // Token successfully redeemed by verified recipient
  CANCELLED  // Cancelled by patient prior to acceptance
  EXPIRED    // 7-day token validity window lapsed
  REVOKED    // Revoked after creation
}

/// Status lifecycle for an active family sharing grant.
enum SharingGrantStatus {
  ACTIVE   // Valid access active and within expiration window
  REVOKED  // Explicitly terminated by the patient (denies all future & in-progress transfers)
  EXPIRED  // Expiration timestamp has lapsed
}

/// Granular audit event classifications for family sharing actions.
enum SharingAuditEventType {
  INVITATION_CREATED
  INVITATION_CANCELLED
  INVITATION_EXPIRED
  INVITATION_ACCEPTED
  GRANT_ACTIVATED
  PERMISSIONS_UPDATED
  GRANT_REVOKED
  DOCUMENT_ACCESSED
}

/// Secure invitation record dispatched by a patient.
/// Note: Pending status ONLY. Zero active grants exist until accepted.
model FamilySharingInvitation {
  id                String                  @id @default(uuid())
  patientId         String                  // ID of patient issuing the invitation
  recipientEmail    String                  // Intended recipient's verified email address (case-insensitive)
  relationship      String?                 // Informational kinship label (e.g. "Mother")
  invitationNote    String?                 // Privacy-safe personal note (max 250 chars)
  tokenHash         String                  @unique // SHA-256 hash of high-entropy 256-bit token
  status            SharingInvitationStatus @default(PENDING)
  permissionLevel   SharingPermissionLevel  @default(VIEW_ONLY)
  tokenExpiresAt    DateTime                // Invitation link expiration (STRICTLY 7 DAYS)
  grantDurationDays Int                     @default(30) // Requested access duration upon acceptance
  acceptedAt        DateTime?
  acceptedByUserId  String?                 // Linked User ID upon successful acceptance
  createdAt         DateTime                @default(now())
  updatedAt         DateTime                @updatedAt

  // Relations
  patient           User                    @relation("PatientInvitations", fields: [patientId], references: [id], onDelete: Cascade)
  acceptedByUser    User?                   @relation("AcceptedInvitations", fields: [acceptedByUserId], references: [id], onDelete: SetNull)
  documents         FamilySharingInvitationDocument[]
  grant             FamilySharingGrant?

  @@index([patientId])
  @@index([recipientEmail])
  @@index([tokenHash])
  @@index([status])
  @@index([tokenExpiresAt])
  @@map("family_sharing_invitations")
}

/// Document IDs bound to an invitation before acceptance.
model FamilySharingInvitationDocument {
  id           String                  @id @default(uuid())
  invitationId String
  documentId   String
  createdAt    DateTime                @default(now())

  invitation   FamilySharingInvitation @relation(fields: [invitationId], references: [id], onDelete: Cascade)
  document     MedicalDocument         @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@unique([invitationId, documentId])
  @@index([invitationId])
  @@index([documentId])
  @@map("family_sharing_invitation_documents")
}

/// Active access authorization between patient and verified family member.
/// Created ONLY after explicit authenticated acceptance of an invitation.
model FamilySharingGrant {
  id              String                 @id @default(uuid())
  patientId       String                 // Patient granting access
  recipientUserId String                 // Verified user receiving access
  invitationId    String                 @unique // Originating invitation
  status          SharingGrantStatus     @default(ACTIVE)
  permissionLevel SharingPermissionLevel @default(VIEW_ONLY)
  relationship    String?                // Copied from invitation
  expiresAt       DateTime               // Access expiration timestamp (acceptedAt + grantDurationDays)
  revokedAt       DateTime?              // Timestamp if revoked early
  revokedReason   String?                // Optional reason for audit log
  createdAt       DateTime               @default(now())
  updatedAt       DateTime               @updatedAt

  // Relations
  patient         User                   @relation("PatientGrants", fields: [patientId], references: [id], onDelete: Cascade)
  recipientUser   User                   @relation("RecipientGrants", fields: [recipientUserId], references: [id], onDelete: Cascade)
  invitation      FamilySharingInvitation @relation(fields: [invitationId], references: [id], onDelete: Restrict)
  documents       FamilySharingDocumentGrant[]
  auditLogs       FamilySharingAuditLog[]

  @@unique([patientId, recipientUserId])
  @@index([patientId])
  @@index([recipientUserId])
  @@index([status])
  @@index([expiresAt])
  @@map("family_sharing_grants")
}

/// Specific medical documents authorized under an active grant.
model FamilySharingDocumentGrant {
  id         String             @id @default(uuid())
  grantId    String
  documentId String
  createdAt  DateTime           @default(now())

  grant      FamilySharingGrant @relation(fields: [grantId], references: [id], onDelete: Cascade)
  document   MedicalDocument    @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@unique([grantId, documentId])
  @@index([grantId])
  @@index([documentId])
  @@map("family_sharing_document_grants")
}

/// Cryptographically chained tamper-evident audit log for sharing operations.
/// Zero plaintext medical content, raw tokens, or encryption keys.
model FamilySharingAuditLog {
  id             String                @id @default(uuid())
  grantId        String?
  invitationId   String?
  patientId      String
  actorUserId    String
  action         SharingAuditEventType
  documentId     String?
  ipAddress      String?
  userAgent      String?
  details        String?               // Safe structured JSON or notes (NO PHI or secrets)
  sequenceNumber Int                   // Monotonically increasing sequence per patient
  previousHash   String?               // SHA-256 hash of previous audit record in chain
  recordHash     String                // SHA-256(sequenceNumber + previousHash + patientId + actorUserId + action + timestamp + details)
  timestamp      DateTime              @default(now())

  grant          FamilySharingGrant?   @relation(fields: [grantId], references: [id], onDelete: SetNull)

  @@index([patientId])
  @@index([actorUserId])
  @@index([grantId])
  @@index([invitationId])
  @@index([action])
  @@index([timestamp])
  @@map("family_sharing_audit_logs")
}
```

---

## 2. RESTful API Endpoint Contract & Mandatory Security Checks

All endpoints require active session authentication via HTTP-only cookie (`medivault_session`) and CSRF validation headers (`x-csrf-token`), unless explicitly marked public.

### 2.1 `GET /api/v1/patient/sharing/documents`
Retrieves the list of patient-owned, active medical documents available for sharing selection in Step 1.

- **Security:** Authenticated patient only. Scoped strictly to `ownerId === session.userId && status === 'ACTIVE' && deletedAt === null`.
- **Query Parameters:**
  - `search` (optional string): Filters document title, notes, or facility.
  - `category` (optional enum): `LABORATORY_REPORT`, `PRESCRIPTION`, `IMAGING_REPORT`, `DISCHARGE_SUMMARY`, `CONSULTATION_NOTE`, `OTHER`.
  - `page` (default: 1), `limit` (default: 20).
- **Data Minimization Rule:** Response includes only structural metadata (document title, date, category, size, format). Decrypted lab analytes, numerical values, or doctor consultation notes are strictly omitted.

---

### 2.2 `POST /api/v1/patient/sharing/invitations`
Dispatches a new family sharing invitation with the selected documents and permissions.

- **Security Guards:**
  - Authenticated patient session required.
  - Rate limited to maximum 5 invitations per patient per 24 hours.
  - Recipient email cannot equal current patient email (`SHARING_SELF_INVITATION_FORBIDDEN`).
  - All `documentIds` must be owned by the patient and not soft-deleted.
- **Zod Request Validation Schema:**
  ```typescript
  import { z } from 'zod';

  export const createInvitationSchema = z.object({
    recipientEmail: z.string().trim().email("Please enter a valid email address.").max(120),
    relationship: z.string().trim().max(50).optional().nullable(),
    invitationNote: z.string().trim().max(250, "Note must be under 250 characters.").optional().nullable(),
    documentIds: z.array(z.string().uuid("Invalid document ID format.")).min(1, "Select at least one document."),
    permissionLevel: z.enum(['VIEW_ONLY', 'VIEW_AND_DOWNLOAD']),
    grantDurationDays: z.number().int().min(1).max(365).default(30),
    patientConsent: z.literal(true, {
      errorMap: () => ({ message: "You must confirm patient authorization to proceed." })
    })
  });
  ```
- **Execution & Storage Semantics:**
  - Status is set strictly to **`PENDING`**.
  - `tokenExpiresAt` is set to **`now + 7 days`**.
  - `grantDurationDays` is saved for deferred application upon acceptance.
  - **Zero rows are inserted into `FamilySharingGrant` or `FamilySharingDocumentGrant`.**
  - High-entropy 256-bit token generated and hashed with SHA-256 before storage.
  - Returns `201 Created` with anti-enumeration normalized response.

---

### 2.3 `POST /api/v1/sharing/accept` (Public / Authenticated Gate)
Redeems an invitation token and activates the document sharing grant.

- **Request Body:**
  ```json
  {
    "token": "mvt_inv_9f83a2c4e1b789d20c5417ab...",
    "confirmConsent": true
  }
  ```
- **Strict Verification Sequence:**
  1. Hashing: `tokenHash = SHA256(token)`.
  2. Query `FamilySharingInvitation` where `tokenHash === queryHash`.
  3. Validate `status === 'PENDING'` and `tokenExpiresAt > NOW()`. If lapsed, returns `400 Bad Request` (`SHARING_TOKEN_INVALID_OR_EXPIRED`). If already accepted, returns `409 Conflict` (`SHARING_TOKEN_ALREADY_REDEEMED`).
  4. Authentication & Identity Binding:
     - If unauthenticated, returns `401 Unauthorized` with redirect directive.
     - If authenticated, enforces `req.user.email.toLowerCase() === invitation.recipientEmail.toLowerCase()`. If mismatched, returns `403 Forbidden` (`SHARING_EMAIL_MISMATCH`).
  5. Atomically within `prisma.$transaction`:
     - Updates invitation: `status = 'ACCEPTED'`, `acceptedAt = NOW()`, `acceptedByUserId = req.user.id`.
     - Calculates `grantExpiresAt = NOW() + invitation.grantDurationDays * 86400 * 1000`.
     - Upserts `FamilySharingGrant` (`status = 'ACTIVE'`, `expiresAt = grantExpiresAt`).
     - Copies document IDs into `FamilySharingDocumentGrant`.
     - Inserts `FamilySharingAuditLog` (`INVITATION_ACCEPTED`).

---

### 2.4 Document Access Endpoints & 6-Point Authorization Guard

All document retrieval requests execute the **Mandatory 6-Point Authorization Check**:
1. `session.userId === grant.recipientUserId`
2. `documentId in grant.documents`
3. Requested action permitted by `grant.permissionLevel`
4. `grant.expiresAt > NOW()`
5. `grant.status === 'ACTIVE' && grant.revokedAt === null`
6. `document.ownerId === grant.patientId && document.status === 'ACTIVE' && document.deletedAt === null`

#### 2.4.1 `GET /api/v1/sharing/documents/:documentId/metadata` (View Only & View & Download)
- Returns structured clinical metadata, laboratory test items, and patient notes.
- Zero raw PDF bytes transferred.

#### 2.4.2 `GET /api/v1/sharing/documents/:documentId/download` (View & Download Only)
- **Gate Check 3 Enforced:** If `grant.permissionLevel === 'VIEW_ONLY'`, immediately returns `403 Forbidden` (`SHARING_PERMISSION_DENIED`).
- **Preserved Attachment Policy:**
  - Content-Type: `application/pdf` (or `image/png`)
  - Content-Disposition: `attachment; filename="MediVault_Report_<sanitized>.pdf"`
  - Cache-Control: `no-store, no-cache, must-revalidate, private`
- **In-Progress Abort Support:** If the grant is revoked during streaming, the socket is destroyed (`res.destroy()`) and decryption halted.
- **Audit Logging:** Inserts `FamilySharingAuditLog` (`DOCUMENT_DOWNLOADED`) with bytes transferred.

---

## 3. Comprehensive Error Code Dictionary

| Error Code | HTTP Status | User-Facing Description |
| :--- | :--- | :--- |
| `SHARING_INVALID_EMAIL` | 400 | Please enter a valid email address. |
| `SHARING_SELF_INVITATION_FORBIDDEN` | 400 | You cannot send a sharing invitation to your own email address. |
| `SHARING_NO_DOCUMENTS_SELECTED` | 400 | Please select at least one document to share. |
| `SHARING_UNAUTHORIZED_DOCUMENTS` | 403 | One or more selected documents do not belong to your Health Vault. |
| `SHARING_DUPLICATE_INVITATION` | 409 | A pending invitation already exists for this email address. |
| `SHARING_RATE_LIMIT_EXCEEDED` | 429 | You have reached the maximum number of invitations allowed today (5). Please try again tomorrow. |
| `SHARING_TOKEN_INVALID_OR_EXPIRED` | 400 | This invitation link is invalid or has expired (7-day window lapsed). |
| `SHARING_TOKEN_ALREADY_REDEEMED` | 409 | This invitation token has already been redeemed. |
| `SHARING_EMAIL_MISMATCH` | 403 | You are logged in with an email that does not match this invitation. |
| `SHARING_PERMISSION_DENIED` | 403 | You do not have permission to download this document (View Only grant). |
| `SHARING_GRANT_EXPIRED` | 403 | Document access under this sharing grant has expired. |
| `SHARING_GRANT_REVOKED` | 403 | Document access under this sharing grant has been revoked by the patient. |
| `SHARING_DOCUMENT_UNAVAILABLE` | 404 | This document is no longer available in the patient's Health Vault. |
