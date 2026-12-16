# MEDIVAULT AI — DOCUMENT INTELLIGENCE REST API SPECIFICATION

**Platform:** MediVault AI (Privacy-First Personal Healthcare Assistance Platform)  
**Milestone:** Phase 2D.3A Document Intelligence API Reference  
**Base URL:** `/api/vault/:documentId/intelligence`  
**Authentication:** HttpOnly SameSite Session Cookie (`session`)  
**CSRF Protection:** Required on all mutating requests (`X-CSRF-Token` header)  
**Date:** November 2026

---

## 1. Endpoints Overview

| Method    | Endpoint                                          | Description                                               | Auth / Security                               |
| :-------- | :------------------------------------------------ | :-------------------------------------------------------- | :-------------------------------------------- |
| **POST**  | `/api/vault/:documentId/intelligence`             | Trigger local document extraction job                     | Session + CSRF + Rate Limiter ($3/\text{hr}$) |
| **GET**   | `/api/vault/:documentId/intelligence`             | Retrieve decrypted extraction results & patient revisions | Session + Ownership Verification              |
| **GET**   | `/api/vault/:documentId/intelligence/jobs/:jobId` | Poll extraction job processing status                     | Session + Ownership Verification              |
| **POST**  | `/api/vault/:documentId/intelligence/cancel`      | Cancel queued or in-progress extraction job               | Session + CSRF                                |
| **PATCH** | `/api/vault/:documentId/intelligence/review`      | Submit patient-confirmed corrections with revision lock   | Session + CSRF + Optimistic Concurrency       |

---

## 2. Detailed Endpoint Specifications

### 2.1 Request Extraction

- **Method:** `POST`
- **Path:** `/api/vault/:documentId/intelligence`
- **Rate Limits:** 3 requests per hour per user account, 10 requests per hour per IP.

#### Request Headers:

```http
POST /api/vault/doc-uuid-1234/intelligence HTTP/1.1
Host: localhost:5000
Cookie: session=s%3A...
X-CSRF-Token: a1b2c3d4...
```

#### Success Response (`202 Accepted`):

```json
{
  "success": true,
  "message": "Document intelligence processing queued successfully.",
  "data": {
    "jobId": "job-uuid-5678",
    "documentId": "doc-uuid-1234",
    "status": "QUEUED",
    "engine": "LOCAL_HYBRID_V1",
    "createdAt": "2026-11-01T15:30:00.000Z"
  }
}
```

#### Error Responses:

- `400 Bad Request`: Document not in `ACTIVE` status or invalid format.
- `404 Not Found`: Document not found or does not belong to the authenticated user.
- `429 Too Many Requests`: Rate limit exceeded or queue capacity reached ($>2$ pending jobs).

---

### 2.2 Get Intelligence Results & Revisions

- **Method:** `GET`
- **Path:** `/api/vault/:documentId/intelligence`

#### Success Response (`200 OK` — Extraction Complete):

```json
{
  "success": true,
  "data": {
    "jobStatus": "REVIEW_REQUIRED",
    "revisionNumber": 1,
    "reviewedAt": "2026-11-01T15:35:10.000Z",
    "data": {
      "documentId": "doc-uuid-1234",
      "documentTitle": "Laboratory Report - 12 Jan 2024",
      "documentCategory": "LABORATORY_REPORT",
      "status": "patient-reviewed",
      "totalPages": 1,
      "reviewedFieldsCount": 3,
      "totalFieldsCount": 11,
      "patientInfo": {
        "fullName": {
          "id": "field-pat-name",
          "fieldName": "fullName",
          "labelEn": "Full Name",
          "labelNe": "पूरा नाम",
          "value": "John Doe",
          "confidence": "high",
          "source": { "page": 1, "snippet": "John Doe" },
          "verificationStatus": "unverified"
        },
        "dateOfBirth": {
          "id": "field-pat-dob",
          "fieldName": "dateOfBirth",
          "labelEn": "Date of Birth",
          "labelNe": "जन्म मिति",
          "value": "15 Jan 1995",
          "confidence": "high",
          "source": { "page": 1, "snippet": "15 Jan 1995" },
          "verificationStatus": "unverified"
        },
        "patientId": {
          "id": "field-pat-id",
          "fieldName": "patientId",
          "labelEn": "Patient ID",
          "labelNe": "बिरामी नम्बर",
          "value": "MC123456",
          "confidence": "high",
          "source": { "page": 1, "snippet": "MC123456" },
          "verificationStatus": "unverified"
        }
      },
      "reportInfo": {
        "reportDate": {
          "id": "field-rep-date",
          "fieldName": "reportDate",
          "labelEn": "Report Date",
          "labelNe": "रिपोर्ट मिति",
          "value": "12 Jan 2024",
          "confidence": "high",
          "source": { "page": 1, "snippet": "12 Jan 2024" },
          "verificationStatus": "unverified"
        },
        "facility": {
          "id": "field-rep-fac",
          "fieldName": "facility",
          "labelEn": "Facility",
          "labelNe": "स्वास्थ्य संस्था",
          "value": "City Medical Center",
          "confidence": "medium",
          "source": { "page": 1, "snippet": "City Medical Center" },
          "verificationStatus": "unverified"
        },
        "department": {
          "id": "field-rep-dept",
          "fieldName": "department",
          "labelEn": "Department",
          "labelNe": "विभाग",
          "value": "Pathology",
          "confidence": "high",
          "source": { "page": 1, "snippet": "Pathology" },
          "verificationStatus": "unverified"
        },
        "documentType": {
          "id": "field-rep-type",
          "fieldName": "documentType",
          "labelEn": "Document Type",
          "labelNe": "कागजात प्रकार",
          "value": "Laboratory Report",
          "confidence": "high",
          "source": { "page": 1, "snippet": "Laboratory Report" },
          "verificationStatus": "unverified"
        }
      },
      "labResults": [
        {
          "id": "lab-1",
          "testName": "Hemoglobin",
          "extractedValue": "14.2",
          "unit": "g/dL",
          "referenceRange": "13.0 - 17.0",
          "confidence": "high",
          "source": {
            "page": 1,
            "table": "Laboratory Results",
            "row": 1,
            "snippet": "Hemoglobin: 14.2 g/dL"
          },
          "verificationStatus": "unverified",
          "isFlagged": false
        }
      ],
      "medications": [
        {
          "id": "med-1",
          "medicationName": "Amoxicillin",
          "strength": "500 mg",
          "instructions": "Take 500 mg TID",
          "frequency": "TID",
          "confidence": "medium",
          "source": { "page": 1, "snippet": "Amoxicillin 500 mg TID" },
          "verificationStatus": "unverified"
        }
      ],
      "attentionItems": [
        {
          "id": "att-med-general",
          "titleEn": "Medication Information Requires Verification",
          "titleNe": "औषधि विवरण रुजु आवश्यक छ",
          "descriptionEn": "Extracted medication details are unverified suggestions. Please verify dosage and frequency with the original document.",
          "descriptionNe": "निकालिएको औषधि विवरण प्रमाणित होइन। कृपया मूल कागजातसँग मात्रा रुजु गर्नुहोस्।",
          "severity": "medium",
          "targetSection": "medication"
        }
      ],
      "checklist": [
        {
          "id": "chk-patient",
          "labelEn": "Patient information verified",
          "labelNe": "बिरामी विवरण रुजु गरियो",
          "completed": true
        },
        {
          "id": "chk-labs",
          "labelEn": "Laboratory results reviewed",
          "labelNe": "प्रयोगशाला नतिजा रुजु गरियो",
          "completed": true
        },
        {
          "id": "chk-meds",
          "labelEn": "Medications reviewed",
          "labelNe": "औषधि विवरण रुजु गरियो",
          "completed": false
        }
      ]
    }
  }
}
```

---

### 2.3 Poll Job Status

- **Method:** `GET`
- **Path:** `/api/vault/:documentId/intelligence/jobs/:jobId`

#### Success Response (`200 OK`):

```json
{
  "success": true,
  "data": {
    "id": "job-uuid-5678",
    "documentId": "doc-uuid-1234",
    "status": "PROCESSING",
    "engine": "LOCAL_HYBRID_V1",
    "errorMessage": null,
    "startedAt": "2026-11-01T15:30:02.000Z",
    "completedAt": null,
    "createdAt": "2026-11-01T15:30:00.000Z"
  }
}
```

---

### 2.4 Cancel Extraction Job

- **Method:** `POST`
- **Path:** `/api/vault/:documentId/intelligence/cancel`

#### Success Response (`200 OK`):

```json
{
  "success": true,
  "message": "Extraction job cancelled successfully."
}
```

---

### 2.5 Submit Patient Review Corrections

- **Method:** `PATCH`
- **Path:** `/api/vault/:documentId/intelligence/review`
- **Optimistic Concurrency Control:** Client must submit `expectedRevisionNumber`.

#### Request Body:

```json
{
  "expectedRevisionNumber": 0,
  "corrections": {
    "patientInfo": {
      "fullName": {
        "id": "field-pat-name",
        "fieldName": "fullName",
        "value": "John Doe Jr.",
        "userCorrection": {
          "originalValue": "John Doe",
          "correctedValue": "John Doe Jr.",
          "reason": "Name was missing suffix in printed header",
          "timestamp": "2026-11-01T15:35:00.000Z"
        }
      }
    }
  },
  "summary": {
    "fieldsEditedCount": 1
  }
}
```

#### Success Response (`200 OK`):

```json
{
  "success": true,
  "message": "Patient corrections saved successfully.",
  "data": {
    "success": true,
    "revisionNumber": 1
  }
}
```

#### Conflict Response (`409 Conflict`):

```json
{
  "success": false,
  "error": "REVISION_CONFLICT",
  "message": "Review conflict: Document was modified by another session (expected revision 0, current is 1). Please reload."
}
```
