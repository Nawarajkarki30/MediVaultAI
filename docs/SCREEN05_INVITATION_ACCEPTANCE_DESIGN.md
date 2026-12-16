# MediVault AI — Screen 05: Family Invitation Acceptance
## Comprehensive UI/UX Design Specification & Visual Architecture

**Document Version:** 2.0.0  
**Status:** Approved for Implementation Readiness  
**Target Milestone:** Phase 3 — Screen 05 (Family Invitation Acceptance)  
**Author:** MediVault AI UI/UX Architecture & Healthcare Systems Team  
**Date:** November 3, 2026  

---

## 1. Executive Summary & Core Design Correction

Screen 05 represents the recipient-facing half of the MediVault AI Secure Family Document Sharing system. When a patient shares medical records via Screen 04, the recipient receives a cryptographic link. Screen 05 is the landing interface where the recipient accesses, reviews, and decides whether to accept or decline the shared documents.

### 1.1 The Critical Design Correction: 2-Screen Conditional Model

Previous early conceptual drafts and wireframe labels depicted a 3-step wizard stepper (`Step 1: Sign In / Register` -> `Step 2: Review Invitation` -> `Step 3: Accept or Decline`). **This 3-step sequential workflow has been explicitly rejected** due to unnecessary interaction complexity, cognitive friction, and poor usability for already authenticated family members.

Instead, Screen 05 is standardized into **TWO logical screens with terminal result states**:

```
                              Invitation Link Opened (/family/invitation?token=...)
                                                      │
                                                      ▼
                                   ┌─────────────────────────────────────┐
                                   │  Is recipient authenticated with    │
                                   │    the verified invited email?      │
                                   └──────────────────┬──────────────────┘
                                                      │
                            ┌─────────────────────────┴─────────────────────────┐
                            │ NO                                                │ YES
                            ▼                                                   ▼
                ┌────────────────────────┐                          ┌────────────────────────┐
                │       SCREEN A         │                          │       SCREEN B         │
                │  Authentication Gate   │                          │   Review & Respond     │
                │     (Conditional)      │                          │    (Primary Screen)    │
                └───────────┬────────────┘                          └───────────┬────────────┘
                            │                                                   │
                            │ Authenticate & verify identity                    │ Recipient reviews manifest
                            └─────────────────────────┬─────────────────────────┘ & makes immediate decision
                                                      │                                 │
                                                      │               ┌─────────────────┴─────────────────┐
                                                      │               │                                   │
                                                      ▼               ▼                                   ▼
                                              ┌──────────────┐ ┌──────────────┐                   ┌──────────────┐
                                              │   SCREEN B   │ │ ACCEPT CTA   │                   │ DECLINE CTA  │
                                              │   Review &   │ └──────┬───────┘                   └──────┬───────┘
                                              │   Respond    │        │                                  │
                                              └──────────────┘        ▼                                  ▼
                                                               ┌──────────────┐                   ┌──────────────┐
                                                               │ RESULT STATE │                   │ RESULT STATE │
                                                               │   Accepted   │                   │   Declined   │
                                                               └──────────────┘                   └──────────────┘
```

1. **SCREEN A — AUTHENTICATION (Conditional Gate)**:
   - Displayed **only** when the visitor is unauthenticated OR authenticated as a different user account.
   - Bypassed automatically when the visitor is already authenticated as the verified intended recipient.
   - Reuses the approved modern Sign In / Register wireframe (`media_1793684436776_5d404308.jpg`).
   - Strictly enforces **zero-PHI pre-auth boundary**: no patient names, medical conditions, document titles, or counts are revealed prior to authenticated identity verification.

2. **SCREEN B — REVIEW INVITATION & RESPOND (Primary Screen)**:
   - The unified core interface combining the invitation manifest with immediate decision controls (`media_1793684474601_d84e2828.jpg`).
   - Displays real invitation metadata (patient name, relationship, permission level, duration, document manifest with categories and file sizes).
   - Contains plain-language privacy disclosures regarding software boundaries.
   - Provides twin primary decision CTAs: `Accept Invitation` (primary solid blue) and `Decline Invitation` (secondary outline).
   - Eliminates redundant intermediate "Continue" buttons.

3. **TERMINAL RESULT STATES (Not Wizard Steps)**:
   - Acceptance and Decline are **not** steps; they are definitive terminal states rendered in-place or via dedicated feedback cards.

---

## 2. Design System & Visual Reference Mapping

Screen 05 adheres strictly to the approved MediVault AI 2026 Design System, matching the visual styles established in Screen 01 (Dashboard), Screen 02 (AI Explanations), Screen 03 (Family Sharing Overview), and Screen 04 (Document Sharing Wizard).

### 2.1 Design Tokens & Theme Authority

| Category | Token / Value | Application in Screen 05 |
| :--- | :--- | :--- |
| **Primary Brand Blue** | `#2563EB` (`brand-500` / `blue-600`) | Hero badge icon, primary CTA button (`Accept Invitation`), active tab selector, checkbox accents |
| **Primary Hover** | `#1D4ED8` (`blue-700`) | Primary button hover and active focus states |
| **Background Surfaces** | `#F8FAFC` (`slate-50` / `brand-bg`) | Page canvas background, subtle blue-gray tinted ambient surfaces |
| **Card Surfaces** | `#FFFFFF` (`white`) | Form containers, review manifest cards, privacy callouts |
| **Borders & Dividers** | `#E2E8F0` (`slate-200`) | Card perimeter borders, divider rules, inactive tab borders |
| **Active Border** | `#93C5FD` (`blue-300`) | Selected tab indicator, focused input field perimeters |
| **Text Primary** | `#0F172A` (`slate-900`) | Main headings, patient names, document titles |
| **Text Secondary** | `#475569` (`slate-600`) | Descriptive body text, relationship badges, file metadata |
| **Text Muted** | `#94A3B8` (`slate-400`) | Form placeholders, helper footnotes, timestamps |
| **Success Tint** | `#10B981` (`emerald-500`) | Checkmark icons, active status pills, accepted badge |
| **Destructive / Decline** | `#DC2626` (`red-600`) | `Decline Invitation` button text/border, PDF icon badges (`bg-red-500`) |
| **Corner Radius** | `rounded-2xl` (16px), `rounded-xl` (12px) | Main surface cards (16px), inner document tiles and buttons (12px) |
| **Shadows** | `shadow-sm`, `shadow-md` | Elevation for cards and dropdown menus |

### 2.2 Wireframe Feature Reuse Matrix

The implementation is mapped directly to the two approved reference wireframes:

| Visual Element | Wireframe Source | Screen 05 Implementation |
| :--- | :--- | :--- |
| **Top Navbar** | `media_1793684436776_5d404308.jpg` | MediVault AI Logo + English/Nepali Language Switcher + Dark mode toggle |
| **Hero Envelope Header** | `media_1793684436776_5d404308.jpg` | Blue illustrated envelope card with shield emblem and emerald checkmark badge |
| **Page Title & Subtitle** | `media_1793684436776_5d404308.jpg` | "Invitation to Access Health Documents" / "A family member has invited you..." |
| **Sign In / Register Tabs** | `media_1793684436776_5d404308.jpg` | Segmented radio toggle pills (Screen A only) |
| **Auth Input Fields** | `media_1793684436776_5d404308.jpg` | Email and password inputs with icon prefixes and visibility toggle |
| **Privacy Pillars Sidebar** | Both wireframes | Right sidebar: "Your Privacy & Security" with 3 benefit pillars |
| **Email Advisory Notice** | `media_1793684436776_5d404308.jpg` | Light blue callout card: "You must sign in or register with the same email..." |
| **Invitation Details Section**| `media_1793684474601_d84e2828.jpg` | Invited by (Patient Name), Access Permission badge, Access Duration pill |
| **Selected Documents Manifest**| `media_1793684474601_d84e2828.jpg`| Document list with red PDF badges, file names, category pills, and byte sizes |
| **Action Bar Controls** | `media_1793684474601_d84e2828.jpg` | `<- Back`, `Decline Invitation` (outline), `Accept Invitation ✓` (solid blue) |
| **Consent Disclaimer Alert** | `media_1793684474601_d84e2828.jpg` | "No access will be granted until you explicitly accept this invitation." |

---

## 3. Screen A — Conditional Authentication Gate

Screen A is rendered when an unauthenticated recipient clicks the invitation link or when the logged-in session does not match the invitation's intended recipient.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  + MediVault AI                                                    🌐 English ▾   🌙   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│                                      ┌─────────┐                                       │
│                                      │  ✉️ 🛡️  │                                       │
│                                      │    ✓    │                                       │
│                                      └─────────┘                                       │
│                         Invitation to Access Health Documents                          │
│        A family member has invited you to view specific health documents on MediVault. │
│                                                                                        │
│  ┌───────────────────────────────────────────────┐ ┌────────────────────────────────┐  │
│  │ Sign In or Register                           │ │ 🛡️ Your Privacy & Security     │  │
│  │ To view this invitation, please sign in to    │ │                                │  │
│  │ your MediVault AI account or create a new     │ │ 🔒 Secure & Private            │  │
│  │ account with the invited email address.       │ │    Access only documents       │  │
│  │                                               │ │    specifically shared.        │  │
│  │ ┌───────────────────────┐ ┌─────────────────┐ │ │                                │  │
│  │ │ (•) Sign In           │ │ ( ) Create      │ │ │ ⏱️ Time-Limited                │  │
│  │ │     I already have    │ │     Account     │ │ │    Access expires auto-        │  │
│  │ │     an account.       │ │     I'm new.    │ │ │    matically per settings.     │  │
│  │ └───────────────────────┘ └─────────────────┘ │ │                                │  │
│  │                                               │ │ 👤 Patient Controlled          │  │
│  │ Email Address (Invited)                       │ │    Patient can revoke access   │  │
│  │ ┌───────────────────────────────────────────┐ │ │    at any time.                │  │
│  │ │ ✉️  Enter your invited email address       │ │ │                                │  │
│  │ └───────────────────────────────────────────┘ │ │ ────────────────────────────── │  │
│  │                                               │ │ ℹ️  You must sign in or        │  │
│  │ Password                    Forgot password?  │ │     register with the same     │  │
│  │ ┌───────────────────────────────────────────┐ │ │     email address that         │  │
│  │ │ 🔒  ••••••••••••••••                    👁️ │ │ │     received the invitation.   │  │
│  │ └───────────────────────────────────────────┘ │ └────────────────────────────────┘  │
│  │                                               │                                     │
│  │ ┌───────────────────────────────────────────┐ │                                     │
│  │ │          Sign In and Continue ->          │ │                                     │
│  │ └───────────────────────────────────────────┘ │                                     │
│  └───────────────────────────────────────────────┘                                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Structural Components & UX Behavior
1. **Zero-PHI Pre-Auth Presentation**:
   - The headline and subtitle do **not** reveal the patient's name ("A family member has invited you...").
   - The document list, document count, permission level, and duration are **completely hidden** until authentication succeeds.
   - Prevents unauthorized third parties who intercept or guess a token URL from learning who is sharing records or what records exist.

2. **Segmented Tab Switcher**:
   - Two large rounded toggle options: `Sign In` (default) and `Create New Account`.
   - Clear visual selection: Active tab has blue tinted background (`bg-blue-50/50`), blue border (`border-blue-500`), and a blue radio icon with checkmark. Inactive tab has white background and subtle border.

3. **Sign In Mode**:
   - **Email Input**: Autofilled if provided via query parameters, editable by user. Input includes mail icon prefix.
   - **Password Input**: Password field with lock icon prefix, show/hide password toggle button with accessible ARIA labels.
   - **Forgot Password**: Right-aligned link redirecting to `/auth/forgot-password` with `returnUrl` preserved.
   - **Primary Action**: "Sign In and Continue ->" (`#2563EB`).

4. **Create New Account Mode**:
   - Switches the form inputs in-place without page reload:
     - Full Name input
     - Email Address input (matching invited email)
     - Password input (with strength indicator)
     - Confirm Password input
     - Terms of Service & Privacy Policy acceptance checkbox
   - **Primary Action**: "Create Account and Continue ->".

5. **Token Preservation Across Auth Flows**:
   - The token parameter `token=<rawToken>` is preserved in browser query state and local session storage (`sessionStorage.setItem('medivault_pending_invitation_token', token)`).
   - Upon successful login or registration, the auth callback automatically routes back to `/family/invitation?token=<token>`.

6. **Wrong Account State Handling**:
   - If an authenticated user accesses an invitation intended for another email, Screen A displays a non-enumerating notice:
     - "You are currently signed in as `user@example.com`. This invitation was sent to a different email address."
     - Provides an immediate **"Switch Account"** button that logs out the current session and renders the Sign In form with the target email pre-populated.

---

## 4. Screen B — Review Invitation & Respond (Primary Screen)

Once the recipient is authenticated and verified as the intended email recipient, Screen B is displayed. This is the **authoritative, single-screen decision hub**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  + MediVault AI                                                    🌐 English ▾   🌙   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│                                      ┌─────────┐                                       │
│                                      │  ✉️ 🛡️  │                                       │
│                                      │    ✓    │                                       │
│                                      └─────────┘                                       │
│                         Invitation to Access Health Documents                          │
│        A family member has invited you to view specific health documents on MediVault. │
│                                                                                        │
│  ┌───────────────────────────────────────────────┐ ┌────────────────────────────────┐  │
│  │ Review Invitation                             │ │ 🛡️ Your Privacy & Control      │  │
│  │ Review the invitation details, selected       │ │                                │  │
│  │ documents, permissions, and access duration   │ │ 🔒 Secure & Private            │  │
│  │ before making your decision.                  │ │    Access only to the          │  │
│  │                                               │ │    selected documents.         │  │
│  │ 👤 Invitation Details                         │ │                                │  │
│  │ ┌───────────────────────────────────────────┐ │ │ ⏱️ Time-Limited                │  │
│  │ │ Invited by         Suman Poudel (Patient) │ │ │    Access expires automatically│  │
│  │ │                                           │ │ │    on Dec 03, 2026.            │  │
│  │ │ Access Permission  [ View Only ]          │ │ │                                │  │
│  │ │                                           │ │ │ 👤 Patient Controlled          │  │
│  │ │ Access Duration    30 days                │ │ │    The patient can revoke      │  │
│  │ │                    (Until Dec 03, 2026)   │ │ │    access at any time.         │  │
│  │ └───────────────────────────────────────────┘ │ │ ────────────────────────────── │  │
│  │                                               │ │ ℹ️  No access will be granted  │  │
│  │ 📄 Selected Documents (3)                     │ │     until you explicitly accept │  │
│  │ ┌───────────────────────────────────────────┐ │ │     this invitation.           │  │
│  │ │ [PDF] Blood Test Report.pdf [Lab Report]  │ │ └────────────────────────────────┘  │
│  │ │       1.2 MB                              │ │                                     │
│  │ ├───────────────────────────────────────────┤ │                                     │
│  │ │ [PDF] Chest X-Ray.pdf       [Imaging]     │ │                                     │
│  │ │       2.8 MB                              │ │                                     │
│  │ ├───────────────────────────────────────────┤ │                                     │
│  │ │ [PDF] Prescription.pdf      [Prescription]│ │                                     │
│  │ │       0.6 MB                              │ │                                     │
│  │ └───────────────────────────────────────────┘ │                                     │
│  │                                               │                                     │
│  │ ┌────────┐           ┌───────────────────┐ ┌──────────────────────┐                 │
│  │ │ ← Back │           │ Decline Invitation│ │ Accept Invitation ✓  │                 │
│  │ └────────┘           └───────────────────┘ └──────────────────────┘                 │
│  └───────────────────────────────────────────────┘                                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Structural Sections of Screen B

#### 1. Header & Hero Envelope
- Consistent branding matching Screen A.
- Reassuring visual continuity with the blue envelope and verified badge.

#### 2. Left Main Card: Invitation Review & Actions
- **Section Heading**: "Review Invitation" with clear explanatory subtitle.
- **Invitation Details Group**:
  - **Invited by**: Displays the patient's full name and kinship indicator (e.g., `Suman Poudel (Patient)`).
  - **Access Permission**: Badge indicating exact permission:
    - `View Only`: Blue-tinted badge (`bg-blue-50 text-blue-700 border-blue-200`) with Eye icon. Explanatory footnote: "Allows reading report contents in-browser; raw file download is disabled."
    - `View & Download`: Indigo-tinted badge (`bg-indigo-50 text-indigo-700 border-indigo-200`) with Download icon. Explanatory footnote: "Allows reading report contents and downloading decrypted attachment files."
  - **Access Duration**: Calendar icon, number of days (e.g. `30 days`), and calculated calendar expiration date (e.g. `(Until Dec 03, 2026)`).
  - **Personal Note (Optional)**: If the patient included an invitation note, it is displayed in a subtle quote box with a lock icon.

- **Selected Documents Manifest**:
  - Document count header: "Selected Documents (3)".
  - Clean list of individual document cards:
    - **Format Badge**: Red rectangular `PDF` badge.
    - **Document Title**: File name or clinical title (e.g., `Blood Test Report.pdf`).
    - **Clinical Category**: Pill badge identifying category (`Lab Report` in blue, `Imaging` in purple, `Prescription` in orange, `Other` in slate).
    - **File Size**: Human-readable size (`1.2 MB`, `2.8 MB`, etc.).

- **Plain-Language Legal & Privacy Disclosure**:
  - Prominent alert container before the buttons:
    > **Access Terms & Privacy Boundary Disclosures:**  
    > • The patient retains complete ownership and may revoke access at any time.  
    > • Revocation immediately terminates access to new documents, but previously downloaded offline files cannot be recalled.  
    > • View Only mode restricts file downloads within MediVault AI, but cannot prevent hardware-level photography or operating system screenshots.

- **Action Controls Bar**:
  - Left: `← Return to Home` or `Dashboard`.
  - Right:
    - **Decline Invitation Button**: Secondary button, subtle border, red hover text (`border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-300`).
    - **Accept Invitation Button**: High-prominence primary blue button (`bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm`), featuring a white checkmark icon (`✓`).

#### 3. Right Sidebar: Privacy & Governance Pillars
- Main card: "Your Privacy & Control" with Shield Check icon.
- Three concise privacy pillars:
  1. **Secure & Private**: Access is strictly scoped to the documents listed on the left; no other records or vault files are visible.
  2. **Time-Limited**: Access terminates automatically on the stated expiration date without requiring manual renewal.
  3. **Patient Controlled**: The patient can modify permissions or terminate access at any time from their Family Sharing dashboard.
- Info callout box at bottom: "No access will be granted until you explicitly accept this invitation."

---

## 5. Result States & Feedback Messaging

Screen 05 handles all outcomes with distinct result states. None of these result states constitute a separate wizard step; they are terminal state views rendered inside the central container.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              Terminal State Manifest                                   │
├──────────────────────────┬─────────────────────────────────────────────────────────────┤
│ State                    │ Visual Presentation & User Actions                          │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 1. Acceptance Success    │ Emerald checkmark circle, celebration heading:             │
│                          │ "Invitation Accepted Successfully!"                         │
│                          │ Displays granted permission, access duration, and document  │
│                          │ count. Shows primary button: "View Shared Documents ->" or  │
│                          │ "Go to Dashboard".                                          │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 2. Invitation Declined   │ Neutral slate shield icon with slash. Heading:             │
│                          │ "Invitation Declined"                                       │
│                          │ Explains: "You have declined access to these documents.     │
│                          │ No access has been granted and the patient has been         │
│                          │ notified." Button: "Return to Home".                        │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 3. Invitation Expired    │ Amber clock icon. Heading: "Invitation Link Expired"        │
│                          │ Explains: "This invitation link was valid for 7 days and    │
│                          │ has expired. Please contact the patient to request a new    │
│                          │ invitation." Button: "Return to Home".                      │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 4. Invitation Cancelled  │ Gray file-x icon. Heading: "Invitation No Longer Valid"     │
│                          │ Explains: "The patient has cancelled this invitation.       │
│                          │ No documents can be accessed with this link."               │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 5. Already Accepted      │ Blue checkmark icon. Heading: "Already Accepted"            │
│                          │ Explains: "This invitation was already accepted by your     │
│                          │ account. You can view your shared documents in your         │
│                          │ dashboard." Button: "Go to Shared Documents".               │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 6. Wrong Account         │ Warning amber user-x icon. Heading: "Account Mismatch"      │
│                          │ Explains: "You are logged in as user@domain.com, but this   │
│                          │ invitation was sent to a different email address."          │
│                          │ Buttons: "Switch Account" (logs out) / "Go to Dashboard".   │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ 7. Invalid Token         │ Red alert-triangle icon. Heading: "Invalid Invitation Link" │
│                          │ Explains: "This invitation link is invalid or malformed.    │
│                          │ Please verify the link from your email."                    │
└──────────────────────────┴─────────────────────────────────────────────────────────────┘
```

---

## 6. Multi-Viewport Responsive Layout Specifications

Screen 05 must render cleanly without clipping, overflow, or truncated actions across all target viewports.

### 6.1 Viewport Breakpoint Behavior

| Viewport Width | Device Target | Layout Structure | Spacing & Adjustments |
| :--- | :--- | :--- | :--- |
| **320px** | Ultra-compact Mobile | Single-column stacked; sticky bottom action bar; hero badge scaled to 48px; document names wrap cleanly. | Padding: `p-3`; Buttons: full width stacked (`Accept` top, `Decline` bottom). |
| **375px** | iPhone SE / Standard | Single-column stacked; cards have `p-4`; full touch targets (minimum 44x44px). | Font size `text-sm` for helper footnotes; actions stacked full width. |
| **390px** | iPhone 14/15/16 Pro | Matches wireframe mobile panel (`media_1793684436776_5d404308.jpg`); clean spacing, clear document tiles. | Full-width buttons with 8px vertical gap. |
| **440px** | Large Mobile (Pixel Pro) | Single column with generous margins; document pills wrap inline without horizontal scroll. | Container `max-w-md mx-auto`. |
| **768px** | Tablet Portrait (iPad) | Single wide column with centered container; buttons render side-by-side on bottom action bar. | Container `max-w-xl mx-auto`. Action buttons side-by-side. |
| **1024px** | Laptop / Tablet Landscape | Two-column grid (`grid-cols-12`): Left column 7 cols (`col-span-7`), Right sidebar 5 cols (`col-span-5`). | Desktop layout activates. Actions positioned bottom right of main card. |
| **1440px** | Standard Desktop Display | Matches wireframe desktop panel (`media_1793684474601_d84e2828.jpg`); 8 cols left / 4 cols right sidebar. | Container `max-w-6xl mx-auto py-12`. |
| **1920px** | Full HD Desktop Monitor | Centered layout with max container width (`max-w-6xl`); elegant margins and crisp typography. | Zero stretched inputs; consistent visual density. |

---

## 7. Component Reuse Plan

Screen 05 maximizes code reuse by leveraging MediVault AI's existing component ecosystem:

| Target Element | Existing Reusable Component / Asset | Customization / Extension |
| :--- | :--- | :--- |
| **Logo & Brand Bar** | `frontend/src/components/common/Logo.tsx` | Standard brand display with blue cross shield |
| **Navbar Header** | `frontend/src/components/layout/Navbar.tsx` | Simplified unauthenticated/authenticated header |
| **Primary Buttons** | `frontend/src/components/common/Button.tsx` | Variants: `primary` (blue), `outline` (decline), `secondary` |
| **Form Inputs** | `frontend/src/components/auth/AuthLayout.tsx` styles | Email/Password fields with icon adornments |
| **Document Badges** | `frontend/src/components/vault/DocumentCategoryBadge.tsx` | Renders `Lab Report`, `Imaging`, `Prescription` pills |
| **Icons Library** | `lucide-react` | `Shield`, `Lock`, `Clock`, `User`, `CheckCircle2`, `FileText`, `Mail`, `Eye`, `EyeOff`, `AlertCircle`, `XCircle`, `Calendar`, `ChevronRight` |
| **Localization** | `frontend/src/contexts/LanguageContext.tsx` | English (`en`) and Nepali (`ne`) string translations |
| **Auth Session** | `frontend/src/contexts/AuthContext.tsx` | `login`, `register`, `user`, `isAuthenticated` integration |

---

## 8. Accessibility Requirements (WCAG 2.2 AA)

1. **Color Contrast**:
   - All body text (`#0F172A`, `#475569`) achieves at least **4.5:1** contrast ratio against `#FFFFFF` and `#F8FAFC`.
   - Primary blue CTA button (`#2563EB`) with white text achieves **4.68:1** contrast ratio.
   - Secondary outline button text achieves at least **4.5:1** contrast against card surface.

2. **Keyboard Navigation & Focus Management**:
   - Tab sequence is strictly logical: Top navbar -> Sign In/Register tabs -> Form fields -> Action buttons -> Right sidebar info links.
   - All focusable elements have a high-visibility focus ring: `focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2`.
   - In Screen B, focus lands automatically on the main card container (`tabIndex={-1}`) when the page mounts.

3. **Touch Targets & Hit Areas**:
   - All interactive controls (buttons, checkboxes, tab pills, eye toggle) have a minimum touch target size of **44 × 44 pixels** on mobile viewports.

4. **ARIA & Screen Readers**:
   - Tab selector uses `role="tablist"` with `role="tab"`, `aria-selected="true|false"`, and `aria-controls`.
   - Password toggle button has dynamic `aria-label="Show password"` / `aria-label="Hide password"`.
   - Document manifest list uses semantic `<ul role="list">` and `<li role="listitem">`.
   - Status notices and alerts use `role="status"` or `role="alert"` for real-time assistive technology announcements.

---

## 9. Localization Plan (English & Nepali)

All UI strings are prepared with dual-language support:

| String Key | English (en) | Nepali (ne) |
| :--- | :--- | :--- |
| `screen05.title` | Invitation to Access Health Documents | स्वास्थ्य कागजातहरू पहुँच गर्न निमन्त्रणा |
| `screen05.subtitle` | A family member has invited you to view specific health documents on MediVault AI. | एक परिवार सदस्यले तपाईंलाई MediVault AI मा विशिष्ट स्वास्थ्य कागजातहरू हेर्न आमन्त्रित गर्नुभएको छ। |
| `screen05.auth.signInTab` | Sign In | साइन इन गर्नुहोस् |
| `screen05.auth.registerTab` | Create New Account | नयाँ खाता खोल्नुहोस् |
| `screen05.auth.invitedEmail` | Email Address (Invited) | इमेल ठेगाना (आमन्त्रित) |
| `screen05.review.heading` | Review Invitation | निमन्त्रणा समीक्षा गर्नुहोस् |
| `screen05.review.invitedBy` | Invited by | आमन्त्रक |
| `screen05.review.permission` | Access Permission | पहुँच अनुमति |
| `screen05.review.duration` | Access Duration | पहुँच अवधि |
| `screen05.review.viewOnly` | View Only | हेर्न मात्र |
| `screen05.review.viewDownload` | View & Download | हेर्न र डाउनलोड गर्न |
| `screen05.review.documents` | Selected Documents | चयन गरिएका कागजातहरू |
| `screen05.actions.accept` | Accept Invitation | निमन्त्रणा स्वीकार गर्नुहोस् |
| `screen05.actions.decline` | Decline Invitation | निमन्त्रणा अस्वीकार गर्नुहोस् |
| `screen05.privacy.secureTitle` | Secure & Private | सुरक्षित र निजी |
| `screen05.privacy.secureDesc` | Access only the documents specifically shared with you. | तपाईंलाई विशेष रूपमा साझा गरिएका कागजातहरू मात्र पहुँच गर्नुहोस्। |
| `screen05.disclaimer.noAccess` | No access will be granted until you explicitly accept this invitation. | तपाईंले यो निमन्त्रणा स्पष्ट रूपमा स्वीकार नगरेसम्म कुनै पहुँच प्रदान गरिने छैन। |

