# MEDIVAULT AI — SCREEN 04 SHARING API IMPLEMENTATION
## Endpoints, Request/Response Payloads, Error Codes & Middleware Mapping

**Document Version:** 1.0.0  
**Phase:** Phase 3 — Screen 04 Family Sharing  
**Date:** November 3, 2026  
**Status:** IMPLEMENTED & VERIFIED  

---

### 1. Routes & Middleware Setup

The Family Sharing router is mounted under both `/api/sharing` and `/api/v1/sharing` (as well as `/api/patient/sharing` and `/api/v1/patient/sharing` for backwards compatibility):

```typescript
// backend/src/routes/index.ts
router.use('/sharing', familySharingRouter);
router.use('/patient/sharing', familySharingRouter);
router.use('/v1/sharing', familySharingRouter);
router.use('/v1/patient/sharing', familySharingRouter);
```

#### Middleware Applied:
1. `requestTimeout()`: Enforces 15-second cooperative timeout guard.
2. `authenticate`: Resolves `req.user` from `medivault_session` HttpOnly cookie or Bearer token.
3. `requireRole(Role.PATIENT)`: Enforces patient authorization on creation, cancellation, and revocation endpoints.
4. `sharingInviteRateLimiter`: Enforces maximum 5 invitation creations per patient per 24 hours.
5. `csrfProtection`: Validates double-submit cookie and `x-csrf-token` header on state-changing requests (`POST`, `DELETE`).

---

### 2. Endpoint Specifications

#### 2.1 `POST /api/v1/sharing/invitations`
Creates a pending invitation with 7-day token expiration and bound document IDs.

- **Headers:** `Cookie: medivault_session=...; medivault_csrf=...`, `x-csrf-token: ...`
- **Request Body:**
  ```json
  {
    "recipientEmail": "sister@example.com",
    "relationship": "Sister",
    "invitationNote": "Please review my latest lab results.",
    "documentIds": ["2b09c2f2-8a4c-4c64-a50e-fc363e9f21c5"],
    "permissionLevel": "VIEW_ONLY",
    "grantDurationDays": 30,
    "patientConsent": true
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "message": "Family sharing invitation created successfully.",
    "invitation": {
      "id": "a3337402-9e11-4388-ac52-eb9bccd06bfd",
      "recipientEmail": "sister@example.com",
      "relationship": "Sister",
      "invitationNote": "Please review my latest lab results.",
      "status": "PENDING",
      "permissionLevel": "VIEW_ONLY",
      "tokenExpiresAt": "2026-11-10T19:30:00.000Z",
      "grantDurationDays": 30,
      "documentCount": 1,
      "documentIds": ["2b09c2f2-8a4c-4c64-a50e-fc363e9f21c5"],
      "createdAt": "2026-11-03T01:15:00.000Z",
      "updatedAt": "2026-11-03T01:15:00.000Z"
    }
  }
  ```

---

#### 2.2 `POST /api/v1/sharing/accept`
Redeems a single-use invitation token and activates the sharing grant.

- **Headers:** `Cookie: medivault_session=...; medivault_csrf=...`, `x-csrf-token: ...`
- **Request Body:**
  ```json
  {
    "token": "mvt_inv_0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b",
    "confirmConsent": true
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Invitation accepted successfully. Access granted.",
    "grant": {
      "id": "44291f3c-a7d4-4cec-8ebe-0105ac69d4d3",
      "patientId": "cd3e1447-7075-4cd1-b33f-d80a55bc0b7f",
      "recipientUserId": "2622f344-9e27-4f49-a85c-47061e711337",
      "invitationId": "6077a470-e747-479a-9e10-950aa0a4ee9e",
      "status": "ACTIVE",
      "permissionLevel": "VIEW_ONLY",
      "relationship": "Sister",
      "expiresAt": "2026-12-03T01:15:00.000Z",
      "revokedAt": null,
      "revokedReason": null,
      "createdAt": "2026-11-03T01:15:00.000Z",
      "documentCount": 2,
      "documentIds": ["2b09c2f2-8a4c-4c64-a50e-fc363e9f21c5", "d1267e61-e83b-4d00-a17a-5da41a83c5fb"]
    }
  }
  ```

---

#### 2.3 `POST /api/v1/sharing/grants/:id/revoke`
Revokes an active grant and severs in-flight socket streams.

- **Headers:** `Cookie: medivault_session=...; medivault_csrf=...`, `x-csrf-token: ...`
- **Request Body:**
  ```json
  {
    "reason": "Consultation completed"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Sharing grant revoked successfully.",
    "abortedTransfersCount": 1
  }
  ```

---

#### 2.4 `GET /api/v1/sharing/documents/:id/metadata`
Retrieves safe structural metadata under the 6-point authorization gateway.

- **Headers:** `Cookie: medivault_session=...`
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "document": {
      "id": "2b09c2f2-8a4c-4c64-a50e-fc363e9f21c5",
      "title": "Liver Function Panel (LFT)",
      "originalFileName": "liver_function_panel.pdf",
      "mimeType": "application/pdf",
      "category": "LABORATORY_REPORT",
      "fileSize": 1258291,
      "documentDate": "2026-10-28T00:00:00.000Z",
      "createdAt": "2026-11-02T19:00:00.000Z",
      "permissionLevel": "VIEW_ONLY",
      "grantExpiresAt": "2026-12-03T01:15:00.000Z",
      "patientName": "Suman Poudel",
      "grantId": "44291f3c-a7d4-4cec-8ebe-0105ac69d4d3"
    }
  }
  ```

---

#### 2.5 `GET /api/v1/sharing/documents/:id/download`
Streams decrypted PDF attachment. Blocks `VIEW_ONLY` callers with `403 Forbidden`.

- **Headers:** `Cookie: medivault_session=...`
- **Response Headers on Success:**
  ```http
  HTTP/1.1 200 OK
  Content-Type: application/pdf
  Content-Disposition: attachment; filename="liver_function_panel.pdf"
  Cache-Control: no-store, no-cache, must-revalidate, private
  Pragma: no-cache
  X-Content-Type-Options: nosniff
  Content-Length: 1258291
  ```
- **Response Body on `VIEW_ONLY` Violation (`403 Forbidden`):**
  ```json
  {
    "success": false,
    "message": "You do not have permission to download this document (View Only grant).",
    "error": {
      "code": "SHARING_PERMISSION_DENIED"
    }
  }
  ```

---

### 3. Error Code Dictionary

| HTTP Status | Error Code | Trigger Condition |
| :--- | :--- | :--- |
| `400` | `SHARING_SELF_INVITATION_FORBIDDEN` | Recipient email matches patient email |
| `400` | `SHARING_TOKEN_INVALID_OR_EXPIRED` | Raw token not found, malformed, or past 7 days |
| `400` | `SHARING_TOKEN_CANCELLED` | Attempting to redeem an invitation cancelled by owner |
| `403` | `SHARING_UNAUTHORIZED_DOCUMENTS` | Patient attempted to share unowned or deleted documents |
| `403` | `SHARING_EMAIL_MISMATCH` | Authenticated recipient email does not match invitation recipient |
| `403` | `SHARING_PERMISSION_DENIED` | `VIEW_ONLY` grant holder attempts raw file download |
| `403` | `SHARING_GRANT_EXPIRED` | Access attempt after grant `expiresAt` timestamp |
| `403` | `SHARING_GRANT_REVOKED` | Access attempt after patient explicitly revoked grant |
| `404` | `SHARING_DOCUMENT_UNAVAILABLE` | Document unshared, deleted by owner, or not found |
| `409` | `SHARING_TOKEN_ALREADY_REDEEMED` | Replay attempt or concurrent race loss |
| `429` | `SHARING_RATE_LIMIT_EXCEEDED` | Exceeded 5 invitations per 24 hours per patient |
| `429` | `SHARING_RECIPIENT_INVITE_LIMIT_EXCEEDED`| Exceeded 3 invitations to same recipient in 7 days |
| `400` | `SHARING_DOCUMENTS_UNAVAILABLE` | One or more documents in an invitation were deleted/deactivated prior to acceptance or resend |
| `400` | `SHARING_GRANT_NOT_ACTIVE` | Attempted to modify or reactivate a `REVOKED` or `EXPIRED` grant via `PATCH /grants/:id` |
| `400` | `SHARING_EXPANSION_CONFIRMATION_REQUIRED` | Attempted to upgrade `VIEW_ONLY -> VIEW_AND_DOWNLOAD` or extend `expiresAt` without `confirmExpansion: true` |
| `400` | `SHARING_INVALID_EXPIRATION` | `expiresAt` is in the past, exceeds 365 days from current server time, or conflicts with `extendDays` |
| `400` | `INVITATION_CANNOT_BE_RESENT` | Attempted to resend an invitation whose status is `ACCEPTED`, `DECLINED`, `CANCELLED`, or `EXPIRED` |
| `403` | `AUTH_EMAIL_UNVERIFIED` | Authenticated user has not verified their email address (`emailVerifiedAt === null`) |
| `429` | `SHARING_RESEND_RATE_LIMIT_EXCEEDED` | Exceeded 3 invitation resend requests per 15 minutes |
| `503` | `SHARING_DELIVERY_UNAVAILABLE` | Attempted `POST /invitations/:id/resend` in `production` without an external SMTP/ESP transport configured |

---

### 4. Patient Management Extensions (Family Sharing Management Checkpoint A)

For full request/response contracts of the patient-side management endpoints added and enriched in Checkpoint A (`GET /api/v1/sharing/grants`, `PATCH /api/v1/sharing/grants/:id`, `GET /api/v1/sharing/invitations`, `POST /api/v1/sharing/invitations/:id/resend`, and `GET /api/v1/sharing/history`), see [`docs/FAMILY_SHARING_MANAGEMENT_CHECKPOINT_A_BACKEND_REPORT.md`](file:///f:/medivault%20AI/docs/FAMILY_SHARING_MANAGEMENT_CHECKPOINT_A_BACKEND_REPORT.md).

