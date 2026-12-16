# MEDIVAULT AI — SCREEN 06: IMPLEMENTATION PLAN
## Recipient Shared Documents Workspace ("Shared With Me")
### Document Version: 1.0.0 | Milestone: Phase 3 Family Sharing

---

## 1. Five-Checkpoint Implementation Roadmap

```mermaid
flowchart LR
    CP1["CP 1: Design & Architecture (Current)"] --> CP2["CP 2: Backend Services & Gateway Hardening"]
    CP2 --> CP3["CP 3: Frontend Workspace & Filter System"]
    CP3 --> CP4["CP 4: Document Details & Secure Download"]
    CP4 --> CP5["CP 5: Live E2E Verification & Release Audit"]
```

### Checkpoint Overview:

- **Checkpoint 1: Design, Architecture & Security Readiness (COMPLETED)**
  - Technical design specification (`SCREEN06_SHARED_WITH_ME_DESIGN.md`)
  - Threat model and authorization specification (`SCREEN06_SHARED_WITH_ME_SECURITY.md`)
  - API data plan and contracts (`SCREEN06_SHARED_WITH_ME_API_PLAN.md`)
  - Implementation roadmap & risk register (`SCREEN06_SHARED_WITH_ME_IMPLEMENTATION_PLAN.md`)
  - *Strict Boundary:* No production code or schema edits.

- **Checkpoint 2: Backend Services & Gateway Hardening (COMPLETED & VERIFIED)**
  - Implemented `familySharingService.getSharedDocumentsForRecipient`
  - Implemented multi-grant resolution in `verifyFamilyDocumentAccess`
  - Implemented `GET /api/v1/sharing/shared-documents` in controller and router
  - Comprehensive backend Vitest suite (20 / 20 test scenarios passing in `familySharingSharedDocuments.test.ts`)
  - Master backend regression: 123 / 123 tests passing across 9 test files
  - Zero database migration needed (existing schema fully supports this)
  - Authored `docs/SCREEN06_CHECKPOINT2_BACKEND_REPORT.md`.

- **Checkpoint 3: Frontend Shared Documents Workspace (COMPLETED & VERIFIED)**
  - Configured route `/family/shared-with-me` (with `/family/shared` alias redirect) in `App.tsx`
  - Reusable layout & header (`SharedWithMeHeader.tsx` based on 2026 Screen 05 branding)
  - Hero banner with folder/sharing glyph icon, "Shared With Me" pill, and subtitle (`SharedWithMeHero.tsx`)
  - Four summary metric cards strictly derived from server response (`SharedWithMeMetrics.tsx`)
  - Filter system: Desktop 280px sidebar (`SharedWithMeFilterSidebar.tsx`) + Mobile bottom-sheet drawer (`SharedWithMeFilterDrawer.tsx`)
  - Search toolbar with 300ms debounce, sort dropdown, and mobile filter trigger (`SharedWithMeToolbar.tsx`)
  - Stacked document cards with red PDF icon, metadata, status chips, permission chips, expiration, and transition chip (`SharedDocumentCard.tsx`)
  - Honest empty and filter-mismatch states with 1-click reset (`SharedWithMeEmptyState.tsx`)
  - Honest Checkpoint 4 scheduled guidance modal (`Checkpoint4ScheduledModal.tsx`)
  - Zero-horizontal overflow verified across all 9 viewports (320px to 1920px) via automated Puppeteer script
  - 10 evidence screenshots captured in `docs/screenshots/` and artifact directory
  - Full frontend Vitest suite (20 / 20 tests passing in `SharedWithMeWorkspace.test.tsx`)
  - Master frontend regression: 150 / 150 tests passing across 12 test files
  - Production build clean: `tsc -b && vite build` built in 18.21s (0 errors)
  - Authored `docs/SCREEN06_CHECKPOINT3_FRONTEND_REPORT.md`.

- **Checkpoint 4: Accessible Document Details Modal, Download Flow & Localization (COMPLETED & VERIFIED)**
  - Accessible Document Details modal / mobile bottom-sheet (`SharedDocumentDetailModal.tsx`) replacing `Checkpoint4ScheduledModal.tsx`
  - Live metadata revalidation via `GET /api/v1/sharing/documents/:id/metadata` with immediate stale-data clearing on `401`, `403` (`SHARING_GRANT_REVOKED`, `SHARING_GRANT_EXPIRED`), and `404` (`SHARING_DOCUMENT_UNAVAILABLE`)
  - Honest `VIEW_ONLY` disclosure and screenshot/hardware boundary notice with zero raw PDF or iframe rendering
  - Real authorized file downloads for `VIEW_AND_DOWNLOAD` grants via `GET /api/v1/sharing/documents/:id/download` with duplicate-click prevention, honest `"Download initiated"` status, and immediate `URL.revokeObjectURL` cleanup
  - WCAG 2.2 AA focus trap, focus restoration to triggering `View Details` button, and `Escape` key dismissal
  - Complete English and Nepali translations in `translations.ts` (42 new `screen06Detail*` keys)
  - 20 / 20 new frontend tests passing in `SharedDocumentDetailsDownload.test.tsx` (170 / 170 total frontend tests, 123 / 123 backend tests)
  - 9 / 9 viewports verified at 0px horizontal overflow + 9 Checkpoint 4 visual QA screenshots captured
  - Authored `docs/SCREEN06_CHECKPOINT4_DETAILS_DOWNLOAD_REPORT.md`.

- **Checkpoint 5: Live E2E Integration Suite, Multi-Grant Stress Testing & Final FYP Audit (COMPLETED & VERIFIED)**
  - Real end-to-end suite (`scripts/verify-screen06-e2e-live.ts`) executed against live PostgreSQL 16, Express, Vite, and Headless Chrome (**29 / 29 scenarios passing**, 0 failures, zero mocks for database, encryption, or auth)
  - Verified overlapping multi-grant permissions (`VIEW_ONLY` 90d + `VIEW_AND_DOWNLOAD` 7d), non-combining expiration windows, downgrade on shorter grant expiry, and full expiration
  - Verified grant revocation, source document soft-deletion, owner account deactivation (`emailVerifiedAt = null`), AES-256-GCM Verify-Before-Release tamper rejection (`500 CRYPTO_AUTH_FAILED`), and in-flight transfer socket termination (`abortActiveTransfersForGrant`)
  - Verified chained SHA-256 audit log continuity across all sharing patients
  - Visual QA across 9 responsive viewports (`320px` to `1920px`) with `0px` horizontal overflow and 17 Desktop & Mobile screenshots archived
  - Master regression: **170 / 170** frontend Vitest tests passing (13 suites) and **123 / 123** backend Vitest tests passing (9 suites)
  - Authored `docs/SCREEN06_CHECKPOINT5_FINAL_E2E_REPORT.md`.

---

## 2. Test Plan Matrix (16 Core Scenarios)

| # | Test Scenario | Expected Outcome | Verification Method |
| :---: | :--- | :--- | :--- |
| **01** | Recipient sees only authorized documents | Only documents in `FamilySharingDocumentGrant` bound to recipient are returned. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **02** | Cross-patient documents never appear | Patient B's private documents are absent even if sharing same category. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **03** | `VIEW_ONLY` download denied | Attempted download returns 403 `SHARING_PERMISSION_DENIED`. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **04** | `VIEW_AND_DOWNLOAD` works | Verified PDF byte stream delivered with `Content-Disposition: attachment`. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **05** | Expired grant denies access | Request after `expiresAt` returns 403 `SHARING_GRANT_EXPIRED`. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **06** | Revoked grant denies access | Request on revoked grant returns 403 `SHARING_GRANT_REVOKED`. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **07** | Deleted files are unavailable | Soft-deleted document returns 404 `SHARING_DOCUMENT_UNAVAILABLE`. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **08** | Multi-grant resolution | Active `VIEW_AND_DOWNLOAD` prevails over simultaneous `VIEW_ONLY`. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **09** | Filters preserve authorization | Filtering by member or category never bypasses backend scoping. | Checkpoint 3 Frontend + Checkpoint 5 E2E |
| **10** | Recipient account switching safe | Logging in as different user instantly re-scopes document list. | Checkpoint 5 Live E2E |
| **11** | Session expiration handled | Expired session cookie redirects to `/auth/login?redirect=...`. | Checkpoint 3 Frontend |
| **12** | Fresh download authorization | Download re-checks authorization in real time; does not trust list cache. | Checkpoint 2 Backend + Checkpoint 5 E2E |
| **13** | Zero clinical leak | OCR text, AI bounding boxes, and unreviewed entities not disclosed. | Checkpoint 2 Backend API inspection |
| **14** | English/Nepali translations | All UI text toggles dynamically; no missing translation keys. | Checkpoint 4 Frontend Vitest |
| **15** | Mobile layout accessible | Touch targets $\ge 44\text{px}$, 0 horizontal overflow across 5 mobile viewports. | Checkpoint 3 & 5 Visual QA |
| **16** | Regression: Screens 03–05 intact | Patient sharing wizard and invitation acceptance remain 100% operational. | Checkpoint 5 Master Regression |

---

## 3. Rollback & Safety Boundaries

1. **Database Schema Safety:**
   - Because Checkpoint 1 confirms **ZERO new database migrations** are required, there is zero risk of database schema corruption or data migration rollback.
2. **Backward Compatibility:**
   - Existing endpoints (`GET /shared-with-me`, `GET /documents/:id/metadata`, `GET /documents/:id/download`) will continue to operate without breaking existing Screen 03–05 clients.
3. **No Unfinished Viewer Stubs:**
   - No mock 3D or DICOM viewers will be introduced; document downloads will use the sanctioned attachment delivery mechanism.

