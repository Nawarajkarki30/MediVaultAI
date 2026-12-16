# MediVault AI — Screen 05: Family Invitation Acceptance
## Security Architecture, Cryptographic Verification & Backend Readiness Specification

**Document Version:** 2.0.0  
**Status:** Approved for Implementation Readiness  
**Target Milestone:** Phase 3 — Screen 05 (Family Invitation Acceptance)  
**Author:** MediVault AI Application Security & Privacy Architecture Team  
**Date:** November 3, 2026  

---

## 1. Threat Model & Security Boundaries

Screen 05 handles external invitation redemption and document authorization. Unlike internal patient screens where users manage their own records, Screen 05 receives unauthenticated traffic from external links, bridges unauthenticated visitors to authenticated sessions, and issues cryptographic access grants across account boundaries.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              TRUST BOUNDARY ARCHITECTURE                               │
└────────────────────────────────────────────────────────────────────────────────────────┘

 [ UNTRUSTED PUBLIC ZONE ]            [ INTERMEDIATE AUTH GATE ]          [ ISOLATED VAULT ZONE ]
 Unauthenticated Visitor              Authenticated Recipient User        Encrypted Health Vault
           │                                    │                                    │
           │ 1. Clicks Invitation URL           │                                    │
           │    /family/invitation?token=...    │                                    │
           ├───────────────────────────────────►│                                    │
           │                                    │                                    │
           │ 2. SCREEN A: Authentication Gate   │                                    │
           │    ZERO PHI RETURNED               │                                    │
           │    Zero patient names or docs      │                                    │
           │◄───────────────────────────────────┤                                    │
           │                                    │                                    │
           │ 3. Sign In / Register              │                                    │
           │    Session established             │                                    │
           ├───────────────────────────────────►│                                    │
           │                                    │                                    │
           │                                    │ 4. Identity Binding Check          │
           │                                    │    session.email === recipientEmail│
           │                                    │    (403 if mismatch)               │
           │                                    ├───────────────────────────────────►│
           │                                    │                                    │
           │                                    │ 5. SCREEN B: Query Review Manifest │
           │                                    │    Safe metadata only              │
           │                                    │◄───────────────────────────────────┤
           │                                    │                                    │
           │                                    │ 6. Recipient Decides:              │
           │                                    │    ACCEPT (grants created) OR      │
           │                                    │    DECLINE (marked DECLINED)       │
           │                                    ├───────────────────────────────────►│
           │                                    │                                    │
           │                                    │ 7. Chained Audit Record Appended   │
           │                                    │    SHA-256 tamper-evident log      │
           │                                    │◄───────────────────────────────────┤
```

### 1.1 Threat Matrix & Mitigation Controls

| Threat Identifier | Attack Vector | Potential Impact | Enforced Architectural Defense |
| :--- | :--- | :--- | :--- |
| **THREAT-01: Metadata Harvesting / PHI Enumeration** | Attacker queries invitation tokens blindly or brute-forces token hashes to discover patient names, doctor identities, or document counts. | Severe privacy leak of patient identities and medical history. | **Zero-PHI Pre-Auth Boundary**: Unauthenticated requests to invitation endpoints return NO patient details, document titles, or medical categories. Only verified authenticated sessions matching the invitation can query metadata. |
| **THREAT-02: Identity Spoofing / Wrong Account Redemption** | User B intercepts or receives an invitation link intended for User A, signs into User B's account, and redeems the token. | Unauthorized cross-tenant document access. | **Strict Recipient Identity Binding**: Backend checks `session.user.email.toLowerCase() === invitation.recipientEmail.toLowerCase()`. Mismatched accounts receive a non-enumerating `403 Forbidden` (`SHARING_EMAIL_MISMATCH`). |
| **THREAT-03: Token Replay / Race Condition Attack** | Attacker or concurrent client sends multiple simultaneous `POST /accept` or `POST /decline` requests with the same token. | Duplicate grants, corrupt state transitions, desynchronized audit logs. | **Atomic State Transition with Optimistic Locking**: Transactions execute `updateMany` filtering on `status: PENDING`. Exactly one execution succeeds; subsequent or parallel attempts fail with `409 Conflict`. |
| **THREAT-04: Token Plaintext Leakage** | Raw invitation tokens stored in logs, server error traces, URL referrers, or database columns. | Token theft allowing session hijacking or unauthorized acceptance. | **SHA-256 Token Storage**: Database stores only the 64-character hex hash (`tokenHash`). Raw tokens exist solely in memory during verification and in transit over HTTPS. Tokens are masked in all audit logs. |
| **THREAT-05: In-Flight Access Revocation Bypass** | Recipient initiates a multi-megabyte document download moments before or during patient revocation. | Unauthorized retention of sensitive medical records after consent withdrawal. | **Verify-Before-Release Streaming Gate**: Document download endpoints re-verify grant status (`ACTIVE`) and expiration timestamp immediately prior to delivering decrypted file chunks. Revoked grants immediately terminate in-flight requests. |
| **THREAT-06: View-Only Exfiltration Claims** | Users assume `VIEW_ONLY` permission guarantees zero external duplication. | False sense of clinical privacy; legal misrepresentation. | **Software Boundary Disclosures**: Prominently disclose to both patient and recipient that software controls cannot prevent physical photography, external screen recordings, or memory dumps. |
| **THREAT-07: Premature Access Grant** | System provisions database grants upon invitation creation or link opening before acceptance. | Premature unauthorized access to confidential records. | **Strict Zero-Grant Invariant**: State remains `PENDING` until explicit recipient acceptance. Zero records exist in `FamilySharingGrant` or `FamilySharingDocumentGrant` prior to acceptance. |

---

## 2. Zero-PHI Pre-Auth Boundary & Anti-Enumeration Rules

To prevent PHI leakage through link sharing, public URL crawlers, or token enumeration attacks, Screen 05 strictly partitions information availability based on authentication and identity binding.

### 2.1 Information Exposure by Stage

| Data Field | Pre-Auth (Screen A) | Authenticated Mismatched User | Authenticated Verified Recipient (Screen B) | Post-Acceptance |
| :--- | :---: | :---: | :---: | :---: |
| MediVault AI Branding | YES | YES | YES | YES |
| Generic Invitation Title | YES | YES | YES | YES |
| Patient Name | **NO** | **NO** | YES | YES |
| Patient Email / Phone | **NO** | **NO** | **NO** | **NO** |
| Document Count | **NO** | **NO** | YES | YES |
| Document Titles / File Names | **NO** | **NO** | YES | YES |
| Document Categories | **NO** | **NO** | YES | YES |
| File Sizes | **NO** | **NO** | YES | YES |
| Document Decrypted Content | **NO** | **NO** | **NO** | Under Grant Only |
| Document Attachment Download | **NO** | **NO** | **NO** | If `VIEW_AND_DOWNLOAD` |
| Permission Level & Duration | **NO** | **NO** | YES | YES |
| Personal Invitation Note | **NO** | **NO** | YES (Sanitized) | YES |

---

## 3. Cryptographic Token Lifecycle & Verification

### 3.1 Token Generation & Hashing Properties
- **Entropy**: 256 bits generated via cryptographically secure pseudorandom number generator (`crypto.randomBytes(32)`).
- **Encoding**: 64-character lowercase hex string (`[0-9a-f]{64}`).
- **Database Storage**: SHA-256 digest (`crypto.createHash('sha256').update(rawToken).digest('hex')`).
- **Raw Token Storage**: Never written to database, never written to disk, never logged in Winston/Morgan loggers.

### 3.2 Dual Expiration Windows
The security model strictly separates token validity from access grant validity:

1. **Invitation Link Validity (Token Expiration)**:
   - Fixed at **7 days** (604,800 seconds) from dispatch.
   - If unredeemed within 7 days, status transitions to `EXPIRED` upon the next query or scheduled sweep.
   - Once expired, the token can never be redeemed.

2. **Access Grant Validity (Document Grant Duration)**:
   - Configurable by the patient during creation: **7, 30, 90, 365 days**, or custom date.
   - The clock begins **strictly at the moment of recipient acceptance** (`acceptedAt + grantDurationDays`).
   - If an invitation is accepted on day 6 of its 7-day token window with a 30-day grant duration, the recipient receives the full 30 days of access starting from acceptance.

---

## 4. Backend Capability Assessment & Missing Endpoints

An audit of the existing backend codebase (`backend/src/routes/familySharing.routes.ts`, `backend/src/services/familySharing.service.ts`, and `database/prisma/schema.prisma`) reveals that while core acceptance and download authorization exist, **two critical capabilities are missing** for Screen 05:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        BACKEND CAPABILITY STATUS MATRIX                                │
├──────────────────────────────────────┬────────────────┬────────────────────────────────┤
│ Feature / Capability                 │ Current Status │ Action Required for Screen 05  │
├──────────────────────────────────────┼────────────────┼────────────────────────────────┤
│ 1. POST /api/v1/sharing/accept       │ IMPLEMENTED    │ Fully verified in Checkpoint 5 │
│ 2. GET /api/v1/sharing/shared-with-me│ IMPLEMENTED    │ Fully verified in Checkpoint 5 │
│ 3. GET /documents/:id/metadata       │ IMPLEMENTED    │ Gate Check 3 (Metadata only)   │
│ 4. GET /documents/:id/download       │ IMPLEMENTED    │ Gate Check 3 (Attachment stream)│
│ 5. POST /api/v1/sharing/review       │ MISSING        │ MUST BE IMPLEMENTED            │
│ 6. POST /api/v1/sharing/decline      │ MISSING        │ MUST BE IMPLEMENTED            │
│ 7. Enum: DECLINED status             │ MISSING        │ Minimal Prisma Schema Update   │
│ 8. Enum: INVITATION_DECLINED audit   │ MISSING        │ Minimal Prisma Schema Update   │
└──────────────────────────────────────┴────────────────┴────────────────────────────────┘
```

### 4.1 Missing Capability 1: Invitation Review Endpoint (`POST /api/v1/sharing/review`)

#### Problem
Currently, the frontend cannot safely inspect an invitation before accepting it. `POST /api/v1/sharing/accept` immediately redeems the token and creates active grants. A recipient has a legal and clinical right under GDPR and HIPAA consent standards to **inspect what documents and permissions are being offered before consenting to receive them**.

#### Proposed Specification
- **Method & Route**: `POST /api/v1/sharing/review`
- **Authentication**: Required (`authenticate` middleware).
- **CSRF Protection**: Required (`csrfProtection` middleware).
- **Request Body**:
  ```json
  {
    "token": "64_char_hex_token_string"
  }
  ```
- **Backend Verification Logic**:
  1. Hash `token` using SHA-256.
  2. Query `FamilySharingInvitation` by `tokenHash` including `documents.document` and `patient`.
  3. Validate token exists and status is `PENDING`. If expired or cancelled, return specific error code.
  4. Validate `req.user.email.toLowerCase() === invitation.recipientEmail.toLowerCase()`. If mismatch, return `403 Forbidden` (`SHARING_EMAIL_MISMATCH`).
  5. Return safe preview payload:
  ```json
  {
    "success": true,
    "invitation": {
      "id": "uuid",
      "inviterName": "Suman Poudel",
      "relationship": "Mother",
      "invitationNote": "Here are my recent liver tests.",
      "permissionLevel": "VIEW_ONLY",
      "grantDurationDays": 30,
      "tokenExpiresAt": "2026-11-10T00:00:00.000Z",
      "documents": [
        {
          "id": "doc_uuid_1",
          "title": "Blood Test Report.pdf",
          "category": "LAB_REPORT",
          "fileSizeBytes": 1258291,
          "createdAt": "2026-10-28T09:30:00.000Z"
        }
      ]
    }
  }
  ```
- **Zero-PHI Guarantee**: Does not return encrypted data keys (DEKs), file storage keys, or document body text.

---

### 4.2 Missing Capability 2: Invitation Decline Endpoint (`POST /api/v1/sharing/decline`)

#### Problem
The user prompt explicitly mandates:
> "Provide an obvious Decline Invitation action. Inspect whether the existing backend already supports invitation decline. If not: Document the missing endpoint. Propose the smallest secure backend addition. Do not incorrectly call patient-only cancellation as recipient decline. Do not fabricate a declined status."

Currently, the backend only provides `DELETE /api/v1/sharing/invitations/:id` which is strictly restricted to `Role.PATIENT` (the sender). There is no mechanism for an invited recipient to decline an invitation.

Furthermore:
- `SharingInvitationStatus` Prisma enum only contains: `PENDING`, `ACCEPTED`, `CANCELLED`, `EXPIRED`, `REVOKED`. It lacks `DECLINED`.
- `SharingAuditEventType` Prisma enum lacks `INVITATION_DECLINED`.

#### Proposed Schema Addition (Non-Destructive Migration)
We propose extending the Prisma enums in the upcoming Checkpoint 2:

```prisma
enum SharingInvitationStatus {
  PENDING    // Token generated, awaiting recipient acceptance
  ACCEPTED   // Token successfully redeemed by verified recipient
  DECLINED   // Explicitly declined by verified recipient (NEW)
  CANCELLED  // Cancelled by patient prior to acceptance
  EXPIRED    // 7-day token validity window lapsed
  REVOKED    // Revoked after creation
}

enum SharingAuditEventType {
  INVITATION_CREATED
  INVITATION_CANCELLED
  INVITATION_EXPIRED
  INVITATION_ACCEPTED
  INVITATION_DECLINED   // Explicitly declined by recipient (NEW)
  GRANT_ACTIVATED
  PERMISSIONS_UPDATED
  GRANT_REVOKED
  DOCUMENT_ACCESSED
}
```

#### Proposed Decline Endpoint Specification
- **Method & Route**: `POST /api/v1/sharing/decline`
- **Authentication**: Required (`authenticate` middleware).
- **CSRF Protection**: Required (`csrfProtection` middleware).
- **Request Body**:
  ```json
  {
    "token": "64_char_hex_token_string",
    "reason": "Optional recipient decline reason (max 250 chars)"
  }
  ```
- **Backend Execution Logic**:
  1. Hash `token` using SHA-256.
  2. Query `FamilySharingInvitation` by `tokenHash`.
  3. Validate status is `PENDING`. If already accepted, expired, or cancelled, return appropriate error.
  4. Enforce identity binding: `req.user.email.toLowerCase() === invitation.recipientEmail.toLowerCase()`.
  5. In an atomic transaction:
     - Update invitation: `status = DECLINED`, `acceptedByUserId = req.user.id`, `updatedAt = now()`.
     - **Zero grants created**: No record is created in `FamilySharingGrant` or `FamilySharingDocumentGrant`.
     - Append chained audit log: `action = INVITATION_DECLINED`, `actorUserId = req.user.id`.
  6. Return `200 OK`:
  ```json
  {
    "success": true,
    "message": "Invitation declined. No access has been granted."
  }
  ```

---

## 5. Realistic Software Boundary Disclosures

In healthcare software engineering and academic evaluation, claiming absolute prevention of external information copying is dangerous and inaccurate. MediVault AI explicitly defines and communicates software boundary realities:

### 5.1 View Only Boundary
- **Technical Capability**: The application disables the `Download` button, suppresses standard right-click context menus on document previews, and omits the attachment download endpoint (`/download` returns `403 Forbidden`).
- **Software Boundary Reality**: The application **cannot** prevent users from taking mobile phone photographs of their screen, capturing operating system-level screenshots (`Print Screen`, Snipping Tool, macOS `Cmd+Shift+4`), or extracting raster data from browser memory caches.
- **Mandatory UI Disclosure**: The UI explicitly states: *"View Only restricts raw file downloads within MediVault AI. It cannot prevent external photography or operating system screen captures."*

### 5.2 Revocation Boundary
- **Technical Capability**: When a patient revokes a grant or an invitation expires, the backend immediately marks the grant as `REVOKED`, denies all future API requests, and terminates any in-progress streaming transfers.
- **Software Boundary Reality**: If a recipient previously held `VIEW_AND_DOWNLOAD` permissions and saved a decrypted PDF to their local hard drive, MediVault AI **cannot recall, delete, or wipe offline files** stored on foreign user devices.
- **Mandatory UI Disclosure**: The UI explicitly states: *"Revocation immediately terminates future access to documents. Files previously downloaded to local devices cannot be recalled."*

---

## 6. Tamper-Evident Chained Audit Logging

Every lifecycle action on Screen 05 generates an immutable, cryptographically chained audit record in `FamilySharingAuditLog`.

### 6.1 Cryptographic Chain Formulation
Each log entry's integrity is guaranteed by computing:
$$\text{recordHash} = \text{SHA-256}(\text{sequenceNumber} \parallel \text{previousHash} \parallel \text{patientId} \parallel \text{actorUserId} \parallel \text{action} \parallel \text{timestamp} \parallel \text{details})$$

- For genesis records (the patient's first sharing event), `previousHash` is 64 zeros (`"0".repeat(64)`).
- Subsequent records verify the unbroken continuity of the patient's audit trail.
- Any unauthorized database tampering or record deletion immediately breaks the cryptographic hash chain.

### 6.2 Audit Event Classifications for Screen 05
- `INVITATION_REVIEWED`: Recorded when an authenticated recipient queries the review manifest.
- `INVITATION_ACCEPTED`: Recorded atomically upon successful acceptance, immediately followed by `GRANT_ACTIVATED`.
- `INVITATION_DECLINED`: Recorded atomically upon recipient decline.

---

## 7. Security Verification Test Matrix

Before Screen 05 can be considered production ready, the following automated negative and positive security tests must pass:

| Test ID | Scenario | Expected Status | Security Invariant Verified |
| :--- | :--- | :---: | :--- |
| **SEC-01** | Unauthenticated user attempts `POST /api/v1/sharing/review` | `401 Unauthorized` | Zero metadata revealed to unauthenticated callers. |
| **SEC-02** | User with mismatched email attempts `POST /api/v1/sharing/review` | `403 Forbidden` (`SHARING_EMAIL_MISMATCH`) | Recipient identity binding enforced; anti-enumeration. |
| **SEC-03** | Query with expired token (8 days old) | `400 Bad Request` (`SHARING_TOKEN_INVALID_OR_EXPIRED`) | 7-day token expiration enforced. |
| **SEC-04** | Query with cancelled invitation token | `400 Bad Request` (`SHARING_TOKEN_CANCELLED`) | Patient cancellation respected. |
| **SEC-05** | Valid recipient calls `POST /api/v1/sharing/decline` | `200 OK` | Invitation status becomes `DECLINED`; zero grants created. |
| **SEC-06** | Replay attack: calling `POST /api/v1/sharing/decline` a second time | `400 Bad Request` (`SHARING_TOKEN_INVALID_OR_EXPIRED`) | Single-use token enforcement; replay blocked. |
| **SEC-07** | Replay attack: calling `POST /api/v1/sharing/accept` after decline | `400 Bad Request` (`SHARING_TOKEN_DECLINED`) | Declined invitation cannot be accepted. |
| **SEC-08** | Calling `POST /api/v1/sharing/decline` without CSRF token | `403 Forbidden` (`EBADCSRFTOKEN`) | CSRF protection enforced on all state-mutating sharing routes. |
| **SEC-09** | Rate limiting: sending rapid decline/accept calls | `429 Too Many Requests` | Brute force and DoS prevention. |
| **SEC-10** | Chained audit log verification | Mathematical Match | SHA-256 chain integrity verified after decline and accept actions. |

---

## 8. Checkpoint 2 Implementation & Verification Signoff

- **Database Migration:** Applied `20261103010000_add_family_sharing_decline` to PostgreSQL 16 on port 5434. Added `DECLINED` to `SharingInvitationStatus` and `INVITATION_DECLINED` to `SharingAuditEventType`.
- **Backend Endpoints:** Implemented `POST /api/v1/sharing/review` and `POST /api/v1/sharing/decline`, and hardened `POST /api/v1/sharing/accept`.
- **Security Test Suite:** Implemented `backend/tests/familySharingReviewDecline.test.ts` covering all 18 test scenarios. 18/18 passing.
- **Verification Report:** Detailed in `docs/SCREEN05_CHECKPOINT2_BACKEND_REPORT.md`.
- **Checkpoint 2 Status:** **VERIFIED & COMPLETE (GO FOR CHECKPOINT 3)**.


