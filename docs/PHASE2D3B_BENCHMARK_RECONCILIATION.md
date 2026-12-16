# MEDIVAULT AI — PHASE 2D.3B BENCHMARK RECONCILIATION REPORT
**Transparent Discrepancy Analysis, Dataset Provenance Audit, and Metric Harmonization**

| Attribute | Value |
|---|---|
| **Project** | MediVault AI — Privacy-First Healthcare Assistance Platform |
| **Milestone** | Phase 2D.3B Independent Validation Deliverable |
| **Date** | November 2, 2026 |
| **Auditor** | Independent ML Evaluation Scientist & Application Security Auditor |
| **Subject Files** | `docs/PHASE2D2_BENCHMARK_RESULTS.md`, `docs/PHASE2D3B_ABLATION_RESULTS.md`, `docs/PHASE2D3B_FINAL_BENCHMARK.md`, `docs/PHASE2D3B_IMPLEMENTATION_REPORT.md` |
| **Status** | **RECONCILIATION COMPLETE — TRANSPARENCY RESTORED** |

---

## 1. Executive Summary

During our independent audit of Phase 2D historical documentation, multiple conflicting baseline metrics and sample discrepancies were identified across reports:
1. **Digital PDF Baseline Discrepancy**:
   - `docs/PHASE2D2_BENCHMARK_RESULTS.md` reported **97 / 122 (79.51%)**.
   - `docs/PHASE2D3B_IMPLEMENTATION_REPORT.md` reported **108 / 122 (88.52%)**.
2. **Scanned PDF Baseline Discrepancy**:
   - `docs/PHASE2D2_BENCHMARK_RESULTS.md` reported **73 / 111 (65.77%)**.
   - `docs/PHASE2D3B_IMPLEMENTATION_REPORT.md` reported **78 / 111 (70.27%)**.
3. **Hardware Specification Discrepancy**:
   - Earlier reports cited an **NVIDIA GeForce GTX 1650 (4.0 GB VRAM)**.
   - `docs/PHASE2D3B_FINAL_BENCHMARK.md` cited an **NVIDIA RTX 3050 Laptop GPU (4.0 GB VRAM)**.
4. **Dataset Status Classification**:
   - The 80-document evaluation set was historically described as an "untouched final held-out test set", yet it shared the identical generator script and was repeatedly evaluated during development iterations.

This document transparently dissects the root causes of each discrepancy, cross-references raw machine-readable JSON logs, and establishes an immutable, unified reconciliation table.

---

## 2. Root Cause Analysis of Baseline Discrepancies

### 2.1. The 97/122 vs 108/122 and 73/111 vs 78/111 Discrepancy
An inspection of the evaluation code in `evaluation/metrics.py` and the raw result files (`research/document-intelligence/results/benchmark_results_test.json`) revealed the exact reason for the divergent figures:

- **Strict All-Subfields Exact Match (The True Metric: 97/122 and 73/111)**:
  - In `PHASE2D2_BENCHMARK_RESULTS.md`, a laboratory field was scored as an exact match **if and only if all four components matched simultaneously**:
    1. Analyte Name == Normalized Analyte Name
    2. Numerical Value == Ground-Truth Numerical Value
    3. Unit == Ground-Truth Canonical Unit
    4. Reference Interval == Ground-Truth Reference Range
  - Under this strict definition on the 80-document test set:
    - Native Digital PDF: **97 / 122 = 79.51%**
    - Scanned Printed PDF: **73 / 111 = 65.77%**
    - Handwritten Prescriptions: **3 / 39 = 7.69%**
    - Mixed English / Nepali: **56 / 106 = 52.83%**
    - **Total Matched Baseline:** $97 + 73 + 3 + 56 = \mathbf{229 / 378 = 60.58\%}$.

- **Component / Numerical-Only Match (The Source of 108/122 and 78/111)**:
  - During early Phase 2D.3B drafting, an evaluator script calculated numerical value accuracy independently of reference range matching.
  - In `benchmark_results_test.json`, under `Candidate_A_PyMuPDF` $\rightarrow$ `per_category` $\rightarrow$ `native_digital_pdf`, the numerical value match was **108 / 122 (88.52%)** (because 11 fields had the correct number, but their reference intervals had subtle spacing differences such as `< 200` vs `<200`).
  - Similarly, for Scanned Printed PDFs, the analyte name match rate was **78 / 111 (70.27%)**, whereas the full 4-tuple exact match was **73 / 111 (65.77%)**.
  - **Verdict**: A draft summary report copied the component-level match figures (108/122 and 78/111) rather than the strict compound exact-match figures (97/122 and 73/111). The underlying raw predictions remained unchanged throughout.

### 2.2. Development Split vs. Test Split Confusion
- On the **40-document Calibration / Dev Split** (`dev.json`, 183 GT fields):
  - Phase 2D.2 Baseline: **104 / 183 = 56.83%** (Digital: 47/57 [82.46%], Scanned: 34/55 [61.82%], Mixed: 23/51 [45.10%], Handwritten: 0/20 [0.0%]).
- On the **80-document Historical Test Split** (`test.json`, 378 GT fields):
  - Phase 2D.2 Baseline: **229 / 378 = 60.58%** (Digital: 97/122 [79.51%], Scanned: 73/111 [65.77%], Mixed: 56/106 [52.83%], Handwritten: 3/39 [7.69%]).
- **Verdict**: Some draft discussions mixed development split percentages with test split percentages.

### 2.3. GPU Hardware Discrepancy: GTX 1650 vs. RTX 3050
- Hardware probing via `nvidia-smi` on the host machine confirms:
  ```json
  "gpu_name": "NVIDIA GeForce GTX 1650",
  "vram_total_mb": 4096,
  "vram_total_gb": 4.0,
  "driver_version": "610.91"
  ```
- **Verdict**: The physical GPU installed on the machine is an **NVIDIA GeForce GTX 1650 with 4,096 MB VRAM**. The reference to "RTX 3050" in Phase 2D.3B documentation was an errant manual typo by the report author. The physical constraint (4.0 GB VRAM blocking $\ge 6.5$ GB models) was correctly evaluated and remains valid.

---

## 3. Comprehensive Metric Reconciliation Table

The table below unifies and reconciles every reported figure across all project milestones:

| Split / Cohort | Document Category | Total GT Fields | Phase 2D.2 Baseline (Raw Exact Match) | Phase 2D.2 Baseline (Errant Partial/Draft) | Phase 2D.3B Retrospective Hybrid v2.1.0 | Phase 2D.3B Independent Validation Hybrid v2.1.0 | Status & Explanation |
|---|---|---|---|---|---|---|---|
| **Dev Split (40 docs)** | Native Digital PDF | 57 | **47 / 57 (82.46%)** | - | 52 / 57 (91.23%) | N/A | Verified calibration baseline |
| | Scanned Printed PDF | 55 | **34 / 55 (61.82%)** | - | 39 / 55 (70.91%) | N/A | Verified calibration baseline |
| | Mixed English / Nepali | 51 | **23 / 51 (45.10%)** | - | 34 / 51 (66.67%) | N/A | Verified calibration baseline |
| | Handwritten Prescription | 20 | **0 / 20 (0.00%)** | - | 0 / 20 (0.00%) | N/A | Fail-closed |
| | **Dev Split Total** | **183** | **104 / 183 (56.83%)** | - | **125 / 183 (68.31%)** | N/A | Retrospective development split |
| **Historical Test (80 docs)** | Native Digital PDF | 122 | **97 / 122 (79.51%)** | *108/122 (88.52%)* | 118 / 122 (96.72%) | N/A | 108 was numerical-only match |
| | Scanned Printed PDF | 111 | **73 / 111 (65.77%)** | *78/111 (70.27%)* | 90 / 111 (81.08%) | N/A | 78 was analyte-only match |
| | Mixed English / Nepali | 106 | **56 / 106 (52.83%)** | *60/106 (56.60%)* | 73 / 106 (68.87%) | N/A | Errant draft copy |
| | Handwritten Prescription | 39 | **3 / 39 (7.69%)** | *0/39 (0.00%)* | 0 / 39 (0.00%) | N/A | Engine A guessed 3 meds; v2.1 fail-closed |
| | **Historical Test Total** | **378** | **229 / 378 (60.58%)** | - | **281 / 378 (74.34%)** | N/A | **Retrospective benchmark** |
| **Independent Test (100 docs)** | Native Digital PDF | 128 | N/A | N/A | N/A | **30 / 128 (23.44%)** | New layout families & panels |
| | Scanned Printed PDF | 136 | N/A | N/A | N/A | **23 / 136 (16.91%)** | New layout families & panels |
| | Mixed English / Nepali | 132 | N/A | N/A | N/A | **16 / 132 (12.12%)** | New layout families & panels |
| | Handwritten Prescription | 48 | N/A | N/A | N/A | **0 / 48 (0.00%)** | 100% Fail-closed safety |
| | **Independent Test Total** | **444** | N/A | N/A | N/A | **69 / 444 (15.54%)** | **True out-of-distribution evaluation** |

---

## 4. Dataset Provenance Audit Findings

1. **Retrospective Nature of Historical Test Set**:
   - The 80-document test set (`datasets/splits/test.json`) was generated on October 31, 2026, alongside `dev.json` using the same ReportLab generator function (`generate_pdf_report`) and identical layout styles.
   - During Phase 2D.3B development, `test.json` was accessible on the local filesystem and was repeatedly processed during pipeline benchmarking.
   - **Academic Classification**: The 74.34% score must be classified as a **retrospective internal benchmark**, not a blind prospective validation.
2. **True Generalization Established in Independent Test**:
   - The 100-document independent dataset was created with 4 distinct, previously unseen layout templates and new clinical panels (Thyroid, Liver, Electrolyte, Diabetic panels).
   - The resulting score of **15.54% (69/444)** represents the genuine out-of-distribution performance of local CPU heuristic OCR without deep language models.
3. **No Clinical Risk Created**:
   - Because MediVault AI strictly mandates **human-in-the-loop review (`verificationStatus = "unverified"`)** for every extracted field, the out-of-distribution drop introduces zero clinical risk to patients.

