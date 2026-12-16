# MEDIVAULT AI — SCREEN 06: SECURITY SPECIFICATION
## Recipient Shared Documents Workspace — Threat Model & Authorization Rules
### Document Version: 1.0.0 | Milestone: Phase 3 Family Sharing

---

## 1. Threat Model & Risk Analysis

The Recipient Shared Documents Workspace operates at the intersection of two distinct users: the **Patient** (data owner) and the **Recipient** (authorized family member or caregiver). This creates a unique multi-tenant privacy boundary.

### Threat Matrix:

| Threat ID | Threat Vector | Description | Severity | Mitigation Architecture |
| :---: | :--- | :--- | :---: | :--- |
| **TH-01** | **IDOR / Cross-Tenant Harvesting** | Attacker queries document IDs belonging to unshared patients or other recipients. | **CRITICAL** | All queries join through `FamilySharingGrant` where `recipientUserId === session.user.id`. Client-supplied recipient or patient IDs are rejected. |
| **TH-02** | **Privilege Escalation** | Recipient with `VIEW_ONLY` permission attempts direct GET request to download original PDF bytes. | **HIGH** | Gate Check 3 strictly requires `permissionLevel === VIEW_AND_DOWNLOAD`. Requests under `VIEW_ONLY` are rejected with `403 SHARING_PERMISSION_DENIED` before any key unwrapping or disk reads. |
| **TH-03** | **Expired / Revoked Access Retention** | Recipient accesses documents after the patient-defined grant duration expires or after explicit patient revocation. | **HIGH** | Real-time database checks (Gate Checks 4 & 5) verify `expiresAt > NOW()` and `status === ACTIVE` on every single API request. Expiration transitions are committed atomically. |
| **TH-04** | **Whole-Vault Enumeration** | Recipient enumerates patient document IDs to learn titles, categories, or counts of non-shared private records. | **HIGH** | Scoped queries strictly filter by `familySharingDocumentGrant`. Unshared documents return uniform `404 SHARING_DOCUMENT_UNAVAILABLE` or `403 SHARING_UNAUTHORIZED_DOCUMENT`. |
| **TH-05** | **Client-Side PHI Exposure** | Browser caches decrypted medical documents in local storage, memory heaps, or HTTP cache. | **MEDIUM** | Strict HTTP caching headers: `Cache-Control: private, no-cache, no-store, must-revalidate`. Zero clinical data or tokens stored in `localStorage` or `sessionStorage`. |
| **TH-06** | **Audit Trail Evasion** | Recipient accesses or downloads documents without creating an immutable record for the patient. | **HIGH** | Every metadata read and document download writes to `FamilySharingAuditLog` with sequential monotonic counter and SHA-256 cryptographic chain continuity ($H_i = \text{SHA256}(\dots : H_{i-1})$). |

---

## 2. Six-Point Authorization Gateway Enforcement

Every request for shared document metadata or download must satisfy the **Six-Point Authorization Gateway**:

```mermaid
flowchart TD
    Req["Incoming Request (GET /metadata or GET /download)"] --> C1{"Check 1: Authenticated Recipient?"}
    C1 -- No --> E401["401 Unauthorized"]
    C1 -- Yes --> C2{"Check 2: Explicit Grant Exists for Recipient?"}
    C2 -- No --> E403A["403 SHARING_UNAUTHORIZED_DOCUMENT"]
    C2 -- Yes --> C3{"Check 3: Grant Active & Not Revoked?"}
    C3 -- No --> E403B["403 SHARING_GRANT_REVOKED"]
    C3 -- Yes --> C4{"Check 4: Grant Not Expired (now < expiresAt)?"}
    C4 -- No --> E403C["403 SHARING_GRANT_EXPIRED"]
    C4 -- Yes --> C5{"Check 5: Permission Level Satisfies Request?"}
    C5 -- Download requested on VIEW_ONLY --> E403D["403 SHARING_PERMISSION_DENIED"]
    C5 -- Satisfied --> C6{"Check 6: Document Active & Owner Matches?"}
    C6 -- Deleted or Owner Mismatch --> E404["404 SHARING_DOCUMENT_UNAVAILABLE"]
    C6 -- Valid --> AuthPass["GATEWAY PASSED: Execute Operation & Log Chained Audit Record"]
```

### Detailed Gate Checks:
1. **Check 1: Recipient Identity Binding:** Verified session cookie matches `recipientUserId`.
2. **Check 2: Document Linkage:** Document ID must have an explicit record in `FamilySharingDocumentGrant` bound to the recipient's grant.
3. **Check 3: Revocation Check:** `grant.status !== REVOKED && grant.revokedAt === null`.
4. **Check 4: Expiration Check:** Current timestamp must be strictly less than `grant.expiresAt`.
5. **Check 5: Permission Boundary:** If download requested, `grant.permissionLevel` must be `VIEW_AND_DOWNLOAD`. If `VIEW_ONLY`, download is forbidden.
6. **Check 6: Document Ownership & Integrity:** `document.ownerId === grant.patientId`, `document.deletedAt === null`, and `document.status === ACTIVE`.

---

## 3. Multiple-Grant Conflict Resolution Rules

A recipient may have multiple active, expired, or revoked grants that include the same document (e.g., patient shares a document with 7-day View Only, and later re-shares the same document with 30-day View & Download).

### Formal Server-Authoritative Resolution Lattice:

$$\text{Effective Permission} = \max_{\text{active grants}}\big(P_g\big) \quad \text{where} \quad P(\text{VIEW\_AND\_DOWNLOAD}) > P(\text{VIEW\_ONLY})$$

$$\text{Effective Expiration} = \max_{\text{active grants with } P_{\max}}\big(\text{expiresAt}_g\big)$$

### Decision Rules:
1. **Active Supremacy:** If any active, non-expired grant covers the document, the document's effective status is `ACTIVE`. A revoked or expired grant does not invalidate an independent active grant.
2. **Privilege Maximization:** If one active grant provides `VIEW_ONLY` and another active grant provides `VIEW_AND_DOWNLOAD`, the recipient is granted `VIEW_AND_DOWNLOAD`.
3. **Expiration Horizon:** The effective expiration date shown to the user is the furthest expiration date among active grants providing that highest permission level.
4. **Deduplication:** The recipient document list deduplicates records by `documentId`. Each medical document appears **EXACTLY ONCE** in the workspace.
5. **Audit Attribution:** When downloading, the authorizing `grantId` recorded in the audit log is the active grant that authorized `VIEW_AND_DOWNLOAD` with the latest expiration.
6. **All Revoked / All Expired Rule:** If all grants covering a document are revoked, the document status is `REVOKED`. If all are expired, the status is `EXPIRED`.

---

## 4. Cryptographic Envelope Decryption & Download Policy

When a recipient downloads an authorized document under a `VIEW_AND_DOWNLOAD` grant:

1. **Verify Before Release:**
   - Disk read: Ciphertext read from disk at `<storageDir>/<storageKey>.enc`.
   - DEK unwrapping: AES-256-GCM decrypt of `encryptedDek` using Master KEK, `dekNonce`, and `dekAuthTag`.
   - File decryption: AES-256-GCM decrypt of ciphertext using DEK, `fileNonce`, and `fileAuthTag`.
   - Integrity verification: Recompute `SHA-256(plaintext)`. Verify bitwise equality with `storageMetadata.sha256Checksum`. If checksum fails, abort with 500 error; do not release corrupted bytes.
2. **Attachment-Only Delivery:**
   - Headers:
     - `Content-Type: application/pdf`
     - `Content-Disposition: attachment; filename="Sanitized_Title.pdf"`
     - `X-Content-Type-Options: nosniff`
     - `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'`
     - `Cache-Control: private, no-cache, no-store, must-revalidate`
     - `Pragma: no-cache`
3. **Zero Raw Key Exposure:**
   - The recipient's browser never receives DEKs, KEKs, nonces, or auth tags. Decryption occurs strictly within the backend application layer before memory garbage collection.

---

## 5. Chained Tamper-Evident Audit Logging

Every recipient access event triggers a chained SHA-256 audit entry in `FamilySharingAuditLog`:

$$H_i = \text{SHA-256}\Big(\text{seq}_i \parallel H_{i-1} \parallel \text{patientId} \parallel \text{actorUserId} \parallel \text{action} \parallel \text{timestamp} \parallel \text{details}\Big)$$

| Event Trigger | Action Logged | Details Logged (Safe JSON) |
| :--- | :--- | :--- |
| **Shared Documents List Viewed** | `DOCUMENT_ACCESSED` | `{"action": "SHARED_LIST_VIEWED", "documentsCount": 8}` |
| **Document Details Inspected** | `DOCUMENT_ACCESSED` | `{"action": "METADATA_ACCESSED", "grantId": "uuid"}` |
| **Document Downloaded** | `DOCUMENT_ACCESSED` | `{"action": "DOCUMENT_DOWNLOADED", "grantId": "uuid", "fileSize": 1258291}` |
| **Download Forbidden Attempt** | `SECURITY_ALERT` | `{"action": "DOWNLOAD_DENIED_VIEW_ONLY", "attemptedDocId": "uuid"}` |

---

## 6. Privacy & PHI Boundary Constraints

- **No AI Clinical Extraction Over Family Sharing:** Screen 06 does not expose deep AI extraction results, OCR bounding boxes, or raw clinical entities to family members unless separately authorized.
- **No Direct Medical Advice:** The recipient interface contains zero medical interpretations or triage suggestions.
- **Client Storage Immunity:** No patient names, document titles, or medical summaries are stored in `window.localStorage` or `window.sessionStorage`.

