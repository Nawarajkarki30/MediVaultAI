# MediVault AI — Phase 2D.3B Error Taxonomy & Extraction Failure Analysis

**Document Version:** 1.0.0  
**Authors:** Senior AI/ML Engineer, OCR Research Specialist, Application Security Architect  
**Date:** November 2026  
**Status:** Completed & Empirically Verified on Development Set  
**Scope:** Root-cause classification of document extraction errors in Phase 2D.3A pipeline across digital PDFs, scanned documents, medical tables, and mixed English/Nepali scripts.

---

## 1. Executive Overview

During Phase 2D.2 benchmarking, the baseline hybrid extraction pipeline achieved an overall exact-match accuracy of **60.58% (229/378 fields)** across 80 evaluation documents:

- Native Digital PDF: **79.51%** (97/122)
- Scanned Printed PDF: **65.77%** (73/111)
- Handwritten Prescriptions: **7.69%** (3/39)
- Mixed English/Nepali: **52.83%** (56/106)

An in-depth empirical audit of the extraction code (`worker/extraction.py`, `adapters/native_pdf.py`, `adapters/baseline_ocr.py`, and `adapters/hybrid_pipeline.py`) reveals 15 specific systemic failure modes responsible for the remaining 39.42% error rate and the low auto-acceptance accuracy (57.21%).

---

## 2. Fifteen Priority Error Classifications

```mermaid
graph TD
    Root[Phase 2D.3A Extraction Engine] --> T1[Tier 1: Table & Structural Association Errors]
    Root --> T2[Tier 2: Numeric, Unit & Reference Range Failures]
    Root --> T3[Tier 3: Script & Language Deficits]
    Root --> T4[Tier 4: Provenance & Safety Violations]

    T1 --> E1[Row/Col Misalignment]
    T1 --> E2[Instruction Swapping across Rows]
    T1 --> E3[Reading Order Interleaving]

    T2 --> E4[Hardcoded Unit/Ref Hallucination]
    T2 --> E5[Decimal Point Split & Loss]
    T2 --> E6[Comparator Stripping]

    T3 --> E7[Devanagari Shirorekha Slicing]
    T3 --> E8[Numerals Transliteration Gap]

    T4 --> E9[Fake Bounding Boxes]
    T4 --> E10[Unsafe Default Fallbacks]
```

### 1. Row/Column Alignment & Cell Fusion Failures

- **Observed Behavior:** In both PyMuPDF block extraction and RapidOCR line extraction, cell boundaries in borderless or light-grid medical tables are ignored. Words belonging to distinct columns on the same horizontal band are merged into a single string (e.g., `"TotalCholesterol 172.2 mg/dL <200"`), or multi-line test names (e.g., `"Serum Glutamic"\n"Pyruvic Transaminase"`) are split into orphan rows.
- **Root Cause:** Reliance on naive `page.get_text("text")` or unclustered `get_text("blocks")` which serializes text according to internal PDF object order rather than 2D geometric table cell matrices.
- **Remediation Plan:** Adopt PyMuPDF `find_tables()` grid detection combined with geometric bounding box clustering ($x$-overlap and $y$-interval tolerance) for scanned OCR tokens.

### 2. Multi-Medication Instruction Swapping

- **Observed Behavior:** When a prescription table lists 3 medications (e.g., Amoxicillin, Atorvastatin, Metformin), the extractor assigns the first medication's dosage instruction (`"Take 1 capsule 3 times daily"`) to _all three medications_, causing immediate exact-match failure on subsequent rows.
- **Root Cause:** `re.search(r"Take\s+([^\n\r]+)", text)` executed globally over the full page string rather than scoping the instruction match to the specific medication's table row or spatial bounding container.
- **Remediation Plan:** Strictly bound instruction regex and frequency token matching to the spatial bounding box or table row array of the matched medication record.

### 3. Hardcoded Reference Range & Unit Hallucination

- **Observed Behavior:** When a laboratory analyte (e.g., Hemoglobin) is extracted, the engine populates `unit = "g/dL"` and `referenceRange = "13.0 - 17.0"` from static dictionary defaults, even if the document printed `12.5 - 16.5` or `g/L`.
- **Root Cause:** `KNOWN_LAB_TESTS` dictionary in `extraction.py` and `native_pdf.py` statically assigned unit and reference range instead of parsing the printed column.
- **Medical Safety Violation:** Directly violates the architectural mandate: _"Never infer a laboratory reference range from general medical knowledge when it is not printed in the source document."_
- **Remediation Plan:** Delete dictionary-based range injection. All reference intervals and units must be extracted directly from document text; if unprinted or unreadable, they must remain `None` and flagged as `UNVERIFIED_UNPRINTED`.

### 4. Split Numeric Tokens and Decimal Obliteration

- **Observed Behavior:** In PyMuPDF table extraction, numbers with decimal points frequently break across newlines inside cell spans (e.g., `"1722\n."` or `"14\n.2"`). In scanned reports at 150 DPI, single-pixel decimal points are eroded by binarization, turning `1.1` into `11` or `3.8` into `38`.
- **Root Cause:** Lack of numeric post-token stitching and absence of physiological boundary sanity checks.
- **Remediation Plan:** Implement a deterministic numeric reconciliation filter that re-attaches trailing/leading decimal points to numeric tokens, tests against physiological bounds (e.g., $0.1 \le \text{Creatinine} \le 25.0$), and generates review warnings on suspected decimal drops.

### 5. Incorrect PDF Reading Order & Multi-Column Interleaving

- **Observed Behavior:** Multi-column report layouts (e.g., Left Column: Patient Demographics; Right Column: Physician / Facility Info) are read left-to-right across columns, producing interleaved lines like: `"Patient: John Doe Doctor: Dr. Smith Age: 35 Clinic: Pathology"`.
- **Root Cause:** Global text stream linearization without column separation detection.
- **Remediation Plan:** Cluster layout blocks by column $x$-coordinates before text reconstruction.

### 6. Lost Text from Scanned PDFs with Flawed Hidden Digital Layers

- **Observed Behavior:** Some scanned PDFs contain an invisible, corrupted OCR layer generated by low-grade scanner software (containing broken characters or empty spaces), which causes `page.get_text("text")` to return garbage while bypassing the RapidOCR engine.
- **Root Cause:** Routing logic checked `len(raw_text.strip()) > 35` without checking character validity, dictionary word density, or OCR text confidence.
- **Remediation Plan:** Enhance routing heuristics to evaluate alphanumeric entropy and dictionary word ratio. If text entropy is abnormal, force scanned raster OCR extraction.

### 7. Unit Detection and Formatting Collisions

- **Observed Behavior:** Units containing superscripts or special characters (e.g., `x10³/μL`, `x10^3/uL`, `µg/dL`, `mg/dl`) fail string equality comparisons due to Unicode normalization differences (Greek $\mu$ `U+03BC` vs Micro sign $\mu$ `U+00B5`).
- **Root Cause:** Missing NFKC normalization on raw unit strings before matching.
- **Remediation Plan:** Implement standard NFKC Unicode normalization and a canonical unit conversion lexicon that preserves `rawUnit` while providing normalized comparison tokens.

### 8. Reference Range Inversion and Comparator Stripping

- **Observed Behavior:** Inequality signs (`< 200`, `> 40`, `≤ 130`) are stripped by over-eager `\d+` regexes, turning `< 200` into `200` and losing the upper/lower boundary semantic.
- **Root Cause:** Regexes searching for `[0-9]+` without capturing leading comparator operators.
- **Remediation Plan:** Implement a dedicated comparator-aware interval parser supporting intervals (`13.0 - 17.0`, `13.0 to 17.0`), upper bounds (`< 200`, `<= 200`), and lower bounds (`> 40`, `>= 40`).

### 9. Devanagari Script & Nepali Document Degradation

- **Observed Behavior:** RapidOCR PP-OCRv4 default recognition weights are heavily optimized for Simplified Chinese and Latin scripts. On Devanagari text, conjuncts, matras, and upper hanging lines (_shirorekha_) are severely fragmented, resulting in an exact match accuracy of only 52.83%.
- **Root Cause:** Default English/Latin OCR model invoked on Devanagari script.
- **Remediation Plan:** Audit installed OCR engines for Devanagari models; implement language detection routing, and document honest limitations without hallucinating translation.

### 10. Handwritten Prescription Transcription Failures

- **Observed Behavior:** Exact-match accuracy on handwritten prescriptions is only **7.69% (3/39)**. Word error rate exceeds 65%.
- **Root Cause:** CTC-based text line models fail on cursive medical script.
- **Clinical Safety Guard:** As mandated by the safety architecture, handwritten documents must never be auto-accepted. The engine must extract raw legible fragments, mark all uncertain fields as `unreadable`, and route the document to mandatory clinical review.

### 11. Overly Broad Regex Matching & False Positive Extraction

- **Observed Behavior:** Broad patterns like `Name\s*[:\-]?\s*([A-Za-z\s\.]+)` match extraneous words up to the end of the line, capturing `"John Doe Age 45 Male"`.
- **Root Cause:** Unbounded greedy match patterns without delimiter boundary anchors.
- **Remediation Plan:** Bound demographic regexes with strict delimiters (newline, pipe, tab, or adjacent field keywords).

### 12. Incorrect Source Provenance and Coordinates

- **Observed Behavior:** Extracted fields often reference Page 1 even when the value was extracted from Page 2 or Page 3, and bounding box coordinates are missing or fabricated.
- **Root Cause:** The parser passed `page=1` as a constant fallback in multiple helper functions.
- **Remediation Plan:** Every token must carry its true page number and pixel/point bounding box `[x0, y0, x1, y1]`, adjusted for render DPI and rotation.

### 13. Unnecessary OCR Execution on Digital PDFs

- **Observed Behavior:** PDFs with digital vector text were occasionally rendered to 150 DPI pixmaps and subjected to ONNX inference when table headers were slightly unconventional, increasing latency from 20ms to 14,000ms.
- **Root Cause:** Overly strict digital text verification threshold.
- **Remediation Plan:** Multi-stage routing probe that tests text block stream density before triggering OCR fallback.

### 14. Missing Handling for Missing & Unreadable Fields

- **Observed Behavior:** When a field is completely missing or blurred on a scanned report, the engine returns a placeholder like `"Unknown Patient"` or omits the field without marking it in `missingFields` or `unreadableSections`.
- **Root Cause:** Binary present/absent logic with no partial-legibility state.
- **Remediation Plan:** Explicitly populate `unreadableSections` with bounding box regions and list `missingFields` in the structured response.

### 15. Unsafe Fallback Decisions

- **Observed Behavior:** If extraction failed, some components returned synthetic demo fallbacks.
- **Remediation Plan:** Fail-closed design: return explicit empty structures with `status: "NEEDS_REVIEW"` or `"UNREADABLE"` and descriptive review reasons. Never synthesize medical data.

---

## 3. Prioritized Engineering Roadmap (Checkpoints 3–8)

1. **Sprint 1 (Checkpoints 3 & 4):** Layout-Aware PyMuPDF Table & Vector Extraction with Spatial Row/Col Association.
2. **Sprint 2 (Checkpoint 5):** Robust Comparator-Aware Numeric, Unit, and Interval Parsing (Zero Dictionary Hallucination).
3. **Sprint 3 (Checkpoint 6):** Scanned Image Preprocessing (Deskew, Bounded Contrast, Adaptive Thresholding).
4. **Sprint 4 (Checkpoints 7 & 8):** Devanagari Evaluation, Traceable Provenance Coordinates, and Unreadable-Field Flagging.
5. **Sprint 5 (Checkpoints 9 & 10):** Controlled Ablation Study and New Untouched Test Set Evaluation.
