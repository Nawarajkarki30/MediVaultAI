# MEDIVAULT AI — PHASE 2D.2: MEDICAL DOCUMENT AI ARCHITECTURAL DECISION RECORD (ADR)

**ADR Number:** ADR-2026-11-2D2  
**Title:** Selection of Candidate E (Hybrid Vector-OCR with Clinical Safety Verification) for Medical Document Intelligence  
**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Academic Milestone:** Final-Year Engineering Project — Phase 2D.2 Architecture Decision  
**Decision Makers:** Full-Stack Architect, AI/ML Researcher, Healthcare Privacy & Security Engineer  
**Status:** **APPROVED & ADOPTED**

---

## 1. Context and Problem Statement

MediVault AI requires an automated document-intelligence engine capable of ingesting diverse patient medical records (laboratory reports, discharge summaries, outpatient prescriptions, and diagnostic evaluations) and converting them into structured, searchable health metrics.

### 1.1 Non-Negotiable System Constraints

1. **Strict Local Processing (Zero Cloud AI):** In compliance with patient privacy safeguards and medical ethics, patient documents must never be transmitted to external third-party cloud AI APIs (such as OpenAI, Google Gemini, or Anthropic Claude). All extraction must execute entirely within the local host environment.
2. **Hardware Boundary:** The deployment hardware profile represents standard hospital workstation / personal consumer computing: an 8-core CPU, 16 GB system RAM, and an NVIDIA GeForce GTX 1650 with **4,096 MiB (4.0 GB) VRAM**.
3. **Medical Safety Mandate (FYP Target):** Automated field extraction must achieve $\ge 95\%$ accuracy on _automatically accepted_ structured fields. Critical errors (such as decimal point shifts or incorrect medication dosages) must be prevented through fail-safe design. Ambiguous or low-confidence entries must be routed to human review rather than blindly accepted.

---

## 2. Evaluated Candidate Paradigms

| Candidate Option                           | Architecture                                       | Feasibility on Host Hardware       | Pros                                                                                                                         | Cons                                                                                                                      |
| :----------------------------------------- | :------------------------------------------------- | :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| **Candidate A: PyMuPDF 2.0**               | C++ Vector Stream Extraction                       | **EXECUTED** (< 50 MB RAM, 0 VRAM) | Ultra-fast (22.8 ms), high fidelity (79.51% exact match) on native digital PDFs.                                             | Completely blind to scanned, photographed, or handwritten images (0.00% coverage on raster data; 256 omissions).          |
| **Candidate B: PaddleOCR-VL-1.6**          | Multimodal Vision-Language Model                   | **NOT TESTED (Hardware Blocked)**  | Integrated table and document structure parsing.                                                                             | Unrunnable on GTX 1650 (requires $\ge 8$ GB VRAM; host has 4.0 GB VRAM).                                                  |
| **Candidate C: Qwen2-VL-7B**               | 7B Vision-Language Foundation Model                | **NOT TESTED (Hardware Blocked)**  | High semantic reasoning over unstructured cursive handwriting.                                                               | Triggers fatal CUDA Out-Of-Memory (`CUDA OOM` on 4.0 GB VRAM); violates local execution constraint if cloud-offloaded.    |
| **Candidate D: RapidOCR PP-OCRv4**         | DBNet + SVTR ONNXRuntime                           | **EXECUTED** (145 MB RAM, 0 VRAM)  | Robust CPU execution; processes scanned and printed bilingual text without GPU.                                              | Blindly auto-accepts 100% of fields with 56.88% accuracy (163 incorrectly accepted fields on test set); 3,750 ms latency. |
| **Candidate E: MediVault Hybrid Pipeline** | PyMuPDF Vector + RapidOCR Fallback + Safety Guards | **EXECUTED** (155 MB RAM, 0 VRAM)  | Highest total exact match (60.58%), lowest critical errors (20), 10.3 ms avg latency, catches 77 errors via review triggers. | Does not achieve 95% target autonomously; mandates human-in-the-loop review for all non-vector documents.                 |

---

## 3. The Decision: Candidate E (MediVault Hybrid Pipeline)

The engineering team has formally selected **Candidate E (MediVault Hybrid Pipeline)** as the approved production document-understanding architecture for Phase 2D.3 implementation.

```mermaid
flowchart TD
    DocInput[Uploaded Medical Document<br/>PDF, PNG, JPG] --> EngineRouter{Document Type<br/>& Content Probe}

    %% Branch 1: Vector PDF
    EngineRouter -->|Native Digital PDF<br/>Text Stream >= 50 chars| FastPath[Stage 1: PyMuPDF Fast-Path<br/>Direct Vector Extraction]

    %% Branch 2: Rasterized / Scanned
    EngineRouter -->|Scanned / Photographed /<br/>Handwritten / Zero Text| RasterPath[Stage 2: RapidOCR ONNX<br/>DBNet + SVTR CPU Pipeline]

    FastPath --> EntityExtraction[Stage 3: Medical Entity Normalization<br/>Lab Metrics, Units, Reference Ranges, Rx Orders]
    RasterPath --> EntityExtraction

    EntityExtraction --> SafetyGuard[Stage 4: Clinical Safety Verification<br/>PBV Sanity, High-Alert Meds, Decimal Shift Checks]

    SafetyGuard --> ConfidenceCheck{Confidence >= 0.85<br/>AND No Warnings?}

    ConfidenceCheck -->|YES| AutoAccept[Auto-Accepted Extraction<br/>Accuracy >= 95%]
    ConfidenceCheck -->|NO| ReviewQueue[Stage 5: Phase 2D.1 Review UI<br/>Mandatory Patient/Clinician Validation]

    AutoAccept --> CommitVault[(Phase 2C Encrypted Vault)]
    ReviewQueue --> CommitVault
```

### 3.1 Architectural Decomposition

The Hybrid Pipeline operates in five coordinated stages:

1. **Stage 1 — Vector Fast-Path (PyMuPDF):**
   - Inspects incoming PDF text streams using MuPDF bindings.
   - If valid text spans exceed the minimal density threshold ($\ge 50$ printable characters) and table boundaries align, text is parsed directly from vector streams without rasterization.
   - Processing latency: **$15 - 25\text{ ms}$** per page.
   - Memory usage: $< 40\text{ MB}$ RAM.

2. **Stage 2 — Layout-Aware OCR Fallback (RapidOCR PP-OCRv4 ONNX):**
   - If the document is an image (PNG, JPG) or a scanned PDF devoid of digital text streams, the document is rendered at $200\text{ DPI}$ and dispatched to the ONNXRuntime execution engine.
   - Employs DBNet for polygonal text line detection and SVTR for multi-script text recognition.
   - Processing latency: **$250 - 450\text{ ms}$** per page on CPU.
   - Memory usage: $< 250\text{ MB}$ RAM; **$0\text{ MB}$ VRAM**.

3. **Stage 3 — Medical Entity Normalization Layer:**
   - Deterministic regular expression and dictionary lookup parses raw text lines into structured `LabMetricRecord` and `MedicationRecord` entities.
   - Canonicalizes laboratory test identifiers (`Hemoglobin`, `WBC`, `Platelets`, `Creatinine`, `Total Cholesterol`, etc.) and clinical units (`g/dL`, `mg/dL`, `x10^3/uL`, `%`, `mmol/L`).

4. **Stage 4 — Clinical Safety Verification Engine:**
   - **Physiological Boundary Validation (PBV):** Cross-references extracted numerical values against biological plausibility ranges. Flags decimal shift anomalies (e.g., `142 g/dL` for Hemoglobin).
   - **High-Alert Pharmaceutical Screening:** Flags any prescription containing narrow therapeutic index medications (Warfarin, Digoxin, Insulin, Levothyroxine).
   - **Multi-Factor Confidence Scoring:** Computes confidence based on token detection probabilities, unit validity, and range boundaries.

5. **Stage 5 — Review Queue Routing:**
   - Fields satisfying $C \ge 0.85$ without safety flags are marked as `Auto-Accepted`.
   - Any field with $C < 0.85$, missing unit, or safety warning is routed to the **Phase 2D.1 Document Intelligence Review UI** for mandatory side-by-side verification before persistence into the Phase 2C encrypted vault.

---

## 4. Hardware Resource Budget & Performance Guarantees

The Hybrid Pipeline satisfies all operational constraints of the target host environment:

| Operational Metric    | Host Hardware Limit                       | Candidate E Hybrid Budget                         | Margin / Headroom                            |
| :-------------------- | :---------------------------------------- | :------------------------------------------------ | :------------------------------------------- |
| **System RAM**        | $15.84\text{ GB}$ ($2.30\text{ GB}$ free) | Peak $< 400\text{ MB}$                            | $> 1.9\text{ GB}$ available headroom         |
| **Dedicated VRAM**    | $4,096\text{ MiB}$ (GTX 1650)             | **$0\text{ MB}$ VRAM** (CPU ONNX)                 | $100\%$ GPU available for OS / UI rendering  |
| **CPU Utilization**   | 8 cores AMD64                             | 2–4 ONNX inference threads                        | Background friendly; zero UI thread blocking |
| **Average Latency**   | $< 2,000\text{ ms}$ acceptable            | Native: $20\text{ ms}$ / Scanned: $350\text{ ms}$ | **$5\times - 10\times$ faster than ceiling** |
| **Network Footprint** | $0\text{ KB}$ (Strict Airgap)             | **$0\text{ KB}$ network transmission**            | $100\%$ offline privacy compliant            |

---

## 5. FYP Accuracy Target Verification & Empirical Verdict

- **FYP Target Mandate:** Assess whether candidates achieve $\ge 95\%$ accuracy on automatically accepted structured fields.
- **Empirical Verdict:** **NOT ACHIEVED.**
  - On the untouched 80-document final test set, **no model reached the 95% threshold**.
  - The peak measured auto-accepted accuracy was **$83.64\%$ ($46 / 55$)** achieved by Candidate E on Category A (Native Digital PDFs) after filtering high-alert medications.
  - Across all four evaluated categories on the untouched test set, Candidate E achieved **$57.21\%$ ($115 / 201$)** on auto-accepted fields, while Candidate D achieved **$56.88\%$ ($215 / 378$)**.
  - The primary bottlenecks are cursive handwriting ($7.69\%$ exact match) and degraded scanned/bilingual text ($52.83\% - 65.77\%$ exact match).
- **Clinical Safety Implication:** Because the $95\%$ accuracy target was not achieved autonomously, **silent automatic persistence into patient health records is clinically unsafe**. For Phase 2D.3, all non-vector documents and any field flagged with low confidence or high-alert warnings must mandate side-by-side verification in the **Phase 2D.1 Document Intelligence Review UI**.
- **Why Candidate E Remains the Adopted Choice:**
  1. _Highest Accuracy:_ Delivers the highest overall field exact match ($60.58\%$, $229 / 378$), outperforming Candidate D ($56.88\%$) and Candidate A ($25.66\%$).
  2. _Error Interception:_ Intercepts $77$ incorrect extractions that Candidate D blindly accepts, correctly routing them to human review.
  3. _Ultra-Low Latency:_ Averages **$10.3\text{ ms}$** per document ($364\times$ faster than Candidate D's $3,750\text{ ms}$).
  4. _Zero GPU Footprint:_ Runs comfortably in $155\text{ MB}$ RAM on host CPU with $0\text{ MB}$ VRAM, preserving GPU resources.

---

## 6. Phase 2D.3 Integration Roadmap

```mermaid
timeline
    title Phase 2D.3 Implementation Roadmap
    Milestone 1 : Python Intelligence Micro-Worker : Lightweight background CLI service for PDF / OCR dispatch
    Milestone 2 : Encrypted Decryption Bridge : Secure in-memory plaintext piping from Phase 2C Vault
    Milestone 3 : Review UI Backend Wiring : Expose `/api/vault/:id/intelligence` endpoint with structured JSON
    Milestone 4 : Real-Time Correction Persistence : Save patient overrides and verification checklist to DB
```

1. **Worker Process Integration:** Package Candidate E as a lightweight Python worker spawned by the Node.js/Express backend via secure standard I/O (IPC) or local REST loopback.
2. **Encrypted In-Memory Bridge:** When a patient uploads an encrypted document (Phase 2C), the backend temporarily decrypts the DEK into memory, streams plaintext to the worker in-memory buffer, and immediately clears the buffer post-extraction.
3. **Phase 2D.1 Review UI Synchronization:** The extraction JSON maps directly to the Phase 2D.1 React UI components:
   - `extracted_fields.lab_results` $\rightarrow$ Interactive Lab Results Table
   - `extracted_fields.medications` $\rightarrow$ Outpatient Prescriptions List
   - `requires_manual_review` $\rightarrow$ "Needs Review" Banner and Amber Caution Badges.
