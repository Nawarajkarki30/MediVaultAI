# MediVault AI — Screen 05: Checkpoint 2 Backend & Migration Report
## Secure Invitation Review, Decline & Non-Destructive Database Extension

**Milestone:** Phase 3 — Screen 05 (Family Invitation Acceptance) — Checkpoint 2  
**Status:** COMPLETE — GO FOR CHECKPOINT 3  
**Date:** November 3, 2026  
**Audience:** Academic Supervisors, External Evaluators, Security Auditors, Engineering Team  

---

## 1. Executive Summary

Checkpoint 2 delivers the complete backend architecture, database schema evolution, and security verification required for **Screen 05: Family Invitation Acceptance**. Following the design-first milestone principles established in Checkpoint 1, Checkpoint 2 strictly implements the backend layer without introducing frontend code prematurely.

### Key Achievements:
1. **Non-Destructive Database Schema Extension:** Added `DECLINED` to `SharingInvitationStatus` and `INVITATION_DECLINED` to `SharingAuditEventType` via Prisma migration `20261103010000_add_family_sharing_decline`. Zero columns dropped; existing data 100% intact.
2. **Review Endpoint (`POST /api/v1/sharing/review`):** Enables authenticated and email-verified recipients to safely inspect an invitation's manifest (inviter name, document titles, categories, permissions, duration) without exposing PHI, DEKs, IVs, or raw files, while provisioning zero grants and preserving `PENDING` token status.
3. **Decline Endpoint (`POST /api/v1/sharing/decline`):** Atomically transitions an invitation from `PENDING` to `DECLINED`, creates zero grants, permanently invalidates token redemption, records optional sanitized decline reasons (max 250 characters), and appends a tamper-evident SHA-256 chained audit log entry.
4. **Hardened Acceptance Endpoint (`POST /api/v1/sharing/accept`):** Enforces explicit rejection of `DECLINED` invitations (`400 SHARING_TOKEN_DECLINED`) and unverified email accounts (`403 SHARING_EMAIL_UNVERIFIED`).
5. **Rigorous Automated Security Testing:** 18 comprehensive security integration tests implemented in `backend/tests/familySharingReviewDecline.test.ts` against real PostgreSQL 16 on port 5434. 100% passing (18/18).
6. **Zero Regressions:** All 16 existing Screen 04 security tests, all 103 backend test cases, all 100 frontend test cases, monorepo typecheck, and production builds pass cleanly.

---

## 2. Non-Destructive Database Migration

### 2.1 Pre-Migration Backup Snapshot
Prior to applying schema changes, a full pre-migration snapshot script was executed (`scripts/screen05-pre-migration-backup.ts`), archiving the existing database state to `storage_vault/backups/pre_screen05_migration_snapshot.json` (7 users, 0 invitations, 0 grants, 251 audit log events).

### 2.2 Schema Evolution
The Prisma schema (`database/prisma/schema.prisma`) was updated to append values to existing PostgreSQL enums:

```prisma
enum SharingInvitationStatus {
  PENDING
  ACCEPTED
  CANCELLED
  EXPIRED
  REVOKED
  DECLINED // Added in Screen 05 Checkpoint 2
}

enum SharingAuditEventType {
  INVITATION_CREATED
  INVITATION_CANCELLED
  INVITATION_EXPIRED
  INVITATION_ACCEPTED
  GRANT_ACTIVATED
  PERMISSIONS_UPDATED
  GRANT_REVOKED
  DOCUMENT_ACCESSED
  INVITATION_DECLINED // Added in Screen 05 Checkpoint 2
}
```

### 2.3 SQL Migration File
Generated migration `database/prisma/migrations/20261103010000_add_family_sharing_decline/migration.sql`:
```sql
-- AlterEnum
ALTER TYPE "SharingInvitationStatus" ADD VALUE 'DECLINED';

-- AlterEnum
ALTER TYPE "SharingAuditEventType" ADD VALUE 'INVITATION_DECLINED';
```

### 2.4 Migration Verification Outcome
Executed `scripts/verify-screen05-migration.ts` against PostgreSQL (port 5434):
- Confirmed `SharingInvitationStatus` contains `['PENDING', 'ACCEPTED', 'CANCELLED', 'EXPIRED', 'REVOKED', 'DECLINED']`.
- Confirmed `SharingAuditEventType` contains `['INVITATION_CREATED', 'INVITATION_CANCELLED', 'INVITATION_EXPIRED', 'INVITATION_ACCEPTED', 'GRANT_ACTIVATED', 'PERMISSIONS_UPDATED', 'GRANT_REVOKED', 'DOCUMENT_ACCESSED', 'INVITATION_DECLINED']`.
- Verified 7 existing user records, 0 corrupted rows, and clean Prisma Client generation (`@medivault/database`).

---

## 3. Implemented API Contracts & Security Enforcement

### 3.1 Review Invitation Manifest (`POST /api/v1/sharing/review`)

* **Purpose:** Inspect invitation details and document manifest before deciding whether to accept or decline.
* **Authentication:** Required (`authenticate` session cookie or Bearer token).
* **CSRF Protection:** Required (`csrfProtection` cookie + `X-CSRF-Token` header).
* **Identity Binding:** `req.user.email.toLowerCase() === invitation.recipientEmail.toLowerCase()`.
* **Email Verification:** Required (`req.user.emailVerified === true`; 403 `SHARING_EMAIL_UNVERIFIED` if unverified).
* **Grant Provisioning:** **ZERO grants created**.
* **Token State:** Token remains in `PENDING` status; can be reviewed repeatedly without consuming the token.
* **PHI Masking:** Decrypted payloads, data encryption keys (DEKs), IVs, and patient emails/phones are strictly excluded from the response. Soft-deleted documents (`deletedAt !== null`) are filtered out.

#### Request Schema:
```json
{
  "token": "64_character_hex_token"
}
```

#### Response (200 OK):
```json
{
  "success": true,
  "invitation": {
    "id": "e2b2ffc3-153c-432a-b5c7-25ca1c369830",
    "inviterName": "Suman Poudel",
    "recipientEmail": "recipient.bipul@example.com",
    "relationship": "Brother",
    "invitationNote": "Please review my latest reports.",
    "permissionLevel": "VIEW_ONLY",
    "grantDurationDays": 30,
    "status": "PENDING",
    "tokenExpiresAt": "2026-11-10T12:00:00.000Z",
    "documents": [
      {
        "id": "doc-uuid-1",
        "title": "Blood Test Report (LFT)",
        "category": "LABORATORY_REPORT",
        "fileSizeBytes": 1258291,
        "mimeType": "application/pdf"
      }
    ],
    "restrictions": {
      "viewOnlyDoesNotPreventScreenshots": true,
      "attachmentDownloadPermitted": false
    }
  }
}
```

---

### 3.2 Decline Invitation (`POST /api/v1/sharing/decline`)

* **Purpose:** Explicitly reject an invitation, preventing any future grant activation.
* **Authentication:** Required (`authenticate`).
* **CSRF Protection:** Required (`csrfProtection`).
* **Identity Binding:** `req.user.email.toLowerCase() === invitation.recipientEmail.toLowerCase()`.
* **State Transition:** Atomically changes `PENDING -> DECLINED` using Prisma optimistic locking (`updateMany` where `status: PENDING`).
* **Grants Provisioned:** **ZERO grants created**.
* **Token Invalidation:** Status becomes `DECLINED`; cannot be redeemed or accepted subsequently.
* **Audit Logging:** Appends `INVITATION_DECLINED` event with actor ID, SHA-256 chained hash, optional sanitized decline reason (truncated to 250 chars).

#### Request Schema:
```json
{
  "token": "64_character_hex_token",
  "reason": "Not needed at this time."
}
```

#### Response (200 OK):
```json
{
  "success": true,
  "message": "Invitation has been declined. No access grants were created.",
  "invitation": {
    "id": "e2b2ffc3-153c-432a-b5c7-25ca1c369830",
    "status": "DECLINED"
  }
}
```

---

### 3.3 Hardened Accept Invitation (`POST /api/v1/sharing/accept`)

* **Decline Enforcement:** If `invitation.status === DECLINED`, rejects with `400 Bad Request` (`SHARING_TOKEN_DECLINED`).
* **Email Verification Enforcement:** If `!req.user.emailVerified`, rejects with `403 Forbidden` (`SHARING_EMAIL_UNVERIFIED`).
* **Race Condition Guard:** Concurrent accept and decline requests are race-safe. Only one succeeds; the losing request receives `400 Bad Request` or `409 Conflict`.

---

## 4. State Machine Transition Table

```
                ┌───────────────────────────────────────────────────────────────┐
                │                       STATE MACHINE                           │
                └───────────────────────────────────────────────────────────────┘

                              ┌───────────────┐
                              │  (Dispatched) │
                              │    PENDING    │
                              └──┬────┬────┬──┘
                                 │    │    │
               Recipient Declines│    │    │Recipient Accepts
            ┌────────────────────┘    │    └───────────────────────┐
            │                         │                            │
            ▼                         │Time Expires                ▼
     ┌─────────────┐                  ▼                     ┌─────────────┐
     │  DECLINED   │           ┌─────────────┐              │  ACCEPTED   │
     │(Permanent)  │           │   EXPIRED   │              │(Grants Made)│
     │ Zero Grants │           └─────────────┘              └──────┬──────┘
     └─────────────┘                                               │
                                                                   │Patient Revokes
                                                                   ▼
                                                            ┌─────────────┐
                                                            │   REVOKED   │
                                                            └─────────────┘
```

| Initial State | Event / API Endpoint | Target State | Grants Created | Invalidation |
| :--- | :--- | :--- | :---: | :--- |
| `PENDING` | `POST /review` | `PENDING` | 0 | None (Token remains valid & pending) |
| `PENDING` | `POST /decline` | `DECLINED` | 0 | Permanent (Cannot accept, cannot re-decline) |
| `PENDING` | `POST /accept` | `ACCEPTED` | 1 Grant + N Doc Grants | Token redeemed; grants become ACTIVE |
| `PENDING` | Token expiration (7d) | `EXPIRED` | 0 | Permanent |
| `PENDING` | Patient cancels | `CANCELLED` | 0 | Permanent |
| `DECLINED` | `POST /accept` | Rejected (400) | 0 | Rejection Code: `SHARING_TOKEN_DECLINED` |
| `DECLINED` | `POST /decline` | Rejected (400) | 0 | Rejection Code: `SHARING_TOKEN_INVALID_OR_EXPIRED` |
| `ACCEPTED` | Patient revokes | `REVOKED` | 0 | Grant status becomes `REVOKED` |

---

## 5. Security & Privacy Assurance Matrix

| Security Rule | Mechanism Enforced | Test Case | Status |
| :--- | :--- | :--- | :---: |
| **Zero-PHI Pre-Auth** | Unauthenticated `/review` calls reject with `401 Unauthorized` without returning patient name or document titles. | Test 2 | PASSED |
| **Strict Identity Binding** | Recipient session email must match `invitation.recipientEmail` (case-insensitive); mismatched accounts receive 403 `SHARING_EMAIL_MISMATCH`. | Test 3 | PASSED |
| **Verified Email Gate** | Unverified recipient accounts cannot review or decline; rejected with 403 `SHARING_EMAIL_UNVERIFIED`. | Test 4 | PASSED |
| **Tamper & Invalid Tokens** | Corrupted or non-existent tokens rejected with 400 `SHARING_TOKEN_INVALID_OR_EXPIRED`. | Test 5 | PASSED |
| **Time-Limited Token Expiry** | Expired tokens rejected with 400 `SHARING_TOKEN_INVALID_OR_EXPIRED`. | Test 6 | PASSED |
| **Zero Grant Review Invariant** | Calling `/review` multiple times creates zero grants in `FamilySharingGrant`. | Test 7 | PASSED |
| **Token Idempotency on Review** | Calling `/review` leaves invitation status in `PENDING` with null `acceptedAt`. | Test 8 | PASSED |
| **Decline State Transition** | Calling `/decline` transitions status to `DECLINED` and records actor user ID. | Test 9 | PASSED |
| **Zero Grant Decline Invariant** | Calling `/decline` creates zero grants in `FamilySharingGrant`. | Test 10 | PASSED |
| **Terminal Invalidation** | Attempting `/accept` on a declined invitation fails with 400 `SHARING_TOKEN_DECLINED`. | Test 11 | PASSED |
| **Race-Safe Concurrency** | Simultaneous `/accept` and `/decline` calls resolve safely with exactly 1 winner and 1 rejected. | Test 12 | PASSED |
| **Wrong Recipient Decline** | Unintended recipient cannot decline another user's invitation (403 `SHARING_EMAIL_MISMATCH`). | Test 13 | PASSED |
| **CSRF Enforcement** | Missing or invalid CSRF headers on `/decline` fail with 403 Forbidden. | Test 14 | PASSED |
| **Rate Limit Integrity** | Maximum 5 invitations per patient per 24 hours strictly enforced with 429 Too Many Requests. | Test 15 | PASSED |
| **Screen 04 Compatibility** | Existing acceptance flow remains functional without regressions. | Test 16 | PASSED |
| **Permission Level Boundary** | View-Only permission permits metadata retrieval but strictly blocks raw download (403). | Test 17 | PASSED |
| **Zero Secret Leakage** | Logs and review responses contain zero DEKs, IVs, raw tokens, or decrypted medical body text. | Test 18 | PASSED |

---

## 6. Automated Test Suite Results

```
Test Execution Summary:
-------------------------------------------------------------
Backend Test Suites: 8 passed (8)
Total Backend Tests: 103 passed (103)
- tests/familySharingReviewDecline.test.ts: 18 passed (18)
- tests/familySharingSecurity.test.ts:       16 passed (16)
- tests/auth.test.ts:                        20 passed (20)
- tests/vault.test.ts:                       14 passed (14)
- tests/intelligence.test.ts:                12 passed (12)
- tests/securityHardening.test.ts:           14 passed (14)
- tests/vaultCrypto.test.ts:                  7 passed (7)
- tests/health.test.ts:                       2 passed (2)

Frontend Test Suites: 9 passed (9)
Total Frontend Tests: 100 passed (100)
- src/test/FamilySharingInviteWizard.test.tsx: 11 passed (11)
- src/test/HealthVault.test.tsx:               15 passed (15)
- src/test/DocumentIntelligenceReview.test.tsx: 18 passed (18)
- src/test/PatientAIExplanationDetail.test.tsx:  7 passed (7)
- src/test/PatientDashboard.test.tsx:          10 passed (10)
- src/test/AuthPages.test.tsx:                  6 passed (6)
- src/test/LandingPage.test.tsx:                5 passed (5)
- src/test/Routing.test.tsx:                    4 passed (4)
- src/test/FamilySharingOverview.test.tsx:     24 passed (24)

Monorepo TypeScript Check: 0 errors across 3 workspaces
Vite Production Build: Succeeded in 10.80s
-------------------------------------------------------------
Total passing automated tests: 203 / 203 (100%)
```

---

## 7. Stop Boundary & Readiness Declaration

All requirements for **Screen 05: Checkpoint 2** have been satisfied and verified:
- Non-destructive database migration applied and validated against real PostgreSQL 16.
- Endpoints `POST /api/v1/sharing/review` and `POST /api/v1/sharing/decline` implemented with strict security controls.
- Updates to `POST /api/v1/sharing/accept` reject declined invitations and unverified emails.
- 18/18 security integration tests passing.
- 0 frontend React code for Screen 05 created in Checkpoint 2 (preserving the checkpoint boundary).

**Readiness Verdict:** **GO FOR CHECKPOINT 3** (Frontend React 19 Two-Screen Acceptance Workflow).
No further code has been implemented prior to user review and authorization.

