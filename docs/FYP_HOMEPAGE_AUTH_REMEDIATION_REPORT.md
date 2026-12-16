# MediVault AI — FYP Homepage & Authentication Remediation Report

**Remediation Date:** 2026-11-30  
**Repository:** `F:\medivault AI` (`main` branch)  
**Baseline Audit Reference:** [`docs/FYP_HOMEPAGE_AUTHENTICATION_AUDIT.md`](file:///f:/medivault%20AI/docs/FYP_HOMEPAGE_AUTHENTICATION_AUDIT.md)  
**Architecture Preserved:** React 19 + TypeScript + Vite (`frontend`), Node.js + Express + TypeScript (`backend`), PostgreSQL 16 + Prisma (`database`)

---

## 1. Summary of Changes

All **11 findings** identified in the November 29, 2026 audit (`2 HIGH`, `7 MEDIUM`, `2 LOW`), plus a pre-existing Tailwind button text-contrast issue on the Homepage bottom CTA banner discovered during visual QA, have been remediated sequentially without altering unrelated Health Vault, Document Intelligence, AI Explanation, or Family Sharing modules:

1. **Mobile & Tablet Navigation Fixed (`FIX 01`):** Isolated `<header>` backdrop-blur into a non-containing background layer and portaled the mobile drawer (`createPortal(..., document.body)`) with `h-dvh min-h-screen`, full white background, scroll lock, `Escape` dismissal, keyboard `Tab` focus trapping, authenticated `Go to Dashboard` / `Log out` actions, and zero `"Phase 1 Preview"` wording.
2. **Email Verification Race Eliminated (`FIX 02`):** Implemented single-flight shared-promise deduplication in `VerifyEmailPage.tsx` (preventing duplicate `POST /api/auth/verify-email` calls under React 19 `<StrictMode>` without leaving remounted effects stuck loading) and single-statement conditional SQL `UPDATE` consumption (`consumeVerificationTokenAtomically` & `consumePasswordResetTokenAtomically`) in `auth.repository.ts` and `auth.service.ts`.
3. **Accurate 6-Capability Homepage & Roadmap Presentation (`FIX 03`, `FIX 04`, `FIX 05`):** Updated the Homepage to explain all 6 capabilities (**Secure Personal Health Vault**, **AI Document Understanding**, **English/Nepali Medical Explanations**, **Controlled Family Sharing**, **Health & Medication Reminders**, and **Verified Non-Medical Hospital Companion Services** covering hospital visits, registration, queues, and report collection with explicit non-clinical/non-diagnostic boundaries), clearly badged `Live Module` vs `Planned Module`, removed outdated `"Phase 1"` labels, made `Navbar` & `CtaSection` auth-aware, replaced the 4 dead footer pseudo-links with real links, and wired `DashboardPreview` `"View All"` / `"My Reports"` to toggle between the 3-item overview and 5-item sample report list.
4. **Authentication Usability & Security Hardening (`FIX 06`, `FIX 07`, `FIX 08`, `FIX 09`):** Removed client-side `localStorage` demo sign-in (`medivault_demo_user`) from `AuthContext` and `LoginPage` so only real server-verified `HttpOnly` sessions unlock `<ProtectedRoute>`, extracted field-specific Zod validation errors in `auth.api.ts`, aligned length-first (`8–128` chars, non-whitespace) password guidance across frontend and backend, rendered dev verification links on `LoginPage` & `VerifyEmailPage` resend (`NODE_ENV !== 'production'` only), rejected fallback secrets in production (`validateEnvConfig`), enforced strict allowlist-only credentialed CORS (`cors.ts`), and added `tokenVerificationRateLimiter` on `/verify-email` and `/reset-password`.
5. **Accessibility & Session Stability (`Phase 4`):** Eliminated nested `<main>` landmarks (`mainCount: 1`), fixed skipped heading levels across `DashboardPreview`, `Footer`, and `AuthLayout`, added `Tab` focus traps to `Navbar`, `DashboardPreview`, and `PolicyModal`, added a `pageshow` (`event.persisted`) BFCache session revalidator in `AuthContext`, added `allowedRoles={['PATIENT']}` on `/patient/*` routes, and auto-redirected already-authenticated users away from `/auth/login` and `/auth/register`.

---

## 2. Original Findings & Resolutions

| Finding ID | Severity | Original Issue | Resolution Implemented | Verification Status |
| :--- | :---: | :--- | :--- | :---: |
| **`FINDING-01`** | **HIGH** | `<header>` `backdrop-blur` trapped `position: fixed; h-full` mobile drawer to `76px`, causing transparent menu overlap over Hero text + `"Log in (Phase 1 Preview)"` copy. | Moved blur to an `absolute inset-0 -z-10` layer inside `<header>`, rendered backdrop & `h-dvh min-h-screen bg-white` drawer via `createPortal(..., document.body)`, added `Tab` focus trap & `Escape` restore, and updated copy to `"Log in"`. | **RESOLVED & VERIFIED** (`320`–`768px` full height) |
| **`FINDING-02`** | **HIGH** | React 19 `<StrictMode>` fired duplicate concurrent `POST /api/auth/verify-email` calls against non-atomic token check, intermittently displaying false `"already been used"` errors (and `500` interactive tx pool timeouts under burst concurrency). | Added `verifyEmailOnceInFlight(token)` shared in-flight promise map in [`VerifyEmailPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/VerifyEmailPage.tsx#L19-L31) (`1` POST under StrictMode, `0` stuck spinners) and lock-free single-statement conditional `updateMany({ where: { tokenHash, usedAt: null, expiresAt: { gt: now } } })` in [`auth.repository.ts`](file:///f:/medivault%20AI/backend/src/repositories/auth.repository.ts#L166-L204). | **RESOLVED & VERIFIED** (`1` call in browser; `[200, 400, 400]` concurrent PG test) |
| **`FINDING-03`** | **MEDIUM** | `"Instant Demo Sign-In"` on `LoginPage` wrote `medivault_demo_user` to `localStorage` and bypassed client-side `<ProtectedRoute>`. | Removed fake demo login button from [`LoginPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/LoginPage.tsx) and removed `medivault_demo_user` restoration (purging any stale key) in [`AuthContext.tsx`](file:///f:/medivault%20AI/frontend/src/contexts/AuthContext.tsx#L49-L53). Dedicated `/demo/*` routes remain intact. | **RESOLVED & VERIFIED** |
| **`FINDING-04`** | **MEDIUM** | Homepage lacked dedicated explanations for Health/Medication Reminders and Verified Non-Medical Hospital Companion Services. | Expanded [`constants.ts`](file:///f:/medivault%20AI/frontend/src/lib/constants.ts#L12-L71), [`KeyBenefits.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/KeyBenefits.tsx), and [`FamilyAndCaregivers.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/FamilyAndCaregivers.tsx#L111-L202) to cover all 6 capabilities, explicitly detailing hospital visit, registration, queue, and report-collection assistance with strict non-clinical/non-diagnostic boundaries and `Planned Module` badges. | **RESOLVED & VERIFIED** |
| **`FINDING-05`** | **MEDIUM** | Outdated `"Phase 1"` labels across Homepage/Footer/Navbar and auth-unaware Navbar. | Removed all stale Phase 1 claims across `Navbar`, `KeyBenefits`, `HowItWorks`, `CtaSection`, `DashboardPreview`, and `Footer` while keeping clinical safety notices; added `Dashboard` + `Log out` CTAs for authenticated users. | **RESOLVED & VERIFIED** (`hasPhase1OutdatedCopy: false`) |
| **`FINDING-06`** | **MEDIUM** | 4 dead `cursor-pointer` spans in `Footer.tsx` and no-op `"View All"` / `"My Reports"` controls in `DashboardPreview.tsx`. | Replaced dead spans in [`Footer.tsx`](file:///f:/medivault%20AI/frontend/src/components/layout/Footer.tsx#L92-L115) with real navigation links (`deadCursorSpans: 0`) and wired `"View All"` / `"My Reports"` in [`DashboardPreview.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/DashboardPreview.tsx#L67-L315) to switch between 3 overview reports and all 5 sample reports with `"Back to Overview"`. | **RESOLVED & VERIFIED** |
| **`FINDING-07`** | **MEDIUM** | Invalid email showed generic `"Request validation failed"` and password helper promised unenforced symbol rules. | Extracted field-specific Zod messages in [`auth.api.ts`](file:///f:/medivault%20AI/frontend/src/services/auth.api.ts#L16-L48), added sensible client validation in `LoginPage` & `RegisterPage`, rejected whitespace-only passwords in [`auth.ts`](file:///f:/medivault%20AI/backend/src/types/auth.ts#L26-L30), and aligned helper guidance to length-first (`8+` chars required, `12+`/passphrase recommended). | **RESOLVED & VERIFIED** |
| **`FINDING-08`** | **MEDIUM** | Resending verification from `LoginPage` or `VerifyEmailPage` discarded the development preview link. | Rendered the `"Development Preview Link"` card on both [`LoginPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/LoginPage.tsx#L152-L176) and [`VerifyEmailPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/VerifyEmailPage.tsx#L186-L202) whenever `res.data?.verificationLink` is returned (`NODE_ENV !== 'production'` only). | **RESOLVED & VERIFIED** |
| **`FINDING-09`** | **MEDIUM** | Hardcoded secret fallbacks allowed in `production` (`env.ts`) and wildcard dev CORS with credentials (`cors.ts`). | Added `validateEnvConfig` in [`env.ts`](file:///f:/medivault%20AI/backend/src/config/env.ts#L116-L150) rejecting default `SESSION_SECRET`, `CSRF_SECRET`, `VAULT_MASTER_KEY`, or missing `DATABASE_URL` in `production`; restricted [`cors.ts`](file:///f:/medivault%20AI/backend/src/middleware/cors.ts#L12-L17) strictly to `env.ALLOWED_ORIGINS` (`403` on unapproved origins); added `tokenVerificationRateLimiter` (`15/15m`) to `/verify-email` and `/reset-password`. | **RESOLVED & VERIFIED** |
| **`FINDING-10`** | **LOW** | Nested `<main>` landmarks, skipped heading levels (`H1->H3`, `H2->H4`), and missing dialog `Tab` traps. | Replaced inner `<main>` in `DashboardPreview` with `<div role="region">` (`mainCount: 1`), normalized headings (`H1 -> H2 -> H3`), fixed `CtaSection` white-button contrast (`variant="secondary"`), and added `Tab` focus traps to `Navbar`, `DashboardPreview`, and `PolicyModal`. | **RESOLVED & VERIFIED** |
| **`FINDING-11`** | **LOW** | Missing BFCache `pageshow` listener, frontend `allowedRoles` prop, and auth-page redirect when already logged in. | Added `pageshow` (`event.persisted`) revalidation in [`AuthContext.tsx`](file:///f:/medivault%20AI/frontend/src/contexts/AuthContext.tsx#L97-L107), added `allowedRoles` support in [`ProtectedRoute.tsx`](file:///f:/medivault%20AI/frontend/src/components/auth/ProtectedRoute.tsx#L39-L42) + [`App.tsx`](file:///f:/medivault%20AI/frontend/src/App.tsx#L39-L149), and auto-redirected authenticated users on `LoginPage` and `RegisterPage`. | **RESOLVED & VERIFIED** |

---

## 3. Modified File Paths

### Frontend (`frontend/src`)
- [`frontend/src/App.tsx`](file:///f:/medivault%20AI/frontend/src/App.tsx)
- [`frontend/src/types/index.ts`](file:///f:/medivault%20AI/frontend/src/types/index.ts)
- [`frontend/src/types/auth.ts`](file:///f:/medivault%20AI/frontend/src/types/auth.ts)
- [`frontend/src/lib/constants.ts`](file:///f:/medivault%20AI/frontend/src/lib/constants.ts)
- [`frontend/src/contexts/AuthContext.tsx`](file:///f:/medivault%20AI/frontend/src/contexts/AuthContext.tsx)
- [`frontend/src/services/auth.api.ts`](file:///f:/medivault%20AI/frontend/src/services/auth.api.ts)
- [`frontend/src/components/layout/Navbar.tsx`](file:///f:/medivault%20AI/frontend/src/components/layout/Navbar.tsx)
- [`frontend/src/components/layout/Footer.tsx`](file:///f:/medivault%20AI/frontend/src/components/layout/Footer.tsx)
- [`frontend/src/components/landing/KeyBenefits.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/KeyBenefits.tsx)
- [`frontend/src/components/landing/HowItWorks.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/HowItWorks.tsx)
- [`frontend/src/components/landing/FamilyAndCaregivers.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/FamilyAndCaregivers.tsx)
- [`frontend/src/components/landing/CtaSection.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/CtaSection.tsx)
- [`frontend/src/components/landing/DashboardPreview.tsx`](file:///f:/medivault%20AI/frontend/src/components/landing/DashboardPreview.tsx)
- [`frontend/src/components/auth/AuthLayout.tsx`](file:///f:/medivault%20AI/frontend/src/components/auth/AuthLayout.tsx)
- [`frontend/src/components/auth/PolicyModal.tsx`](file:///f:/medivault%20AI/frontend/src/components/auth/PolicyModal.tsx)
- [`frontend/src/components/auth/ProtectedRoute.tsx`](file:///f:/medivault%20AI/frontend/src/components/auth/ProtectedRoute.tsx)
- [`frontend/src/pages/auth/LoginPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/LoginPage.tsx)
- [`frontend/src/pages/auth/RegisterPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/RegisterPage.tsx)
- [`frontend/src/pages/auth/VerifyEmailPage.tsx`](file:///f:/medivault%20AI/frontend/src/pages/auth/VerifyEmailPage.tsx)
- [`frontend/src/test/LandingPage.test.tsx`](file:///f:/medivault%20AI/frontend/src/test/LandingPage.test.tsx)
- [`frontend/src/test/AuthPages.test.tsx`](file:///f:/medivault%20AI/frontend/src/test/AuthPages.test.tsx)

### Backend (`backend/src` & `backend/tests`)
- [`backend/src/config/env.ts`](file:///f:/medivault%20AI/backend/src/config/env.ts)
- [`backend/src/middleware/cors.ts`](file:///f:/medivault%20AI/backend/src/middleware/cors.ts)
- [`backend/src/middleware/rateLimiter.ts`](file:///f:/medivault%20AI/backend/src/middleware/rateLimiter.ts)
- [`backend/src/routes/auth.routes.ts`](file:///f:/medivault%20AI/backend/src/routes/auth.routes.ts)
- [`backend/src/types/auth.ts`](file:///f:/medivault%20AI/backend/src/types/auth.ts)
- [`backend/src/repositories/auth.repository.ts`](file:///f:/medivault%20AI/backend/src/repositories/auth.repository.ts)
- [`backend/src/services/auth.service.ts`](file:///f:/medivault%20AI/backend/src/services/auth.service.ts)
- [`backend/tests/auth.test.ts`](file:///f:/medivault%20AI/backend/tests/auth.test.ts)

---

## 4. Automated Tests & Builds Executed

| Command | Scope | Exact Result |
| :--- | :--- | :--- |
| `npm --prefix frontend test` | All `13` frontend test suites (Landing, Auth, Routing, Dashboard, Health Vault, Document Intelligence, AI Explanation, Family Sharing Screens 03–06) | **PASS — `13 / 13` files, `175 / 175` tests passed (`0` failures)** |
| `npm --prefix backend test` | All `10` backend test suites (`auth`, `health`, `vaultCrypto`, `vault`, `securityHardening`, `intelligence`, and `4` family-sharing suites against PostgreSQL 16) | **PASS — `10 / 10` files, `153 / 153` tests passed (`0` failures)** |
| `npm --prefix frontend run build` | `tsc -b && vite build` production bundle | **PASS — Exit code `0` (`1743` modules transformed)** |
| `npm --prefix backend run build` | `tsc` production compilation | **PASS — Exit code `0` (`0` errors)** |
| `npm run lint` | Workspace ESLint (`eslint .`) | **PASS — Exit code `0` (`0` errors, `25` pre-existing warnings, `0` new warnings)** |

**Cumulative Automated Test Total:** **`328 / 328` passing (`+10` new regression tests added)**

---

## 5. Live Browser & PostgreSQL Verification Evidence

Executed via Headless Google Chrome (`puppeteer-core`) against live `http://localhost:5173` (Vite), `http://localhost:5001/api` (Express), and `127.0.0.1:5434` (PostgreSQL 16):

### 5.1 Multi-Viewport & Mobile Drawer Verification

| Viewport | `scrollWidth` | Horizontal Overflow | Mobile Drawer Height | Opaque White Background | Scroll Locked | `Escape` Closes | `"Phase 1"` Text | Result |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`320×800`** | `320px` | `false` | `800px / 800px` | `rgb(255, 255, 255)` | `true` | `true` | `false` | **PASS** |
| **`375×812`** | `375px` | `false` | `812px / 812px` | `rgb(255, 255, 255)` | `true` | `true` | `false` | **PASS** |
| **`390×844`** | `390px` | `false` | `844px / 844px` | `rgb(255, 255, 255)` | `true` | `true` | `false` | **PASS** |
| **`430×932`** | `430px` | `false` | `932px / 932px` | `rgb(255, 255, 255)` | `true` | `true` | `false` | **PASS** |
| **`768×1024`** | `768px` | `false` | `1024px / 1024px` | `rgb(255, 255, 255)` | `true` | `true` | `false` | **PASS** |
| **`1024×768`** | `1024px` | `false` | Desktop nav active | N/A | N/A | N/A | `false` | **PASS** |
| **`1440×900`** | `1440px` | `false` | Desktop nav active | N/A | N/A | N/A | `false` | **PASS** |

### 5.2 Complete 12-Step Supervisor Journey & Adversarial Checks

- **Homepage Landmarks, Headings & Controls:** `mainCount: 1`, `nestedMainCount: 0`, `deadCursorSpans: 0`, sequential `H1 -> H2 -> H3` hierarchy, all 6 capabilities + companion non-clinical boundary verified, `"View All"` switches from `3` to `5` reports and `"Back to Overview"` restores `3`.
- **Invalid Registration Data:** `"invalid-email"` on `/auth/register` displays `"Please provide a valid email address."` (`invalidEmailMessageInUi`).
- **Synthetic Patient Registration & `<StrictMode>` Email Verification:** Registered `Aarav Sharma` -> navigated to `/auth/verify-email?token=...` -> **`verifyNetworkCallsUnderStrictMode: 1`** -> `"Email Verified Successfully!"` rendered cleanly with zero errors.
- **Concurrent PostgreSQL Verification Race Test:** Fired `3` simultaneous `POST /api/auth/verify-email` requests against PostgreSQL 16 -> returned exact statuses **`[200, 400, 400]`** (`0` `500` errors, `1` atomic winner).
- **Login & Session Lifecycle:**
  - Fake demo sign-in button absent on `/auth/login` (`hasDemoBypassButtonOnLoginPage: false`).
  - Wrong password rejected with `"Invalid email or password"`.
  - Correct password authenticated and redirected to `/patient/dashboard` (`"Good evening, Aarav!👋"`).
  - Visiting `/` while authenticated displayed `Dashboard` + `Log out` in header (`authenticatedNavbarHasDashboard: true`).
  - Visiting `/auth/login` while authenticated auto-redirected to `/patient/dashboard` (`redirectedFromLoginWhenAuthenticated: true`).
  - Page reload preserved `/patient/dashboard` (`sessionPreservedAfterRefresh: true`).
  - Clicking `Log out` revoked the session in PostgreSQL; replaying the cookie against `GET /api/auth/me` returned `401`.
  - Injecting `localStorage.setItem('medivault_demo_user', ...)` and navigating to `/patient/dashboard` was blocked and redirected to `/auth/login` (`demoLocalStorageSpoofBlocked: true`).
  - `FAMILY_MEMBER` session attempting `GET /api/vault/documents` was rejected with `403 Forbidden`.
  - Unapproved `Origin: https://evil-attacker.example` rejected with `403`, while `Origin: http://localhost:5173` succeeded with `200` and `Access-Control-Allow-Credentials: true`.
  - Browser console errors: `0`; uncaught page errors: `0`.

---

## 6. Remaining Defects

- **None blocking or affecting Homepage or Authentication.**
- *Expected Environmental Scope Notes (By Design):*
  - External SMTP email delivery remains outside local development scope (`EmailService` queues into the in-memory dev outbox and renders 1-click development verification/reset links on `RegisterPage`, `LoginPage`, `VerifyEmailPage`, and `ForgotPasswordPage` when `NODE_ENV !== 'production'`).
  - Patient Dashboard summary metrics (`PatientDashboardPage`) display clearly badged `[PROTOTYPE DEMO]` sample cards, while `/patient/vault` and `/api/vault/*` operate against real encrypted storage and PostgreSQL records.

---

## 7. Git Working-Tree Status

- All pre-existing modified and untracked files across Phases 2 and 3 were **100% preserved** (zero resets, checkouts, or deletions performed; no commits or pushes created).
- Modified tracked files (`git status --short`) now reflect the 28 baseline/remediated tracked files plus the newly generated audit and remediation reports in `docs/`:
  - [`docs/FYP_HOMEPAGE_AUTHENTICATION_AUDIT.md`](file:///f:/medivault%20AI/docs/FYP_HOMEPAGE_AUTHENTICATION_AUDIT.md)
  - [`docs/FYP_HOMEPAGE_AUTH_REMEDIATION_REPORT.md`](file:///f:/medivault%20AI/docs/FYP_HOMEPAGE_AUTH_REMEDIATION_REPORT.md)

---

## 8. Final Supervisor Demonstration Checklist

**Before Starting the Meeting:**
1. Confirm Docker PostgreSQL 16 is running: `docker compose up -d postgres` and `npm run db:verify`
2. Confirm dev servers are running: `npm run dev` (`http://localhost:5173` & `http://localhost:5001`)

**Step-by-Step Live Walkthrough:**
1. **Homepage (`http://localhost:5173/`):** Walk through Hero, interactive bilingual English/Nepali AI Explanation preview (`Blood Test Report` + `View All` 5-report toggle), and the 6 Core Capabilities (`4 Live Modules` + `2 Planned Modules` including Reminders and Non-Medical Hospital Companion Services).
2. **Responsive Navigation:** Resize browser to `768px` and `375px`, open the hamburger drawer to show the full-height white menu, and press `Escape` to dismiss.
3. **Registration (`/auth/register`):** Click `Sign up`, briefly show validation (e.g., invalid email or short password), then register a synthetic patient (`e.g., aarav.demo@example.com`).
4. **Email Verification:** On Step 2 (`Check Your Email`), click **`Verify Email Now (1-Click Dev)`** -> show **`Email Verified Successfully!`** -> click `Continue to Log In`.
5. **Negative & Positive Login (`/auth/login`):** Test a wrong password first (`Invalid email or password`), then sign in with the valid password -> lands on `/patient/dashboard` with personalized greeting.
6. **Session Persistence & Auth-Aware Homepage:** Press `F5` to show session persistence via `HttpOnly` cookie; click the MediVault AI logo to show `Dashboard` + `Log out` in the Homepage navbar, then click `Dashboard` to return.
7. **Logout & Access Protection:** Click `Log out` in the sidebar -> press Browser Back and manually enter `http://localhost:5173/patient/dashboard` (redirects to `/auth/login`) and `http://localhost:5001/api/vault/documents` (`401 Authentication required`).

---

## Final Decision

## **READY FOR FYP SUPERVISOR DEMONSTRATION: `YES`**
