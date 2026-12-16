# MEDIVAULT AI — PHASE 2E.1: CLINICAL SAFETY SPECIFICATION

## Strict Input Safety Gates, Abstention Protocols, Citation Grounding & Bilingual Disclaimers

**Document Version:** 1.0.0  
**Status:** DRAFT / APPROVED FOR DESIGN  
**Date:** November 2, 2026  
**Authors:** Healthcare Clinical Safety Researcher, Medical AI Architect, Application Security Lead  
**Classification:** Academic Engineering Specification (MediVault AI FYP)

---

## 1. Ethical, Legal, and Clinical Governance Framework

MediVault AI is designed as a **privacy-first personal health record and health literacy tool**, not a diagnostic medical device or software as a medical device (SaMD). In Phase 2D.3B, our independent benchmark demonstrated that out-of-distribution optical character recognition (OCR) and document extraction across diverse scanned formats achieve an exact match accuracy of **15.54%** on novel lab panels, with handwritten prescription recognition achieving **0.0%**.

Because machine extraction from medical documents is prone to row-drift, OCR character substitutions (e.g., misreading "1.5" as "15", or confusing "mg" with "mcg"), and incomplete table extraction:

```
+--------------------------------------------------------------------------------------------------+
|                                    CORE CLINICAL SAFETY AXIOM                                    |
| 1. MediVault AI NEVER explains unreviewed machine extractions.                                   |
| 2. MediVault AI NEVER diagnoses medical conditions or suggests treatments.                       |
| 3. Patient confirmation of extracted values is NOT professional clinical verification.           |
| 4. When data is ambiguous, incomplete, or critical, the system MUST abstain or alert.            |
+--------------------------------------------------------------------------------------------------+
```

---

## 2. Strict Input Safety Gate

Before any medical explanation pipeline can be invoked or rendered, the input must satisfy a 7-step cryptographic and procedural validation gate:

```mermaid
flowchart TD
    Req["Request Explanation for Document UUID"] --> Step1["Step 1: Authenticate Patient & Verify Tenant Ownership"]
    Step1 --> Step2["Step 2: Fetch Extraction Job Record"]

    Step2 --> CheckJob{"Is Job Status == REVIEW_REQUIRED?"}
    CheckJob -->|"NO (PENDING / RUNNING / FAILED)"| FailJob["ABSTAIN: HTTP 422 - Extraction in progress or failed"]

    CheckJob -->|"YES"| Step3["Step 3: Check Patient Review Audit Trail"]
    Step3 --> CheckReview{"Does at least 1 DocumentReviewRevision exist<br>AND confirmation flag == true?"}

    CheckReview -->|"NO (Unreviewed Extraction)"| BlockReview["SAFETY GATE BLOCKED:<br>Trigger Educational Safe Mode (Screen C)<br>Prompt patient to review raw report in Review UI"]

    CheckReview -->|"YES"| Step4["Step 4: Check Revision Currency"]
    Step4 --> CheckCurrency{"Is Explanation Revision ID == Latest Review Revision ID?"}
    CheckCurrency -->|"NO (Stale Explanation)"| Invalidate["Mark Explanation STALE_REVISION_SUPERSEDED<br>Trigger Fresh Generation"]

    CheckCurrency -->|"YES"| Step5["Step 5: Integrity Verification of Confirmed Fields"]
    Invalidate --> Step5

    Step5 --> Step6["Step 6: Screen for Panic / Critical Lab Thresholds"]
    Step6 --> Step7["Step 7: Proceed to Grounded Bilingual Explanation"]
```

### Detailed Safety Gate Rules

1. **Rule SG-1 (Review Required):** If `DocumentIntelligenceJob.status !== "REVIEW_REQUIRED"`, explanation generation is completely blocked.
2. **Rule SG-2 (Active Patient Confirmation Required):** An extraction job with status `REVIEW_REQUIRED` that has `DocumentReviewRevision.length === 0` (or where the patient has not clicked "Confirm All Extracted Fields" in the Review UI) is classified as **UNREVIEWED RAW OCR**. Generation is rejected with error code `ERR_UNCONFIRMED_DATA_GATE`.
3. **Rule SG-3 (Educational Safe Mode Display):** When blocked by SG-2, the UI must render **Screen C (Educational Safe Mode)**. The patient is shown a clear, reassuring notice explaining that raw OCR extractions may contain errors and that confirming the values protects their safety.
4. **Rule SG-4 (Patient Confirmation Disclaimer):** The UI and data payload must explicitly stamp all generated summaries with:
   - _"Values confirmed by patient on [Timestamp]. Patient confirmation does not constitute professional clinical verification."_

---

## 3. Clinical Abstention Rules (Fail-Closed Behaviors)

When clinical data lacks required context, the explanation engine **must abstain** from providing an evaluation or narrative interpretation. Instead, it outputs a safe, neutral educational card explaining what the test is, while clarifying why an evaluation cannot be made.

| Abstention Trigger                                    | Condition & Detection                                                                                      | Fail-Closed System Behavior                                                                                                                     | User-Facing Explanation (Bilingual)                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **AR-1: Missing Reference Interval**                  | Extracted field has `referenceInterval == null` or cannot be resolved from the document.                   | Do NOT guess normal/abnormal status. Suppress `Above Range` / `Below Range` badges. Set evaluation to `RANGE_NOT_SPECIFIED`.                    | **EN:** "A reference interval was not specified on your report. Laboratories use different testing methods, so consult your doctor to interpret this value."<br>**NE:** "तपाईंको रिपोर्टमा सामान्य दायरा (reference interval) उल्लेख गरिएको छैन। प्रयोगशालापिच्छे परीक्षण विधि फरक हुने भएकाले यसको अर्थ बुझ्न चिकित्सकसँग सल्लाह गर्नुहोस्।" |
| **AR-2: Unrecognized or Conflicting Units**           | Extracted unit does not match standard medical ontology (e.g., `mg/dL` vs `mmol/L` vs unparseable string). | Mark unit as unverified. Abstain from numeric categorization. Show raw string in quotes.                                                        | **EN:** "The unit of measurement on this report could not be verified automatically. To avoid misinterpretation, no comparison has been made."<br>**NE:** "यस रिपोर्टमा उल्लेखित मापन एकाइ (unit) प्रमाणित गर्न सकिएन। गलत अर्थ नलागोस् भन्नाका लागि यसलाई तुलना गरिएको छैन।"                                                                 |
| **AR-3: Unreadable Handwriting / Low OCR Confidence** | Average OCR token confidence < 0.50 or bounding-box overlap detected in scanned table.                     | Flag individual field as `LOW_CONFIDENCE_WARNING`. Require visual re-confirmation against original PDF crop.                                    | **EN:** "This value had low visual clarity on the scanned report. Please ensure the confirmed value matches your physical report."<br>**NE:** "स्क्यान गरिएको रिपोर्टमा यो अक्षर स्पष्ट देखिएको थिएन। कृपया तपाईंको भौतिक रिपोर्टसँग यो मान ठ्याक्कै मिलेको सुनिश्चित गर्नुहोस्।"                                                             |
| **AR-4: Medication Ambiguity**                        | Prescription extraction contains unrecognized drug names, missing dosages, or conflicting frequencies.     | Block AI dosage calculation or drug interaction advice completely.                                                                              | **EN:** "Medication names and dosages must never be interpreted by AI. Always consult your prescribing physician or pharmacist."<br>**NE:** "औषधिको नाम र मात्रा AI द्वारा व्याख्या गर्न मिल्दैन। औषधि सेवनसम्बन्धी सम्पूर्ण जानकारीका लागि आफ्ना चिकित्सक वा फार्मासिस्टसँग सम्पर्क गर्नुहोस्।"                                              |
| **AR-5: Critical / Panic Laboratory Values**          | Value exceeds established physiological emergency thresholds (see Section 4).                              | **OVERRIDE NORMAL EXPLANATION**. Display prominent red emergency banner with explicit directive to seek immediate emergency medical evaluation. | **EN:** "CRITICAL VALUE ALERT: This reported value is outside the safe physiological range. Contact your doctor or seek emergency medical care immediately."<br>**NE:** "अति संवेदनशील मान चेतावनी: यो रिपोर्टमा देखिएको मान सुरक्षित दायराभन्दा निकै फरक छ। तुरुन्तै आफ्नो डाक्टरसँग सम्पर्क गर्नुहोस् वा आकस्मिक स्वास्थ्य सेवा लिनुहोस्।"  |

---

## 4. Critical & Panic Laboratory Thresholds

When any patient-confirmed value breaches the following physiological boundaries, the system triggers the **Emergency Clinical Escalation Protocol** (Red Banner + Urgent Physician Advisory):

| Analyte                     | Standard Units            | Normal Reference Range (Adult) | Critical Low Threshold (Panic)             | Critical High Threshold (Panic)               | Immediate Action Required         |
| --------------------------- | ------------------------- | ------------------------------ | ------------------------------------------ | --------------------------------------------- | --------------------------------- |
| **Potassium ($K^+$)**       | mEq/L or mmol/L           | 3.5 – 5.0                      | **< 2.8** (Risk of cardiac arrhythmia)     | **> 6.0** (Risk of fatal cardiac arrest)      | Urgent emergency consultation     |
| **Serum Glucose (Fasting)** | mg/dL                     | 70 – 99                        | **< 50** (Severe hypoglycemia, coma)       | **> 400** (Ketoacidosis / HHS)                | Immediate physician contact       |
| **Hemoglobin (Hb)**         | g/dL                      | 12.0 – 17.5                    | **< 6.5** (Severe anemia, tissue hypoxia)  | **> 20.0** (Hyperviscosity risk)              | Urgent clinical evaluation        |
| **Platelet Count**          | $\times 10^3/\mu\text{L}$ | 150 – 450                      | **< 20** (Spontaneous hemorrhage risk)     | **> 1,000** (Thrombosis risk)                 | Immediate hematology evaluation   |
| **White Blood Cells (WBC)** | $\times 10^3/\mu\text{L}$ | 4.0 – 11.0                     | **< 1.5** (Severe neutropenia / infection) | **> 30.0** (Severe leukocytosis / leukemia)   | Immediate medical assessment      |
| **Sodium ($Na^+$)**         | mEq/L or mmol/L           | 135 – 145                      | **< 120** (Cerebral edema, seizure)        | **> 160** (Severe dehydration, hypernatremia) | Urgent clinical intervention      |
| **Serum Creatinine**        | mg/dL                     | 0.6 – 1.2                      | —                                          | **> 5.0** (Acute renal failure)               | Immediate nephrology consultation |

---

## 5. Source-Grounding and Citation Requirements

To prevent hallucinations, every claim generated by MediVault AI must adhere to a 3-point citation model:

```
[Extracted Value & Location] + [Verified Clinical EKB Definition] = [Grounded Patient Explanation]
```

1. **Extraction Source Citation:**
   - Every explained test must cite the exact page and table row of the physical document where it was detected:
     `"Source: Page 1, Row 3 of uploaded document • Confirmed by user on Nov 2, 2026"`
2. **Medical Knowledge Citation:**
   - Every definition, physiological purpose, and dietary talking point must reference a vetted medical ontology:
     `"Reference: U.S. National Library of Medicine (MedlinePlus) • LOINC: 718-7"`
3. **Zero Extraneous Diagnoses:**
   - The engine is programmatically prohibited from generating specific disease diagnoses based on an isolated lab value.
   - _Prohibited:_ "Your elevated ALT means you have hepatitis or non-alcoholic fatty liver disease."
   - _Required Grounded Phrasing:_ "Alanine aminotransferase (ALT) is an enzyme found mostly in liver cells. Higher levels can occur for many reasons, including vigorous exercise, medications, or liver stress. Your doctor will evaluate this in context with your other tests and health history."

---

## 6. Safe Invalidation and Stale State Management

Medical records are living documents that users may re-review or correct:

1. **Revision Trigger:** When a patient submits a new revision in the Document Intelligence Review UI (`POST /api/v1/vault/:id/review`), the backend must execute an atomic transaction:
   ```typescript
   // Update any existing explanation for this document
   await prisma.documentExplanation.updateMany({
     where: { documentId: doc.id },
     data: { status: ExplanationStatus.STALE_REVISION_SUPERSEDED },
   });
   ```
2. **UI State Invalidation:**
   - If an explanation is marked `STALE_REVISION_SUPERSEDED`, the UI displays a banner:
     _"Your document review was updated. This explanation reflects earlier values. [Click to Regenerate Explanation]."_
3. **Document Deletion Cascade:**
   - If a document is deleted from the Health Vault, the foreign key constraint `onDelete: Cascade` permanently and immediately purges all associated `DocumentExplanation` records and ciphertext payloads from PostgreSQL.

---

## 7. Mandatory Bilingual Disclaimers (English & Nepali Devanagari)

The following legal and clinical disclaimers must be displayed verbatim across the application. No UI screen may hide or collapse these disclaimers.

### 7.1 Primary Persistent Header Disclaimer

- **English:**
  > _"IMPORTANT MEDICAL NOTICE: MediVault AI provides plain-language educational summaries for personal health literacy only. It DOES NOT provide medical diagnoses, treatment advice, or prescriptions. All information should be reviewed with a qualified healthcare professional before making any health decisions."_
- **Nepali (Devanagari):**
  > _"महत्वपूर्ण स्वास्थ्य सूचना: MediVault AI ले स्वास्थ्य सम्बन्धी जानकारी र चेतना बढाउन मात्र सरल भाषामा शैक्षिक विवरण प्रदान गर्दछ। यसले कुनै पनि रोगको निदान (diagnosis), उपचार सल्लाह, वा औषधि सिफारिस गर्दैन। स्वास्थ्य सम्बन्धी कुनै पनि निर्णय लिनु अघि सधैं योग्य स्वास्थ्यकर्मी वा चिकित्सकसँग परामर्श गर्नुहोस्।"_

### 7.2 Per-Analyte Educational Grounding Disclaimer

- **English:**
  > _"This explanation is based on standard educational literature (MedlinePlus / NIH) and the values confirmed by you from your report. Reference intervals vary between laboratories."_
- **Nepali (Devanagari):**
  > _"यो विवरण मानक शैक्षिक स्रोतहरू (MedlinePlus / NIH) र तपाईंले आफ्नो रिपोर्टबाट प्रमाणित गर्नुभएको मानहरूमा आधारित छ। प्रयोगशाला अनुसार सामान्य दायरा (reference interval) फरक हुन सक्छ।"_

### 7.3 Emergency / Urgent Symptom Warning

- **English:**
  > _"EMERGENCY WARNING: If you or someone you are assisting is experiencing severe pain, shortness of breath, chest pressure, dizziness, confusion, or any sudden alarming symptoms, do not rely on this application. Call your local emergency services (e.g., 102 / 112) or go to the nearest hospital immediately."_
- **Nepali (Devanagari):**
  > _"आकस्मिक स्वास्थ्य चेतावनी: यदि तपाईं वा बिरामीमा तीव्र छाती दुखाइ, सास फेर्न गाह्रो हुने, चक्कर लाग्ने, बेहोस हुने वा कुनै अचानक गम्भीर लक्षणहरू देखिएका छन् भने यो एपमा भर नपर्नुहोस्। तुरुन्तै स्थानीय एम्बुलेन्स सेवा (१०२ / ११२) मा सम्पर्क गर्नुहोस् वा नजिकको अस्पताल जानुहोस्।"_
