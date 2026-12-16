# MEDIVAULT AI — PHASE 2E.1: CLINICAL & TECHNICAL RISK REGISTER

## Failure Modes, Probability, Impact, Mitigations, and Residual Risk Analysis

**Document Version:** 1.0.0  
**Status:** DRAFT / APPROVED FOR DESIGN  
**Date:** November 2, 2026  
**Authors:** Healthcare Risk Manager, Application Security Lead, AI Safety Auditor  
**Classification:** Academic Engineering Governance (MediVault AI FYP)

---

## 1. Governance & Risk Management Methodology

MediVault AI handles sensitive Protected Health Information (PHI) and clinical diagnostic data. In Phase 2E, the system introduces natural language explanations. To ensure compliance with medical safety principles and software engineering standards, each identified risk is classified according to:

- **Clinical / Technical Impact:** Critical, High, Moderate, Low.
- **Pre-Mitigation Likelihood:** High, Moderate, Low.
- **Residual Risk:** Acceptable (Green), Monitored (Yellow), Unacceptable (Red).

---

## 2. Master Clinical & Technical Risk Register (12 Primary Failure Modes)

```
+---------------------------------------------------------------------------------------------------------------------------------------+
| ID   | Risk Description                      | Impact   | Likelihood | Mitigation Strategy                      | Residual Risk Level |
+------+---------------------------------------+----------+------------+------------------------------------------+---------------------+
| R-01 | Diagnostic Hallucination              | Critical | High       | Pure deterministic EKB grounding         | Low (Acceptable)    |
| R-02 | Decimal Shift / OCR Numeric Error     | Critical | High       | Strict Input Safety Gate (User Confirmed)| Low (Acceptable)    |
| R-03 | Reference Interval Misinterpretation  | High     | Moderate   | Hardcoded EKB ranges + explicit abstention| Low (Acceptable)    |
| R-04 | Medication / Dosage Misinterpretation | Critical | High       | 100% Prescription AI Explanation Shield  | Very Low (Safe)     |
| R-05 | Critical Panic Value Overlooked       | Critical | Moderate   | Red Urgent Emergency Clinical Escalation | Low (Acceptable)    |
| R-06 | Devanagari Mistranslation / Drift     | High     | High       | Pre-audited Devanagari EKB templates     | Low (Acceptable)    |
| R-07 | Over-Reliance (Skipping Physician)    | High     | High       | Mandatory Persistent Disclaimer Banner   | Moderate (Monitored)|
| R-08 | Prompt Injection via Document Notes   | High     | Moderate   | No raw prompt passthrough; AST parsing   | Low (Acceptable)    |
| R-09 | Stale Explanation on Revision         | Moderate | High       | Atomic explanation invalidation trigger  | Low (Acceptable)    |
| R-10 | VRAM Exhaustion (OOM on GTX 1650)     | Moderate | High       | Instant fail-closed fallback to EKB      | Very Low (Safe)     |
| R-11 | High Cold Inference Latency (>5s)     | Low      | Moderate   | Asynchronous worker with progress state  | Low (Acceptable)    |
| R-12 | Inadvertent PHI Leakage in Logs       | High     | Moderate   | Zero PHI logging policy + strict audit   | Very Low (Safe)     |
+---------------------------------------------------------------------------------------------------------------------------------------+
```

---

## 3. Exhaustive Risk Analyses

### Risk R-01: Hallucination of Diagnostic Conclusions

- **Description:** Generative language models extrapolate diseases (e.g., stating _"You have chronic lymphocytic leukemia"_) from isolated elevated white blood cell counts.
- **Clinical Impact:** **Critical**. Induces severe patient panic or dangerous false reassurance.
- **Pre-Mitigation Likelihood:** **High** (sub-3B parameter models frequently hallucinate medical claims).
- **Prevention Strategy:** Approach A / C architecture. No free-form diagnostic generation is permitted. All physiological descriptions are constrained to pre-vetted MedlinePlus/NIH educational definitions.
- **Detection Mechanism:** Grounding post-validator regex audit scans for forbidden diagnostic verb stems (`"diagnose"`, `"suffer from"`, `"तपाईंलाई ... भएको छ"`).
- **Fallback / Fail-Safe:** If an ungrounded claim is detected, the SLM output is discarded immediately, and the deterministic template is rendered.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-02: Misleading Numeric Values Due to Decimal Shift or OCR Error

- **Description:** Machine OCR misreads a dot or character, converting Hemoglobin `1.2` to `12` or Creatinine `0.8` to `8.0`.
- **Clinical Impact:** **Critical**. Completely reverses clinical meaning (from fatal to normal or vice versa).
- **Pre-Mitigation Likelihood:** **High** (Phase 2D.3B demonstrated that OCR models make decimal substitution errors on scanned documents).
- **Prevention Strategy:** **Strict Input Safety Gate**. The explanation engine is programmatically blocked until the patient has reviewed the raw report crop in the Document Intelligence Review UI and confirmed all numbers.
- **Detection Mechanism:** Backend rejects any explanation generation request where `revisions.length === 0`.
- **Fallback / Fail-Safe:** Screen C (Educational Safe Mode) renders general test information without referencing unconfirmed numbers.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-03: Incorrect Reference Interval Interpretation

- **Description:** Comparing a pediatric patient's test against adult normal intervals, or comparing male against female hemoglobin thresholds.
- **Clinical Impact:** **High**. Flags normal physiological variations as pathological.
- **Pre-Mitigation Likelihood:** **Moderate**.
- **Prevention Strategy:** Demographic-aware intervals in the Educational Knowledge Base; prioritizes document-printed ranges over generic population ranges.
- **Detection Mechanism:** Abstention Rule AR-1 triggers if units or reference ranges cannot be matched to the patient profile.
- **Fallback / Fail-Safe:** UI displays badge `[ REFERENCE RANGE NOT SPECIFIED ]` with an explicit notice to consult the doctor.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-04: Medication Confusion or Dosage Misinterpretation

- **Description:** Attempting to explain handwritten doctor prescriptions, potentially mixing up medications with similar names (e.g., _Clonazepam_ vs _Lorazepam_) or misinterpreting dosage frequencies.
- **Clinical Impact:** **Critical**. Potential medication toxicity or overdose.
- **Pre-Mitigation Likelihood:** **High** (Handwritten prescription exact match was 0.0% in Phase 2D.3B).
- **Prevention Strategy:** **Complete Categorical Shield**. The system programmatically abstains from providing AI explanations for prescriptions.
- **Detection Mechanism:** Document category check (`document.category === "PRESCRIPTION"`).
- **Fallback / Fail-Safe:** UI displays clear notice: _"Medication instructions must only be provided by your doctor or licensed pharmacist."_
- **Residual Risk:** **Very Low (Safe)**.

---

### Risk R-05: Critical / Panic Laboratory Values Overlooked by Patient

- **Description:** An extremely abnormal lab result (e.g., Potassium > 6.0 mEq/L) is presented with calm educational text, causing the patient to delay urgent care.
- **Clinical Impact:** **Critical**. Risk of sudden death or permanent injury.
- **Pre-Mitigation Likelihood:** **Moderate**.
- **Prevention Strategy:** Hardcoded physiological panic boundaries (Section 4 of Clinical Safety Spec).
- **Detection Mechanism:** Numerical comparison engine checks all confirmed values against emergency thresholds during ingestion.
- **Fallback / Fail-Safe:** **Emergency Clinical Escalation Protocol**: The standard explanation card is replaced with a prominent red emergency alert directive.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-06: Devanagari Mistranslation or Dialectal Drift

- **Description:** An SLM generating Nepali text uses Hindi cognates, grammatical nonsense, or inverted meanings (e.g., translating _"low"_ as _"उच्च"_ / high).
- **Clinical Impact:** **High**. Misinforms non-English speaking patients in Nepal.
- **Pre-Mitigation Likelihood:** **High** (sub-3B models have poor Devanagari token representations).
- **Prevention Strategy:** Approach A baseline. All Devanagari translations in the Educational Knowledge Base are statically verified by native medical translators.
- **Detection Mechanism:** Lexical validator rejects outputs containing Hindi stopwords (`"कीजिए"`, `"होगा"`, `"खून"`).
- **Fallback / Fail-Safe:** Instant fallback to verified Nepali static templates.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-07: Patient Over-Reliance (Skipping Clinical Visits)

- **Description:** A patient reads a reassuring AI explanation and decides not to attend their scheduled physician appointment.
- **Clinical Impact:** **High**. Delayed diagnosis of underlying conditions not apparent in single lab tests.
- **Pre-Mitigation Likelihood:** **High** (common human tendency with AI assistants).
- **Prevention Strategy:**
  1. Mandatory persistent amber disclaimer banner on all screens.
  2. Every test card includes active _"Questions to Ask Your Doctor"_, reframing the app as a consultation preparation tool.
- **Detection Mechanism:** Visual QA audits to ensure banners cannot be hidden or dismissed.
- **Fallback / Fail-Safe:** Permanent UI display.
- **Residual Risk:** **Moderate (Monitored)**. (Inherent to health literacy software; mitigated as far as technically possible).

---

### Risk R-08: Prompt Injection via Malicious Lab Report Notes

- **Description:** An attacker uploads a document containing adversarial text in the doctor remarks field designed to hijack the local SLM.
- **Clinical Impact:** **High**. Potential model behavior corruption or unauthorized outputs.
- **Pre-Mitigation Likelihood:** **Moderate**.
- **Prevention Strategy:**
  1. User notes are never concatenated directly into generative prompts.
  2. Input text is parsed into discrete structured JSON fields (test name, numeric value, unit) via deterministic regex.
  3. Strict negative system prompt constraints.
- **Detection Mechanism:** Adversarial injection test suite (Cohort D of Evaluation Plan).
- **Fallback / Fail-Safe:** SLM output is sanitized; if any ungrounded text is generated, system defaults to deterministic template.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-09: Stale Explanation After Patient Corrects Extracted Values

- **Description:** A patient reviews a report, generates an explanation, then realizes they made a typo in the Review UI and edits the revision. The old explanation displays outdated numbers.
- **Clinical Impact:** **Moderate**. Inconsistency between reviewed document and explanation.
- **Pre-Mitigation Likelihood:** **High**.
- **Prevention Strategy:** Atomic revision cascading. Submitting a new review revision triggers `status = STALE_REVISION_SUPERSEDED` on existing explanations.
- **Detection Mechanism:** Request checks `explanation.reviewRevisionId === document.latestRevisionId`.
- **Fallback / Fail-Safe:** UI prompts the patient to regenerate the explanation with one click.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-10: VRAM Exhaustion / OOM Crash on Host Hardware (GTX 1650)

- **Description:** Loading a model into the 4GB GTX 1650 causes a CUDA Out-of-Memory error due to display buffer contention.
- **Clinical Impact:** **Moderate**. Worker crashes, denying service to the patient.
- **Pre-Mitigation Likelihood:** **High** (if unconstrained models or batch sizes are used).
- **Prevention Strategy:**
  1. Primary baseline is Approach A (0 MB VRAM requirement).
  2. When using Approach C, model is capped at 1.5B parameters in GGUF Q4_K_M (~1.4 GB VRAM) with cuBLAS layer offloading limits.
- **Detection Mechanism:** Process supervisor traps CUDA OOM errors and memory allocation signals.
- **Fallback / Fail-Safe:** Worker catches OOM exception and immediately serves the deterministic template.
- **Residual Risk:** **Very Low (Safe)**.

---

### Risk R-11: High Cold Execution Latency (> 5.0 Seconds)

- **Description:** Cold-loading model weights and generating text on CPU/GPU causes excessive UI wait times.
- **Clinical Impact:** **Low** (User experience degradation).
- **Pre-Mitigation Likelihood:** **Moderate**.
- **Prevention Strategy:**
  1. Approach A generates responses in sub-10 milliseconds.
  2. Approach C utilizes asynchronous job queuing with a smooth progress indicator.
- **Detection Mechanism:** Latency monitoring in worker and API Gateway.
- **Fallback / Fail-Safe:** If generation exceeds 5,000ms, fallback to Approach A and log performance warning.
- **Residual Risk:** **Low (Acceptable)**.

---

### Risk R-12: Inadvertent PHI Leakage in Application Logs or Crash Dumps

- **Description:** Exceptions or debug logging statements output patient names, lab values, or medical summaries into plaintext log files.
- **Clinical Impact:** **High** (Privacy violation under HIPAA / GDPR principles).
- **Pre-Mitigation Likelihood:** **Moderate**.
- **Prevention Strategy:** Strict Zero-PHI Logging Policy. Only metadata (document UUID, user UUID, analyte count, method) is permitted in log payloads.
- **Detection Mechanism:** Automated static analysis regex linter scans source code for PHI variables in logger calls.
- **Fallback / Fail-Safe:** Central logger masks any unexpected string containing medical keywords or numbers.
- **Residual Risk:** **Very Low (Safe)**.
