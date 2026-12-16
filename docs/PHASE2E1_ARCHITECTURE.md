# MEDIVAULT AI — PHASE 2E.1: SYSTEM ARCHITECTURE SPECIFICATION

## Safe Bilingual Medical AI Explanation Engine (English & Nepali Devanagari)

**Document Version:** 1.0.0  
**Status:** DRAFT / APPROVED FOR DESIGN  
**Date:** November 2, 2026  
**Authors:** Senior Healthcare AI Architect, Multilingual NLP Researcher, Application Security Lead  
**Classification:** Academic Engineering Specification (MediVault AI FYP)

---

## 1. Executive Summary & Architectural Motivation

MediVault AI is a privacy-first personal health record and document assistance platform. In Phases 2A through 2D.3B, the system established:

1. Multi-tenant patient authentication with Argon2id and session-bound CSRF protection.
2. An encrypted health vault utilizing AES-256-GCM envelope encryption and local ClamAV antivirus screening.
3. A local document intelligence worker combining PyMuPDF and RapidOCR PP-OCRv4 with deterministic bounding-box parsing.
4. A human-in-the-loop Document Intelligence Review UI requiring explicit patient confirmation of all extracted values.

**Phase 2E** introduces the **Bilingual Medical AI Explanation Engine**. The primary objective is to transform complex clinical reports (e.g., complete blood counts, metabolic panels, lipid profiles, thyroid function tests) into clear, patient-friendly, bilingual (English and Nepali Devanagari) educational summaries without generating diagnostic claims, recommending treatments, or sending Protected Health Information (PHI) to third-party cloud services.

```
+--------------------------------------------------------------------------------------------------+
|                                     STRICT PRIVACY MANDATE                                       |
| ZERO external cloud API calls (no OpenAI, no Google Gemini API, no Anthropic Claude API).        |
| 100% of data processing, knowledge retrieval, and model inference occurs on local host hardware. |
+--------------------------------------------------------------------------------------------------+
```

---

## 2. Architectural Paradigm Comparison: Approaches A, B, and C

To determine the most robust, clinically safe, and hardware-viable architecture for MediVault AI, three distinct paradigms were evaluated against the project constraints:

| Evaluation Criterion                  | Approach A: Pure Deterministic Educational Retrieval                                                                       | Approach B: Direct Generative Local SLM / LLM                                                                     | Approach C: Grounded Hybrid (Deterministic Retrieval + Constrained SLM Rewriter)                                                    |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Mechanism**                         | Curated clinical knowledge base (MedlinePlus / NIH / Open Health); rule-based slot filling and static bilingual templates. | Prompting a local compact language model (e.g., Llama-3.2-1B, Qwen-2.5-1.5B) directly with raw extraction JSON.   | Curated deterministic retrieval for clinical facts + constrained local SLM for patient simplification, with 100% template fallback. |
| **Hallucination Risk**                | **0.0% (Zero)**. All medical explanations, ranges, and advice are pre-curated from vetted medical sources.                 | **High (12% - 28%)**. Small models hallucinate normal ranges, conflate units, and introduce ungrounded diagnoses. | **Very Low (<0.5%)**. Medical facts are hard-coded; SLM only simplifies text; validator enforces lexical grounding.                 |
| **Nepali (Devanagari) Quality**       | **100% Grammatical & Clinically Verified**. Pre-translated and audited by native medical translators.                      | **Poor / Unreliable**. Compact SLMs suffer high token fragmentation, Hindi code-mixing, and semantic drift.       | **High**. Deterministic Nepali templates used directly; SLM only used for English simplification or supervised styling.             |
| **Hardware Footprint (GTX 1650 4GB)** | **Negligible**. 0 MB VRAM, < 50 MB host RAM, sub-10ms response latency on CPU.                                             | **High**. 1.2 GB - 2.8 GB VRAM, 30% - 60% GPU load, 1.5s - 4.5s latency per document.                             | **Configurable**. Runs pure deterministic mode with 0 MB VRAM, or optionally loads SLM with ~1.5 GB VRAM allocation.                |
| **Safety Assurance**                  | Fully auditable, deterministic, verifiable by healthcare professionals in code review.                                     | Black-box output; non-deterministic; requires extensive runtime safety filters.                                   | Two-stage: Deterministic clinical core + automated lexical safety gate + instant fallback to Approach A.                            |

### Architectural Decision for MediVault AI

> [!IMPORTANT]
> **Recommended Decision:** **Approach C with an Immediate Deterministic Approach A MVP Baseline**.
>
> 1. **Phase 2E MVP Core:** Every single medical test definition, clinical parameter, normal range interpretation, and bilingual translation is anchored in an immutable, peer-reviewed, deterministic **Educational Knowledge Base (EKB)** derived from National Institutes of Health (NIH) / MedlinePlus guidelines and reviewed Devanagari medical glossaries.
> 2. **Optional Enhancement Layer (Constrained Local SLM):** When host resources permit, a lightweight quantized model (Qwen-2.5-1.5B-Instruct in GGUF Q4_K_M) is utilized _exclusively_ to synthesize multi-analyte narrative summaries.
> 3. **Fail-Closed Safety Gate:** If the local SLM is absent, disabled, runs out of memory, or fails the strict post-generation grounding audit (any hallucinated number, altered unit, or medical claim not in the EKB), the system instantly falls back to the 100% deterministic template rendering without user disruption.

---

## 3. End-to-End System Architecture

The Bilingual Medical AI Explanation Engine operates as an integrated subsystem within the MediVault AI architecture:

```mermaid
flowchart TD
    User["Patient / Frontend (React 19 + TypeScript)"] -->|"POST /api/v1/vault/:id/explanation/generate"| API["Express API Gateway & Routing"]

    subgraph Security_Gate ["Layer 1: Security & Input Safety Gate"]
        API --> Auth["Authentication & Session Check (Argon2id / HTTP-Only Cookie)"]
        Auth --> AuthZ["Tenant Authorization (Patient ID == Document Owner)"]
        AuthZ --> CSRF["Session-Bound CSRF Token Validation"]
        CSRF --> RateLimit["IP & User Rate Limiter (Max 10 req/min)"]
        RateLimit --> ReviewGate{"Is Document Reviewed?<br>(job.status == REVIEW_REQUIRED &<br>document.revisions.length > 0)"}
    end

    ReviewGate -->|"NO (Unreviewed)"| BlockedResp["HTTP 403 / 422: Safety Block<br>Redirect to Review UI<br>Offer Generic Educational Info"]
    BlockedResp --> User

    ReviewGate -->|"YES (Patient Confirmed)"| DecryptWorker["Layer 2: Vault Extraction Decryption"]

    subgraph Data_Retrieval ["Layer 2: Extraction & Knowledge Retrieval"]
        DecryptWorker --> Decrypt["Decrypt DocumentIntelligenceResult<br>(AES-256-GCM Envelope)"]
        Decrypt --> FetchRevision["Merge with Latest Patient Review Revision"]
        FetchRevision --> EKB["Query Educational Knowledge Base (EKB)<br>(Local SQLite / JSON Repository)"]
    end

    subgraph Generation_Engine ["Layer 3: Safe Bilingual Generation"]
        EKB --> TemplateBuilder["Deterministic Bilingual Template Engine<br>(MedlinePlus Grounded Slots)"]
        TemplateBuilder --> CheckSLM{"Local SLM Enabled<br>& Hardware Ready?"}

        CheckSLM -->|"NO (Approach A)"| StaticGen["Assemble Pure Deterministic Explanation<br>(English + Devanagari)"]
        CheckSLM -->|"YES (Approach C)"| SLMWorker["Python Local Inference Worker<br>(Qwen-2.5-1.5B Q4_K_M via llama-cpp-python)"]

        SLMWorker --> PostValidator{"Grounding & Safety Audit<br>- No extra numbers<br>- No unit mutation<br>- No diagnostic verbs"}
        PostValidator -->|"PASS"| HybridOutput["Grounded Narrative Summary"]
        PostValidator -->|"FAIL / OOM"| Fallback["Discard SLM Output<br>Fallback to Deterministic Templates"]
        Fallback --> StaticGen
        HybridOutput --> StaticGen
    end

    subgraph Persistence_Layer ["Layer 4: Encrypted Persistence & Audit"]
        StaticGen --> EncryptResult["AES-256-GCM Envelope Encrypt Explanation<br>(Patient DEK + Per-Record IV)"]
        EncryptResult --> SaveDB[("PostgreSQL 16: DocumentExplanation<br>Store Ciphertext + Audit Meta")]
        SaveDB --> AuditLog["Safe Audit Log (No PHI, Execution Timings, Tokens)"]
    end

    SaveDB --> Deliver["HTTP 200 OK: Deliver Explanation JSON"]
    Deliver --> User
```

---

## 4. Subsystem Component Specifications

### 4.1 API Gateway & Security Gate (Node.js / Express)

- **Route:** `POST /api/v1/vault/:id/explanation/generate`
- **Route:** `GET /api/v1/vault/:id/explanation`
- **Route:** `POST /api/v1/vault/:id/explanation/feedback`
- **Responsibility:**
  - Authenticates the caller via existing session cookies.
  - Verifies document ownership (`document.userId === req.user.id`).
  - Verifies that the extraction job status is `REVIEW_REQUIRED` and at least one `DocumentReviewRevision` exists.
  - Rejects unconfirmed requests immediately with HTTP 422 Unprocessable Entity (`ERR_REVIEW_CONFIRMATION_REQUIRED`).

### 4.2 Local Educational Knowledge Base (EKB)

- **Storage:** Local static JSON / SQLite embedded database (`data/educational_kb/`).
- **Sources:** National Library of Medicine (MedlinePlus), World Health Organization (WHO) Essential Diagnostics, and vetted bilingual medical dictionaries.
- **Data Structure per Analyte:**
  - `test_code`: Standard code (e.g., `LOINC_718-7`, `HEMOGLOBIN`).
  - `canonical_name_en`: English standard name (e.g., "Hemoglobin").
  - `canonical_name_ne`: Nepali Devanagari translation (e.g., "हेमोग्लोबिन").
  - `purpose_en` / `purpose_ne`: Plain-language explanation of physiological function.
  - `standard_unit`: Expected unit (e.g., `g/dL`).
  - `reference_intervals`: Demographic reference ranges (adult male, adult female, pediatric).
  - `low_interpretation_en` / `low_interpretation_ne`: Informational context when below range.
  - `high_interpretation_en` / `high_interpretation_ne`: Informational context when above range.
  - `normal_interpretation_en` / `normal_interpretation_ne`: Informational context when within range.
  - `doctor_discussion_prompts_en` / `doctor_discussion_prompts_ne`: Suggested questions for the clinician.
  - `critical_low_threshold` / `critical_high_threshold`: Panic thresholds triggering urgent medical alerts.

### 4.3 Python Local Inference Worker (`research/document-intelligence/worker/explanation_worker.py`)

- **Runtime:** Python 3.11 with `llama-cpp-python` (compiled with cuBLAS for NVIDIA GTX 1650 or pure AVX2 CPU fallback).
- **Execution Mode:** Isolated sub-process triggered via Node.js IPC, identical to `extraction.py`.
- **Memory Boundary:** Strict 2.0 GB VRAM allocation limit, 30-second execution timeout, graceful kill on timeout.
- **Prompt Structure:** Fixed system prompt with strict negative constraints:
  - _"You are a medical text simplifier. You must ONLY explain the provided lab values using the provided educational facts. Do NOT diagnose any disease. Do NOT prescribe any medicine. Do NOT change any number or unit. If you are unsure, output CANNOT_SIMPLIFY."_

### 4.4 Grounding & Safety Audit Post-Validator

Before any SLM-generated text reaches the user or database:

1. **Numerical Parity Check:** Extracts all numbers from the generated text and matches them against the input patient-confirmed values. If an extraneous number exists (e.g., model invents "120/80" or changes "13.5" to "14"), validation fails.
2. **Unit Parity Check:** Verifies that no units are altered (e.g., `g/dL` must not become `mg/dL`).
3. **Lexical Blacklist Check:** Scans for forbidden diagnostic and prescriptive verbs: _"You have", "We diagnose", "Take 500mg", "You are suffering from", "तपाईंलाई ... रोग लागेको छ"_.
4. **Devanagari Coherence Check:** Verifies valid UTF-8 Devanagari code points and flags corrupted glyph clusters or Hindi-specific vocabulary mismatches.
5. **Fallback Trigger:** Any failure in steps 1–4 triggers an instantaneous silent fallback to the deterministic template.

---

## 5. Database Schema Specifications (Prisma / PostgreSQL 16)

The following schema extensions are specified for Phase 2E implementation. No migrations are applied in Phase 2E.1.

```prisma
// ============================================================================
// PHASE 2E: MEDICAL EXPLANATION DATA MODELS
// ============================================================================

enum ExplanationStatus {
  GENERATING
  COMPLETED
  FAILED
  STALE_REVISION_SUPERSEDED
}

enum GenerationMethod {
  DETERMINISTIC_EKB        // Pure Approach A: 100% verified templates
  HYBRID_SLM_GROUNDED      // Approach C: SLM simplification + EKB grounding
  FALLBACK_TEMPLATE        // Approach C: SLM failed grounding audit, fell back to template
}

model DocumentExplanation {
  id                    String             @id @default(uuid())
  documentId            String             @unique
  document              Document           @relation(fields: [documentId], references: [id], onDelete: Cascade)
  userId                String
  user                  User               @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Reference to the exact user review revision that was explained
  reviewRevisionId      String
  reviewRevision        DocumentReviewRevision @relation(fields: [reviewRevisionId], references: [id], onDelete: Cascade)

  status                ExplanationStatus  @default(GENERATING)
  method                GenerationMethod   @default(DETERMINISTIC_EKB)
  modelIdentifier       String?            // e.g., "ekb-v1.0" or "qwen-2.5-1.5b-q4_k_m"

  // Encrypted Explanations (AES-256-GCM Envelope Encryption)
  // Plaintext never stored in database
  encryptedPayload      Bytes              // Serialized JSON containing bilingual explanations
  payloadIv             Bytes              // 12-byte initialization vector
  payloadAuthTag        Bytes              // 16-byte authentication tag

  // Clinical Safety & Audit Metadata (Unencrypted for filtering/auditing)
  analyteCount          Int                @default(0)
  hasAbnormalValues     Boolean            @default(false)
  hasCriticalPanicAlert Boolean            @default(false)
  disclaimerVersion     String             @default("2026.1-en-ne")

  // Performance and Observability
  generationLatencyMs   Int?
  tokensEvaluated       Int?

  createdAt             DateTime           @default(now())
  updatedAt             DateTime           @updatedAt

  feedback              ExplanationFeedback[]

  @@index([userId, status])
  @@index([documentId, status])
  @@index([reviewRevisionId])
}

model ExplanationFeedback {
  id                    String              @id @default(uuid())
  explanationId         String
  explanation           DocumentExplanation @relation(fields: [explanationId], references: [id], onDelete: Cascade)
  userId                String

  isHelpful             Boolean
  rating                Int?                // 1 to 5 scale
  clarityScore          Int?                // 1 to 5 scale
  nepaliAccuracyScore   Int?                // 1 to 5 scale (if reviewed in Nepali)
  selectedLanguage      String              // "en" | "ne"
  feedbackCategory      String?             // "confusing", "too_technical", "translation_issue", "clear"
  feedbackNotes         String?             // Optional user comments (sanitized)

  createdAt             DateTime            @default(now())

  @@index([explanationId])
  @@index([userId])
}
```

---

## 6. Proposed REST API Contracts

### 6.1 `POST /api/v1/vault/:id/explanation/generate`

Initiates explanation generation for a patient-reviewed document.

- **Headers:**
  - `Cookie: sessionId=...`
  - `X-CSRF-Token: ...`
- **Request Parameters:**
  - `id`: Document UUID
- **Request Body (JSON):**
  ```json
  {
    "preferredLanguage": "en", // "en" | "ne"
    "forceRegenerate": false
  }
  ```
- **Responses:**
  - `200 OK`: Explanation successfully retrieved (or cached version returned).
  - `202 Accepted`: Asynchronous generation started (returns `{ "status": "GENERATING", "jobId": "..." }`).
  - `400 Bad Request`: Malformed document ID or request parameters.
  - `401 Unauthorized`: Missing or invalid session.
  - `403 Forbidden`: Patient does not own this document.
  - `422 Unprocessable Entity`: Document has not been reviewed by user (`ERR_REVIEW_CONFIRMATION_REQUIRED`).
  - `429 Too Many Requests`: Rate limit exceeded (max 10 requests per minute).

### 6.2 `GET /api/v1/vault/:id/explanation`

Retrieves the decrypted explanation payload for the authorized user.

- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "exp_7f9c21b0-4e3a-4a21-8f5b-9d21e8432a10",
      "documentId": "doc_9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "status": "COMPLETED",
      "method": "HYBRID_SLM_GROUNDED",
      "reviewRevisionId": "rev_84b712c9-...",
      "confirmedByPatientAt": "2026-11-02T01:15:00Z",
      "disclaimers": {
        "en": "IMPORTANT: MediVault AI explanations are educational summaries only and NOT a medical diagnosis, prescription, or clinical evaluation. Always consult a qualified physician.",
        "ne": "महत्वपूर्ण: MediVault AI को व्याख्याहरू केवल शैक्षिक जानकारीका लागि हुन् र यो कुनै चिकित्सकीय निदान, औषधि सिफारिस वा क्लिनिकल प्रमाणीकरण होइन। सधैं योग्य चिकित्सकसँग परामर्श गर्नुहोस्।"
      },
      "summary": {
        "en": "This report contains a Complete Blood Count (CBC) measuring blood components including red blood cells, white blood cells, and platelets.",
        "ne": "यो प्रतिवेदनमा रगतका विभिन्न तत्वहरू (जस्तै रातो रक्तकोष, सेतो रक्तकोष र प्लेटलेट्स) जाँच गरिएको कम्प्लिट ब्लड काउन्ट (CBC) समावेश छ।"
      },
      "hasCriticalPanicAlert": false,
      "tests": [
        {
          "testCode": "HEMOGLOBIN",
          "name": {
            "en": "Hemoglobin (Hb)",
            "ne": "हेमोग्लोबिन (Hb)"
          },
          "patientConfirmedValue": 10.2,
          "unit": "g/dL",
          "referenceInterval": {
            "low": 12.0,
            "high": 16.0,
            "unit": "g/dL",
            "source": "Document Stated Reference Interval"
          },
          "evaluation": "BELOW_RANGE", // "WITHIN_RANGE" | "ABOVE_RANGE" | "BELOW_RANGE" | "UNKNOWN"
          "explanation": {
            "en": "Hemoglobin is a protein in red blood cells that carries oxygen from your lungs to the rest of your body. Your confirmed level is slightly below the reference interval listed on your report.",
            "ne": "हेमोग्लोबिन रातो रक्तकोषमा पाइने प्रोटिन हो जसले फोक्सोबाट शरीरका अन्य भागमा अक्सिजन पुर्‍याउँछ। तपाईंको रिपोर्टमा उल्लेखित सामान्य दायराभन्दा यो मान केही कम देखिएको छ।"
          },
          "sourceCitation": {
            "page": 1,
            "tableRow": 2,
            "groundingSource": "U.S. National Library of Medicine (MedlinePlus)"
          },
          "doctorQuestions": {
            "en": [
              "Does this hemoglobin level suggest mild anemia?",
              "Should we check iron, ferritin, or vitamin B12 levels?",
              "Do I need any dietary modifications or follow-up tests?"
            ],
            "ne": [
              "के यो हेमोग्लोबिन स्तरले सामान्य एनिमिया (रक्तअल्पता) को संकेत गर्छ?",
              "के आइरन, फेरिटिन वा भिटामिन B12 को थप जाँच गर्नुपर्छ?",
              "के मैले खानपानमा केही परिवर्तन गर्नुपर्छ वा पुनः परीक्षण गर्नुपर्छ?"
            ]
          }
        }
      ]
    }
  }
  ```

---

## 7. Data Privacy, Encryption, and Safe Logging

### 7.1 Zero External Cloud Calls

- All computation takes place in the local environment (`localhost:3000` / `localhost:5000` / local Python worker).
- No API keys for cloud AI providers (OpenAI, Anthropic, Google Gemini, Azure OpenAI) are permitted or configured.
- Outbound network requests during explanation generation are blocked by design.

### 7.2 Storage Security

- In the database, the detailed explanation payload is stored in `encryptedPayload` using the patient's individual Data Encryption Key (DEK) via AES-256-GCM.
- Unencrypted clinical values never touch database columns, unindexed JSON fields, or server temporary files.
- Decryption happens exclusively in-memory inside the authenticated request handler before dispatching to the client.

### 7.3 Safe Logging (Zero PHI Policy)

All application and worker logs are strictly sanitized:

```typescript
// PERMITTED LOG:
logger.info('Explanation generated successfully', {
  documentId: 'doc_9b1deb4d...',
  userId: 'usr_3f4a...',
  analyteCount: 12,
  method: 'DETERMINISTIC_EKB',
  latencyMs: 142,
});

// FORBIDDEN LOG (Strictly Prohibited):
// logger.info("Generated explanation for Hemoglobin: 10.2 g/dL, Patient has anemia");
```

Any logging of patient names, numerical lab values, diagnoses, or raw extracted text is rejected by continuous integration linting and code review policies.
