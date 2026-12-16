# MEDIVAULT AI — SCREEN 06: DESIGN SPECIFICATION
## Recipient Shared Documents Workspace ("Shared With Me")
### Document Version: 1.0.0 | Milestone: Phase 3 (Caregiver & Family Sharing)

---

## 1. Executive Overview & Purpose

Screen 06 provides an authenticated, scoped, and patient-governed workspace for recipients (family members or caregivers) to view, organize, and access medical records that patients have explicitly shared with them.

### Core Objectives:
1. **Privacy-Constrained Visibility:** The recipient sees **ONLY** the specific documents authorized by active or historical grants. Under no circumstances is the patient's full health vault exposed.
2. **Dual-Permission Awareness:** Explicitly distinguishes between `VIEW_ONLY` (safe metadata, summaries, no file download) and `VIEW_AND_DOWNLOAD` (authorized original PDF attachment download).
3. **Multi-Grant Transparency:** Clearly informs the recipient which patient shared each document, under what permission, and when access expires.
4. **Design Continuity:** Reuses the verified 2026 MediVault AI visual design language established in Screens 01–05: Primary Blue (`#2563EB`), neutral slate borders, white cards, subtle blue-gray backgrounds, and high-contrast accessible typography.
5. **Multi-Platform Responsiveness:** Flawless operation across 9 standard viewports (320px to 1920px) with zero horizontal overflow.

---

## 2. Route & Navigation Architecture

### Route Convention:
- **Canonical Route:** `/family/shared-with-me`
- **Aliases / Redirects:** `/family/shared`, `/patient/shared-with-me` (redirects to `/family/shared-with-me`)
- **Route Guard:** `ProtectedRoute` requiring active session authentication and verified email (`emailVerified === true`).
- **User Role:** Any authenticated user with verified credentials who has accepted a family sharing invitation. No separate user role is required; authorization is purely relationship- and grant-based.

### Navigation Integration:
- **From Screen 05 (Invitation Acceptance):** [`InvitationAcceptedState.tsx`](file:///f:/medivault%20AI/frontend/src/components/family/invitation/InvitationAcceptedState.tsx) CTA button "Go to Shared Workspace" links directly to `/family/shared-with-me`.
- **From Dashboard Header:** Recipient profile dropdown menu contains a dedicated "Shared With Me" navigation item with an active shared document count badge.
- **From Dashboard Sidebar:** When in family/caregiver context, "Shared With Me" is accessible as a primary tab or sub-item under Family Sharing.

---

## 3. Desktop Wireframe & Layout Specification (1440px / 1920px)

```
+---------------------------------------------------------------------------------------------------------+
| [Logo] MediVault AI                                         [Globe EN v]  (Theme)  [Avatar RP Rita Poudel v]|
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   +----+  [Shared With Me]                                                                              |
|   | 📁 |  Health Documents Shared With You                                                              |
|   +----+  Documents your family members have shared with you for a limited time.                        |
|                                                                                                         |
|   +-------------------+  +-------------------+  +-------------------+  +-------------------+            |
|   | 📄 8              |  | 👥 2              |  | 🛡️ 2               |  | 📅 24 days        |            |
|   | Shared Documents  |  | Sharing Members   |  | Access Types      |  | Earliest Expiry   |            |
|   +-------------------+  +-------------------+  +-------------------+  +-------------------+            |
|                                                                                                         |
|   +---------------------+  +--------------------------------------------------------------------------+ |
|   | FILTERS             |  | Shared Documents (8)           [Q Search documents...]   [Sort: Newest v] | |
|   |                     |  +--------------------------------------------------------------------------+ |
|   | Sharing Member      |  | [PDF] CBC Lab Report               • Active  🛡️ View Only    [View Details >]| |
|   | [x] Suman Poudel (5)|  |       Lab Report • 1.2 MB • Shared by Suman Poudel       📅 In 24 days   | |
|   | [ ] Asha Poudel (3) |  +--------------------------------------------------------------------------+ |
|   |                     |  | [PDF] Chest X-Ray (PA View)        • Active  📥 View & Download [Details >]| |
|   | Access Permission   |  |       Imaging • 2.8 MB • Shared by Suman Poudel          📅 In 24 days   | |
|   | [ ] View Only (5)   |  +--------------------------------------------------------------------------+ |
|   | [ ] View & Down (3) |  | [PDF] Diabetes Prescription        • Active  🛡️ View Only    [View Details >]| |
|   |                     |  |       Prescription • 0.9 MB • Shared by Asha Poudel      📅 In 18 days   | |
|   | Access Status       |  +--------------------------------------------------------------------------+ |
|   | [x] Active (8)      |  | [PDF] Discharge Summary            • Active  📥 View & Download [Details >]| |
|   | [ ] Expired (0)     |  |       Discharge Summary • 1.5 MB • Shared by Suman Poudel📅 In 24 days   | |
|   | [ ] Revoked (0)     |  +--------------------------------------------------------------------------+ |
|   |                     |                                                                               |
|   | Document Category   |                                                                               |
|   | [ ] Lab Report (3)  |                                                                               |
|   | [ ] Imaging (2)     |                                                                               |
|   | [ ] Prescription (2)|                                                                               |
|   | [ ] Discharge (1)   |                                                                               |
|   |                     |                                                                               |
|   | [C] Clear Filters   |                                                                               |
|   +---------------------+                                                                               |
+---------------------------------------------------------------------------------------------------------+
```

### Component Details:
1. **Header:**
   - MediVault AI brand badge with primary `#2563EB` accent.
   - Language Selector (English / Nepali toggle with persistent memory).
   - Theme toggle (light/dark mode indicator).
   - Recipient Profile Menu (`Rita Poudel`, avatar initials `RP`, logout, settings).
2. **Hero Introduction:**
   - Soft gradient container (`bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50`).
   - Deep blue folder badge with group silhouette.
   - Pill badge: `Shared With Me` (`bg-blue-100 text-blue-800 font-bold`).
   - Title: `Health Documents Shared With You` (Navy-950 font-bold tracking-tight).
   - Subtitle: `Documents your family members have shared with you for a limited time.`
3. **Summary Metric Cards (4-column grid on desktop):**
   - **Card 1 (Shared Documents):** FileText icon, total count of accessible documents.
   - **Card 2 (Sharing Members):** Users icon, count of unique family members granting access.
   - **Card 3 (Access Types):** Shield icon, breakdown of active permission types (`View Only`, `View & Download`).
   - **Card 4 (Earliest Expiry):** Calendar icon, days until the nearest grant expires (with explicit tooltip clarifying this applies to the earliest expiring grant, not all documents).
4. **Left Filter Sidebar (Desktop, 280px width):**
   - **Sharing Member Filter:** Multi-select checkboxes listing each patient and document count.
   - **Access Permission Filter:** Multi-select checkboxes for `View Only` and `View & Download`.
   - **Access Status Filter:** Checkboxes for `Active`, `Expired`, `Revoked`.
   - **Document Category Filter:** Categorized counts (`Lab Report`, `Imaging`, `Prescription`, `Discharge Summary`, `Other`).
   - **Clear Filters Button:** Resets all selections to default (`Active` only, all members, all categories).
5. **Main Document Section:**
   - **Header & Search/Sort Bar:** Total matching documents counter, debounced search bar (`Ctrl+K` shortcut), and sorting dropdown (`Newest`, `Oldest`, `Title A-Z`, `Earliest Expiration`).
   - **Document Cards:**
     - Left: Red PDF icon thumbnail.
     - Center: Document title (clickable to open Details), subtitle (`Category • File Size • Shared by Patient Name`).
     - Right: Badges for Status (`Active` emerald, `Expired` amber, `Revoked` rose), Permission Badge (`View Only` blue shield, `View & Download` indigo download icon), Expiration indicator (`Expires in X days`).
     - Action: `View Details >` button opening the accessible detail modal.

---

## 4. Mobile Wireframe & Layout Specification (320px – 440px)

```
+-----------------------------------+
| [Logo] MediVault AI   [EN v]  [≡] |
+-----------------------------------+
|                                   |
|                📁                 |
|          [Shared With Me]         |
|     Health Documents Shared       |
|            With You               |
|  Documents your family members    |
|  have shared for a limited time.  |
|                                   |
|   +---------------+---------------+
|   | 📄 8 Docs     | 👥 2 Members  |
|   +---------------+---------------+
|   | 🛡️ 2 Types    | 📅 24d Expiry |
|   +---------------+---------------+
|                                   |
|   +-----------------------------+ |
|   |     🔍 Filters (Active: 1)  | |
|   +-----------------------------+ |
|                                   |
|   Shared Documents (8)            |
|                                   |
|   +-----------------------------+ |
|   | [PDF] CBC Lab Report        | |
|   |       Lab Report • 1.2 MB   | |
|   |       • Active   🛡️ View Only| |
|   |       📅 Expires in 24 days | |
|   |                             | |
|   |               [View Details]| |
|   +-----------------------------+ |
|   | [PDF] Chest X-Ray (PA View) | |
|   |       Imaging • 2.8 MB      | |
|   |       • Active   📥 View & DL| |
|   |       📅 Expires in 24 days | |
|   |                             | |
|   |               [View Details]| |
|   +-----------------------------+ |
+-----------------------------------+
```

### Mobile Optimizations:
- **Header:** Sticky compact header with logo, language selector, and hamburger drawer.
- **Metrics Grid:** 2x2 compact grid for mobile viewports ($<768\text{px}$) with reduced padding.
- **Filter Toggle Button:** Replaces sidebar with a prominent filter trigger button (`min-h-[44px]`) displaying active filter count. Clicking opens a bottom sheet / drawer with touch-friendly checkboxes.
- **Stacked Cards:** Metadata badges wrap cleanly without horizontal overflow. All touch targets $\ge 44\text{px}$.
- **Zero Horizontal Scroll:** Explicit viewport verification across 320px, 375px, 390px, 430px, and 440px.

---

## 5. Document Details Modal Interaction (Screen 06 Detail View)

When a recipient clicks `View Details >`:
An accessible modal opens (`role="dialog"`, `aria-labelledby="doc-details-title"`) displaying:

1. **Header:** Document Title, Category Badge, and Status Badge.
2. **Provenance & Sharing Context:**
   - Shared By: Patient Full Name (`Suman Poudel`).
   - Relationship: (e.g., `Brother`, `Parent`, `Spouse`).
   - Initial Share Date: Formatted localized date.
   - Access Expiration: Localized date and days remaining countdown.
   - Authorizing Grant ID: Masked grant identifier for audit reference.
3. **Document File Metadata:**
   - Original File Name (`CBC_Report_20261103.pdf`).
   - File Size (`1.2 MB`).
   - MIME Type (`application/pdf`).
   - SHA-256 Checksum: Truncated cryptographic hash verifying storage integrity.
4. **Permission & Clinical Boundary Notice:**
   - If `VIEW_ONLY`: Prominent informational callout explaining that the patient has shared this record under `View Only` restrictions. Download is disabled.
   - If `VIEW_AND_DOWNLOAD`: Green checkmark callout stating that download of the verified original file is authorized.
   - Honest Clinical Viewer Limitation: Explains that interactive clinical DICOM/3D viewing and AI extraction analysis are retained in the patient's private vault and not exposed over standard family sharing.
5. **Action Controls:**
   - `Download Original` CTA: Only rendered / active when `canDownload === true`. Triggers verified attachment stream.
   - `Close` Button: Returns focus to triggering list item.

---

## 6. Visual Design System & Tokens

| Token | Hex / Class | Purpose |
| :--- | :--- | :--- |
| **Primary Blue** | `#2563EB` (`bg-brand-500`, `text-brand-500`) | Key CTAs, primary active states, branding |
| **Deep Navy** | `#0B192C` (`text-navy-950`) | Primary headings, titles, high-contrast text |
| **Background** | `#F8FAFC` (`bg-slate-50`) | App workspace background |
| **Surface** | `#FFFFFF` (`bg-white`) | Cards, sidebar, modal dialogs |
| **Borders** | `#E2E8F0` (`border-slate-200`) | Subtle structural dividers |
| **Status Active** | `#059669` (`bg-emerald-50`, `text-emerald-700`) | Active grant badge |
| **Status Expired** | `#D97706` (`bg-amber-50`, `text-amber-700`) | Expired grant badge |
| **Status Revoked** | `#DC2626` (`bg-rose-50`, `text-rose-700`) | Revoked grant badge |
| **Permission View Only** | `#2563EB` (`bg-blue-50`, `text-blue-700`) | View Only badge |
| **Permission Download** | `#7C3AED` (`bg-purple-50`, `text-purple-700`) | View & Download badge |

