# MEDIVAULT AI — PHASE 2D.2: MEDICAL DOCUMENT AI EMPIRICAL BENCHMARK RESULTS

**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Academic Milestone:** Final-Year Engineering Project — Phase 2D.2 Empirical Benchmark Deliverable  
**Authors:** Senior AI/ML Engineer, Computer Vision Researcher, Healthcare Security Architect  
**Date:** November 2026  
**Status:** **BENCHMARK COMPLETE — FULL EMPIRICAL RESULTS RECORDED**

---

## 1. Executive Summary & Research Mandate

Phase 2D.2 delivers the empirical benchmarking of document-understanding candidates for MediVault AI. The evaluation rigorously scores model pipelines across a curated synthetic dataset with verified gold-standard ground-truth annotations.

### 1.1 Dataset Scope Correction: Evaluated vs. Claimed Categories

An exhaustive audit of the dataset generation manifests (`scripts/prepare_dataset.py`, `datasets/splits/dev.json`, and `datasets/splits/test.json`) confirms that **four (4) distinct clinical document categories** were generated, annotated, and evaluated across 120 total documents (40 dev, 80 test):

- **Category A:** Native Digital PDF Laboratory Reports (`native_digital_pdf` — 30 documents: 10 dev, 20 test)
- **Category B:** Scanned Printed PDF Reports (`scanned_printed_pdf` — 30 documents: 10 dev, 20 test)
- **Category D:** Handwritten Prescriptions (`handwritten_prescription` — 30 documents: 10 dev, 20 test)
- **Category F:** Mixed English & Nepali Reports (`mixed_english_nepali` — 30 documents: 10 dev, 20 test)
- _Category C (Photographed Mobile Reports) & Category E (Handwritten Clinical Notes):_ **NOT EVALUATED** as separate experimental sets in this benchmark.

### 1.2 Evaluation of the FYP 95% Accuracy Target

- **Target Requirement:** Assess whether candidate pipelines achieve $\ge 95\%$ accuracy on automatically accepted structured fields.
- **Empirical Verdict:** **TARGET NOT ACHIEVED.**
  - No model achieved the $95\%$ accuracy threshold on automatically accepted fields on the untouched test set.
  - The highest auto-accepted accuracy observed was **$83.64\%$ ($46 / 55$)** by Candidate E on Category A (Native Digital PDFs).
  - Across the entire untouched test set (all 4 categories), Candidate E achieved **$57.21\%$ ($115 / 201$)** on auto-accepted fields, while Candidate D achieved **$56.88\%$ ($215 / 378$)**.
  - Cursive handwriting ($7.69\%$ exact match) and scanned/bilingual noise ($52.83\% - 65.77\%$ exact match) severely drag down overall accuracy.
  - **Clinical Safety Recommendation:** Autonomous acceptance without human review is clinically unsafe. All extracted fields outside verified digital vectors must mandate review via the **Phase 2D.1 Document Intelligence Review UI**.

---

## 2. Dataset Split Integrity & Zero-Leakage Audit

The dataset was audited via `research/document-intelligence/scripts/verify_dataset_splits.py` with the following verified guarantees:

- **Total Dataset Size:** 120 documents (40 dev, 80 test).
- **Document ID Overlap:** **$0 / 120$ ($0.0\%$)** — zero ID leakage between splits.
- **Patient Identifier Overlap:** **$0 / 120$ ($0.0\%$)** — zero shared patient IDs between dev and test.
- **Exact Document Signature Overlap:** **$0 / 120$ ($0.0\%$)** — 100% unique records across facilities, dates, and test values (an accidental random collision on `mv-handwritten_rx-030` was detected and eliminated prior to final benchmark execution).

---

## 3. Host Hardware Profile & Execution Matrix

All benchmarks executed locally on host hardware with zero network transmission:

- **CPU:** Intel x86_64 8 Cores
- **RAM:** 15.84 GB RAM (~2.3 GB available)
- **GPU:** NVIDIA GeForce GTX 1650 (4,096 MiB VRAM, Driver 610.91)
- **Execution Policy:** 100% offline, local execution only. External cloud AI APIs strictly forbidden.

### Execution Status by Candidate

| Candidate Adapter                  | Architectural Approach              | Benchmark Status | Justification / Physical Blocker                                                            |
| :--------------------------------- | :---------------------------------- | :--------------- | :------------------------------------------------------------------------------------------ |
| **Candidate A: PyMuPDF 2.0**       | C++ Vector Stream Extraction        | **EXECUTED**     | Feasible (< 50 MB RAM, 0 MB VRAM). Tested on all 120 docs.                                  |
| **Candidate D: RapidOCR Baseline** | DBNet + SVTR ONNXRuntime (CPU)      | **EXECUTED**     | Feasible (< 150 MB RAM, 0 MB VRAM). Tested on all 120 docs.                                 |
| **Candidate E: MediVault Hybrid**  | Vector Fast-Path + OCR Fallback     | **EXECUTED**     | Feasible (< 160 MB RAM, 0 MB VRAM). Tested on all 120 docs.                                 |
| **Candidate B: PaddleOCR-VL-1.6**  | Multimodal Vision-Language Model    | **NOT TESTED**   | **Hardware Blocked:** Requires $\ge 8.0\text{ GB}$ VRAM; host has 4.0 GB VRAM.              |
| **Candidate C: Qwen2-VL-7B**       | 7B Vision-Language Foundation Model | **NOT TESTED**   | **Hardware Blocked:** Requires $\ge 6.5\text{ GB}$ INT4 / 16 GB FP16 VRAM; host has 4.0 GB. |

---

## 4. Overall Benchmark Results: Untouched Final Test Set (80 Documents, 378 Fields)

The table below summarizes measured empirical results on the untouched final test set. Every percentage includes its exact numerator and denominator:

| Candidate Adapter                | Execution Status | Total Ground Truth Fields | Matched Fields | Overall Exact Match Acc | Correctly Auto-Accepted | Incorrectly Auto-Accepted | Auto-Accepted Fields (Total) | Auto-Accepted Acc    | Field Auto Coverage | Doc Auto Coverage | Missing Fields | Medication Errors | Critical Errors | Avg Latency (ms) | Peak RAM (MB) | Peak VRAM (MB) |
| :------------------------------- | :--------------- | :------------------------ | :------------- | :---------------------- | :---------------------- | :------------------------ | :--------------------------- | :------------------- | :------------------ | :---------------- | :------------- | :---------------- | :-------------- | :--------------- | :------------ | :------------- |
| **Candidate A: PyMuPDF**         | EXECUTED         | 378                       | 97             | **25.66%** (97/378)     | 97                      | 25                        | 122                          | **79.51%** (97/122)  | 32.28% (122/378)    | 25.00% (20/80)    | 256            | 137               | 256             | 22.8 ms          | 35.0 MB       | 0.0 MB         |
| **Candidate D: RapidOCR**        | EXECUTED         | 378                       | 215            | **56.88%** (215/378)    | 215                     | 163                       | 378                          | **56.88%** (215/378) | 100.00% (378/378)   | 100.00% (80/80)   | 16             | 142               | 21              | 3,750.0 ms       | 145.0 MB      | 0.0 MB         |
| **Candidate E: Hybrid Pipeline** | EXECUTED         | 378                       | 229            | **60.58%** (229/378)    | 115                     | 86                        | 201                          | **57.21%** (115/201) | 53.17% (201/378)    | 60.00% (48/80)    | 15             | 129               | 20              | 10.3 ms          | 155.0 MB      | 0.0 MB         |
| **Candidate B: PaddleOCR-VL**    | NOT TESTED       | 378                       | N/A            | N/A                     | N/A                     | N/A                       | N/A                          | N/A                  | N/A                 | N/A               | N/A            | N/A               | N/A             | N/A              | N/A           | N/A            |
| **Candidate C: Qwen2-VL-7B**     | NOT TESTED       | 378                       | N/A            | N/A                     | N/A                     | N/A                       | N/A                          | N/A                  | N/A                 | N/A               | N/A            | N/A               | N/A             | N/A              | N/A           | N/A            |

---

## 5. Per-Category Granular Benchmark Breakdown (Untouched Test Set)

The following tables report measured results across each evaluated document category on the 80-document final test set ($N = 20\text{ docs per category}$):

### 5.1 Category A: Native Digital PDF Reports (20 Documents, 122 Ground-Truth Fields)

| Candidate Adapter                 | Total GT Fields | Matched Fields | Exact Match Acc     | Correctly Auto-Accepted | Incorrectly Auto-Accepted | Auto-Accepted Acc   | Field Auto Coverage | Doc Auto Coverage | Missing Fields | Med Errors | Crit Errors | Avg Latency | Peak RAM |
| :-------------------------------- | :-------------- | :------------- | :------------------ | :---------------------- | :------------------------ | :------------------ | :------------------ | :---------------- | :------------- | :--------- | :---------- | :---------- | :------- |
| **Candidate A (PyMuPDF)**         | 122             | 97             | **79.51%** (97/122) | 97                      | 25                        | **79.51%** (97/122) | 100.00%             | 100.00%           | 0              | 25         | 0           | 19.2 ms     | 35.0 MB  |
| **Candidate D (RapidOCR)**        | 122             | 83             | **68.03%** (83/122) | 83                      | 39                        | **68.03%** (83/122) | 100.00%             | 100.00%           | 1              | 38         | 1           | 4,284.4 ms  | 145.0 MB |
| **Candidate E (Hybrid Pipeline)** | 122             | 97             | **79.51%** (97/122) | 46                      | 9                         | **83.64%** (46/55)  | 45.08%              | 50.00%            | 0              | 25         | 0           | 6.8 ms      | 45.0 MB  |

_Analysis:_ PyMuPDF and Hybrid achieve identical top-tier exact match ($79.51\%$), extracting laboratory tables flawlessly. The remaining errors stem from free-text medication instructions that vary from standard dictionary templates. By flagging high-alert medications for manual review, Candidate E raises its auto-accepted accuracy to **$83.64\%$**.

### 5.2 Category B: Scanned Printed PDF Reports (20 Documents, 111 Ground-Truth Fields)

| Candidate Adapter                 | Total GT Fields | Matched Fields | Exact Match Acc     | Correctly Auto-Accepted | Incorrectly Auto-Accepted | Auto-Accepted Acc   | Field Auto Coverage | Doc Auto Coverage | Missing Fields | Med Errors | Crit Errors | Avg Latency | Peak RAM |
| :-------------------------------- | :-------------- | :------------- | :------------------ | :---------------------- | :------------------------ | :------------------ | :------------------ | :---------------- | :------------- | :--------- | :---------- | :---------- | :------- |
| **Candidate A (PyMuPDF)**         | 111             | 0              | **0.00%** (0/111)   | 0                       | 0                         | **0.00%** (0/0)     | 0.00%               | 0.00%             | 111            | 38         | 111         | 26.4 ms     | 0.0 MB   |
| **Candidate D (RapidOCR)**        | 111             | 73             | **65.77%** (73/111) | 73                      | 38                        | **65.77%** (73/111) | 100.00%             | 100.00%           | 5              | 33         | 5           | 4,453.1 ms  | 145.0 MB |
| **Candidate E (Hybrid Pipeline)** | 111             | 73             | **65.77%** (73/111) | 37                      | 20                        | **64.91%** (37/57)  | 51.35%              | 55.00%            | 5              | 33         | 5           | 15.1 ms     | 155.0 MB |

_Analysis:_ PyMuPDF completely fails on scanned documents ($0.0\%$ match) due to the absence of a vector text stream. RapidOCR recovers $65.77\%$ of fields, but introduces 5 critical errors (comparator erosion like `< 200` read as `200`). Candidate E routes scanned documents to OCR and flags suspect items for human verification.

### 5.3 Category D: Handwritten Prescriptions (20 Documents, 39 Ground-Truth Fields)

| Candidate Adapter                 | Total GT Fields | Matched Fields | Exact Match Acc  | Correctly Auto-Accepted | Incorrectly Auto-Accepted | Auto-Accepted Acc | Field Auto Coverage | Doc Auto Coverage | Missing Fields | Med Errors | Crit Errors | Avg Latency | Peak RAM |
| :-------------------------------- | :-------------- | :------------- | :--------------- | :---------------------- | :------------------------ | :---------------- | :------------------ | :---------------- | :------------- | :--------- | :---------- | :---------- | :------- |
| **Candidate A (PyMuPDF)**         | 39              | 0              | **0.00%** (0/39) | 0                       | 0                         | **0.00%** (0/0)   | 0.00%               | 0.00%             | 39             | 39         | 39          | 19.4 ms     | 0.0 MB   |
| **Candidate D (RapidOCR)**        | 39              | 3              | **7.69%** (3/39) | 3                       | 36                        | **7.69%** (3/39)  | 100.00%             | 100.00%           | 0              | 36         | 0           | 1,534.3 ms  | 145.0 MB |
| **Candidate E (Hybrid Pipeline)** | 39              | 3              | **7.69%** (3/39) | 2                       | 26                        | **7.14%** (2/28)  | 71.79%              | 75.00%            | 0              | 36         | 0           | 6.6 ms      | 155.0 MB |

_Analysis:_ Cursive handwriting is a severe failure mode for standard OCR engines ($7.69\%$ exact match; $36 / 39$ medication errors). Under Candidate D, $36$ incorrect medication records are accepted silently. This empirically demonstrates that **automated acceptance of handwritten prescriptions without human review is clinically unsafe**.

### 5.4 Category F: Mixed English & Nepali Documents (20 Documents, 106 Ground-Truth Fields)

| Candidate Adapter                 | Total GT Fields | Matched Fields | Exact Match Acc     | Correctly Auto-Accepted | Incorrectly Auto-Accepted | Auto-Accepted Acc  | Field Auto Coverage | Doc Auto Coverage | Missing Fields | Med Errors | Crit Errors | Avg Latency | Peak RAM |
| :-------------------------------- | :-------------- | :------------- | :------------------ | :---------------------- | :------------------------ | :----------------- | :------------------ | :---------------- | :------------- | :--------- | :---------- | :---------- | :------- |
| **Candidate A (PyMuPDF)**         | 106             | 0              | **0.00%** (0/106)   | 0                       | 0                         | **0.00%** (0/0)    | 0.00%               | 0.00%             | 106            | 35         | 106         | 26.2 ms     | 0.0 MB   |
| **Candidate D (RapidOCR)**        | 106             | 56             | **52.83%** (56/106) | 56                      | 50                        | **52.83%** (56/50) | 100.00%             | 100.00%           | 10             | 35         | 15          | 4,728.0 ms  | 145.0 MB |
| **Candidate E (Hybrid Pipeline)** | 106             | 56             | **52.83%** (56/106) | 30                      | 31                        | **49.18%** (30/61) | 57.55%              | 60.00%            | 10             | 35         | 15          | 12.8 ms     | 155.0 MB |

_Analysis:_ Devanagari script degrades under scan artifacts (top hanging line _shirorekha_ clipping and detached _matras_). RapidOCR recovers English numbers and units, but exhibits 15 critical errors and 10 omissions on bilingual headers.

---

## 6. Calibration Split Baseline (40 Documents, 183 Fields)

For reproducibility and baseline comparison, calibration split results are recorded below:

| Candidate Adapter                 | Execution Status | Total GT Fields | Matched Fields | Exact Match Acc     | Correctly Auto-Accepted | Incorrectly Auto-Accepted | Auto-Accepted Acc   | Field Auto Coverage | Missing Fields | Crit Errors | Avg Latency |
| :-------------------------------- | :--------------- | :-------------- | :------------- | :------------------ | :---------------------- | :------------------------ | :------------------ | :------------------ | :------------- | :---------- | :---------- |
| **Candidate A (PyMuPDF)**         | EXECUTED         | 183             | 47             | **25.68%** (47/183) | 47                      | 10                        | **82.46%** (47/57)  | 31.15%              | 126            | 126         | 38.7 ms     |
| **Candidate D (RapidOCR)**        | EXECUTED         | 183             | 90             | **49.18%** (90/183) | 90                      | 93                        | **49.18%** (90/183) | 100.00%             | 15             | 21          | 9,273.6 ms  |
| **Candidate E (Hybrid Pipeline)** | EXECUTED         | 183             | 98             | **53.55%** (98/183) | 44                      | 42                        | **51.16%** (44/86)  | 46.99%              | 13             | 19          | 12.2 ms     |
| **Candidate B (PaddleOCR-VL)**    | NOT TESTED       | 183             | N/A            | N/A                 | N/A                     | N/A                       | N/A                 | N/A                 | N/A            | N/A         | N/A         |
| **Candidate C (Qwen2-VL-7B)**     | NOT TESTED       | 183             | N/A            | N/A                 | N/A                     | N/A                       | N/A                 | N/A                 | N/A            | N/A         | N/A         |

---

## 7. Machine-Readable Artifacts

The complete dataset results are persisted in standard machine-readable formats:

- Full Dev Run JSON: [`research/document-intelligence/results/benchmark_results_dev.json`](file:///f:/medivault%20AI/research/document-intelligence/results/benchmark_results_dev.json)
- Full Test Run JSON: [`research/document-intelligence/results/benchmark_results_test.json`](file:///f:/medivault%20AI/research/document-intelligence/results/benchmark_results_test.json)
- Overall Comparison CSV: [`research/document-intelligence/results/benchmark_comparison.csv`](file:///f:/medivault%20AI/research/document-intelligence/results/benchmark_comparison.csv)
- Per-Category Breakdown CSV: [`research/document-intelligence/results/per_category_comparison.csv`](file:///f:/medivault%20AI/research/document-intelligence/results/per_category_comparison.csv)
- Split Verification & Zero-Leakage Audit JSON: [`research/document-intelligence/results/dataset_split_verification.json`](file:///f:/medivault%20AI/research/document-intelligence/results/dataset_split_verification.json)
