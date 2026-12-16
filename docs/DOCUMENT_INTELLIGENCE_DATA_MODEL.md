# MEDIVAULT AI — DOCUMENT INTELLIGENCE DATA MODEL SPECIFICATION

**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Milestone:** Phase 2D.3A Data Model Specification  
**Architecture:** PostgreSQL 16 + Prisma ORM + AES-256-GCM Envelope Encryption  
**Date:** November 2026

---

## 1. Relational Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ medical_documents : "owns"
    medical_documents ||--o{ document_intelligence_jobs : "has"
    medical_documents ||--o{ document_intelligence_results : "has"
    medical_documents ||--o{ document_review_revisions : "has"
    document_intelligence_jobs ||--o| document_intelligence_results : "produces"

    medical_documents {
        string id PK
        string ownerId FK
        string title
        string originalFileName
        string mimeType
        DocumentCategory category
        int fileSize
        DocumentStatus status
        datetime createdAt
        datetime deletedAt
    }

    document_intelligence_jobs {
        string id PK
        string documentId FK
        IntelligenceJobStatus status
        IntelligenceEngine engine
        string errorMessage
        datetime startedAt
        datetime completedAt
        datetime createdAt
        datetime updatedAt
    }

    document_intelligence_results {
        string id PK
        string jobId FK "unique"
        string documentId FK
        int schemaVersion
        string encryptedPayload "Base64 AES-256-GCM"
        string encryptedDek "Base64 Wrapped DEK"
        string dekNonce "Base64 (12 bytes)"
        string dekAuthTag "Base64 (16 bytes)"
        string payloadNonce "Base64 (12 bytes)"
        string payloadAuthTag "Base64 (16 bytes)"
        string summaryJson "Non-sensitive metrics (NO PHI)"
        datetime createdAt
        datetime updatedAt
    }

    document_review_revisions {
        string id PK
        string documentId FK
        int revisionNumber "Unique per document"
        string editorId
        string encryptedChanges "Base64 AES-256-GCM"
        string encryptedDek "Base64 Wrapped DEK"
        string dekNonce "Base64 (12 bytes)"
        string dekAuthTag "Base64 (16 bytes)"
        string payloadNonce "Base64 (12 bytes)"
        string payloadAuthTag "Base64 (16 bytes)"
        string changeSummaryJson "Non-sensitive metrics (NO PHI)"
        datetime createdAt
    }
```

---

## 2. Database Entities Specification

### 2.1 `DocumentIntelligenceJob`

Tracks the asynchronous lifecycle of document processing requests.

| Column         | Type                    | Nullable | Default           | Description                                                                                         |
| :------------- | :---------------------- | :------- | :---------------- | :-------------------------------------------------------------------------------------------------- |
| `id`           | `TEXT` (UUID)           | No       | `uuid()`          | Primary Key                                                                                         |
| `documentId`   | `TEXT` (UUID)           | No       | None              | Foreign key referencing `medical_documents(id)` (`ON DELETE CASCADE`)                               |
| `status`       | `IntelligenceJobStatus` | No       | `NOT_REQUESTED`   | Lifecycle status: `NOT_REQUESTED`, `QUEUED`, `PROCESSING`, `REVIEW_REQUIRED`, `FAILED`, `CANCELLED` |
| `engine`       | `IntelligenceEngine`    | No       | `LOCAL_HYBRID_V1` | Engine identifier: `LOCAL_HYBRID_V1`                                                                |
| `errorMessage` | `TEXT`                  | Yes      | `NULL`            | Sanitized error reason if processing failed                                                         |
| `startedAt`    | `TIMESTAMP(3)`          | Yes      | `NULL`            | Timestamp when worker began processing                                                              |
| `completedAt`  | `TIMESTAMP(3)`          | Yes      | `NULL`            | Timestamp when worker completed or terminated                                                       |
| `createdAt`    | `TIMESTAMP(3)`          | No       | `now()`           | Job submission timestamp                                                                            |
| `updatedAt`    | `TIMESTAMP(3)`          | No       | Auto              | Last status update timestamp                                                                        |

---

### 2.2 `DocumentIntelligenceResult`

Stores the envelope-encrypted structured clinical extraction payload. Contains **zero plaintext PHI**.

| Column             | Type           | Nullable | Default  | Description                                                                                       |
| :----------------- | :------------- | :------- | :------- | :------------------------------------------------------------------------------------------------ |
| `id`               | `TEXT` (UUID)  | No       | `uuid()` | Primary Key                                                                                       |
| `jobId`            | `TEXT` (UUID)  | No       | None     | Unique foreign key referencing `document_intelligence_jobs(id)`                                   |
| `documentId`       | `TEXT` (UUID)  | No       | None     | Foreign key referencing `medical_documents(id)`                                                   |
| `schemaVersion`    | `INTEGER`      | No       | `1`      | Schema version identifier (enables future schema evolution)                                       |
| `encryptedPayload` | `TEXT`         | No       | None     | Base64 AES-256-GCM ciphertext of structured clinical JSON                                         |
| `encryptedDek`     | `TEXT`         | No       | None     | Base64 ephemeral DEK wrapped under Master KEK                                                     |
| `dekNonce`         | `TEXT`         | No       | None     | Base64 12-byte initialization vector for DEK wrap                                                 |
| `dekAuthTag`       | `TEXT`         | No       | None     | Base64 16-byte authentication tag for DEK wrap                                                    |
| `payloadNonce`     | `TEXT`         | No       | None     | Base64 12-byte initialization vector for payload cipher                                           |
| `payloadAuthTag`   | `TEXT`         | No       | None     | Base64 16-byte authentication tag for payload cipher                                              |
| `summaryJson`      | `TEXT`         | No       | None     | Safe operational metadata (e.g., `{"engine":"LOCAL_HYBRID_V1","durationMs":24.5,"totalPages":1}`) |
| `createdAt`        | `TIMESTAMP(3)` | No       | `now()`  | Result record creation timestamp                                                                  |
| `updatedAt`        | `TIMESTAMP(3)` | No       | Auto     | Result update timestamp                                                                           |

---

### 2.3 `DocumentReviewRevision`

Stores patient-confirmed edits with optimistic concurrency revision tracking. Contains **zero plaintext PHI**.

| Column              | Type           | Nullable | Default  | Description                                                                                            |
| :------------------ | :------------- | :------- | :------- | :----------------------------------------------------------------------------------------------------- |
| `id`                | `TEXT` (UUID)  | No       | `uuid()` | Primary Key                                                                                            |
| `documentId`        | `TEXT` (UUID)  | No       | None     | Foreign key referencing `medical_documents(id)`                                                        |
| `revisionNumber`    | `INTEGER`      | No       | None     | Monotonically increasing revision counter ($1, 2, 3\dots$). Unique per `(documentId, revisionNumber)`. |
| `editorId`          | `TEXT` (UUID)  | No       | None     | User ID of the patient who confirmed corrections                                                       |
| `encryptedChanges`  | `TEXT`         | No       | None     | Base64 AES-256-GCM ciphertext of patient corrections                                                   |
| `encryptedDek`      | `TEXT`         | No       | None     | Base64 wrapped DEK under Master KEK                                                                    |
| `dekNonce`          | `TEXT`         | No       | None     | Base64 12-byte initialization vector for DEK wrap                                                      |
| `dekAuthTag`        | `TEXT`         | No       | None     | Base64 16-byte authentication tag for DEK wrap                                                         |
| `payloadNonce`      | `TEXT`         | No       | None     | Base64 12-byte initialization vector for changes cipher                                                |
| `payloadAuthTag`    | `TEXT`         | No       | None     | Base64 16-byte authentication tag for changes cipher                                                   |
| `changeSummaryJson` | `TEXT`         | No       | None     | Non-sensitive summary metrics: count of edited fields and timestamp                                    |
| `createdAt`         | `TIMESTAMP(3)` | No       | `now()`  | Revision submission timestamp                                                                          |

---

## 3. In-Memory Domain Models (TypeScript Contracts)

When decrypted in memory by authorized services, the structured clinical data conforms to the following strict TypeScript interfaces:

```typescript
export interface ExtractedFieldItem<T = string> {
  id: string;
  fieldName: string;
  labelEn: string;
  labelNe: string;
  value: T;
  unit?: string;
  referenceRange?: string;
  confidence: 'high' | 'medium' | 'low';
  source: {
    page: number;
    table?: string;
    row?: number;
    snippet?: string;
  };
  verificationStatus: 'unverified' | 'flagged' | 'reviewed';
  isFlagged?: boolean;
  userCorrection?: {
    originalValue: string;
    correctedValue: string;
    reason?: string;
    timestamp: string;
  };
}

export interface ExtractedLabResult {
  id: string;
  testName: string;
  extractedValue: string;
  unit: string;
  referenceRange: string;
  confidence: 'high' | 'medium' | 'low';
  source: SourceReferenceLocation;
  verificationStatus: 'unverified' | 'flagged' | 'reviewed';
  isFlagged?: boolean;
  userCorrection?: PatientCorrection;
}

export interface ExtractedMedication {
  id: string;
  medicationName: string;
  strength: string;
  instructions: string;
  frequency: string;
  confidence: 'high' | 'medium' | 'low';
  source: SourceReferenceLocation;
  verificationStatus: 'unverified' | 'flagged' | 'reviewed';
  warningNotice?: string;
  userCorrection?: PatientCorrection;
}
```

---

## 4. Job State Machine & Lifecycle Transitions

```mermaid
stateDiagram-v2
    [*] --> NOT_REQUESTED
    NOT_REQUESTED --> QUEUED : Patient requests extraction (POST /intelligence)
    QUEUED --> PROCESSING : Worker dequeues job & begins execution
    QUEUED --> CANCELLED : Patient cancels (POST /intelligence/cancel)
    PROCESSING --> REVIEW_REQUIRED : Extraction succeeds & result encrypted
    PROCESSING --> FAILED : Error or Timeout (>60s)
    PROCESSING --> CANCELLED : Patient cancels
    REVIEW_REQUIRED --> REVIEW_REQUIRED : Patient edits & saves revision (PATCH /intelligence/review)
    FAILED --> QUEUED : Patient retries extraction
```
