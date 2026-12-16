# MEDIVAULT AI — PHASE 2D.3A: INTEGRATION PLAN & SECURITY RISK REGISTER

**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Milestone:** Phase 2D.3A Secure Local Medical Document Intelligence Integration  
**Lead Authors:** Senior Full-Stack Security Engineer, Python Document Engineer, Healthcare QA Architect  
**Date:** November 2026  
**Status:** **APPROVED FOR EXECUTION**

---

## 1. Executive Summary & Architecture Overview

Phase 2D.3A bridges MediVault AI's encrypted document vault (completed in Phase 2C) with the Document Intelligence Review UI (wireframed in Phase 2D.1) through a secure, offline, local document-processing engine.

Following the empirical audit of Phase 2D.2 (`docs/PHASE2D2_BENCHMARK_AUDIT.md`), which proved that current local open-source document AI achieves **$60.58\%$ overall exact match** and misclassifies **$42.79\%$ of auto-accepted fields**, this integration is governed by a strict **Human-in-the-Loop Zero-Auto-Acceptance Mandate**.

```
+----------------------------------------------------------------------------------------------------+
|                                         PATIENT BROWSER                                            |
|                                                                                                    |
|   +--------------------------------------------------------------------------------------------+   |
|   |                  Phase 2D.1 Document Intelligence Review UI                                 |   |
|   |  - Real Extracted Data + Preserved Synthetic Demo Mode                                     |   |
|   |  - Mandatory Banner: "Patient-reviewed information is not medically verified"              |   |
|   |  - All Extracted Fields Default to UNVERIFIED                                              |   |
|   |  - Safe Attachment-Only Document Preview (No Unsafe iframe/pdf.js Execution)                |   |
|   +--------------------------------------------------------------------------------------------+   |
+-------------------------------------------------+--------------------------------------------------+
                                                  | HTTPS + SameSite Cookie + CSRF
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                      NODE.JS / EXPRESS BACKEND                                     |
|                                                                                                    |
|   +-----------------------------+   +-----------------------------+   +------------------------+   |
|   |  Session & Ownership Auth   |-->|   Rate Limiter & Concurrency |-->|  Vault Decryption       |   |
|   |  (Verify Owner & ACTIVE doc)|   |  (1 Worker, 2 Queue, 3/hr)  |   |  (decryptDocument)     |   |
|   +-----------------------------+   +-----------------------------+   +-----------+------------+   |
|                                                                                   | Ephemeral Buffer
|                                                                                   v
|   +--------------------------------------------------------------------------------------------+   |
|   |  Worker Subprocess Manager (intelligence.worker.ts)                                        |   |
|   |  - child_process.spawn(shell: false, fixed venv python)                                    |   |
|   |  - Binary-safe stdin stream pipe; JSON stdout; Diagnostic stderr                           |   |
|   |  - Memory Buffer Scrubbing (buffer.fill(0)) immediately post-pipe                          |   |
|   |  - Windows Process Tree Termination (taskkill /F /T /PID) on timeout/cancellation          |   |
|   +---------------------------------------------+----------------------------------------------+   |
+-------------------------------------------------+--------------------------------------------------+
                                                  | Binary-Safe stdin/stdout
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                    LOCAL PYTHON EXTRACTION WORKER                                  |
|                               (research/document-intelligence/worker/)                             |
|                                                                                                    |
|   +-----------------------------+   +-----------------------------+   +------------------------+   |
|   |  Resource Guardrails        |-->|  Adaptive Page Router       |-->|  PyMuPDF & RapidOCR    |   |
|   |  (Max 10MB, 10 pgs, 150 DPI)|   |  (Per-Page Vector vs Raster)|   |  (ONNX Runtime CPU)    |   |
|   +-----------------------------+   +-----------------------------+   +-----------+------------+   |
|                                                                                   |                |
|                                                                                   v                |
|                                                                       +------------------------+   |
|                                                                       |  Deterministic Parser  |   |
|                                                                       |  (Strict Unverified)   |   |
|                                                                       +------------------------+   |
+-------------------------------------------------+--------------------------------------------------+
                                                  | JSON stdout (Structured Envelope v1)
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                   BACKEND PERSISTENCE & ENCRYPTION                                 |
|                                                                                                    |
|   +--------------------------------------------------------------------------------------------+   |
|   |  Envelope Encryption (vaultCrypto.ts: AES-256-GCM + Wrapped DEK)                           |   |
|   |  - Ciphertext saved to DocumentIntelligenceResult                                          |   |
|   |  - ZERO plaintext PHI in PostgreSQL database tables                                        |   |
|   +--------------------------------------------------------------------------------------------+   |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Core Security & Clinical Risk Register

| Risk ID    | Threat Scenario                                             | Impact                                                                                      | Severity     | Mitigation Strategy & Verification                                                                                                                                                                                                              |
| :--------- | :---------------------------------------------------------- | :------------------------------------------------------------------------------------------ | :----------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SEC-01** | **Subprocess Argument & Shell Injection**                   | Arbitrary OS command execution via malicious filename or parameter.                         | **CRITICAL** | `child_process.spawn` executed with `shell: false`. No arguments derived from user input. Fixed executable path. Input transmitted via standard input (`stdin`) binary stream.                                                                  |
| **SEC-02** | **Plaintext PHI Leakage in Database**                       | Unencrypted clinical data exposed in DB dumps, backups, or logs.                            | **CRITICAL** | Extracted fields and patient review revisions encrypted with AES-256-GCM envelope encryption prior to PostgreSQL insertion. Database only stores ciphertext, nonces, auth tags, and safe metrics.                                               |
| **SEC-03** | **Memory Retention of Unencrypted Plaintext**               | Forensic RAM scraping or core dumps expose patient medical data.                            | **HIGH**     | Plaintext document buffers and decrypted intelligence payloads are explicitly wiped using `buffer.fill(0)` immediately after piping to stdin or encrypting.                                                                                     |
| **SEC-04** | **Subprocess Deadlock & Resource Starvation (DoS)**         | Malicious or degraded PDF causes worker to hang indefinitely, blocking subsequent requests. | **HIGH**     | Strict 60-second execution timeout. Single concurrent worker mutex. Bounded queue size of 2. Subprocess killed using Windows process tree termination (`taskkill /F /T /PID`).                                                                  |
| **SEC-05** | **Zip Bomb / Decompression Bomb / Massive PDF**             | Malicious multi-hundred page PDF crashes server memory.                                     | **HIGH**     | Python worker enforces hard limits before parsing: max 10 MB payload, max 10 pages, max 150 DPI rendering, max 2,000 characters per field. Exceeding limits returns a structured rejection.                                                     |
| **SEC-06** | **Unauthenticated / Unauthorized Extraction Access**        | User A triggers extraction or views extracted data of User B's document.                    | **CRITICAL** | Every API endpoint validates active session, patient ownership (`document.ownerId === session.userId`), and non-deleted document status (`deletedAt: null`).                                                                                    |
| **SEC-07** | **Rate Limit Abuse / Compute Exhaustion**                   | Patient spams extraction endpoint, consuming CPU cores and starving backend.                | **MEDIUM**   | Rate limiter enforces max 3 extraction requests per user per hour, and rejects requests if a job is already `QUEUED` or `PROCESSING` for that document.                                                                                         |
| **MED-01** | **Automation Bias (Blind Trust in Machine Output)**         | Patient assumes AI output is medically validated, missing critical dosage errors.           | **CRITICAL** | All extracted fields are labeled `verificationStatus = "UNVERIFIED"`. UI displays prominent persistent disclaimer: _"Patient-reviewed information is not medically verified. This information has not been reviewed by a healthcare provider."_ |
| **MED-02** | **Autonomous Clinical Decision / Diagnostic Hallucination** | System suggests diagnoses, altered dosages, or drug contraindications.                      | **CRITICAL** | Zero generative LLMs. Deterministic rule-based extraction only. The system is strictly forbidden from offering medical diagnoses, advice, or interpretations.                                                                                   |
| **MED-03** | **Concurrency Conflicts During Patient Review**             | Patient submits edits based on outdated extraction revision, losing data.                   | **MEDIUM**   | Optimistic concurrency control via revision numbers (`revisionNumber`). Conflicts return `409 Conflict` requiring re-fetch.                                                                                                                     |

---

## 3. Database Architecture (Prisma Schema Additions)

To preserve the zero-plaintext-PHI security invariant, the database stores **only cryptographic envelopes** for document intelligence results and patient review revisions:

```prisma
enum IntelligenceJobStatus {
  NOT_REQUESTED
  QUEUED
  PROCESSING
  REVIEW_REQUIRED
  FAILED
  CANCELLED
}

enum IntelligenceEngine {
  LOCAL_HYBRID_V1
}

model DocumentIntelligenceJob {
  id           String                @id @default(uuid())
  documentId   String
  status       IntelligenceJobStatus @default(NOT_REQUESTED)
  engine       IntelligenceEngine    @default(LOCAL_HYBRID_V1)
  errorMessage String?
  startedAt    DateTime?
  completedAt  DateTime?
  createdAt    DateTime              @default(now())
  updatedAt    DateTime              @updatedAt

  document     MedicalDocument       @relation(fields: [documentId], references: [id], onDelete: Cascade)
  result       DocumentIntelligenceResult?

  @@index([documentId])
  @@index([status])
  @@map("document_intelligence_jobs")
}

model DocumentIntelligenceResult {
  id              String                 @id @default(uuid())
  jobId           String                 @unique
  documentId      String
  schemaVersion   Int                    @default(1)
  encryptedPayload String                // Base64 AES-256-GCM encrypted structured clinical JSON
  encryptedDek    String                 // Base64 wrapped DEK
  dekNonce        String                 // Base64 DEK nonce
  dekAuthTag      String                 // Base64 DEK auth tag
  payloadNonce    String                 // Base64 payload nonce
  payloadAuthTag  String                 // Base64 payload auth tag
  summaryJson     String                 // Non-sensitive metrics: field counts, timing, engine, status (NO PHI)
  createdAt       DateTime               @default(now())
  updatedAt       DateTime               @updatedAt

  job             DocumentIntelligenceJob @relation(fields: [jobId], references: [id], onDelete: Cascade)
  document        MedicalDocument        @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@index([documentId])
  @@map("document_intelligence_results")
}

model DocumentReviewRevision {
  id               String          @id @default(uuid())
  documentId       String
  revisionNumber   Int             // Monotonically increasing revision index
  editorId         String          // User ID who performed review
  encryptedChanges String          // Base64 AES-256-GCM encrypted patient corrections
  encryptedDek     String
  dekNonce         String
  dekAuthTag       String
  payloadNonce     String
  payloadAuthTag   String
  changeSummaryJson String         // Counts of edited fields, timestamp (NO PHI)
  createdAt        DateTime        @default(now())

  document         MedicalDocument @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@unique([documentId, revisionNumber])
  @@index([documentId])
  @@map("document_review_revisions")
}
```

---

## 4. Subprocess Communication Protocol (JSON Envelope v1)

### 4.1 Input Specification (Piped via `stdin`)

```json
{
  "protocolVersion": "v1",
  "documentId": "doc-uuid-1234",
  "mimeType": "application/pdf",
  "options": {
    "maxPages": 10,
    "ocrDpi": 150,
    "timeoutMs": 55000
  },
  "fileBase64": "JVBERi0xLjQKJ..."
}
```

### 4.2 Output Specification (Read via `stdout`)

```json
{
  "protocolVersion": "v1",
  "documentId": "doc-uuid-1234",
  "status": "SUCCESS",
  "engine": "LOCAL_HYBRID_V1",
  "executionMetrics": {
    "totalPages": 1,
    "pagesProcessed": 1,
    "routingDecision": ["NATIVE_VECTOR"],
    "extractionDurationMs": 24.5,
    "peakMemoryMb": 42.1
  },
  "data": {
    "patient": {
      "fullName": {
        "value": "John Doe",
        "confidence": "HIGH",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      },
      "dateOfBirth": {
        "value": "15 Jan 1995",
        "confidence": "HIGH",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      },
      "patientId": {
        "value": "MC123456",
        "confidence": "HIGH",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      }
    },
    "report": {
      "reportDate": {
        "value": "12 Jan 2024",
        "confidence": "HIGH",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      },
      "facility": {
        "value": "City Medical Center",
        "confidence": "MEDIUM",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      },
      "documentType": {
        "value": "Laboratory Report",
        "confidence": "HIGH",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      }
    },
    "laboratoryResults": [
      {
        "testName": "Hemoglobin",
        "value": "14.2",
        "unit": "g/dL",
        "referenceRange": "13.0 - 17.0",
        "confidence": "HIGH",
        "source": "Page 1",
        "verificationStatus": "UNVERIFIED"
      }
    ],
    "medications": [],
    "notes": "Extracted via local PyMuPDF engine. All values require patient verification."
  }
}
```

---

## 5. Implementation Checkpoints & Verification Gates

```
+----------------------------------------------------------------------------------------------------+
| Checkpoint 1: Integration Plan, Security Risk Register & Phase 2D.2 Audit [COMPLETE]              |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 2: Python Extraction Worker & Safe Binary Protocol (worker/ + pytest)                  |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 3: Prisma Schema Updates & Migration (Jobs, Encrypted Results, Revisions)               |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 4: Node.js Worker Bridge, Lifecycle Orchestrator & Cryptographic Storage                |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 5: Authenticated REST API Endpoints, CSRF & Rate Limiting                               |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 6: Frontend API Service & State Machine Integration (Preserving Synthetic Demo Mode)    |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 7: Patient Confirmation Workflow, Revisions & Optimistic Concurrency                    |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 8: Comprehensive Automated Testing (22 Backend Cases + Worker Unit Tests)               |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Checkpoint 9: Final Documentation Deliverables & Implementation Report                             |
+----------------------------------------------------------------------------------------------------+
```

---

## 6. Fallback & Operational Recovery Procedures

1. **Subprocess Crash or Abnormal Exit:** If the Python worker crashes (e.g. segmentation fault in C++ bindings), the Node.js orchestrator catches the non-zero exit code, sets job status to `FAILED`, stores a sanitized error message (e.g., `"Document processing failed due to internal parser error."`), and cleans up all temporary buffers.
2. **Worker Timeout:** If processing exceeds 60 seconds, `taskkill /F /T /PID` is executed on Windows to kill the worker process and all child threads. Status transitions to `FAILED` with timeout reason.
3. **Optimistic Locking Conflict on Review:** If a patient submits edits while another tab updated the revision, backend responds with `409 Conflict`. The UI notifies the user and prompts to reload the latest revision without overwriting.
4. **Unsupported File Format:** If a file cannot be parsed as a PDF or image, the worker immediately rejects the document with status `UNSUPPORTED_FORMAT`, consuming $< 100\text{ ms}$ of compute.
