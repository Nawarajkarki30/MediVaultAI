# MediVault AI — Feature Matrix & Roadmap

This document provides a clear breakdown of features currently implemented in **Phase 1**, features scheduled for future delivery (**Phase 2 & Phase 3**), and features explicitly designated as **out of scope**.

---

## 1. Phase 1: Foundation & Landing Page (Current Phase)

### ✅ Implemented Capabilities

#### 1.1 Responsive Landing Page (Approved Wireframe Implementation)

- **Header Navigation:**
  - Original MediVault AI health cross & shield brand logo.
  - Centered navigation links (`Home`, `Features`, `How It Works`, `For Families`, `Caregivers`, `About`) with smooth anchor scrolling.
  - Action buttons (`Log In`, `Sign Up`) leading to labeled nonfunctional prototype states.
  - Mobile slide-out navigation drawer with touch handling, ESC key dismissal, and backdrop blur.
  - Sticky navbar with scroll-based frosted-glass visual treatment.
- **Hero Section:**
  - Eyebrow pill: `"Your Health. Clearer. Safer. Together."` with medical checkmark badge.
  - Main headline: `"Your Personal Health Information, Made Simple with AI"` with `"Made Simple with AI"` in `#2675F5`.
  - Approved descriptive copy explaining report organization, plain language, and caregiver collaboration.
  - Dual call-to-actions: Primary `"Get Started ->"` button and secondary `"Learn More"` smooth-scroll trigger.
- **Interactive Dashboard Preview Component:**
  - Built purely in React, HTML, and CSS (no flat image or static screenshot).
  - macOS window chrome header with status dots (`red`, `yellow`, `green`) and prototype pill.
  - Left navigation sidebar with MediVault AI logo and navigation items.
  - Welcome banner with user profile indicator.
  - 3 metric overview cards: `5 Medical Reports`, `3 Family Members`, `2 Caregivers`.
  - Synthetic Recent Reports list (`Blood Test Report`, `X-Ray Report`, `Prescription`) with emerald `"Explained"` badges.
  - Interactive report click handler opening a simulated AI explanation modal in both English and Nepali.
- **Section C: Key Benefits (4 Cards):**
  - `Secure Storage`: "Keep your medical documents organized in one place."
  - `AI Explanations`: "Understand complex medical reports in simple English or Nepali."
  - `Family Sharing`: "Choose what information to share with trusted family members."
  - `Verified Caregivers`: "Explore non-medical assistance from verified caregivers."
- **Section D: How MediVault AI Works (3 Sequential Steps):**
  - `Step 1: Upload Your Reports`: Organize medical reports, prescriptions, and supporting documents.
  - `Step 2: Get AI Explanations`: Review extracted information and receive understandable explanations in English or Nepali.
  - `Step 3: Manage and Share`: Maintain your health information and control selected sharing permissions.
  - Desktop horizontal connecting arrows and mobile vertical stacked orientation.
  - Informational medical disclaimer callout: `"Planned AI explanations are informational only and do not replace medical advice."`
- **Extended Sections:**
  - `For Families`: Details granular report sharing and revocable access controls.
  - `Caregivers`: Details non-medical assistance boundaries and vetting requirements.
  - `About Project`: Capstone university origins and architectural scalability.
  - `CTA Banner`: Conversion banner leading to registration placeholder.
  - `Professional Footer`: Complete with sitemap, architectural documentation links, and disclaimer.
- **Auth Placeholder Pages:**
  - Dedicated routes `/auth/login` and `/auth/register` displaying a clear "Phase 1 Prototype — Coming Soon" state with disabled mock inputs and explicit nonfunctional labeling.

#### 1.2 Full-Stack Architecture & Backend Foundation

- Express server configured with TypeScript and structured architecture (`routes/`, `controllers/`, `services/`, `middleware/`, `utils/`, `config/`).
- `GET /api/health` endpoint returning system uptime, status, version, and environment without exposing secrets.
- Environment validation powered by Zod.
- Security headers enforced with Helmet.
- Restricted CORS configuration.
- Centralized error-handling middleware.
- Structured request logging middleware.

#### 1.3 Database Foundation

- Prisma ORM configured with PostgreSQL provider inside `database/prisma/schema.prisma`.
- Foundational `SystemHealth` schema table.
- Documented migration strategy in `database/prisma.config.ts`.

#### 1.4 Quality Assurance & Tooling

- npm workspaces monorepo structure.
- Vitest unit & integration tests for both frontend and backend.
- Supertest API tests for `/api/health` and 404 handler.
- React Testing Library tests for landing page rendering and wireframe compliance.
- Prettier and ESLint configuration.

---

## 2. Phase 2A: Secure Patient Authentication & Registration (Completed)

### ✅ Implemented Capabilities

#### 2.1 Backend Authentication API

- `POST /api/auth/register`: Public PATIENT registration with Argon2id hashing, input sanitization, and verification token generation.
- `POST /api/auth/login`: Credential validation, email verification restriction check, and HttpOnly session cookie issuance.
- `POST /api/auth/logout`: Server-side session revocation and cookie clearance.
- `GET /api/auth/me`: Authenticated user profile retrieval with session touch.
- `POST /api/auth/verify-email`: One-time token verification activating patient accounts.
- `POST /api/auth/resend-verification`: Rate-limited token resend with anti-enumeration response.
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`: Time-limited password recovery with automatic session revocation.
- `GET /api/auth/csrf`: Double-submit CSRF cookie issuance.

#### 2.2 Responsive UI & Wireframe Fidelity

- **Login Page (`/auth/login`):** Two-column desktop and single-column mobile layouts matching approved wireframe with 4 value propositions, patient illustration with script callout, password toggle, disabled social logins, and medical disclaimer.
- **Registration Page (`/auth/register`):** Step 1 (form with password strength meter, confirm password, Terms/Privacy acceptance modal) and Step 2 (email verification notice with countdown and dev 1-click preview).
- **Patient Dashboard Shell (`/patient/dashboard`):** Minimal authenticated dashboard shell with verified status badge, account metadata, working logout, and Phase 2B roadmap cards with zero fake clinical data.
- **Access Guarding:** `<ProtectedRoute>` component protecting authenticated routes and ensuring email verification before vault access.

---

## 3. Phase 2B: Complete Patient Dashboard Frontend (Completed)

### ✅ Implemented Capabilities

- **Desktop & Mobile Wireframe Fidelity (1440px & 375px):**
  - Two-column desktop dashboard canvas and dedicated mobile bottom navigation layout.
  - Sticky left sidebar with 7 navigation items, authenticated patient card, and real session logout.
  - Top header with global search (`Ctrl K` shortcut), notification badge with interactive popover, bilingual language selector, and patient profile dropdown.
  - Dynamic time-appropriate welcome hero ("Good morning / afternoon / evening") with authenticated patient's actual name and custom health illustration.
  - Summary metric cards with trend badges and explicit demonstration indicators.
  - Recent medical reports table on desktop and responsive card list on mobile with category filter pills (`All`, `Blood Tests`, `X-Ray`, `Prescription`, `Health Checkup`) and live search filtering.
  - Dual-language AI explanation preview card with instant English/Nepali toggling and prominent medical disclaimer.
  - Family sharing overview card with relative avatars, permission status badges, and invitation CTA.
  - 5 Quick Action cards with accessible feedback.
  - Mobile bottom navigation bar (5 tabs: `Home`, `Vault`, `AI`, `Family`, `More`) with slide-up sheet and safe-area padding.
- **Bilingual Interface Support:**
  - Full dictionary in `frontend/src/lib/translations.ts` providing seamless UI label translations between English and Nepali.
- **Accessible Interactive Modals:**
  - `DemoReportModal`: Interactive preview of synthetic clinical documents with simplified findings and medical disclaimer.
  - `DemoUploadModal`: Drag-and-drop document upload simulation with clear Phase 2C notice.
  - `InviteFamilyModal`: Family invitation dialog simulation.
  - `ComingSoonModal`: Roadmap notification dialog for future capabilities.

---

## 4. Phase 2C.1: Personal Health Vault Frontend (Current Phase - Completed)

### ✅ Implemented Capabilities

- **Wireframe Fidelity & Vault Architecture (`/patient/vault`):**
  - Header with security badge (`Private. Organized. In Your Control.`), bilingual title/subtitle, upload CTA, and dismissible demo disclaimer banner.
  - 7 category filter chips with live document count badges matching wireframe counts: `All (12)`, `Laboratory Reports (4)`, `Prescriptions (2)`, `Imaging Reports (2)`, `Discharge Summaries (2)`, `Consultation Notes (1)`, `Other (1)`.
  - Comprehensive filter toolbar: live multi-attribute search (title, facility, keywords), file type dropdown (`PDF`, `JPG / JPEG`, `PNG`), processing status dropdown (`Uploaded`, `Pending Review`, `Reviewed`, `Extraction Not Available`), and sorting options.
  - Responsive Grid and List/Table view presentation toggle with saved session view preference.
  - Mobile filter drawer slide-up sheet with complete filter options and date range selectors.
- **High-Fidelity Document Presentation & Visual Emblems:**
  - Custom SVG radiological and clinical thumbnails: PA Chest X-Ray radiograph, Axial Brain MRI scan, tabular lab reports, Rx emblem.
  - Standardized clinical status badges (`Reviewed`, `Pending Review`, `Uploaded`, `Extraction Not Available`).
- **Interactive Document Action Menu & Modals:**
  - `View Document`: Dedicated routing to document detail view.
  - `Edit Title (Demo)`: In-memory document renaming modal.
  - `Change Category (Demo)`: Category reclassification modal with dynamic count updates.
  - `Download`: Client-side synthetic clinical report file download.
  - `Delete Document (Demo)`: Destructive confirmation modal with empty state fallback and 1-click demo restoration button.
  - `Share with Family` & `Explain with AI`: Accessible "Coming Soon" roadmap modals.
- **Client-Side Upload Prototype Modal:**
  - Drag-and-drop canvas with file input fallback.
  - Client-side validation: format check (`.pdf`, `.png`, `.jpg`, `.jpeg`) and $10\text{ MB}$ size enforcement.
  - Selected file card with computed file size and remove action.
  - Explicit prototype notices confirming zero server transmission or persistence in this phase.
- **Document Detail View (`/patient/vault/:documentId`):**
  - Simulated interactive PDF/image viewer with zoom, print, download, and multi-page layout.
  - Realistic medical findings preview: Analyte lab tables, radiographic annotations, and Rx dosage regimens.
  - Honest unavailable state for handwritten documents requiring clinical transcription.
  - Comprehensive metadata grid (facility, physician, document date, added date, size, type).
  - Highlighted extracted clinical findings callout in English and Nepali.
  - Patient personal notes textarea with session save and confirmation feedback.
- **Privacy Safeguards Panel:**
  - Dedicated architecture callout explaining Private by Default, Granular Sharing, and Revocable Access.

---

## 5. Phase 2C.3 & 2C.4: Secure Medical Vault Storage & Hardening (Completed)

- **Envelope Encryption Storage:**
  - AES-256-GCM authenticated encryption with unique per-document Data Encryption Keys (DEKs).
  - Private filesystem storage with non-executable file permissions.
  - Fail-closed streaming authenticated decryption with tag pre-verification.
- **Antivirus & Malware Screening:**
  - Local ClamAV daemon integration (`127.0.0.1:3310`).
  - Strict upload quarantine for unverified files.
- **Security Hardening (Phase 2C.4):**
  - Multi-tier rate limiting (Per-Account, Per-IP, and Global tiers).
  - Anti-spoofing reverse proxy IP enforcement.
  - Multipart resource limits and strict form field sanitization.
  - Request timeout and coordinated `AbortSignal` cancellation.
  - Session-bound cryptographic anti-CSRF protection.
  - Automated disaster recovery and backup verification test suite.

---

## 6. Phase 2D.1: Document Intelligence Review UI (Completed)

- **Desktop 3-Panel Review Workspace (`/patient/vault/:documentId/intelligence`):**
  - **Panel 1 — Original Document Viewer:** Page navigation (`< 1 / 3 >`), zoom scaling (60% to 150%), high-fidelity synthetic canvas with hospital branding, CBC, and Lipid tables, page thumbnails, and preview-unavailable fallback.
  - **Panel 2 — Extracted Information:** Status badge (`Needs Review`), demo banner, 5 tabs (`Summary`, `Lab Results`, `Medications`, `Doctor & Facility`, `Raw JSON`), patient/facility cards, lab results table with confidence pills and source links, medication table with amber safety warning, and general notes.
  - **Panel 3 — Review & Validation:** Progress bar (43%), attention items with severity flags, interactive review checklist, important clinical disclaimer, and document action shortcuts.
- **Mobile 3-Screen Workflow:**
  - Screen 1: Original Document preview card + `View Extracted Information` CTA.
  - Screen 2: Categorized Extracted Fields list.
  - Screen 3: Fullscreen Field Correction Dialog with reason textarea, unit badge, and unsaved changes confirmation guard.
- **Human-in-the-Loop Corrections:**
  - Safe, local React state modifications with strikethrough original value representation.
  - Zero unsolicited server mutations or local storage leaks.
- **10 Demonstration States Matrix:**
  - Interactive selector to demo: Standard Lab Report, Unprocessed Document, Missing Fields, Unreadable Scan, Ambiguous Medication, Patient-Corrected, Empty Extraction, Unauthorized Access, Preview Unavailable, and Extraction Failed.
- **Bilingual English & Nepali Localization:**
  - Complete translations for review statuses, confidence levels, attention alerts, checklist items, and safety notices.

---

## 7. Phase 2E Screen 02: Patient AI Explanation Detail (Completed)

- **Dual-Mode Interactive Presentation (`/patient/explanations/:documentId` and `/demo/explanation/:documentId`):**
  - **3D Body Mode:**
    - Anatomically credible procedural 3D human body silhouette with smooth normals, authentic proportions, trapezius slope, contoured limbs, and thoracic ribcage arcs.
    - Custom procedural anatomical liver mesh (`createAnatomicalLiverMesh`): Asymmetrical wedge morphology nestled in the right hypochondrium under costal margin ribs 5–10, featuring a convex diaphragmatic dome, thick right lobe, tapered left lobe crossing the midline, gallbladder indentation, and warm amber illumination (`#f59e0b` / `#fbbf24`).
    - User controls: Auto-rotation toggle, bounded camera zoom ($1.8$ to $4.8$ distance), and camera reset.
    - Floating highlighted organ card with liver indicator and interactive inspect button opening `OrganDetailsModal`.
    - Floating educational pill explicitly communicating model limitations (anatomical educational guide, not surgical or radiological reconstruction).
    - WCAG 2.2 AA Keyboard-accessible alternative organ system navigator.
  - **Normal Explanation Mode (List View):**
    - Clean single-column layout optimized for reading, comprehension, and printing.
    - Source provenance tag: `Authorized Source: Document Revision #1 • Patient Reviewed & Confirmed`.
    - "In Simple Terms" callout, exact numerical results, units, and printed reference ranges.
    - Explicit reference range clinical disclosure: Numerical reference intervals reflect statistical laboratory population distributions and are not definitive medical diagnoses.
    - Unanchored coordinate fallbacks for documents lacking spatial bounding box metadata.
    - Educational test descriptions and "Questions to Ask Your Doctor" prompts.
    - Persistent non-diagnostic clinical disclaimer.
- **Strict Navigation & Prototype Separation:**
  - Sidebar active tab synchronization: `AI Explanations` maintains solid blue pill highlighting (`bg-[#2563EB] text-white font-bold`) across both 3D Body and List View modes.
  - Suman Poudel patient session integration (`SP` avatar initials in header and sidebar).
  - Prominent `Synthetic Demonstration Record` banner on demo routes with explicit academic prototype disclaimer.
- **Strict Clinical Input Safety Gate (Screen C):**
  - Unreviewed raw machine extractions are programmatically blocked from patient-specific explanations.
  - Displays "Educational Safe Mode" with general literature without referencing unconfirmed numbers.
  - Primary CTA directing patients to review their document first in the Document Intelligence Review UI.
- **Categorical Prescription Shield:**
  - Prescriptions are 100% blocked from automated generative AI interpretation to prevent medication errors.
- **Hardware & WebGL Resilience:**
  - Automatic fallback to Normal Explanation / List View if WebGL is unavailable or device is constrained.
  - Respects `prefers-reduced-motion`.
- **Bilingual English & Nepali Localization:**
  - Seamless dual-language switching across all explanation cards, medical terms, and disclaimers.
- **Visual QA Verification:**
  - Automated headless Chrome verification with 0 horizontal overflow across 1440px desktop and 390px mobile viewports.

---

## 8. Phase 2D.2 & 2D.3: Extraction Accuracy & Research Benchmark (Completed)

- **High-Accuracy Document Extraction:**
  - Research evaluation target: $\ge 95\%$ verified field extraction accuracy on supported structured laboratory reports.
  - Local privacy-preserving VLM/OCR pipelines (zero external API transmission of PHI).
  - Structured extraction schema: Analyte names, observed values, reference intervals, units, physician signatures.
- **Bilingual Generative AI Explanation Engine:**
  - Converting clinical laboratory results into plain language grade-6 summaries in English and Nepali.
  - Mandatory non-clinical disclaimer injection on every explanation.

---

## 9. Phase 3: Screen 03 — Patient Family Sharing Overview (Completed)

- **Approved Wireframe Alignment:**
  - Strict compliance with revised wireframe (`media_1793637822281_3e608bde.jpg`) featuring white sidebar and solid blue active pill navigation (`bg-[#2563EB] text-white font-bold`).
- **Data Honesty & Strict Isolation:**
  - Live patient environment (`/patient/family-sharing`) shows honest empty state (zero active grants, zero pending invitations, zero unbacked activity) until database sharing tables are introduced.
  - Segregated synthetic demonstration mode (`/demo/family-sharing` or header toggle) displaying approved wireframe examples (Mother, Brother, Sister) with explicit prototype disclaimers: *"Synthetic demonstration — no actual document access has been granted."*
- **Four Segmented Functional Tabs:**
  - **Shared With (3):** Desktop semantic table and mobile card list with member initials, emails, relationship badges, shared document count with folder icon, permissions summary (`View only` vs `View & Download`), status (`✓ Active`), and action menus.
  - **Pending Invitations (1):** Outstanding invitations with expiration indicators, resend, and cancel actions.
  - **Access Requests (0):** Clean state queue for inbound document requests.
  - **Sharing History:** Chronological audit timeline of views, downloads, and permission changes.
- **Privacy & Guidance Widgets:**
  - 3-point Privacy Information Strip: `Your Control`, `Secure Sharing`, `Trusted Access`.
  - Recent Activity widget with blue circular action icons.
  - "How Family Sharing Works?" 4-step sequential guidance card with folder illustration.
- **Safe Non-Fabricating Modals:**
  - `+ Share Documents` CTA routes directly to Screen 04 Family Document Sharing Wizard (`/patient/family-sharing/invite`).
  - Member actions (`View Access`, `Manage Permissions`, `Revoke Access`) open `MemberActionModal`.
- **Localization & Accessibility:**
  - Complete dual English/Nepali translation dictionaries.
  - WCAG 2.2 AA touch target compliance ($\ge 44 \times 44\text{px}$) and zero horizontal overflow across 9 viewports (320px to 1920px).

---

## 10. Phase 3: Screen 04 — Invite Family Member & Secure Document Sharing (Completed)

- **Approved Wireframe Alignment:**
  - Strict compliance with approved Screen 04 Wireframe (`media_1793641725194_eb72508c.jpg`) featuring 4-step wizard navigation, sticky sidebar reminders, and desktop/mobile responsiveness.
- **Relational Data Model & Non-Destructive Migration (Checkpoint 2):**
  - Prisma models: `FamilySharingInvitation`, `FamilySharingInvitationDocument`, `FamilySharingGrant`, `FamilySharingDocumentGrant`, and `FamilySharingAuditLog`.
  - Non-destructive migration `20261103000000_add_family_sharing_models` deployed to PostgreSQL 16.
- **Backend Services & 6-Point Authorization Gateway (Checkpoint 3):**
  - Single-use PRNG 256-bit invitation tokens stored as SHA-256 hashes at rest; tokens strictly expire in 7 days; status initializes to `PENDING` with zero active grants until explicit acceptance.
  - Reusable 6-point gateway checks: Recipient identity binding, document link validation, permission boundary (`VIEW_ONLY` denies raw file download with `403 Forbidden`), grant expiration check, revocation state check, and owner active document check.
  - In-flight TCP socket severing (`res.destroy()`) instantly terminating active file streaming upon grant revocation.
  - Tamper-evident chained SHA-256 audit logging across all sharing lifecycle events.
- **React 19 Frontend Wizard (Checkpoint 4):**
  - **Step 1 (Select Documents):** Live search, category chips (`All`, `Lab Report`, `Imaging`, `Prescription`, `Other`), multi-select cards with checkboxes, count badge, and `Clear Selection`.
  - **Step 2 (Choose Recipient):** Recipient email with format and anti-self-invitation validation, relationship dropdown, 250-character personal note with privacy advice, and cryptographic binding disclosure.
  - **Step 3 (Set Permissions):** `View Only (Recommended)` vs `View & Download` radio cards with explicit software limitation notices (cannot prevent camera captures/external screenshots), duration presets (7, 30, 90, 365 days, custom date picker), calculated expiration date, and security safeguards list.
  - **Step 4 (Review & Confirm):** Manifest summary cards with inline `Edit` shortcuts back to steps 1-3, mandatory patient authorization checkbox, and submit action.
  - **Safety & Privacy:** Zero sensitive PHI in client storage (`localStorage`/`sessionStorage`), accessible dirty-state discard dialog, full English/Nepali localization.
  - **Visual Verification:** Automated Headless Chrome audit verifying 1440px desktop, 440px, 390px, and 320px mobile viewports.
- **End-to-End Integration, Security & Release Verification (Checkpoint 5):**
  - **Live E2E Verification:** 33 / 33 automated integration tests verified against real Express server and PostgreSQL (port 5434).
  - **Permission Gateways:** `VIEW_ONLY` verified to block downloads with `403 Forbidden` and return metadata only; `VIEW_AND_DOWNLOAD` verified to decrypt in-memory with attachment-only headers and `Cache-Control: no-store`.
  - **Adversarial Hardening:** Anti-self-invitation (400), invalid document IDs (403), cross-tenant theft (403), missing CSRF (403), token replay (409), wrong recipient (403), revoked grant access (403), cancelled invitation redemption (400/409), and soft-deleted document access (404) verified.
  - **Cryptographic Audit Log:** Unbroken chained SHA-256 hash log mathematically verified.
  - **Multi-Viewport Visual QA:** 8 viewports (320px, 375px, 390px, 440px, 768px, 1024px, 1440px, 1920px) verified with 0 overflow and 0 console errors.
  - **Release Verdict:** Production GO.

---

## 11. Phase 3: Screen 05 — Family Invitation Acceptance & Document Access Gateway (100% Complete & Verified)

- **Approved 2-Screen Conditional Architecture (Checkpoint 1):**
  - **Screen A (Authentication Gate):** Conditional gate presenting unified Sign In / Register tabs for unauthenticated visitors. Enforces a strict Zero-PHI pre-auth boundary (zero patient names, document counts, titles, or categories revealed).
  - **Screen B (Review & Respond):** Single combined card showing inviter details, document manifest (titles, categories, file sizes), permission boundaries, duration, privacy sidebar, and primary Accept / secondary Decline action buttons.
  - **Result States:** Acceptance Success, Declined Confirmation, and Expired/Revoked feedback screens.
- **Secure Backend Services & Database Extension (Checkpoint 2):**
  - **Non-Destructive Database Migration:** Prisma migration `20261103010000_add_family_sharing_decline` deployed to PostgreSQL 16; added `DECLINED` to enum `SharingInvitationStatus` and `INVITATION_DECLINED` to enum `SharingAuditEventType`.
  - **Pre-Consent Review Manifest (`POST /api/v1/sharing/review`):** Enables authenticated, email-verified recipients matching `invitation.recipientEmail` to inspect documents and permission boundaries prior to consenting. Masks all DEKs, IVs, and clinical content; creates zero grants; preserves `PENDING` token state.
  - **Atomic Decline Endpoint (`POST /api/v1/sharing/decline`):** Optimistic concurrency transition (`PENDING -> DECLINED`), creates zero grants, permanently invalidates token, records optional sanitized decline reasons (max 250 chars), and appends SHA-256 tamper-evident chained audit log.
  - **Hardened Acceptance Endpoint (`POST /api/v1/sharing/accept`):** Rejects `DECLINED` invitations with 400 (`SHARING_TOKEN_DECLINED`) and unverified recipient emails with 403 (`SHARING_EMAIL_UNVERIFIED`). Concurrency between accept and decline verified race-safe.
  - **Automated Security Test Suite:** 18 / 18 automated security tests verified against real PostgreSQL database in `backend/tests/familySharingReviewDecline.test.ts`.
- **Modern Recipient Authentication Gate (Checkpoint 3):**
  - **React 19 Frontend Gate:** Conditional authentication at `/family/invitation?token=...` with segmented radio pill switcher (`Sign In` vs `Create New Account`).
  - **Strict Pre-Auth Isolation:** Pre-auth zero-PHI isolation ensures zero patient names or document counts exist in the DOM until authentication and email verification pass.
  - **Automated Tests:** 15 / 15 unit and integration tests passing in `frontend/src/test/FamilyInvitationAuthGate.test.tsx`.
- **Recipient Invitation Review, Accept & Decline Interface (Checkpoint 4):**
  - **Screen B Review Manifest (`InvitationReviewManifest.tsx`):** Displays inviter name, kinship badge, access permission pill (`View Only` vs `View & Download`), access duration from acceptance, deadline, and personal note.
  - **Authorized Document Manifest (`InvitationDocumentsList.tsx`):** Red PDF badges, document titles, clinical categories, and human-readable file sizes.
  - **Boundary Disclosures & Consent (`InvitationPrivacyTerms.tsx`):** Plain-language legal disclosures and mandatory consent checkbox before acceptance.
  - **Decline Confirmation Modal (`DeclineConfirmModal.tsx`):** Accessible dialog with warning, optional sanitized reason (max 250 chars), and zero-access confirmation.
  - **Terminal Result States:** `InvitationAcceptedState.tsx` (celebration emerald badge, granted permission, document count, localized expiration, honest next-action guidance) and `InvitationDeclinedState.tsx` (neutral shield, confirmation of zero grants created).
  - **Bilingual Support:** 45+ dual English and Nepali translation keys across Screen B.
  - **Automated Tests:** 15 / 15 tests passing in `frontend/src/test/FamilyInvitationReviewRespond.test.tsx`.
  - **Visual QA:** 9-viewport responsive audit (320px to 1920px) with 0px horizontal overflow, touch targets $\ge 44\text{px}$, and 10 real screenshots captured.
- **End-to-End Integration, Security & Release Verification (Checkpoint 5):**
  - **Live E2E Verification Suite (`scripts/verify-screen05-e2e-live.ts`):** 34 / 34 live test scenarios passed with 0 failures against real PostgreSQL 16 (port 5434) and Express backend (zero mock APIs).
  - **Complete User Journeys Verified:**
    1. Journey 1: Patient creates `VIEW_ONLY` invitation -> PENDING DB state -> Pre-auth Zero-PHI enforced -> Recipient reviews manifest -> Recipient accepts -> Active grant created with 30-day derived expiration.
    2. Journey 2: Patient creates `VIEW_AND_DOWNLOAD` invitation -> Recipient accepts -> Raw decrypted attachment downloaded with matching bytes and security headers.
    3. Journey 3: Patient creates invitation -> Recipient declines with sanitized reason -> DECLINED DB state, 0 grants created -> Token permanently invalidated (subsequent accept/review rejected).
  - **Adversarial Security & Gateway Testing:** Mismatched accounts (403), unverified emails (403), tampered tokens (400), token replay (409), concurrent acceptance race conditions (200, 409), and view-only download blocking (403) verified.
  - **Cryptographic Audit Trail:** Sequential SHA-256 hash chaining mathematically verified across all audit records; documented honest architectural boundary on audit log immutability.
  - **Master Test Status:** 130 / 130 frontend tests, 103 / 103 backend tests, 34 / 34 live E2E tests, clean production builds (`tsc -b && vite build` clean exit 0).
  - **Release Status:** Screen 05 is 100% complete, verified, and locked.

---

## 12. Phase 3: Screen 06 — Recipient Shared Documents Workspace (100% Complete & Verified)

- **Approved Desktop & Mobile Architecture (Checkpoint 1 — Completed):**
  - **Visual Layout:** Reuses Screen 05 2026 blue-and-white theme (`#2563EB`, neutral slate borders, white card surfaces). Features folder branding hero, 4 summary metric cards (Documents, Members, Access Types, Earliest Expiry), 280px left filter sidebar (desktop), mobile bottom-sheet filter drawer, search/sort toolbar, and stacked document cards.
  - **Zero Database Migration Decision:** Verified PostgreSQL 16 schema completely supports all queries and relations without adding or modifying tables.
- **Secure Shared Documents API & Multi-Grant Hardening (Checkpoint 2 — Completed):**
  - **Workspace Endpoint (`GET /api/v1/sharing/shared-documents`):** High-performance server-authorized listing strictly scoped to `req.user.id`. Derives recipient identity from session credentials, rejecting client-supplied IDs. Added verified-email guard (`AUTH_EMAIL_UNVERIFIED`). Single-query join across `familySharingGrant`, `patient`, and `documents.document` eliminates N+1 query storms.
  - **Deterministic Multi-Grant Conflict Resolver:** Hardened `verifyFamilyDocumentAccess` to evaluate all overlapping grants. Enforces Active Supremacy (active grants prevail over expired/revoked grants), Privilege Maximization (`VIEW_AND_DOWNLOAD` supersedes `VIEW_ONLY`), and Document Deduplication (each medical record appears exactly once in the workspace).
  - **Accurate Expiration & Transition Semantics:** Independently tracks `metadataExpiresAt`, `downloadExpiresAt`, `canDownload`, and `nextPermissionTransition` (e.g. downgrading to `VIEW_ONLY` when download duration expires before view duration). Privileges and expirations across disparate grants are strictly prevented from combining.
  - **Grant Attribution in Audit Log:** Automatically identifies and records the exact authorizing grant ID in `FamilySharingAuditLog` for both metadata inspection and file download.
  - **Automated Security Test Suite:** 20 / 20 integration and adversarial security tests passing in `backend/tests/familySharingSharedDocuments.test.ts`.
- **Recipient Shared Documents Workspace Frontend (Checkpoint 3 — Completed):**
  - **Top-Level Orchestrator:** Implemented `SharedWithMePage.tsx` at `/family/shared-with-me` with protected route and `/family/shared` alias redirect in `App.tsx`.
  - **Summary Metrics & Faceted Filtering:** 4 summary metric cards derived strictly from server response, 280px left desktop sidebar, mobile bottom-sheet filter drawer with touch-friendly checkboxes and active count chip.
  - **Debounced Search & Sorting:** 300ms debounced search, sort dropdown (Newest, Oldest, Title A-Z, Earliest Expiry).
  - **Document Presentation & Multi-Grant Transitions:** Stacked cards with red PDF badge, document title, category, size, patient name, status chip, permission chip, and next permission transition chip (*"Download expires in 7d; View-only continues"*).
  - **Bilingual English/Nepali Localization:** Complete dictionary translations for all Screen 06 UI text.
  - **Zero Horizontal Overflow:** Verified across 9 responsive viewports ($320\text{px}$ to $1920\text{px}$) via automated headless Chrome Puppeteer. 10 evidence screenshots captured.
- **Secure Document Details & Authorized File Downloads (Checkpoint 4 — Completed):**
  - **Accessible Document Details Modal (`SharedDocumentDetailModal.tsx`):** Responsive centered modal on desktop and bottom-sheet dialog on mobile (`<640px`). Performs live metadata revalidation against `GET /api/v1/sharing/documents/:id/metadata` on every open.
  - **Immediate Stale-Data Clearing:** Automatically clears sensitive document metadata from UI state and displays a dedicated alert card if revalidation or download reveals access is expired (`403 SHARING_GRANT_EXPIRED`), revoked (`403 SHARING_GRANT_REVOKED`), deleted (`404 SHARING_DOCUMENT_UNAVAILABLE`), or session-expired (`401`).
  - **Honest `VIEW_ONLY` Behavior:** Displays safe authorized metadata only, omits the download action, never renders an unapproved raw PDF/iframe/PDF.js viewer, and displays the exact required disclosure (*"View Only access lets you review the information currently available for this shared document. Downloading the original file is not permitted."*) alongside screenshot boundary disclosures.
  - **Real Authorized Downloads (`VIEW_AND_DOWNLOAD`):** Connects `Download Original` to `GET /api/v1/sharing/documents/:id/download` with duplicate-click prevention (`Preparing download...`), honest `"Download initiated — check your browser downloads."` feedback, filename sanitization, and deferred `URL.revokeObjectURL` cleanup.
- **Final Live E2E Integration, Security Audit & FYP Sign-Off (Checkpoint 5 — Completed & Verified):**
  - **Live E2E & Browser Suite (`scripts/verify-screen06-e2e-live.ts`):** 29 / 29 live scenarios passed against real PostgreSQL 16 (`localhost:5434`), Express (`localhost:5001`), Vite (`localhost:5173`), and Headless Chrome with zero mocks.
  - **Owner Account Deactivation Enforcement:** Deactivated sharing patient accounts (`emailVerifiedAt = null`) immediately return `404 SHARING_DOCUMENT_UNAVAILABLE` across metadata and download routes.
  - **Cryptographic & Transfer Hardening Verified:** Verified AES-256-GCM Verify-Before-Release tamper rejection (`500 CRYPTO_AUTH_FAILED` on corrupted `fileAuthTag`), in-flight socket termination (`abortActiveTransfersForGrant`), and unbroken SHA-256 hash chaining across all audit events.
  - **Master Test Status:** 170 / 170 frontend Vitest tests, 123 / 123 backend Vitest tests, 29 / 29 Screen 06 live E2E tests (**427 / 427 cumulative project checks passing**). Production builds (`tsc -b && vite build` and `tsc`) and ESLint exit cleanly with `0` errors.
  - **Milestone Verdict:** **GO** (scoped strictly to Screen 06 defined functionality).

---

## 13. Phase 3: Patient Family Sharing Management — Checkpoint A Backend APIs & Security Hardening (100% Complete & Verified)

- **Enriched Patient Grants API (`GET /api/v1/sharing/grants` — Resolves `GAP-02`):**
  - Materializes expired `ACTIVE` grants (`expiresAt <= now`) to `EXPIRED` in PostgreSQL before returning.
  - Returns both `persistedStatus` and `effectiveStatus` (`ACTIVE` | `EXPIRED` | `REVOKED`), recipient identity (`recipientId`, `recipientName`, `recipientEmail`, `relationship`), safe shared `documents[]` (excludes soft-deleted and non-active records; strips `storageKey`, `encryptedFileKey`, `fileIv`, `fileAuthTag`, `contentHash`), per-grant `availableActions`, `recipients[]` multi-grant grouping without flattening permissions or expirations across independent grants, `summary` counts, and bounded pagination.
- **Enriched Patient Invitations API (`GET /api/v1/sharing/invitations` — Resolves `GAP-02` / `GAP-05` Backend):**
  - Materializes expired `PENDING` invitations (`tokenExpiresAt <= now`) to `EXPIRED`.
  - Hydrates safe `documents[]`, extracts `declinedAt` and `declineReason` from the patient's `INVITATION_DECLINED` audit record, sets `isActiveAccess: status === 'ACCEPTED'`, and never exposes `tokenHash` or raw tokens.
- **Grant Permission & Expiration Updates (`PATCH /api/v1/sharing/grants/:id` — Resolves `GAP-05` Backend):**
  - Enforces strict `patientId === req.user.id` ownership, rejects expired/revoked grants (`400 SHARING_GRANT_NOT_ACTIVE`), requires explicit `confirmExpansion: true` (`400 SHARING_EXPANSION_CONFIRMATION_REQUIRED`) when upgrading `VIEW_ONLY -> VIEW_AND_DOWNLOAD` or extending `expiresAt`, terminates active file transfers (`abortActiveTransfersForGrant`) on permission downgrade, and records chained `PERMISSIONS_UPDATED` audit events.
- **Secure Invitation Resend (`POST /api/v1/sharing/invitations/:id/resend` — Resolves `GAP-05` Backend):**
  - Enforces `sharingResendRateLimiter` (3 requests / 15 min), rotates 256-bit random tokens invalidating the previous `tokenHash`, refreshes `tokenExpiresAt` to `now + 7 days`, creates zero grants, queues to `EmailService` dev outbox (`DEV_OUTBOX_ONLY` in non-production; returns `503 SHARING_DELIVERY_UNAVAILABLE` in production), and appends chained `INVITATION_CREATED` (`action: 'INVITATION_RESENT'`) audit events.
- **Patient Sharing History API (`GET /api/v1/sharing/history` — Resolves `GAP-06` Backend):**
  - Exposes patient-scoped (`patientId === req.user.id`) cryptographic audit log events with mathematical SHA-256 hash-chain continuity verification (`chainVerified`, `totalChainRecordsVerified`, `brokenAtLogId`), safe actor/recipient/document hydration, and bounded pagination.
- **Patient Email Verification & Acceptance Revalidation (`GAP-09` & `GAP-10` — Resolved):**
  - Enforces `req.user.emailVerified === true` (`403 AUTH_EMAIL_UNVERIFIED`) across all 9 patient sharing controller endpoints.
  - Revalidates inside `acceptInvitation`'s serializable `$transaction` that the inviting patient remains eligible and 100% of manifest documents remain `ACTIVE` and non-deleted (`400 SHARING_DOCUMENTS_UNAVAILABLE`).
- **Verification Status:**
  - **25 / 25** new backend integration & adversarial security tests passing in `backend/tests/familySharingPatientManagement.test.ts`.
  - **148 / 148** total backend Vitest tests passing across **10 / 10** test suites (`0` failures), zero Prisma schema migrations required.
  - **Checkpoint A Verdict:** **GO FOR CHECKPOINT B (Screen 03 React Frontend Wiring)**.

---

## 14. Phase 4–6: 2027 Consumer Health Redesign & Full-Stack Patient Completion (Completed & Verified)

- **Unified Warm-Matte Emerald Design System:**
  - Consistent visual language across all Patient, Companion, Admin, Auth, and Legal screens: Primary Emerald `#075D30`, Warm Matte Canvas `#FAF9F5`, Tactile Double-Bezel Hero Frame `#EFEFE9`, shared `<Logo variant="emerald" />` faceted medical shield (React `useId()` safe across desktop + mobile), and compact bilingual `EN · ने` pill toggle.
  - Verified `0px` horizontal overflow across `390×844` mobile and `1440×900` desktop viewports.
- **Patient Side Full-Stack Production Wiring:**
  - Added `PatientProfile`, `CompanionProfile`, and `CompanionVisitRequest` Prisma models and live `/api/v1/patient/profile` + `/api/v1/companions/*` endpoints.
  - Wired real AES-256-GCM document upload (`vaultApi.uploadDocument`), live downloads, real PostgreSQL Family Sharing grants/invitations/history, and UUID-backed AI Explanations with Clinical Input Safety Gate & Categorical Prescription Shield.
- **Strict Real-Data-Only Live Accounts (Zero Sample Leaks):**
  - Authenticated live sessions (`medivault_live_session = 'true'`) never fall back to synthetic demonstration reports, fake notifications, hardcoded upcoming visits, or prefilled emergency contacts.
  - Honest empty states (including a 3-step **"Get started with MediVault"** onboarding checklist on desktop/mobile) and inline `"Couldn't connect — Try Again"` error recovery when offline; sample previews remain strictly isolated to `/demo/*` routes.

---

## 15. Phase 7 & Role 2: Hospital Companion Portal (`Role.COMPANION`) & 3 km Hyperlocal Safety Architecture (Completed & Verified)

- **Role Evolution & Zero-PHI Isolation:**
  - Renamed legacy `Role.CAREGIVER` to `Role.COMPANION` (Prisma migration `20261224000000_rename_caregiver_to_companion`).
  - Companions have strictly zero access to `/api/vault/*` or `MedicalDocument` records (`HTTP 403 Forbidden`), and `gateCode` is never exposed in any Companion API response.
- **3 km Hyperlocal Haversine Dispatch (Biratnagar & All-Nepal):**
  - Prisma migration `20261224010000_add_hyperlocal_dispatch_and_safety` adds companion coordinates (`baseLat`, `baseLng`), configurable service radius (`3 / 5 / 10 km`), `isOnline` duty toggle, fixed transparent NPR fees, and open radius-broadcast visits (`CompanionVisitStatus.OPEN`).
  - `GET /api/v1/companion/nearby-requests` filters open hospital requests via Haversine distance (`<= 3 km`) with urban Nepal ETA estimates; `POST /api/v1/companion/visits/:id/accept` enforces atomic first-accept-wins locking (`409 Conflict` on race conditions).
- **4-Layer Real-World Nepal Trust, KYC & Emergency SOS System:**
  - **Self-Service Application & KYC (`/companion/apply`):** Prisma migration `20261225000000_add_companion_contact_and_kyc_fields` captures applicant **Nepal mobile number**, **Nepal Citizenship Certificate No. (`नागरिकता`)**, **Nepal Police OPCR clearance reference (`opcr.nepalpolice.gov.np`)**, optional Nursing Student / Red Cross ID, city hub, languages, and mandatory non-medical & zero-cash pledge.
  - **4-Digit Gate Handshake PIN & Safe Return:** Constant-time (`crypto.timingSafeEqual`) PIN verification at the hospital gate, strict stage progression (`Confirmed → Met at Gate → At OPD / Lab → Returned Safely`), and dual-side safe-return confirmation.
  - **Visit-Day Contact & Dual-Side Emergency Toolkits:** Confirmed/active visits expose a visit-day **Call** button (strictly hidden on public directories and unaccepted open requests). Both patients (`SafetySosModal`) and companions (`CompanionEmergencyModal` via `POST /api/v1/companion/visits/:id/sos`) have 1-tap **Nepal Police (`100`)**, **Ambulance (`102`)**, and **Women's Helpline (`1145`)** dialers. Critical patient theft / out-of-contact / threat reports automatically freeze the companion (`SUSPENDED` + `isOnline: false`), cancel active visits, block future matching, and generate a Police Evidence Summary.
- **Bikram Sambat (BS) Localization:**
  - Zero-dependency Gregorian (AD) → Bikram Sambat (BS) converter (`frontend/src/lib/nepaliDate.ts`, BS `2075–2090`) displays authentic Devanagari BS dates (e.g., `पुस ११, २०८३`) and localized hospital gate names across Nepali views.

---

## 16. Role 3: Zero-PHI Trust & Safety Admin Console (`Role.ADMIN`) & Legal Pages (Completed & Verified)

- **Air-Gapped Trust & Safety Admin Plane (`/admin/dashboard` & `/api/v1/admin/*`):**
  - Strictly decoupled from patient medical vaults (`Role.ADMIN` receives `403` on `/api/vault/*`).
  - **Companion Verification Queue:** Displays applicant phone number (1-tap dial), Citizenship Certificate No., Nepal Police OPCR reference, and optional credentials right above the mandatory 2-tick verification checklist (both Citizenship and OPCR must be checked before `APPROVE`; `SUSPEND` requires written justification and forces `isOnline = false`).
  - **Safety & SOS Incident Triage:** Severity-sorted (`CRITICAL → HIGH → MEDIUM`) case queue with 1-tap `Nepal Police 100` pill and audited adjudication (`RESOLVED_BAN`, `UNDER_REVIEW`, or `RESOLVED_DISMISSED` with optional reinstatement).
  - **Tamper-Evident Audit Trail (`AdminAuditEvent`):** Prisma migration `20261224020000_add_admin_audit_events` stores every administrative decision sealed with a **SHA-256 HMAC `integrityHash`**.
- **Standalone Bilingual Legal Pages (`/terms` & `/privacy`):**
  - Dedicated `EN · ने` Terms of Service (`frontend/src/pages/legal/TermsOfServicePage.tsx`) and Privacy Policy (`frontend/src/pages/legal/PrivacyPolicyPage.tsx`) pages linked from Registration, Policy modals, and Patient Profile & Settings.

---

## 17. Explicitly Out of Scope (Safety Boundaries)

To maintain absolute ethical and clinical safety, the following capabilities are **explicitly out of scope**:

- ❌ **Direct Medical Diagnosis:** MediVault AI will never provide a definitive diagnosis or replace clinical judgment.
- ❌ **Prescription Changes or Medication Alteration:** The platform will never suggest changing dosage, stopping medications, or initiating treatments.
- ❌ **Emergency Telemedicine or Triage:** The platform is not an emergency response dispatch service (for emergencies in Nepal, direct 1-tap dialers connect users to Ambulance `102`, Police `100`, and Women's Helpline `1145`).
- ❌ **Hospital-Endorsed Companion Claims:** Private hospital companions are vetted exclusively by MediVault Trust & Safety via Nepal Citizenship and Nepal Police OPCR — never falsely claimed as hospital employees.
- ❌ **Unverified Medical Advice:** AI models are strictly constrained via safety system prompts and the Clinical Input Safety Gate to prevent unconfirmed clinical interpretation.
