# MEDIVAULT AI — SCREEN 04 IMPLEMENTATION PLAN
## Invite Family Member & Secure Document Sharing Engineering Roadmap

**Document Version:** 2.0.0 (Post-Approval Refinement)  
**Phase:** Phase 3 — Screen 04 (Implementation Architecture & Phasing)  
**Date:** November 2, 2026  
**Status:** APPROVED DESIGN — IMPLEMENTATION READINESS CONFIRMED  
**Classification:** Final-Year University Project (FYP) Engineering Roadmap  

---

## 1. Phased Execution Roadmap

To maintain system stability, zero data regression, and strict medical privacy, implementation of Screen 04 will proceed across six discrete checkpoints. **Database migrations and production coding commence only upon triggering Checkpoint 2.**

```
+---------------------------------------------------------------------------------------------------+
|                              SCREEN 04 IMPLEMENTATION CHECKPOINTS                                 |
|                                                                                                   |
|  [CHECKPOINT 1] ──► Design Review & Security Specification Hardening (COMPLETE)                  |
|         │           • Wireframe approved (media_1793641725194_eb72508c.jpg)                       |
|         │           • 10 Security & Cryptographic refinements integrated into specs               |
|         ▼                                                                                         |
|  [CHECKPOINT 2] ──► Database Models & Prisma Migration (COMPLETE)                                 |
|         │           • FamilySharingInvitation, Grant, DocumentGrant, AuditLog models              |
|         │           • Non-destructive migration; separate tokenExpiresAt & grantDurationDays     |
|         │           • Unique constraints for idempotent operations; 11/11 DB tests passed        |
|         ▼                                                                                         |
|  [CHECKPOINT 3] ──► Backend Security Services, 6-Point Authorization Guard & Tests (COMPLETE)     |
|         │           • Cryptographic token generator (256-bit PRNG + SHA-256 hash)                 |
|         │           • 6-point check on every access request (identity, scope, perms, exp, rev, del)|
|         │           • Preserved attachment-only PDF policy; in-progress transfer abort socket kill|
|         │           • 10 Negative security tests (replay, IDOR, wrong email, unauthorized dl)     |
|         │           • 16/16 security tests passed; 85/85 backend tests passing                    |
|         ▼                                                                                         |
|  [CHECKPOINT 4] ──► Frontend Wizard Component Architecture (NEXT MILESTONE)                        |
|         │           • 4-Step wizard: Select Documents, Choose Recipient, Permissions, Confirm     |
|         │           • View Only software boundary disclosure; sharing reminders companion card    |
|         │           • Full English/Nepali translation support in translations.ts                  |
|         │           • 15+ Frontend Vitest component tests                                         |
|         ▼                                                                                         |
|  [CHECKPOINT 5] ──► Screen 03 Seamless CTA Integration                                            |
|         │           • Connect "+ Share Documents" on Screen 03 to /patient/family-sharing/invite   |
|         │           • Preserve demo/live state continuity and breadcrumb navigation               |
|         ▼                                                                                         |
|  [CHECKPOINT 6] ──► Visual QA, Accessibility & Master Regression Finalization                     |
|                     • Puppeteer audit across 9 viewports (320px to 1920px)                        |
|                     • Zero horizontal overflow, zero console errors, WCAG 2.2 AA verified         |
|                     • Update FYP Development Log & Master Evidence Index                          |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Frontend Component Hierarchy & State Machine

### 2.1 File & Component Directory Structure
```
frontend/src/
├── pages/patient/
│   └── PatientFamilyInvitePage.tsx          # Main wizard container page
├── components/family/invite/
│   ├── SharingWizardStepper.tsx             # 4-step progress header with ARIA landmark
│   ├── Step1SelectDocuments.tsx             # Document search, category filter, selection cards
│   ├── Step2ChooseRecipient.tsx             # Recipient email, relationship, anti-enumeration alert
│   ├── Step3SetPermissions.tsx              # View Only vs View & Download, expiration presets
│   ├── Step4ReviewConfirm.tsx               # Summary manifest, patient consent checkbox
│   ├── SharingRemindersCard.tsx             # Sticky sidebar privacy card with padlock art
│   ├── WizardDocumentCard.tsx               # Individual selectable document card (no clinical leaks)
│   ├── WizardFooterActionBar.tsx            # Sticky/static Cancel, Back, Continue buttons
│   └── DiscardWizardDialog.tsx              # Confirmation modal if patient cancels dirty flow
├── types/
│   └── familySharingInvite.ts               # Form state, validation schema, step enums
└── services/
    └── familySharing.api.ts                 # API client methods for documents & invitation
```

### 2.2 Form State Machine
The wizard manages state through a type-safe central state machine:

```typescript
export interface SharingWizardState {
  currentStep: 1 | 2 | 3 | 4;
  isDirty: boolean;
  step1: {
    selectedDocumentIds: string[];
    searchQuery: string;
    activeCategory: string;
  };
  step2: {
    recipientEmail: string;
    relationship: string;
    invitationNote: string;
  };
  step3: {
    permissionLevel: 'VIEW_ONLY' | 'VIEW_AND_DOWNLOAD';
    grantDurationDays: number; // 7, 30, 90, 365, or custom
    customExpirationDate?: string;
  };
  step4: {
    patientConsent: boolean;
  };
  ui: {
    isSubmitting: boolean;
    errorMessage: string | null;
  };
}
```

### 2.3 Step Navigation Guard Rules
- **Can proceed from Step 1 to Step 2:** `selectedDocumentIds.length >= 1`.
- **Can proceed from Step 2 to Step 3:** `recipientEmail` is valid RFC 5322 and `recipientEmail.toLowerCase() !== currentUser.email.toLowerCase()`.
- **Can proceed from Step 3 to Step 4:** Expiration duration is valid ($\ge 1\text{ day}$ and $\le 365\text{ days}$).
- **Can submit on Step 4:** `patientConsent === true` and `isSubmitting === false`.
- **Can go Back:** Any step $> 1$.
- **Can Cancel:** Always accessible. If `isDirty === true`, triggers `DiscardWizardDialog`.

---

## 3. Comprehensive Testing Matrix

### 3.1 Frontend Unit & Component Tests (`frontend/src/test/FamilySharingInvite.test.tsx`)
1. **Stepper Rendering:** Renders 4 steps with correct labels and highlights active step (`aria-current="step"`).
2. **Step 1 Document Selection:** Renders document cards, checks/unchecks documents, updates selection count.
3. **Step 1 Category Filtering:** Filters documents correctly when category chips are clicked.
4. **Step 1 Search:** Filters documents dynamically by title and facility.
5. **Step 1 Clear Selection:** Deselects all documents and disables `Next` button.
6. **Step 2 Email Validation:** Rejects invalid emails (missing `@`, invalid domains) and self-email.
7. **Step 2 Relationship Selection:** Updates selected relationship and bounds personal note to 250 characters.
8. **Step 3 Permission Selection:** Toggles between `View Only` and `View & Download`, defaulting to `View Only`.
9. **Step 3 View Only Boundary Disclosure:** Confirms warning that View Only does not prevent physical screen photography.
10. **Step 3 Expiration Presets:** Updates calculated grant duration based on selected preset.
11. **Step 4 Summary Manifest:** Displays correct recipient email, document count, permission badge, and expiration duration.
12. **Step 4 Consent Guard:** Disables `Send Invitation` button until consent checkbox is checked.
13. **Cancel Dialog:** Displays confirmation modal when `Cancel` is clicked with modified inputs.
14. **Bilingual Localization:** Switches all wizard labels, buttons, and alerts between English and Nepali.
15. **Keyboard Accessibility:** Navigates stepper and interactive controls using `Tab`, `Space`, and `Enter`.
16. **Responsive Mobile Rendering:** Verifies single-column layout and sticky bottom action bar.

### 3.2 Backend Integration & Negative Security Tests (`backend/tests/familySharing.test.ts`)
1. **SEC-NEG-01: Token Replay Attack:** Attempting to redeem an invitation token that has already been accepted returns `409 Conflict`.
2. **SEC-NEG-02: IDOR / Guessed Document ID:** Recipient with valid grant requesting a `documentId` owned by the patient but omitted from the grant manifest receives `404 Not Found` / `403 Forbidden`.
3. **SEC-NEG-03: Identity Mismatch / Wrong Recipient:** User `attacker@example.com` attempting to accept token issued to `mother@example.com` receives `403 Forbidden`.
4. **SEC-NEG-04: Unauthorized Download under View Only:** Recipient with `VIEW_ONLY` grant calling `GET /api/v1/sharing/documents/:id/download` receives `403 Forbidden`.
5. **SEC-NEG-05: Expired Invitation Token:** Attempting to accept a token after 7 days have lapsed returns `400 Bad Request`.
6. **SEC-NEG-06: Expired Document Grant:** Attempting to view/download a document after grant expiration date returns `403 Forbidden`.
7. **SEC-NEG-07: Revoked Grant Access:** Attempting access after patient clicks Revoke Access immediately returns `403 Forbidden`.
8. **SEC-NEG-08: Concurrent Acceptance Race Condition:** Two simultaneous requests to redeem the same token result in exactly 1 success and 1 `409 Conflict`.
9. **SEC-NEG-09: Owner Soft-Deletes Document:** Patient soft-deletes a shared document; recipient immediately receives `404 Not Found`.
10. **SEC-NEG-10: Self-Invitation Prevention:** Patient attempting to invite their own registered email receives `400 Bad Request`.
11. **SEC-POS-01: Attachment-Only PDF Delivery:** Download endpoint serves `Content-Disposition: attachment; filename="..."` with `Cache-Control: no-store`.
12. **SEC-POS-02: In-Progress Abort:** Revocation event during streaming immediately severs active response socket.
13. **SEC-POS-03: Master KEK Isolation:** Confirms raw KEK and DEK are never transmitted over API or stored in client tokens.

---

## 4. Review Checklist & Definition of Done

Before declaring Screen 04 complete during Checkpoint 6, the following criteria must be satisfied:

- [x] **Design Approval:** Approved wireframe reference `media_1793641725194_eb72508c.jpg` confirmed.
- [x] **10 Security Refinements:** All 10 security, cryptographic, and lifecycle constraints integrated into specifications.
- [ ] **Database Migration:** Prisma migration created and executed non-destructively.
- [ ] **Data Honesty:** In live mode, only real authorized Health Vault documents appear; in demo mode, clear synthetic disclosures are presented.
- [ ] **Zero Full-Vault Access:** Access is restricted strictly to selected documents.
- [ ] **Least Privilege Default:** Default permission is strictly `View Only`.
- [ ] **Cryptographic Security:** 256-bit token generated via PRNG; SHA-256 hash stored at rest; Master KEK is never exposed.
- [ ] **Anti-Enumeration:** Account presence is never revealed in API responses or UI.
- [ ] **Accessibility:** Full WCAG 2.2 AA compliance; touch targets $\ge 44 \times 44\text{px}$; keyboard navigable.
- [ ] **Zero Horizontal Overflow:** Verified across 9 viewports (320px to 1920px).
- [ ] **Automated Tests:** 100% pass rate across frontend and backend test suites (including all 10 negative security tests).
- [ ] **No Regressions:** Zero breakage in existing screens (Dashboard, Health Vault, Review, Explanations, Family Overview).
