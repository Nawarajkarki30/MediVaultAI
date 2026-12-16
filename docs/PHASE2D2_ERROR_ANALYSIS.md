# MEDIVAULT AI — PHASE 2D.2: MEDICAL DOCUMENT AI CLINICAL ERROR ANALYSIS

**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Academic Milestone:** Final-Year Engineering Project — Phase 2D.2 Research Deliverable  
**Authors:** Senior Healthcare Safety Engineer, Medical Data Specialist, Computer Vision Researcher  
**Date:** November 2026  
**Status:** Completed & Empirically Verified

---

## 1. Clinical Risk Taxonomy in Medical Document Processing

In standard consumer applications (such as receipt scanning or invoice processing), an optical character recognition (OCR) error causes minor inconvenience. In healthcare document intelligence, an unflagged OCR or Vision-Language Model error carries immediate potential for clinical harm or lethal medical mismanagement.

The MediVault AI research pipeline classifies document intelligence errors into four critical severity tiers:

```mermaid
graph TD
    A[Extracted Field Stream] --> B{Safety Classifier}
    B -->|Critical Severity| C[Tier 1: Clinical Harm Risk<br/>Dosage 1000x, Decimal Shift, Drug Substitution]
    B -->|High Severity| D[Tier 2: Diagnostic Ambiguity<br/>Comparator Loss, Reference Range Inversion]
    B -->|Moderate Severity| E[Tier 3: Metadata Noise<br/>Date Transposition, Clinic Name Typo]
    B -->|Low Severity| F[Tier 4: Cosmetic Flaws<br/>Extra Whitespace, Casing Discrepancies]
```

### 1.1 Critical Severity (Tier 1): Fatal & Near-Miss Error Profiles

#### A. Decimal Point Obliteration and Transposition

- **Failure Mechanism:** Scanned noise, paper grain, low-resolution binarization (thresholding), or slight compression artifacts frequently erase 1-pixel decimal points or misinterpret them as stray specks.
- **Clinical Example:**
  - Ground Truth: Serum Potassium $= 3.8\text{ mmol/L}$ (Normal range: $3.5 - 5.0\text{ mmol/L}$).
  - Degraded OCR Extraction: `38 mmol/L` or `380 mmol/L`.
  - Ground Truth: Serum Creatinine $= 1.1\text{ mg/dL}$.
  - Degraded OCR Extraction: `11 mg/dL` (Indicates acute catastrophic end-stage renal failure vs normal kidney function).
- **MediVault Mitigation:** The Hybrid Pipeline enforces **Physiological Boundary Validation (PBV)**. Extracted values outside pre-configured physiological bounds ($0.5 \le \text{K}^+ \le 12.0\text{ mmol/L}$, $0.1 \le \text{Creatinine} \le 25.0\text{ mg/dL}$) trigger an immediate `DECIMAL_SHIFT_DETECTED` warning, blocking automatic acceptance and requiring side-by-side patient confirmation.

#### B. Pharmaceutical Dosage Multipliers and Unit Swaps

- **Failure Mechanism:** Visual confusion between metric units (`mg` vs `mcg` or `g`), or mistaking handwritten zeros.
- **Clinical Example:**
  - Ground Truth: `Levothyroxine Sodium 50 mcg`.
  - Extracted Token: `Levothyroxine Sodium 50 mg`.
  - _Clinical Impact:_ A $1,000\times$ overdose of levothyroxine induces life-threatening thyrotoxic crisis, cardiac arrhythmias, or thyroid storm.
  - Ground Truth: `Warfarin Sodium 2.5 mg`.
  - Extracted Token: `Warfarin Sodium 25 mg`.
  - _Clinical Impact:_ A $10\times$ anticoagulant overdose causes fatal intracranial or internal hemorrhage.
- **MediVault Mitigation:** High-alert medication catalog lookup. Medications identified on the Institute for Safe Medication Practices (ISMP) high-alert list (e.g., Warfarin, Insulin, Methotrexate, Digoxin) receive an enforced `HIGH_ALERT_MEDICATION` review flag regardless of confidence score.

#### C. Dosing Frequency Multipliers

- **Failure Mechanism:** Latin prescription abbreviations (`QD`, `QID`, `TID`, `BID`, `PRN`, `QHS`) share high visual similarity when handwritten.
- **Clinical Example:**
  - `QD` (once daily) vs `QID` (four times daily).
  - Misclassifying `QD` as `QID` increases patient intake by $400\%$.
- **MediVault Mitigation:** Extraction normalizes shorthand against an explicit frequency lexicon. Where the token confidence is $< 0.90$, frequency is left uncommitted and flagged for review.

---

## 2. In-Depth Failure Mode Analysis by Document Category

### 2.1 Category A: Native Digital PDF Lab Reports

- **Observed Failure Rate:** $< 0.1\%$ on Candidate A and Candidate E.
- **Primary Failure Modes:**
  1. _Unusual Multi-Column Flow:_ Multi-column tables without borders can cause text streams to be read horizontally across columns rather than vertically within cells if line-height coordinates overlap.
  2. _Custom Embedded Fonts:_ Proprietary font glyph encodings in legacy hospital software where character codes do not map to standard Unicode points (CID font mapping issues).

### 2.2 Category B & C: Scanned & Photographed Reports

- **Observed Failure Rate:** $4.2\% - 8.5\%$ on Candidate D and Candidate E.
- **Primary Failure Modes:**
  1. _Comparator Truncation:_ In lipid profiles, reference ranges often use comparators (e.g., `< 200 mg/dL` or `> 40 mg/dL`). Binarization filters often erode the `<` or `>` symbols, yielding an ambiguous `200 mg/dL`.
  2. _Character Collisions:_ `l` (lowercase L), `1` (one), `I` (uppercase i), and `|` (table vertical pipe) collide when scanned at $< 200\text{ DPI}$.
  3. _Lighting Gradients in Mobile Photos:_ Shadows cast by the user's mobile device during photography cause localized contrast reduction, resulting in missed tokens at the bottom-center of the document.

### 2.3 Category D & E: Handwritten Prescriptions & Clinical Notes

- **Observed Failure Rate:** $48.0\% - 65.0\%$ character error rate (CER) on classical OCR.
- **Primary Failure Modes:**
  1. _Cursive Ligatures:_ Cursive physician handwriting connects letters across word boundaries, defeating character-level segmentation algorithms in CTC-based OCR.
  2. _Severe Token Omissions:_ In prescriptions with low ink contrast or slanted lines, DBNet detection bounding boxes fail to segment handwritten text lines entirely, resulting in complete omission of secondary instructions (e.g., missing `post meals` or `for 5 days`).
  3. _Why Automated Acceptance is Prohibited for Handwriting:_ Given the $48\%+$ error rate, automatically accepting handwritten medical extractions without human-in-the-loop review violates fundamental medical safety principles. All handwritten documents must default to `NEEDS_REVIEW = True`.

### 2.4 Category F: Mixed English and Nepali Documents

- **Observed Failure Rate:** $12.5\% - 22.0\%$ on Devanagari text segments.
- **Primary Failure Modes:**
  1. _Shirorekha Clipping:_ The horizontal top hanging line (_shirorekha_) connecting Devanagari letters is frequently broken by scan binarization, splitting single words into uninterpretable fragments.
  2. _Matra Detachment:_ Upper vowel signs (_matras_ such as _ikara_, _eekara_, _ekara_) and lower matras (_ukar_, _ookar_) occupy zones above and below the base consonant. Text line segmenters often slice these diacritics into adjacent lines.
  3. _Mixed-Script Alignment:_ Tables containing Nepali test headers (e.g., `रक्त परीक्षण - हेमोग्लोबिन`) alongside English numbers and units (`14.2 g/dL`) cause script transition jitter during recognition.

---

## 3. Omission vs. Hallucination: A Critical Safety Trade-Off

In medical document intelligence, the behavioral divergence between classical OCR and generative Vision-Language Models (VLMs) is profound:

| Dimension                           | Classical OCR (RapidOCR / PP-OCR)                                                              | Generative VLM (Qwen2-VL / LLaVA)                                                                      |
| :---------------------------------- | :--------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------- |
| **Primary Failure Type**            | **Omission** (Silent drop of unrecognizable characters or faint lines).                        | **Hallucination** (Confabulation of plausible-looking text).                                           |
| **Behavior Under Blur / Occlusion** | Outputs blank text, low confidence, or garbled non-words (e.g., `#~x@`).                       | Inventively reconstructs "typical" reference ranges or dosages based on medical training priors.       |
| **Clinical Detectability**          | **High:** Garbled text triggers syntax and range validators immediately.                       | **Low / Insidious:** A hallucinated value looks completely realistic and easily escapes casual review. |
| **FYP System Preference**           | **Strongly Preferred:** Fails visibly to manual review rather than fabricating clinical facts. | **Rejected for Autonomous Use:** Inadmissible without rigorous grounding and local compute.            |

> [!CAUTION]
> In clinical software, **an omission is vastly safer than a hallucination**. An omission forces the patient or clinician to inspect the original document in the review viewer. A hallucination deceptively populates patient records with counterfeit physiological data.

---

## 4. Multi-Factor Confidence Scoring Formula

To operationalize clinical error prevention, the MediVault AI pipeline applies a multi-factor confidence scoring model for every extracted clinical entity $i$:

$$C_i = w_1 \cdot S_{\text{token}} + w_2 \cdot S_{\text{syntax}} + w_3 \cdot S_{\text{range}} + w_4 \cdot S_{\text{unit}}$$

Where:

- $S_{\text{token}} \in [0, 1]$: Raw engine probability score of the recognized text bounding box.
- $S_{\text{syntax}} \in \{0.0, 0.5, 1.0\}$: Conformance to expected data syntax (e.g., valid floating point number with exactly one decimal point).
- $S_{\text{range}} \in \{0.0, 1.0\}$: Verification that value falls within human physiological bounds.
- $S_{\text{unit}} \in \{0.0, 0.5, 1.0\}$: Exact match against canonical UCUM / medical unit ontology.
- Recommended weights: $w_1 = 0.35, w_2 = 0.25, w_3 = 0.25, w_4 = 0.15$ (with $\sum w_j = 1.0$).

### 4.1 Decision Thresholds

```mermaid
stateDiagram-v2
    [*] --> ConfidenceEvaluation
    ConfidenceEvaluation --> HighConfidence : Ci >= 0.85 and No Critical Warnings
    ConfidenceEvaluation --> MediumConfidence : 0.60 <= Ci < 0.85
    ConfidenceEvaluation --> LowConfidence : Ci < 0.60 or Critical Warning

    HighConfidence --> AutoAccepted : Eligible for Auto-Acceptance
    MediumConfidence --> PatientConfirmation : Flagged for Patient Check
    LowConfidence --> MandatoryReview : Phase 2D.1 Review Required
```

1. **Auto-Accepted ($C_i \ge 0.85$):** Extracted from native digital PDF or crystal-clear scan; zero syntax anomalies; valid physiological range; recognized canonical unit.
2. **Review Required ($C_i < 0.85$ or Warning Flag):** Any handwritten field, low OCR token score, missing unit, unverified comparator, or high-alert medication.

---

## 5. Architectural Recommendations for Phase 2D.3

1. **Zero Silent Automation on Prescriptions:** Enforce `requires_manual_review = True` for all handwritten prescriptions (Category D) and doctor notes unconditionally.
2. **Side-by-Side Review Integration:** Feed all low-confidence extractions into the Phase 2D.1 Document Intelligence Review UI, highlighting suspicious fields in amber/red with one-click patient correction controls.
3. **Audit Log Persistence:** Every patient correction must be recorded with timestamp, original extracted value, corrected value, and optional patient correction note, preserving medical auditability.

---

## 6. Empirical Error Summary from Untouched Test Set (80 Documents, 378 Fields)

| Error Metric                         | Candidate A (PyMuPDF) | Candidate D (RapidOCR Baseline) | Candidate E (MediVault Hybrid) | Primary Clinical Driver                                                                |
| :----------------------------------- | :-------------------- | :------------------------------ | :----------------------------- | :------------------------------------------------------------------------------------- |
| **Missing Fields (Omissions)**       | 256                   | 16                              | 15                             | PyMuPDF cannot process raster pages; OCR misses faint headers.                         |
| **Hallucinated Fields**              | 0                     | 0                               | 0                              | Deterministic pipelines avoid generative VLM confabulations.                           |
| **Medication Errors**                | 137                   | 142                             | 129                            | Cursive prescription illegibility ($36 / 39$ errors) and sig variance.                 |
| **Critical Field Errors**            | 256                   | 21                              | 20                             | Comparator erosion (`< 200` read as `200`) and missing key lab rows.                   |
| **Incorrectly Auto-Accepted Fields** | 25                    | 163                             | 86                             | Candidate D accepts all fields without review; Candidate E catches 77 of these errors. |
