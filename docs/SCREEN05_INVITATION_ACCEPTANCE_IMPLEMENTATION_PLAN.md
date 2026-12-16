# MediVault AI — Screen 05: Family Invitation Acceptance
## Step-by-Step Implementation Roadmap & Checkpoint Plan

**Document Version:** 2.0.0  
**Status:** Approved for Implementation Readiness  
**Target Milestone:** Phase 3 — Screen 05 (Family Invitation Acceptance)  
**Author:** MediVault AI Engineering Lead & Systems Architect  
**Date:** November 3, 2026  

---

## 1. Overview & Phased Architecture

This implementation plan governs the step-by-step rollout of **Screen 05 — Family Invitation Acceptance**. Following our established engineering standards, development is partitioned into structured, verifiable checkpoints. No production coding, migrations, or frontend integration will proceed without checkpoint-by-checkpoint validation.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          SCREEN 05 CHECKPOINT ROADMAP                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘

 [ CHECKPOINT 1: Current ]        [ CHECKPOINT 2: Backend ]        [ CHECKPOINT 3: Frontend A ]
 ┌──────────────────────┐        ┌──────────────────────┐        ┌──────────────────────┐
 │ Design, Security &   │───────►│ Schema Migration &   │───────►│ Screen A: Auth Gate  │
 │ Implementation Plan  │        │ Backend Review/Decline│        │ & Token Preservation │
 └──────────────────────┘        └──────────────────────┘        └──────────────────────┘
                                                                             │
                                                                             ▼
 [ CHECKPOINT 5: E2E QA ]         [ CHECKPOINT 4: Frontend B ]               │
 ┌──────────────────────┐        ┌──────────────────────┐                    │
 │ End-to-End Testing & │◄───────│ Screen B: Review,    │◄───────────────────┘
 │ Multi-Viewport QA    │        │ Accept & Decline CTAs│
 └──────────────────────┘        └──────────────────────┘
```

---

## 2. Checkpoint Breakdown & Deliverables

### Checkpoint 1: Design, Security & Implementation Planning (CURRENT MILESTONE)
- **Status:** **COMPLETED & READY FOR APPROVAL**
- **Deliverables:**
  - `docs/SCREEN05_INVITATION_ACCEPTANCE_DESIGN.md` (Approved 2-Screen UX model).
  - `docs/SCREEN05_INVITATION_ACCEPTANCE_SECURITY.md` (Security boundary, identity binding, threat matrix).
  - `docs/SCREEN05_INVITATION_ACCEPTANCE_IMPLEMENTATION_PLAN.md` (This document).
  - Milestone entry recorded in `docs/FYP_DEVELOPMENT_LOG.md` (Milestone Entry 19).
  - Visual references indexed in `docs/FYP_EVIDENCE_INDEX.md`.

---

### Checkpoint 2: Database Schema Extension & Backend Services
- **Status:** **COMPLETED & VERIFIED (November 3, 2026)**
- **Audit Deliverable:** `docs/SCREEN05_CHECKPOINT2_BACKEND_REPORT.md`
- **Results:**
  - Non-destructive migration `20261103010000_add_family_sharing_decline` applied on PostgreSQL 16 (port 5434).
  - 18/18 security integration scenarios passing in `backend/tests/familySharingReviewDecline.test.ts`.
  - 16/16 security tests passing in `backend/tests/familySharingSecurity.test.ts`.
  - All 103 backend tests passing (8 test files).

---

### Checkpoint 3: Frontend Screen A — Authentication Gate & Token Preservation
- **Status:** **COMPLETED & VERIFIED (November 3, 2026)**
- **Audit Deliverable:** `docs/SCREEN05_CHECKPOINT3_AUTH_FRONTEND_REPORT.md`
- **Scope & Changes Delivered:**
  1. **Route Configuration (`frontend/src/App.tsx`)**:
     - Mounted `/family/invitation` and legacy alias `/family-sharing/invite/accept` to `FamilyInvitationPage`.
  2. **Page Controller (`frontend/src/pages/family/FamilyInvitationPage.tsx`)**:
     - Preserves `token` query parameter across authentication lifecycles.
     - Conditionally renders:
       - Screen A (`InvitationAuthGate` + `InvitationPrivacySidebar`) for unauthenticated visitors.
       - `AccountMismatchState` with zero PHI leak when user email != recipient email.
       - `EmailUnverifiedState` with resend verification link for unverified accounts.
       - `InvitationErrorState` for missing, expired, or invalid tokens.
       - Checkpoint 4 placeholder (`screen-b-container`) when verified recipient passes authentication.
  3. **Screen A Component Suite (`frontend/src/components/family/invitation/`)**:
     - `InvitationNavbar.tsx`: Compact brand top bar with English/Nepali language switcher and dark mode toggle.
     - `InvitationHeroHeader.tsx`: Illustrated envelope badge with blue shield, emerald checkmark, Zero-PHI copy.
     - `InvitationAuthGate.tsx`: Segmented radio toggle (`Sign In` vs `Create New Account`), show/hide password, password strength indicator, Terms checkbox, inline validation.
     - `InvitationPrivacySidebar.tsx`: Three privacy pillars (Secure & Private, Time-Limited, Patient Controlled).
     - `Checkpoint4Placeholder.tsx`: Explicit Checkpoint 4 readiness boundary container.
  4. **Automated Unit & Integration Tests (`frontend/src/test/FamilyInvitationAuthGate.test.tsx`)**:
     - 15/15 tests passing across all mandated scenarios.
  5. **Master Test Status**:
     - Frontend Tests: 115/115 passed across 10 test files.
     - Backend Tests: 103/103 passed across 8 test files.
     - Typecheck (`tsc --noEmit`): Clean exit code 0.
     - Build (`tsc -b && vite build`): Clean exit code 0.
  6. **Multi-Viewport Audit & Screenshots**:
     - 9 viewports verified: 320px, 375px, 390px, 430px, 440px, 768px, 1024px, 1440px, 1920px.
     - 0 horizontal overflow across all 9 viewports (320px = 320px exact fit).
     - Touch targets compliant with WCAG 2.2 AA (>= 44px).
     - 8 high-resolution screenshots captured into `docs/screenshots/` and indexed.
     - Email & password inputs with icon adornments and password visibility toggle.
     - Right sidebar: "Your Privacy & Security" with 3 privacy benefit pillars.
     - Preserves token in `sessionStorage` and query params across login/register.
  4. **Component Unit Tests (`frontend/src/test/ScreenA_AuthenticationGate.test.tsx`)**:
     - Verify zero PHI shown before login.
     - Verify tab switching between Sign In and Register.
     - Verify validation messages.
     - Verify token preservation.

---

### Checkpoint 4: Frontend Screen B — Review Manifest, Decision CTAs & Result States
- **Status:** **COMPLETED & VERIFIED (November 3, 2026)**
- **Scope & Deliverables Achieved:**
  1. **Screen B Component Architecture (`frontend/src/components/family/invitation/`)**:
     - `InvitationReviewManifest.tsx`: Central coordinator with 12-column responsive layout matching approved wireframe (`media_1793684474601_d84e2828.jpg`).
     - `InvitationDetailsCard.tsx`: Inviter name, kinship badge, permission level badge (`View Only` vs `View & Download`) with plain-language disclosures, access duration from acceptance, deadline, and personal note.
     - `InvitationDocumentsList.tsx`: PDF badges, wrapped document titles, clinical categories (`Lab Report`, `Imaging`, `Prescription`, `Discharge Summary`, `Other`), and human-readable file sizes.
     - `InvitationPrivacyTerms.tsx`: Plain-language legal disclosures (ownership, revocation limits, screenshot boundary) and mandatory consent checkbox.
     - `DeclineConfirmModal.tsx`: Accessible dialog with warning, optional sanitized reason (max 250 chars), and privacy reminder.
     - `InvitationAcceptedState.tsx`: Emerald celebration confirmation, granted permission, document count, localized expiration, and honest workspace guidance.
     - `InvitationDeclinedState.tsx`: Neutral confirmation that zero access grants were created.
  2. **Page Flow & Action Handlers (`FamilyInvitationPage.tsx`)**:
     - Automatic bypass of Screen A for authenticated verified recipients to Screen B.
     - Primary `Accept Invitation ✓`: Integrates `familySharingApi.acceptInvitation(token)` with CSRF token, optimistic lock handling, and duplicate submission prevention (`isAccepting`).
     - Secondary `Decline Invitation`: Integrates `familySharingApi.declineInvitation(token, reason)` via accessible modal with duplicate prevention (`isDeclining`).
  3. **Bilingual Translations (`frontend/src/lib/translations.ts`)**:
     - 45+ dual English and Nepali translation keys for Screen B manifest, details, disclosures, modal, and terminal states.
  4. **Automated Vitest Test Suite (`frontend/src/test/FamilyInvitationReviewRespond.test.tsx`)**:
     - 15/15 tests passing covering all required integration and edge scenarios.
  5. **Master Test Status**:
     - Frontend Tests: **130 / 130 passed** across 11 test files (0 failures).
     - Backend Tests: **103 / 103 passed** across 8 test files (0 failures).
     - Total Tests: **233 / 233 passed** (0 failures).
     - Typecheck & Production Build (`tsc -b && vite build`): **Clean exit code 0**.
  6. **Multi-Viewport Audit & Visual Screenshots**:
     - 9 viewports audited: 320px, 375px, 390px, 430px, 440px, 768px, 1024px, 1440px, 1920px.
     - **0px horizontal overflow across all 9 viewports** (320px scrollWidth = 320px innerWidth).
     - Touch targets: Accept & Decline buttons are 316x44px ($\ge 44\text{px}$).
     - 10 high-resolution screenshots generated in `docs/screenshots/` and copied to conversation artifact directory.

---

### Checkpoint 5: End-to-End Integration, Security Adversarial Testing & Multi-Viewport QA
- **Status:** **COMPLETED & FULLY VERIFIED (November 3, 2026)**
- **Audit Deliverable:** `docs/SCREEN05_CHECKPOINT5_FINAL_E2E_REPORT.md`
- **Scope & Results Achieved:**
  1. **Automated Live E2E Script (`scripts/verify-screen05-e2e-live.ts`)**:
     - 34 / 34 live scenarios passed (0 failures) against real Express backend and live PostgreSQL 16 on port 5434.
     - Real Journey 1 (`VIEW_ONLY`): Dispatch -> `PENDING` -> Pre-Auth 0-PHI -> Manifest Review -> Acceptance -> Active Grant with 30-day derived expiration.
     - Real Journey 2 (`VIEW_AND_DOWNLOAD`): Dispatch -> Acceptance -> Raw attachment download verified bit-for-bit with matching SHA-256 integrity checksums.
     - Real Journey 3 (Decline): Recipient declines with sanitized reason -> `DECLINED` DB state -> 0 grants -> token permanently invalidated.
     - Adversarial Security Gates: Mismatch account (Mallory) blocked with 403, unverified email blocked with 403, tampered tokens blocked with 400.
     - Concurrency & Replay: Replayed tokens fail with 409 `SHARING_TOKEN_ALREADY_REDEEMED`, concurrent accept race conditions resolve atomically via optimistic concurrency locking.
     - Cryptographic Audit Chaining: Unbroken sequential SHA-256 chaining mathematically verified bit-for-bit.
  2. **Multi-Viewport Visual QA (`scripts/screen05-checkpoint4-qa.mjs`)**:
     - Headless Chrome audit across 9 viewports: 320px, 375px, 390px, 430px, 440px, 768px, 1024px, 1440px, 1920px.
     - 0px horizontal overflow (`scrollWidth <= clientWidth`) across all 9 viewports.
     - Touch targets: Action buttons $\ge 44\text{px}$ minimum height ($44\text{px}$ to $48\text{px}$).
     - 10 screenshot artifacts preserved in `docs/screenshots/` and indexed.
  3. **Master Regression Status**:
     - Frontend Vitest: **130 / 130 passed** across 11 test suites.
     - Backend Vitest: **103 / 103 passed** across 8 test suites.
     - Total Tests: **267 / 267 passed (100% pass rate)**.
     - Production Build: `tsc -b && vite build` clean exit 0.
  4. **Release Documentation**:
     - Authored `docs/SCREEN05_CHECKPOINT5_FINAL_E2E_REPORT.md`.
     - Updated `docs/FEATURES.md`, `docs/FYP_DEVELOPMENT_LOG.md` (Milestone 23), and `docs/FYP_EVIDENCE_INDEX.md`.

---

## 3. API Dependency Matrix & Endpoint Contracts

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              API CONTRACT DEFINITIONS                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Review Endpoint: `POST /api/v1/sharing/review`
- **Purpose:** Securely inspect an invitation manifest without accepting it.
- **Auth:** Active session required.
- **CSRF:** Required (`X-CSRF-Token`).
- **Request Body:**
  ```json
  {
    "token": "a1b2c3d4e5f6... (64 hex chars)"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "invitation": {
      "id": "uuid-v4",
      "inviterName": "Suman Poudel",
      "relationship": "Mother",
      "invitationNote": "Please review my latest reports.",
      "permissionLevel": "VIEW_ONLY",
      "grantDurationDays": 30,
      "tokenExpiresAt": "2026-11-10T05:30:00.000Z",
      "documents": [
        {
          "id": "doc-uuid-1",
          "title": "Blood Test Report.pdf",
          "category": "LAB_REPORT",
          "fileSizeBytes": 1258291,
          "createdAt": "2026-10-28T09:30:00.000Z"
        },
        {
          "id": "doc-uuid-2",
          "title": "Chest X-Ray.pdf",
          "category": "IMAGING",
          "fileSizeBytes": 2936012,
          "createdAt": "2026-10-20T14:15:00.000Z"
        }
      ]
    }
  }
  ```
- **Error Responses:**
  - `401 Unauthorized`: Session missing or expired.
  - `403 Forbidden` (`SHARING_EMAIL_MISMATCH`): Authenticated user email does not match invitation recipient.
  - `400 Bad Request` (`SHARING_TOKEN_INVALID_OR_EXPIRED`): Token invalid or 7-day expiration lapsed.
  - `400 Bad Request` (`SHARING_TOKEN_CANCELLED`): Patient cancelled invitation.
  - `409 Conflict` (`SHARING_TOKEN_ALREADY_REDEEMED`): Token already accepted.

---

### 3.2 Decline Endpoint: `POST /api/v1/sharing/decline`
- **Purpose:** Recipient explicitly declines an invitation.
- **Auth:** Active session required.
- **CSRF:** Required (`X-CSRF-Token`).
- **Request Body:**
  ```json
  {
    "token": "a1b2c3d4e5f6... (64 hex chars)",
    "reason": "Optional decline reason (max 250 characters)"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Invitation declined. No document access has been granted."
  }
  ```
- **Error Responses:**
  - `401 Unauthorized`: Session missing.
  - `403 Forbidden` (`SHARING_EMAIL_MISMATCH`): Authenticated user does not match recipient email.
  - `400 Bad Request` (`SHARING_TOKEN_INVALID`): Token already redeemed, declined, or cancelled.

---

### 3.3 Acceptance Endpoint: `POST /api/v1/sharing/accept` (Existing)
- **Purpose:** Recipient accepts an invitation; atomically activates grants.
- **Auth:** Active session required.
- **CSRF:** Required (`X-CSRF-Token`).
- **Request Body:**
  ```json
  {
    "token": "a1b2c3d4e5f6... (64 hex chars)"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Invitation accepted successfully. Access granted.",
    "grant": {
      "id": "grant-uuid-1",
      "patientId": "patient-uuid-1",
      "recipientUserId": "recipient-uuid-1",
      "invitationId": "invitation-uuid-1",
      "status": "ACTIVE",
      "permissionLevel": "VIEW_ONLY",
      "relationship": "Mother",
      "expiresAt": "2026-12-03T05:30:00.000Z",
      "documents": [ ... ]
    }
  }
  ```

---

## 4. Component Hierarchy & File Structure

```
frontend/src/
├── pages/
│   └── family/
│       └── FamilyInvitationPage.tsx          # Main entry route for /family/invitation
├── components/
│   └── family/
│       └── invitation/
│           ├── ScreenA_AuthenticationGate.tsx # Conditional login/register gate
│           ├── ScreenB_ReviewAndRespond.tsx   # Core review manifest & CTAs
│           ├── InvitationDetailsCard.tsx      # Patient, permission, duration display
│           ├── InvitationDocumentsList.tsx    # PDF items with category pills & sizes
│           ├── InvitationPrivacySidebar.tsx   # 3 privacy pillars & control notice
│           ├── InvitationResultState.tsx      # Terminal success / declined / expired cards
│           ├── DeclineConfirmationModal.tsx   # Modal prompt before decline dispatch
│           └── WrongAccountAlert.tsx          # Mismatched email warning & switch button
├── services/
│   └── familySharing.api.ts                   # Extended with getInvitationReview & declineInvitation
└── types/
    └── familySharingInvite.ts                 # Extended with InvitationReviewDTO & DeclinePayload
```

---

## 5. Potential Risks & Blockers Assessment

| Risk / Dependency | Impact | Status | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Prisma Schema Migration Approval** | High | Pending Review | The migration adds two enum values (`DECLINED` to `SharingInvitationStatus`, `INVITATION_DECLINED` to `SharingAuditEventType`). It is 100% non-destructive and has zero impact on existing tables or columns. We will request explicit user approval before running `prisma migrate dev`. |
| **Token Ingestion & Retention Across Login** | Medium | Managed | If unauthenticated user must register, token could be lost upon page redirects. Mitigated by persisting `token` in `sessionStorage` and preserving query param in OAuth/auth redirects. |
| **Recipient Document Viewer Scope** | Low | Clarified | The user prompt explicitly states: *"Do not create a new Family Member Dashboard... Do not claim the recipient has a usable document-viewing portal unless that functionality exists."* Upon acceptance, Screen 05 shows a terminal success card with grant details. Full recipient dashboard navigation will be integrated in subsequent milestones. |
| **Email SMTP Delivery** | Low | Managed | In local development, the backend outputs `rawTokenForDev` in debug mode. E2E tests and manual testing use this token directly without requiring third-party SMTP server configuration. |

---

## 6. Checkpoint Sign-Off & Status

### Checkpoint 1 (Design & Technical Plan): COMPLETED & APPROVED
- Visual design wireframes aligned to modern 2026 blue-and-white theme.
- 2-screen simplified workflow: Screen A (Authentication Gate) and Screen B (Review & Respond).

### Checkpoint 2 (Secure Backend & Non-Destructive Database Extension): COMPLETED & VERIFIED
- Applied Prisma migration `20261103010000_add_family_sharing_decline` to PostgreSQL 16 on port 5434.
- Implemented `POST /api/v1/sharing/review` and `POST /api/v1/sharing/decline`.
- Updated `POST /api/v1/sharing/accept` with decline rejection (`SHARING_TOKEN_DECLINED`) and verified email enforcement (`SHARING_EMAIL_UNVERIFIED`).
- 18/18 security integration tests passing in `backend/tests/familySharingReviewDecline.test.ts`.
- Full report delivered in `docs/SCREEN05_CHECKPOINT2_BACKEND_REPORT.md`.

### Next Action: Checkpoint 3 (Frontend React 19 Two-Screen Acceptance Workflow)
- Build `/family/invitation` page with Screen A (Conditional Authentication) and Screen B (Review & Respond).
- Complete state transitions, English/Nepali localization, decline confirmation modal, and accessibility compliance.

