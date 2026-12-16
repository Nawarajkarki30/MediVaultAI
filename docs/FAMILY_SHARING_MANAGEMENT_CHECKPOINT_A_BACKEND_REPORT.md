# MEDIVAULT AI — FAMILY SHARING MANAGEMENT
## CHECKPOINT A: Backend APIs, Patient Control & Security Hardening Report

**Document Version:** 1.0.0  
**Date:** November 6, 2026  
**Milestone:** Family Sharing Management — Checkpoint A (Backend Patient Control & Security Hardening)  
**Audit Reference:** [`docs/FAMILY_SHARING_MANAGEMENT_AUDIT.md`](file:///f:/medivault%20AI/docs/FAMILY_SHARING_MANAGEMENT_AUDIT.md)  
**Status:** **COMPLETED & VERIFIED — GO FOR CHECKPOINT B (SCREEN 03 REACT FRONTEND WIRING)**

---

## 1. Executive Summary

Following the 11-gap Family Sharing Management Audit ([`docs/FAMILY_SHARING_MANAGEMENT_AUDIT.md`](file:///f:/medivault%20AI/docs/FAMILY_SHARING_MANAGEMENT_AUDIT.md)), **Checkpoint A** completes and hardens all backend patient-side sharing management APIs (`GAP-02`, `GAP-05` backend, `GAP-06` backend, `GAP-09`, and `GAP-10`) while preserving strict scope boundaries:
- **Zero frontend UI modifications** (`PatientFamilySharingPage.tsx` and `frontend/src/components/family/*` remain untouched for Checkpoint B).
- **Zero Prisma database migrations required** (`database/prisma/schema.prisma` already supports all enums, relations, and audit event types).
- **25 / 25 new integration & adversarial security tests** passing in [`backend/tests/familySharingPatientManagement.test.ts`](file:///f:/medivault%20AI/backend/tests/familySharingPatientManagement.test.ts) against live PostgreSQL 16 (`localhost:5434`).
- **148 / 148 total backend tests** passing across all 10 backend test files (`123` previous + `25` new Checkpoint A scenarios) with zero regressions across Screens 04, 05, and 06.

---

## 2. Actual Endpoints Implemented & Enhanced

All endpoints are mounted under `/api/v1/sharing` (and `/api/sharing`, `/api/patient/sharing`, `/api/v1/patient/sharing`) in [`backend/src/routes/familySharing.routes.ts`](file:///f:/medivault%20AI/backend/src/routes/familySharing.routes.ts) and handled by [`backend/src/controllers/familySharing.controller.ts`](file:///f:/medivault%20AI/backend/src/controllers/familySharing.controller.ts) and [`backend/src/services/familySharing.service.ts`](file:///f:/medivault%20AI/backend/src/services/familySharing.service.ts).

| Method & Path | Role & Guards | Status | Purpose & Key Security Controls |
| :--- | :--- | :---: | :--- |
| `GET /api/v1/sharing/grants` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser` | **Enhanced (`GAP-02`)** | Returns patient-owned grants with hydrated `recipientName`, `recipientEmail`, `relationship`, `persistedStatus`, `effectiveStatus`, `isCurrentlyActive`, safe `documents[]` (`title`, `category`, `fileSize`), per-grant `availableActions`, `recipients[]` multi-grant grouping (never flattened), `summary`, and bounded `pagination`. |
| `GET /api/v1/sharing/invitations` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser` | **Enhanced (`GAP-02`/`04`)** | Returns patient-dispatched invitations across all statuses (`PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED`, `EXPIRED`, `REVOKED`) with lazy `EXPIRED` materialization, hydrated `documents[]`, `declinedAt`/`declineReason` from audit logs, `isActiveAccess`, `availableActions`, `summary`, and bounded `pagination`. |
| `PATCH /api/v1/sharing/grants/:id` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser`, `csrfProtection` | **New (`GAP-05`)** | Updates an active grant's `permissionLevel` (`VIEW_ONLY` ↔ `VIEW_AND_DOWNLOAD`) and/or `expiresAt` (`expiresAt` or `extendDays`). Rejects expired/revoked grants (`400 SHARING_GRANT_NOT_ACTIVE`), requires `confirmExpansion: true` (`400 SHARING_EXPANSION_CONFIRMATION_REQUIRED`) when upgrading permissions or extending expiry, aborts active transfers on downgrade, and appends a chained `PERMISSIONS_UPDATED` audit log. |
| `POST /api/v1/sharing/invitations/:id/resend` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser`, `sharingResendRateLimiter`, `csrfProtection` | **New (`GAP-05`)** | Rotates `tokenHash` for an eligible `PENDING` invitation, invalidates the previous token immediately, sets a new 7-day `tokenExpiresAt`, revalidates bound documents, creates zero grants, logs an audit event (`INVITATION_CREATED` with `eventSubtype: 'INVITATION_RESENT'`), and queues in the development outbox (`DEV_OUTBOX_ONLY`). |
| `GET /api/v1/sharing/history` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser` | **New (`GAP-06`)** | Returns the authenticated patient's sharing audit history (`FamilySharingAuditLog`) with strict patient ownership filtering, server-side sorting, bounded pagination, safe actor/document hydration, and SHA-256 hash-chain continuity verification. |
| `DELETE /api/v1/sharing/invitations/:id` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser`, `csrfProtection` | **Hardened (`GAP-09`)** | Cancels a pending invitation owned by the patient, lazy-checks expiration before cancellation, and appends `INVITATION_CANCELLED`. |
| `POST /api/v1/sharing/grants/:id/revoke` | `authenticate`, `requireRole(PATIENT)`, `ensureVerifiedUser`, `csrfProtection` | **Hardened (`GAP-09`)** | Revokes a specific grant owned by the patient, aborts in-flight download sockets (`abortActiveTransfersForGrant`), preserves unrelated grants, and appends `GRANT_REVOKED`. |
| `POST /api/v1/sharing/accept` | `authenticate`, `csrfProtection`, verified recipient | **Hardened (`GAP-10`)** | Revalidates inside the database transaction that the inviting patient remains eligible and that **100% of manifest documents exist, are `ACTIVE`, have `deletedAt === null`, and belong to the patient** (including a post-create count check inside the transaction to prevent concurrent deletion races). |

---

## 3. Actual Data Contracts (DTOs)

### 3.1 `GET /api/v1/sharing/grants` (`PatientGrantsResponseDTO`)
- **Query Parameters (`listPatientGrantsQuerySchema`):**
  - `status`: `'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'ALL'` (default `'ALL'`)
  - `recipientUserId`: optional UUID
  - `search`: optional string (`max 100 chars`)
  - `page`: integer $\ge 1$ (default `1`)
  - `limit`: integer $1\text{–}50$ (default `20`)
- **Response Contract:**
  ```json
  {
    "success": true,
    "grants": [
      {
        "id": "d0fa4aaf-4c49-4799-92bb-758c3be45646",
        "patientId": "aa95295b-3810-4dd1-a71f-7492dffc685f",
        "recipientUserId": "5a79e8ec-e116-4f57-b9a9-5f75dd6ea1c7",
        "recipientName": "Bipul Poudel",
        "recipientEmail": "bipul@example.com",
        "invitationId": "155fe1ba-ed1e-4cf5-b184-5f054a6e9ac4",
        "status": "ACTIVE",
        "persistedStatus": "ACTIVE",
        "effectiveStatus": "ACTIVE",
        "isCurrentlyActive": true,
        "permissionLevel": "VIEW_AND_DOWNLOAD",
        "relationship": "Brother",
        "expiresAt": "2026-12-06T00:00:00.000Z",
        "revokedAt": null,
        "revokedReason": null,
        "createdAt": "2026-11-06T00:00:00.000Z",
        "updatedAt": "2026-11-06T00:00:00.000Z",
        "documentCount": 2,
        "documentIds": ["doc-uuid-1", "doc-uuid-2"],
        "documents": [
          {
            "id": "doc-uuid-1",
            "title": "Complete Blood Count (CBC)",
            "originalFileName": "cbc_report.pdf",
            "category": "LABORATORY_REPORT",
            "mimeType": "application/pdf",
            "fileSize": 312,
            "documentDate": null,
            "createdAt": "2026-11-06T00:00:00.000Z"
          }
        ],
        "availableActions": [
          "VIEW_ACCESS",
          "UPDATE_PERMISSION",
          "UPDATE_EXPIRATION",
          "REVOKE_GRANT"
        ],
        "actions": {
          "targetGrantId": "d0fa4aaf-4c49-4799-92bb-758c3be45646",
          "canRevoke": true,
          "canUpdatePermission": true,
          "canUpdateExpiration": true
        }
      }
    ],
    "recipients": [
      {
        "recipientUserId": "5a79e8ec-e116-4f57-b9a9-5f75dd6ea1c7",
        "recipientName": "Bipul Poudel",
        "recipientEmail": "bipul@example.com",
        "relationship": "Brother",
        "activeGrantsCount": 1,
        "totalGrantsCount": 1,
        "grants": [/* independent GrantDTO objects */]
      }
    ],
    "summary": {
      "totalGrants": 1,
      "activeGrantsCount": 1,
      "expiredGrantsCount": 0,
      "revokedGrantsCount": 0,
      "activeRecipientsCount": 1
    },
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1
    }
  }
  ```

### 3.2 `GET /api/v1/sharing/invitations` (`PatientInvitationsResponseDTO`)
- Returns `invitations: InvitationDTO[]` (with `recipientName`, `recipientEmail`, `relationship`, `status`, `persistedStatus`, `effectiveStatus`, `isActiveAccess`, `permissionLevel`, `tokenExpiresAt`, `grantDurationDays`, `acceptedAt`, `declinedAt`, `declineReason`, `documentCount`, `documentIds`, `documents[]`, `availableActions`), `summary`, and `pagination`.
- Raw tokens and `tokenHash` are never included in `InvitationDTO`.

### 3.3 `PATCH /api/v1/sharing/grants/:id`
- **Request Body (`updateGrantSchema`, `.strict()`):**
  ```json
  {
    "permissionLevel": "VIEW_ONLY",
    "expiresAt": "2026-12-15T00:00:00.000Z",
    "confirmExpansion": true,
    "reason": "Optional audit note"
  }
  ```
  *(Supports `permissionLevel`, `expiresAt`, or `extendDays` $1\text{–}365$; rejects unknown fields such as `recipientUserId`, `documentIds`, or `patientId` with `400 Bad Request`.)*

### 3.4 `POST /api/v1/sharing/invitations/:id/resend`
- **Delivery Assessment & Production Safety:**
  - [`EmailService`](file:///f:/medivault%20AI/backend/src/services/email.service.ts) uses an in-memory development/test outbox (`devOutbox`) and has no external production SMTP/ESP transport (`isProductionTransportConfigured() === false`).
  - In `production` (`NODE_ENV === 'production'`), `POST /api/v1/sharing/invitations/:id/resend` returns `503 SHARING_DELIVERY_UNAVAILABLE` so it never rotates a token without a delivery channel or leaks raw tokens in production responses.
  - In `development` / `test`, it rotates `tokenHash`, invalidates the old token, refreshes `tokenExpiresAt` (+7 days), queues the link in `devOutbox`, and returns `deliveryMode: 'DEV_OUTBOX_ONLY'` with an explicit disclosure message.

### 3.5 `GET /api/v1/sharing/history` (`PatientSharingHistoryResponseDTO`)
- Returns `events: SharingHistoryEventDTO[]`, `chainIntegrity: { verified, totalPatientEvents, verificationNote }`, and `pagination`.
- Explicitly includes the architectural note: *"Hash chain continuity verified within PostgreSQL; an external protected checkpoint is required for independent tamper-proof assurance."*

---

## 4. Security & Privacy Hardening Summary

1. **Expiration Consistency (`Section 3`):**
   - Any grant with `expiresAt <= now` is immediately materialized to `SharingGrantStatus.EXPIRED` in PostgreSQL during `getPatientGrants` and reported with `status: 'EXPIRED'`, `effectiveStatus: 'EXPIRED'`, and `isCurrentlyActive: false`.
2. **Recipient Consent & Access Expansion Policy (`Section 5`):**
   - Grant modifications cannot alter `recipientUserId`, `patientId`, or the original document manifest (`documentIds`). Adding documents requires a new Screen 04 invitation so the recipient reviews the updated manifest on Screen 05.
   - Upgrading an active grant from `VIEW_ONLY` to `VIEW_AND_DOWNLOAD` or extending `expiresAt` requires `confirmExpansion: true` (`400 SHARING_EXPANSION_CONFIRMATION_REQUIRED`).
   - Downgrading from `VIEW_AND_DOWNLOAD` to `VIEW_ONLY` immediately calls `abortActiveTransfersForGrant(grantId)` and blocks subsequent downloads (`403 SHARING_PERMISSION_DENIED`) while preserving unrelated active grants.
3. **Consistent Verified-Email Enforcement (`GAP-09`, `Section 8`):**
   - `ensureVerifiedUser` in [`familySharing.controller.ts`](file:///f:/medivault%20AI/backend/src/controllers/familySharing.controller.ts) enforces `req.user.emailVerified === true` (`403 AUTH_EMAIL_UNVERIFIED`) across all 9 patient sharing endpoints (`GET /documents`, `POST /invitations`, `GET /invitations`, `POST /invitations/:id/resend`, `DELETE /invitations/:id`, `GET /grants`, `PATCH /grants/:id`, `POST /grants/:id/revoke`, `GET /history`).
4. **Transactional Document & Patient Revalidation on Acceptance (`GAP-10`, `Section 9`):**
   - [`acceptInvitation`](file:///f:/medivault%20AI/backend/src/services/familySharing.service.ts) now verifies inside `$transaction` that the inviting patient remains eligible and that every document in the invitation manifest exists, belongs to `patientId`, is `ACTIVE`, and has `deletedAt === null` (both before and after grant creation inside the transaction). If any document was soft-deleted, the transaction aborts with `400 SHARING_DOCUMENTS_UNAVAILABLE` and creates **zero grants**.

---

## 5. Files Modified & Created

| File | Action | Purpose |
| :--- | :---: | :--- |
| [`backend/src/types/familySharing.ts`](file:///f:/medivault%20AI/backend/src/types/familySharing.ts) | Modified | Added `updateGrantSchema`, `listPatientGrantsQuerySchema`, `listPatientInvitationsQuerySchema`, `listSharingHistoryQuerySchema`, and enriched DTO types (`GrantSharedDocumentDTO`, `PatientGrantsResponseDTO`, `PatientInvitationsResponseDTO`, `PatientSharingHistoryResponseDTO`). |
| [`backend/src/middleware/rateLimiter.ts`](file:///f:/medivault%20AI/backend/src/middleware/rateLimiter.ts) | Modified | Added `sharingResendRateLimiter` (max 3 resend requests per 15 minutes per patient/IP). |
| [`backend/src/services/email.service.ts`](file:///f:/medivault%20AI/backend/src/services/email.service.ts) | Modified | Added `FAMILY_INVITATION` dev outbox support (`sendFamilySharingInvitationEmail`) and `isProductionTransportConfigured()`. |
| [`backend/src/services/familySharing.service.ts`](file:///f:/medivault%20AI/backend/src/services/familySharing.service.ts) | Modified | Enriched `getPatientGrants` and `getPatientInvitations`; implemented `updateGrant`, `resendInvitation`, and `getPatientSharingHistory`; hardened `acceptInvitation` with transactional document/patient revalidation (`GAP-10`). |
| [`backend/src/controllers/familySharing.controller.ts`](file:///f:/medivault%20AI/backend/src/controllers/familySharing.controller.ts) | Modified | Added `ensureVerifiedUser` guard (`GAP-09`) across all patient handlers and wired `resendInvitation`, `updateGrant`, and `listHistory`. |
| [`backend/src/routes/familySharing.routes.ts`](file:///f:/medivault%20AI/backend/src/routes/familySharing.routes.ts) | Modified | Registered `POST /invitations/:id/resend`, `PATCH /grants/:id`, and `GET /history`. |
| [`backend/tests/familySharingPatientManagement.test.ts`](file:///f:/medivault%20AI/backend/tests/familySharingPatientManagement.test.ts) | Created | 25-scenario integration and adversarial security test suite against real PostgreSQL 16. |

---

## 6. Automated Test & Verification Evidence

| Suite / Check | Command | Result |
| :--- | :--- | :--- |
| **Checkpoint A Patient Management Suite (25 Scenarios)** | `npm --prefix backend test -- tests/familySharingPatientManagement.test.ts` | **25 / 25 PASSED** |
| **Master Backend Regression Suite (All 10 Suites)** | `npm --prefix backend test` | **148 / 148 PASSED (0 failures)** |
| **Backend TypeScript Build** | `npm --prefix backend run build` | **Clean exit code 0** |
| **Prisma Schema Validation** | `npx prisma validate --schema=database/prisma/schema.prisma` | **Valid schema (0 migrations needed)** |

### 25 Mandatory Scenarios Verified (`backend/tests/familySharingPatientManagement.test.ts`)
1. `01.` Patient lists their actual sharing grants (`200 OK`, accurate summary & pagination).
2. `02.` Another patient's grants are never returned.
3. `03.` Recipient names and authorized documents (`title`, `category`, `fileSize`) and `availableActions` are hydrated correctly.
4. `04.` Independent grants for the same recipient remain distinct and are not flattened into one permission.
5. `05.` Expired grants cannot appear effectively active and are materialized to `EXPIRED` in PostgreSQL without waiting for a recipient endpoint.
6. `06.` Pending invitations list correctly with hydrated documents and `isActiveAccess: false`.
7. `07.` Declined, cancelled, and expired invitations are represented correctly with `declineReason` and `declinedAt`.
8. `08.` Patient can cancel their own pending invitation (`200 OK`, `CANCELLED`).
9. `09.` Unauthorized patient cannot cancel another patient's invitation (`404`).
10. `10.` Patient can revoke a specific grant while cross-patient revocation is denied (`404`).
11. `11.` Revoking one grant preserves another independent valid grant for the same recipient.
12. `12.` Patient can review authorized sharing history with verified SHA-256 hash-chain continuity.
13. `13.` Cross-patient history access is strictly denied (`0` events leaked).
14. `14.` Permission downgrade (`VIEW_AND_DOWNLOAD -> VIEW_ONLY`) immediately blocks further downloads (`403 SHARING_PERMISSION_DENIED`).
15. `15.` Permission escalation requires valid ownership and explicit `confirmExpansion: true` (`400 SHARING_EXPANSION_CONFIRMATION_REQUIRED` when omitted).
16. `16.` Expiration changes (`past`, `>365d`, valid future with `confirmExpansion: true`) and forbidden field tampering (`recipientUserId`) are strictly validated.
17. `17.` Expired or revoked grants cannot silently reactivate (`400 SHARING_GRANT_NOT_ACTIVE`).
18. `18.` Resend rotates `tokenHash`, invalidates the previous token (`400 SHARING_TOKEN_INVALID_OR_EXPIRED`), and rejects cancelled invitations (`400 INVITATION_CANNOT_BE_RESENT`).
19. `19.` Resend is rate-limited (`429 SHARING_RESEND_RATE_LIMIT_EXCEEDED` on 4th attempt in 15m) and creates zero grants.
20. `20.` Email verification checks (`403 AUTH_EMAIL_UNVERIFIED`) are enforced consistently across all 9 patient sharing endpoints.
21. `21.` Deleted document cannot be accepted through an old invitation (`400 SHARING_DOCUMENTS_UNAVAILABLE`); zero partial grants created.
22. `22.` Concurrent acceptance and document soft-deletion is race-safe (`404 SHARING_DOCUMENT_UNAVAILABLE` on access).
23. `23.` Missing authentication is denied (`401`).
24. `24.` Missing CSRF is denied for all mutations (`403`).
25. `25.` No sensitive medical data, encryption keys, storage keys, or token hashes leak through patient management DTOs.

---

## 7. Incomplete / Bounded Capabilities & Readiness Decision

- **Production Email Delivery Limitation:** Because MediVault AI does not configure an external SMTP/ESP provider (`EmailService.isProductionTransportConfigured() === false`), `POST /api/v1/sharing/invitations/:id/resend` is restricted to `DEV_OUTBOX_ONLY` in non-production environments and returns `503 SHARING_DELIVERY_UNAVAILABLE` in production rather than falsely claiming email delivery or leaking raw tokens in production responses.
- **Screen 03 Frontend UI Status:** Unchanged in Checkpoint A per strict milestone scope; ready to wire to the completed backend endpoints in **Checkpoint B**.
- **Final Checkpoint A Verdict:** **GO FOR CHECKPOINT B (SCREEN 03 REACT FRONTEND WIRING & LIVE E2E VERIFICATION).**

