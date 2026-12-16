# MEDIVAULT AI — SCREEN 04 SECURITY SPECIFICATION
## Patient Family Sharing Security, Cryptography & Consent Architecture

**Document Version:** 2.0.0 (Post-Approval Refinement)  
**Phase:** Phase 3 — Screen 04 (Security & Threat Architecture)  
**Date:** November 2, 2026  
**Status:** APPROVED DESIGN — SPECIFICATION HARDENED PRIOR TO IMPLEMENTATION  
**Classification:** Final-Year University Project (FYP) Engineering & Security Standard  

---

## 1. Executive Security Threat Model (STRIDE Framework)

Medical document sharing introduces severe privacy risks. Unlike generic document management systems, sharing medical records involves sensitive Protected Health Information (PHI) governed by strict ethical, legal, and cryptographic standards.

The STRIDE threat model evaluates potential attack vectors across Screen 04:

| Threat Category | Specific Attack Vector | Severity | MediVault AI Architectural Mitigation |
| :--- | :--- | :--- | :--- |
| **Spoofing (Identity)** | Attacker intercepts invitation link or claims token for an unintended recipient. | **CRITICAL** | **Strict Identity Binding:** The invitation token is strictly bound to `recipientEmail`. Upon token redemption, the recipient must authenticate or register using that exact verified email address. Tokens cannot be redeemed by another authenticated user. |
| **Tampering (Data)** | Attacker intercepts `POST /invitations` payload to alter document IDs, extend expiration, or elevate permissions. | **HIGH** | **Server-Side Validation:** All document IDs are validated against the authenticated patient's ownership. Expiration date is bounded on the server ($\le 365\text{ days}$). Request payloads are signed with CSRF tokens and validated with Zod schemas. |
| **Repudiation** | Patient claims they never authorized sharing, or recipient claims they never accessed or downloaded records. | **HIGH** | **Tamper-Evident Audit Trail:** Every lifecycle event (`INVITATION_SENT`, `INVITATION_ACCEPTED`, `DOCUMENT_VIEWED`, `DOCUMENT_DOWNLOADED`, `GRANT_REVOKED`) is recorded in `family_sharing_audit_logs` with actor ID, timestamp, IP address, user-agent, and document IDs. |
| **Information Disclosure** | 1. Account enumeration (discovering who has a MediVault account via email input).<br>2. Exposing medical values in invitation emails.<br>3. Leaking patient Master KEK during sharing. | **CRITICAL** | 1. **Timing-Safe Anti-Enumeration:** The API response is strictly identical regardless of whether the recipient email already exists.<br>2. **Zero PHI in Notifications:** Emails contain only the patient's name and a secure link; no document titles or clinical findings are included.<br>3. **Proxy Streaming:** Master KEK is never shared; backend decrypts and streams authorized documents. |
| **Denial of Service** | Malicious patient or bot spams invitation endpoints to exhaust email quotas or flood victim inboxes. | **MEDIUM** | **Multi-Tier Rate Limiting:** Maximum 5 invitations per patient per 24 hours; maximum 3 invitations to the same recipient email per 7 days; IP-based burst rate limiting (10 req/min). |
| **Elevation of Privilege** | Recipient with `View Only` attempts to download raw files, or attempts to access documents not in the grant manifest. | **CRITICAL** | **Strict 6-Point Kernel Enforcement:** The backend document access pipeline explicitly checks permission level, grant active state, grant expiration, manifest inclusion, recipient identity, and document soft-delete status. |

---

## 2. Software Control Boundaries & "View Only" Scope

### 2.1 Explicit Non-Prevention Disclosures
In healthcare cybersecurity, transparency regarding the technical boundaries of software controls is paramount.

> [!IMPORTANT]
> **Boundary of Software Controls:**
> The `View Only` permission level enforces application-level and transport-level controls:
> 1. It disables browser UI download triggers, file saving menus, and export actions.
> 2. It strictly blocks backend download endpoints (`/download`), returning `403 Forbidden`.
> 3. It strips download headers and sets `Cache-Control: no-store, no-cache, must-revalidate, private`.
>
> However, **`View Only` does NOT and CANNOT prevent screenshots, operating-system screen recordings, external digital camera photographs, or physical transcription** outside the application's software sandbox.
> 
> Patients are explicitly informed of this physical-world reality during Step 3 and Step 4 confirmation to prevent false assumptions of absolute leakage prevention.

### 2.2 Preservation of Attachment-Only PDF Policy
MediVault AI maintains a strict **attachment-only PDF delivery policy** for raw document files (`Content-Disposition: attachment; filename="<sanitized_filename>"`).

- **No Inline PDF Rendering:** Browsers will not be served inline PDF payloads (`Content-Disposition: inline`) for arbitrary clinical documents without a separately approved, isolated, sandboxed preview design (e.g. sandboxed canvas rasterization worker).
- **Behavior under `View Only`:** Recipient is provided with structured report metadata, verified clinical intelligence extraction summaries, and non-sensitive laboratory tables within the secure MediVault React interface. Direct raw PDF file transmission is blocked.
- **Behavior under `View & Download`:** When the patient explicitly grants `View & Download`, the recipient may request the raw decrypted file via the dedicated download endpoint, which is delivered strictly as an attachment with sanitized file headers.

---

## 3. Revocation Mechanics & In-Progress Transfer Policy

### 3.1 Immediate Denial of New Requests
Revocation is executed via an atomic database transaction updating `FamilySharingGrant.status = 'REVOKED'`, `revokedAt = NOW()`, and `revokedReason`. The very next millisecond, any subsequent access request by the family member fails at the 6-point authorization gateway with `403 Forbidden`.

### 3.2 In-Progress Transfer Abort Policy
If a file download or stream is actively in transit across the network at the exact moment a patient triggers revocation:
1. The backend revocation handler broadcasts an internal abort signal for the specific `grantId`.
2. The active streaming response pipeline intercepts the abort signal, immediately **destroys the socket connection** (`res.destroy()`), and halts any remaining in-memory decryption.
3. The client receives an abrupt connection termination (`ECONNRESET` / stream failure), preventing the remainder of the payload from being transferred.

### 3.3 Historical Copy Non-Recall Disclosure
Patients are clearly cautioned in the revocation modal and privacy guidance:
> **Irreversibility Notice:** Revocation immediately terminates all current and future access through MediVault AI. However, **previously downloaded files or local copies saved to the recipient's personal device prior to revocation cannot be recalled, deleted, or remotely wiped**.

---

## 4. Pending-Only Invitation Architecture & Expiration Separation

### 4.1 Strict Pending Status on Creation
When a patient completes Step 4 and clicks **Send Invitation**:
- The system creates a `FamilySharingInvitation` record with status strictly set to **`PENDING`**.
- **ZERO active document grants exist at this stage.** No rows are inserted into `FamilySharingGrant` or `FamilySharingDocumentGrant`.
- The invited family member has **zero access** to any document until the invitation is explicitly accepted through authenticated identity verification.

### 4.2 Complete Separation of Expiration Timelines
Invitation validity and document access duration are governed by two completely separate timers:

```
[Invitation Created]
      │
      ├───────────────────────────────► Invitation Token Validity: STRICTLY 7 DAYS
      │                                 (If not accepted within 7 days, status -> EXPIRED; token is dead)
      ▼
[Recipient Accepts Invitation] (Must occur within 7 days)
      │
      └───────────────────────────────► Document Grant Validity: 7, 30, 90, 365 Days, or Custom Date
                                        (Timer begins upon acceptance OR set to fixed future date;
                                         status == 'ACTIVE' until grant.expiresAt lapses)
```

1. **Invitation Token Expiration (`invitation.expiresAt`):**
   - Strictly 7 days (168 hours) from generation.
   - Non-extendable. If it expires, the patient must reissue a new invitation.
2. **Document Grant Expiration (`grant.expiresAt`):**
   - Configured by the patient during Step 3 (`7 Days`, `30 Days`, `90 Days`, `1 Year`, or `Custom Date`).
   - Recorded on the active grant upon acceptance.
   - Distinct from the invitation link validity.

---

## 5. Token Cryptography, Storage Hashing & Identity Binding

### 5.1 256-Bit Cryptographic Random Tokens
- **Generation:** Cryptographically secure pseudorandom number generator (`crypto.randomBytes(32)`), producing **256 bits of high entropy**.
- **Format:** Hex-encoded or base64url string with standard prefix (`mvt_inv_...`).
- **Single-Use Semantics:** The token can only transition from `PENDING` to `ACCEPTED` exactly once.

### 5.2 Storage Hashing (Zero Raw Tokens at Rest)
- The raw token is **never stored in the database**.
- The database stores only the SHA-256 digest:
  $$\text{tokenHash} = \text{SHA-256}(\text{rawToken})$$
- Even in the event of an unauthorized database dump, an attacker cannot recover valid invitation links.

### 5.3 Recipient Identity Binding
Upon token redemption at `POST /api/v1/sharing/accept`:
1. The system computes `tokenHash = SHA-256(suppliedToken)` and queries the invitation.
2. The user must be authenticated. If unauthenticated, they are redirected to login/register with `recipientEmail` pre-filled and locked.
3. **The authenticated session user's email MUST match `invitation.recipientEmail` exactly (case-insensitive).**
4. If an authenticated user with a different email attempts redemption, the request is rejected with `403 Forbidden` (`SHARING_EMAIL_MISMATCH`) and an audit alert is logged.

---

## 6. Mandatory 6-Point Authorization Check on Every Request

Every request to access, view, or download a shared document (`GET /api/v1/sharing/documents/:id/*`) must evaluate all six checks in strict order:

```
[Incoming Document Request]
      │
      ├─► [CHECK 1: Recipient Identity]
      │     session.userId === grant.recipientUserId
      │     FAIL -> 401 Unauthorized / 403 Forbidden
      │
      ├─► [CHECK 2: Document Scope Manifest]
      │     documentId exists in FamilySharingDocumentGrant for this grantId
      │     FAIL -> 404 Not Found (or 403 Forbidden to prevent IDOR probing)
      │
      ├─► [CHECK 3: Permission Level Authorization]
      │     If action == 'DOWNLOAD', grant.permissionLevel MUST be 'VIEW_AND_DOWNLOAD'
      │     FAIL -> 403 Forbidden (Download not permitted for View Only grants)
      │
      ├─► [CHECK 4: Grant Expiration State]
      │     grant.expiresAt > NOW()
      │     FAIL -> 403 Forbidden (Sharing grant has expired)
      │
      ├─► [CHECK 5: Grant Revocation State]
      │     grant.status === 'ACTIVE' && grant.revokedAt === null
      │     FAIL -> 403 Forbidden (Sharing access has been revoked)
      │
      └─► [CHECK 6: Owner Authorization & Document State]
            document.ownerId === grant.patientId &&
            document.status === 'ACTIVE' &&
            document.deletedAt === null
            FAIL -> 404 Not Found / 403 Forbidden (Document deleted or unshared)
      │
[ALL 6 CHECKS PASSED]
      │
      ▼
Proceed to In-Memory Proxy Decryption & Stream Plaintext
```

---

## 7. Envelope Encryption & Key Isolation Architecture

MediVault AI's core storage security model is 100% preserved:
1. **Master KEK Isolation:** The patient's Master Key Encryption Key (KEK) is **never transmitted to, shared with, or derivable by the recipient**.
2. **DEK Isolation:** The Document Encryption Key (DEK) is unwrapped in server RAM using the patient's Master KEK, used to decrypt the payload buffer/stream, and immediately wiped from memory.
3. **Zero Plaintext at Rest:** Decrypted files are never saved to temporary disk caches or intermediate storage volumes on the backend.
4. **Transport Protection:** Transmitted strictly over TLS 1.3 with anti-caching headers:
   ```http
   Cache-Control: no-store, no-cache, must-revalidate, private
   Pragma: no-cache
   Expires: 0
   ```

---

## 8. Transactional Integrity, Idempotency & Concurrency

All state mutations use PostgreSQL ACID transactions (`prisma.$transaction`) with strict row locking:

### 8.1 Idempotent & Atomic Acceptance
```typescript
await prisma.$transaction(async (tx) => {
  // 1. Atomically lock and update invitation
  const updatedInv = await tx.familySharingInvitation.updateMany({
    where: {
      tokenHash,
      status: 'PENDING',
      expiresAt: { gt: new Date() }
    },
    data: {
      status: 'ACCEPTED',
      acceptedAt: new Date(),
      acceptedByUserId: authenticatedUserId
    }
  });

  if (updatedInv.count === 0) {
    throw new SharingError('SHARING_TOKEN_ALREADY_REDEEMED_OR_EXPIRED', 409);
  }

  // 2. Upsert active grant (idempotent for patient + recipient)
  const grant = await tx.familySharingGrant.upsert({
    where: {
      patientId_recipientUserId: {
        patientId: invitation.patientId,
        recipientUserId: authenticatedUserId
      }
    },
    update: {
      status: 'ACTIVE',
      permissionLevel: invitation.permissionLevel,
      expiresAt: calculateGrantExpiration(invitation),
      revokedAt: null,
      revokedReason: null
    },
    create: {
      patientId: invitation.patientId,
      recipientUserId: authenticatedUserId,
      invitationId: invitation.id,
      permissionLevel: invitation.permissionLevel,
      relationship: invitation.relationship,
      expiresAt: calculateGrantExpiration(invitation),
      status: 'ACTIVE'
    }
  });

  // 3. Atomically attach documents
  for (const docId of invitationDocumentIds) {
    await tx.familySharingDocumentGrant.upsert({
      where: {
        grantId_documentId: {
          grantId: grant.id,
          documentId: docId
        }
      },
      update: {},
      create: { grantId: grant.id, documentId: docId }
    });
  }

  // 4. Log audit event
  await tx.familySharingAuditLog.create({
    data: {
      grantId: grant.id,
      patientId: invitation.patientId,
      actorUserId: authenticatedUserId,
      action: 'INVITATION_ACCEPTED',
      ipAddress,
      userAgent
    }
  });
});
```

---

## 9. Comprehensive Negative Security Test Suite

The following negative test cases must pass with 100% success in backend integration tests prior to deployment:

| Test ID | Test Scenario | Input / Action | Expected Result & Status |
| :--- | :--- | :--- | :--- |
| **SEC-NEG-01** | **Token Replay Attack** | Attempting to redeem an invitation token that has already been accepted. | `409 Conflict` (`SHARING_TOKEN_ALREADY_REDEEMED_OR_EXPIRED`). No duplicate grants created. |
| **SEC-NEG-02** | **IDOR / Guessed Document ID** | Recipient with valid grant requests a `documentId` that belongs to the patient but was NOT included in the sharing selection. | `404 Not Found` (or `403 Forbidden`). Zero payload leaked. |
| **SEC-NEG-03** | **Identity Mismatch / Wrong Recipient** | User `attacker@example.com` attempts to accept token issued to `mother@example.com`. | `403 Forbidden` (`SHARING_EMAIL_MISMATCH`). Token remains `PENDING`. |
| **SEC-NEG-04** | **Unauthorized Download under View Only** | Recipient with `VIEW_ONLY` grant calls `GET /api/v1/sharing/documents/:id/download`. | `403 Forbidden` (`SHARING_PERMISSION_DENIED`). Download stream blocked. |
| **SEC-NEG-05** | **Expired Invitation Token** | Recipient attempts to accept a token after 7 days have lapsed (`expiresAt < NOW()`). | `400 Bad Request` (`SHARING_TOKEN_INVALID_OR_EXPIRED`). |
| **SEC-NEG-06** | **Expired Document Grant** | Recipient attempts to view a document after grant expiration date has passed. | `403 Forbidden` (`SHARING_GRANT_EXPIRED`). |
| **SEC-NEG-07** | **Revoked Grant Access** | Recipient attempts to view/download a document after patient clicked Revoke Access. | `403 Forbidden` (`SHARING_GRANT_REVOKED`). |
| **SEC-NEG-08** | **Concurrent Acceptance Race Condition** | Two simultaneous HTTP requests attempt to redeem the exact same token. | Exactly 1 request succeeds (HTTP 200); the other fails with `409 Conflict`. |
| **SEC-NEG-09** | **Owner Soft-Deletes Document** | Patient soft-deletes a document in My Health Vault while it is actively shared. | Recipient access to that document immediately fails with `404 Not Found`. |
| **SEC-NEG-10** | **Self-Invitation Prevention** | Patient attempts to invite their own registered email address. | `400 Bad Request` (`SHARING_SELF_INVITATION_FORBIDDEN`). |
