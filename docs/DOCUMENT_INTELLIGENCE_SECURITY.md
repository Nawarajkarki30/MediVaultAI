# MEDIVAULT AI — DOCUMENT INTELLIGENCE SECURITY ARCHITECTURE

**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Milestone:** Phase 2D.3A Security Architecture Document  
**Authors:** Senior Application Security Architect, Cryptography Engineer, Healthcare Privacy Specialist  
**Date:** November 2026  
**Status:** **APPROVED & VERIFIED**

---

## 1. Security Baseline & Philosophy

MediVault AI provides a personal, encrypted medical records vault. The introduction of document intelligence capabilities must strictly adhere to the project's foundational privacy commitments:

- **100% Offline Local Processing:** Zero data leaves the user's host environment. No external commercial cloud AI APIs (OpenAI, Gemini, Anthropic, AWS Textract) are ever contacted.
- **Zero Plaintext PHI in PostgreSQL:** Extracted clinical data and patient correction histories are protected with AES-256-GCM envelope encryption at rest. PostgreSQL database tables store only cryptographic ciphertexts, nonces, and authentication tags.
- **Fail-Closed Medical Safety:** Because empirical benchmarks demonstrated a $42.79\%$ error rate on auto-accepted fields in degraded documents, **no field is ever auto-verified or autonomously committed to medical records**. All extractions default to `verificationStatus = "unverified"`.
- **Ephemeral In-Memory Handling:** Unencrypted document bytes are isolated in ephemeral memory and explicitly zeroed out via `buffer.fill(0)` immediately post-use.

---

## 2. Cryptographic Envelope Architecture (At Rest)

```
+--------------------------------------------------------------------------------------------------+
|                                  MASTER KEK (256-bit Environment)                                |
+--------------------------------------------------------------------------------------------------+
                                                  | Wraps / Unwraps with AES-256-GCM
                                                  v
+--------------------------------------------------------------------------------------------------+
|                          EPHEMERAL DEK (Unique 256-bit per Extraction Payload)                   |
+--------------------------------------------------------------------------------------------------+
                                                  | Encrypts JSON Payload
                                                  v
+--------------------------------------------------------------------------------------------------+
|                      DOCUMENT INTELLIGENCE RESULT (PostgreSQL Ciphertext Envelope)               |
|                                                                                                  |
|   - encryptedPayload:  Base64 AES-256-GCM ciphertext of structured clinical JSON                |
|   - encryptedDek:      Base64 DEK wrapped under Master KEK                                       |
|   - dekNonce:          Base64 12-byte initialization vector for DEK wrap                        |
|   - dekAuthTag:        Base64 16-byte GCM authentication tag for DEK wrap                        |
|   - payloadNonce:      Base64 12-byte initialization vector for payload encryption               |
|   - payloadAuthTag:    Base64 16-byte GCM authentication tag for payload encryption              |
|   - summaryJson:       Safe operational metrics ONLY (counts, latency, engine; NO PHI)           |
+--------------------------------------------------------------------------------------------------+
```

### 2.1 Canonical Additional Authenticated Data (AAD)

To prevent cross-document substitution or ciphertext splicing attacks, every encryption operation binds canonical, length-prefixed AAD:
$$\text{AAD} = \text{"MEDIVAULT:INTEL:V1:"} \mathbin{\Vert} \text{len}(documentId) \mathbin{\Vert} documentId \mathbin{\Vert} \text{len}(ownerId) \mathbin{\Vert} ownerId$$
Attempting to decrypt ciphertext with an altered `documentId` or mismatched `ownerId` causes the AES-GCM authentication tag check to fail instantly, aborting before any plaintext is released.

### 2.2 Memory Hygiene & Buffer Scrubbing

1. When streaming decrypted documents from disk into memory, the buffer is held only for the duration of the base64 conversion.
2. Immediately upon passing the payload to the worker subprocess's `stdin`, the in-memory buffer is overwritten with zeroes: `buffer.fill(0)`.
3. Ephemeral 256-bit DEK buffers are wiped using `dek.fill(0)` inside `finally` blocks.

---

## 3. Subprocess Execution Security & Isolation

The document intelligence worker is implemented in Python and spawned from Node.js as an isolated subprocess:

### 3.1 Hardened Invocation Controls

- **`shell: false`:** Subprocess execution bypasses the system shell (`cmd.exe` or `/bin/sh`), eliminating shell command injection vulnerabilities.
- **Fixed Executable Path:** Resolves only to the pinned virtual environment binary (`research/document-intelligence/.venv/Scripts/python.exe`).
- **Binary-Safe Stdin/Stdout Stream:** Document bytes are transmitted via standard input (`stdin`) as base64 JSON, never as CLI arguments or temporary disk files.
- **Environment Allowlist:** Environment variables passed to the child process are restricted to runtime necessities (`PYTHONUNBUFFERED`, `PYTHONIOENCODING`).

### 3.2 DoS Prevention & Resource Boundaries

| Resource Boundary          | Configured Limit                           | Enforcement Mechanism                                               |
| :------------------------- | :----------------------------------------- | :------------------------------------------------------------------ |
| **Max Payload Size**       | $10\text{ MB}$ ($10,485,760\text{ bytes}$) | Python worker rejects oversized input via `validate_payload_bytes`. |
| **Max Document Pages**     | $10\text{ pages}$                          | Python worker enforces page cap via `validate_page_count`.          |
| **Max OCR Render DPI**     | $150\text{ DPI}$                           | PyMuPDF pixmap matrix capped at $150 / 72$ zoom factor.             |
| **Max Execution Duration** | $60\text{ seconds}$                        | Node.js manager terminates process tree on timeout.                 |
| **Max Concurrent Workers** | $1\text{ active worker}$                   | Global mutex in `IntelligenceService`.                              |
| **Max Pending Queue**      | $2\text{ pending jobs}$                    | HTTP 429 returned if queue capacity exceeded.                       |
| **Account Rate Limit**     | $3\text{ requests / hour}$                 | Dual-tier IP & User account rate limiter.                           |

### 3.3 Windows Process Tree Termination

To prevent orphaned Python or ONNX processes from hanging and leaking memory on Windows when timeouts or cancellations occur, MediVault AI uses native process tree termination:

```typescript
execFile('taskkill', ['/F', '/T', '/PID', pid.toString()]);
```

This terminates the root Python process and all child threads/subprocesses unconditionally.

---

## 4. Broken Object-Level Authorization (BOLA) Defense

Every intelligence endpoint enforces three-way ownership verification:

1. **Authenticated Session:** Requester must present a valid, unexpired HttpOnly session cookie.
2. **Patient Role:** Requester must have role `PATIENT`.
3. **Database Ownership Assertion:**
   ```sql
   SELECT id FROM medical_documents WHERE id = :documentId AND owner_id = :sessionUserId AND deleted_at IS NULL;
   ```
   If the document does not exist or belongs to another patient, the backend responds with `404 NOT_FOUND` (preventing ID enumeration).

---

## 5. Medical Safety & Clinical Verification Controls

1. **Mandatory Unverified Status:**
   All clinical fields extracted by PyMuPDF or RapidOCR are assigned `verificationStatus = "unverified"`. Neither the Python worker nor backend services allow confidence metrics to automatically promote a field to `verified`.
2. **Prominent Safety Disclaimer:**
   The frontend displays a prominent, persistent warning banner:
   > _"Patient-reviewed information is not medically verified. This information has not been reviewed by a healthcare provider."_
3. **High-Alert Medication Safety:**
   Medications on the high-alert clinical safety registry (e.g., Warfarin, Insulin, Digoxin, Heparin, Lithium) are automatically assigned `confidence = "low"`, labeled with explicit verification warnings, and flagged in the Review Checklist.
4. **Optimistic Concurrency Control:**
   When submitting patient review revisions, the client must submit the `expectedRevisionNumber`. If another session submitted revisions concurrently, the server returns `409 CONFLICT`, preventing silent overwriting of medical review data.
