# MEDIVAULT AI — PHASE 2E.1: UI/UX DESIGN SPECIFICATION

## Safe Bilingual Medical AI Explanation Interface (Desktop & Mobile Wireframes, WCAG 2.2 AA)

**Document Version:** 1.0.0  
**Status:** DRAFT / APPROVED FOR DESIGN  
**Date:** November 2, 2026  
**Authors:** Senior React UX Architect, Accessibility Specialist, Healthcare Design Lead  
**Classification:** Academic Engineering Specification (MediVault AI FYP)

---

## 1. Design Philosophy & Visual Language

MediVault AI's interface follows a **calm, clinical, trust-inspiring aesthetic** designed to prevent patient anxiety while enforcing rigorous safety boundaries. The visual design extends the existing design tokens established in Phases 2A–2D:

| Design Dimension         | Specification                                                                                                           | Clinical & UX Purpose                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Primary Palette**      | Slate (`#0f172a` to `#f8fafc`), Indigo (`#4f46e5` to `#e0e7ff`), Emerald (`#059669` to `#d1fae5`)                       | Authoritative, calm, healthcare-aligned without resembling an alarming hospital monitor.                                  |
| **Alert Palette**        | Amber (`#d97706` / `#fef3c7`) for Non-Diagnostic Disclaimers; Crimson (`#dc2626` / `#fee2e2`) for Critical Panic Values | Clear visual hierarchy ensuring patient safety alerts cannot be overlooked.                                               |
| **Typography**           | System Font Stack (`Inter`, system-ui) for English; Dedicated Devanagari (`Mukta`, `Noto Sans Devanagari`)              | Devanagari glyphs have complex conjuncts; font sizing is increased by **+1px to +2px** for Nepali to preserve legibility. |
| **Accessibility Target** | **WCAG 2.2 AA Compliance**                                                                                              | Contrast ratios $\ge 4.5:1$ for normal text, $\ge 3:1$ for icons/controls; 48px touch targets on mobile.                  |

---

## 2. Desktop Wireframes (1280px+ Viewports)

### 2.1 DESKTOP SCREEN A: AI Explanations Overview (Vault / Dashboard Tab)

Accessible via the sidebar navigation (`AI Explanations` tab with `Sparkles` icon) or directly from the Personal Health Vault.

```
+-----------------------------------------------------------------------------------------------------------------------------+
| MEDIVAULT AI  [Logo]  |  Dashboard  |  Health Vault  |  AI Explanations (Active)  |  Profile                 [En / ने Toggle] [User Avatar] |
+-----------------------------------------------------------------------------------------------------------------------------+
|                                                                                                                             |
|  AI Medical Explanations                                                                                                    |
|  Plain-language, educational summaries of your confirmed medical reports in English and Nepali.                            |
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | [!] NOTICE: MediVault AI summaries are for health literacy only and DO NOT replace your doctor's clinical advice.    |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                             |
|  [ Metric Card 1 ]              [ Metric Card 2 ]              [ Metric Card 3 ]                                            |
|  Total Reports: 12              Explanations Ready: 8          Reviews Pending: 4                                           |
|                                                                                                                             |
|  Filter: [ All Statuses v ]   Category: [ Lab Reports v ]      Search: [ Search documents...                     ]          |
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | Document Name               Date Uploaded   Status Badge          Patient Review Status       Actions                 |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | [PDF] CBC_Report_Nov2026    Nov 02, 2026    [ READY (EN/NE) ]     [ Confirmed by You ]        [ View Explanation -> ] |  |
|  | [PDF] Lipid_Panel_Oct2026   Oct 28, 2026    [ READY (EN/NE) ]     [ Confirmed by You ]        [ View Explanation -> ] |  |
|  | [IMG] Thyroid_TSH_Scan      Oct 24, 2026    [ REVIEW REQUIRED ]   [ Review Needed First ]     [ Complete Review -> ]  |  |
|  | [PDF] KFT_Kidney_Test       Oct 15, 2026    [ GENERATING... ]     [ Confirmed by You ]        [ In Progress (Spinner)]|  |
|  | [PDF] Prescription_DrKC     Oct 10, 2026    [ SAFETY BLOCKED ]    [ Prescription Shield ]     [ View Safe Notice -> ] |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------------------------------------------------+
```

---

### 2.2 DESKTOP SCREEN B: Document Explanation Detail View

Rendered when a patient opens an explanation for a confirmed report.

```
+-----------------------------------------------------------------------------------------------------------------------------+
| <- Back to Explanations      Document: CBC_Report_Nov2026.pdf       Uploaded: Nov 02, 2026        [ Export PDF ] [ Feedback ]|
+-----------------------------------------------------------------------------------------------------------------------------+
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | [!] CLINICAL DISCLAIMER (IMPORTANT):                                                                                  |  |
|  | This educational explanation is generated for your understanding. It is NOT a medical diagnosis, clinical opinion,   |  |
|  | or treatment plan. All values were confirmed by you from your document. Always discuss these results with your doctor.|  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                             |
|  Document Summary: Complete Blood Count (CBC)                             Language Selection: [ English (Active) | नेपाली ]  |
|  Status: Patient-Confirmed on Nov 02, 2026 at 01:15 AM                   Grounding Source: MedlinePlus / NIH Guidelines      |
|  -------------------------------------------------------------------------------------------------------------------------  |
|  What This Test Is:                                                                                                         |
|  A Complete Blood Count measures the cells that circulate in your bloodstream, including red blood cells (which deliver     |
|  oxygen), white blood cells (which fight infections), and platelets (which help blood clot when you have a cut).           |
|                                                                                                                             |
|  =========================================================================================================================  |
|  Extracted Test Parameters & Educational Insights (8 Tests Analyzed)                                                        |
|  =========================================================================================================================  |
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | [v] Hemoglobin (Hb) / हेमोग्लोबिन                                                                                     |  |
|  |     Your Confirmed Value: 10.2 g/dL       Reference Range: 12.0 - 16.0 g/dL          Badge: [ BELOW REFERENCE RANGE ] |  |
|  |     ----------------------------------------------------------------------------------------------------------------- |  |
|  |     Educational Explanation:                                                                                          |  |
|  |     Hemoglobin is an iron-rich protein in red blood cells that carries oxygen from your lungs to tissues throughout  |  |
|  |     your body. Your confirmed level of 10.2 g/dL is lower than the reference interval on your report.                 |  |
|  |                                                                                                                       |  |
|  |     [?] Suggested Questions to Ask Your Doctor:                                                                       |  |
|  |     * "Does this lower hemoglobin level indicate mild anemia or iron deficiency?"                                     |  |
|  |     * "Should we run follow-up tests such as serum ferritin or Vitamin B12?"                                          |  |
|  |     * "Are there dietary recommendations or iron supplements you recommend for me?"                                   |  |
|  |                                                                                                                       |  |
|  |     Citation & Grounding: Page 1, Row 2 of Report * Confirmed by Patient * Source: NIH / MedlinePlus LOINC: 718-7     |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | [>] White Blood Cells (WBC) / सेतो रक्तकोषहरू                                                                          |  |
|  |     Your Confirmed Value: 7,400 /uL       Reference Range: 4,000 - 11,000 /uL        Badge: [ WITHIN NORMAL RANGE ]   |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | [>] Platelet Count / प्लेटलेट्स संख्या                                                                                 |  |
|  |     Your Confirmed Value: 245,000 /uL     Reference Range: 150,000 - 450,000 /uL     Badge: [ WITHIN NORMAL RANGE ]   |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|                                                                                                                             |
|  Limitations & Privacy Note:                                                                                                |
|  This explanation was processed locally on your device without sending any data to external AI servers.                     |
+-----------------------------------------------------------------------------------------------------------------------------+
```

---

### 2.3 DESKTOP SCREEN C: Unverified / Unavailable Explanation State (Safety Gate Blocked)

Rendered when a document has been extracted by OCR but has **NOT** been actively confirmed by the user.

```
+-----------------------------------------------------------------------------------------------------------------------------+
| <- Back to Explanations                     Document: Thyroid_TSH_Scan.pdf                         Status: [ REVIEW PENDING ]|
+-----------------------------------------------------------------------------------------------------------------------------+
|                                                                                                                             |
|                                              +----------------------------+                                                 |
|                                              |      [ SHIELD / LOCK ]     |                                                 |
|                                              +----------------------------+                                                 |
|                                                                                                                             |
|                                   AI Explanation Blocked Pending Your Review                                                |
|                                                                                                                             |
|          To protect your medical safety, MediVault AI does NOT generate explanations from unverified computer extractions.  |
|          Scanned medical documents can occasionally contain optical character errors, misaligned numbers, or shifted rows.   |
|                                                                                                                             |
|          Please verify that the extracted numbers match your original paper document before generating an explanation.      |
|                                                                                                                             |
|                          +-----------------------------------------------------------------------+                          |
|                          |           [ Review and Confirm Extracted Report Data -> ]             |                          |
|                          +-----------------------------------------------------------------------+                          |
|                                                                                                                             |
|  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -   |
|                                                                                                                             |
|  Educational Safe Mode: Learn About This Test Panel Generally                                                               |
|  (General medical educational information - does not reference your unverified document values)                             |
|                                                                                                                             |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
|  | What is a Thyroid Stimulating Hormone (TSH) Test?                                                                     |  |
|  | A TSH test measures how much thyroid-stimulating hormone is in your blood. TSH is produced by the pituitary gland     |  |
|  | and instructs your thyroid to produce T3 and T4 hormones, which regulate energy metabolism, heart rate, and body heat. |  |
|  |                                                                                                                       |  |
|  | Source: U.S. National Library of Medicine (MedlinePlus)                                                                |  |
|  +-----------------------------------------------------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------------------------------------------------+
```

---

## 3. Mobile Wireframes (375px – 430px Viewports)

### 3.1 MOBILE SCREEN A: Explanations Overview

```
+----------------------------------------+
| MEDIVAULT AI [Logo]             [ने/EN]|
+----------------------------------------+
| AI Medical Explanations                |
| Educational insights for your records  |
|                                        |
| [!] Summaries are educational only.    |
|                                        |
| [ Search reports...                  ] |
|                                        |
| +------------------------------------+ |
| | [PDF] CBC Blood Report             | |
| | Nov 02, 2026 * Confirmed by You    | |
| | Status: [ READY (EN/NE) ]          | |
| | [ View Explanation -> ]            | |
| +------------------------------------+ |
|                                        |
| +------------------------------------+ |
| | [IMG] Thyroid Scan                 | |
| | Oct 24, 2026 * Unverified          | |
| | Status: [ REVIEW REQUIRED ]        | |
| | [ Review Document -> ]             | |
| +------------------------------------+ |
|                                        |
| [ Bottom Nav: Home | Vault | AI(●) ]   |
+----------------------------------------+
```

### 3.2 MOBILE SCREEN B: Explanation Detail View

```
+----------------------------------------+
| <- Back      CBC Report         [Export|
+----------------------------------------+
| [!] CAUTION: Educational summary only. |
| Not medical diagnosis or treatment.   |
|                                        |
| Report Language: [ EN (Active) | ने ]  |
|                                        |
| About Complete Blood Count (CBC):      |
| Measures blood cells that carry oxygen,|
| fight infection, and stop bleeding.    |
|                                        |
| --- Analyzed Tests (8) --------------- |
|                                        |
| +------------------------------------+ |
| | Hemoglobin (Hb)        [BELOW RANGE]| |
| | Confirmed: 10.2 g/dL (Norm: 12-16) | |
| |                                    | |
| | What it means:                     | |
| | Protein in red blood cells carrying| |
| | oxygen. Your level is slightly     | |
| | below normal reference range.      | |
| |                                    | |
| | [?] Questions for Your Doctor:     | |
| | - Could this indicate mild anemia? | |
| | - Do I need iron or ferritin tests?| |
| |                                    | |
| | [i] Source: Page 1, Row 2 * NIH    | |
| +------------------------------------+ |
|                                        |
| +------------------------------------+ |
| | White Blood Cells   [NORMAL RANGE] | |
| | Confirmed: 7,400 /uL (Norm: 4-11k) | |
| | [ Tap to expand details v ]        | |
| +------------------------------------+ |
+----------------------------------------+
```

### 3.3 MOBILE SCREEN C: Source & Safety Modal / Bottom Sheet

```
+----------------------------------------+
|                                        |
| +------------------------------------+ |
| |  [--- Swipe down to close ---]     | |
| |                                    | |
| |  Verification & Clinical Source    | |
| |                                    | |
| |  Test Name: Hemoglobin (Hb)        | |
| |  Confirmed Value: 10.2 g/dL        | |
| |  Patient Confirmation: Nov 02, 2026| |
| |                                    | |
| |  Original Document Source:         | |
| |  File: CBC_Report_Nov2026.pdf      | |
| |  Location: Page 1, Table Row 2     | |
| |                                    | |
| |  Medical Reference Grounding:      | |
| |  Source: MedlinePlus / NIH         | |
| |  LOINC Code: 718-7                 | |
| |                                    | |
| |  Privacy Verification:             | |
| |  [x] Processed locally on device   | |
| |  [x] No cloud AI data transmission | |
| |                                    | |
| |  [ Close Details ]                 | |
| +------------------------------------+ |
+----------------------------------------+
```

---

## 4. UI Component Specifications

### 4.1 `LanguageToggle` Component

- **Props:** `currentLang: 'en' | 'ne'`, `onToggle: (lang: 'en' | 'ne') => void`.
- **States:** English active / Nepali active.
- **Accessibility:** `role="radiogroup"`, `aria-label="Explanation language toggle"`, `aria-checked="true"`.
- **Persistence:** Saved in `localStorage.getItem('medivault_pref_lang')`.

### 4.2 `ClinicalDisclaimerBanner` Component

- **Variants:**
  - `info` (Amber): Standard non-diagnostic educational warning.
  - `urgent` (Crimson): Panic value detected (e.g., Potassium > 6.0 mEq/L).
- **Features:** Persistent at top of screen; cannot be dismissed or hidden; high-contrast text (`contrast ratio 7.2:1`).

### 4.3 `TestExplanationCard` Component

- **Props:** `test: AnalyzedTest`, `language: 'en' | 'ne'`, `isExpanded: boolean`, `onToggle: () => void`.
- **Status Pills:**
  - `WITHIN_RANGE`: Emerald badge (`bg-emerald-50 text-emerald-700 border-emerald-200`).
  - `BELOW_RANGE`: Amber badge (`bg-amber-50 text-amber-800 border-amber-200`).
  - `ABOVE_RANGE`: Orange badge (`bg-orange-50 text-orange-800 border-orange-200`).
  - `RANGE_NOT_SPECIFIED`: Slate badge (`bg-slate-100 text-slate-700 border-slate-300`).

---

## 5. Accessibility & Typography Standards (WCAG 2.2 AA)

1. **Color Contrast:**
   - Normal text against light backgrounds: minimum **$4.5:1$** (MediVault UI achieves **$7.1:1$** with `slate-900` on `slate-50`).
   - Warning text: `amber-900` on `amber-50` achieves **$6.8:1$**.
2. **Keyboard Navigation:**
   - Full keyboard accessibility: `Tab` traverses all interactive test cards, `Enter` or `Space` toggles accordion cards, `Escape` closes modals.
   - Visible focus rings: `focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2`.
3. **Screen Reader Integration:**
   - Dynamic language switching announces via `aria-live="polite"`: _"Language switched to Nepali"_.
   - Acronyms expanded via `abbr` tags: `<abbr title="Complete Blood Count">CBC</abbr>`.
4. **Devanagari Font Rendering:**
   - Font family: `'Mukta', 'Noto Sans Devanagari', sans-serif`.
   - Font scale factor: **1.1x** relative to English to ensure vowels (`matras`) and complex subscript conjuncts (`halant`) render clearly without clipping.
