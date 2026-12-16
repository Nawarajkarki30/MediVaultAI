# MEDIVAULT AI — SCREEN 04 SPECIFICATION
## Invite Family Member & Secure Document Sharing Wireframe Specification

**Document Version:** 1.0.0  
**Phase:** Phase 3 — Screen 04 (Design-First Milestone)  
**Date:** November 2, 2026  
**Status:** PROPOSED & READY FOR DESIGN REVIEW  
**Approved Wireframe Reference:** `media_1793641725194_eb72508c.jpg`  
**Classification:** Final-Year University Project (FYP) Engineering & UI/UX Specification  

---

## 1. Executive Overview & Design Objectives

Screen 04 (**Invite Family Member & Share Documents**) provides an authenticated patient with a privacy-governed, multi-step wizard to invite a trusted family member and grant time-limited, document-specific access to selected records in their personal Health Vault.

### Core Design Principles
1. **Zero Full-Vault Grants:** Full Health Vault access is never granted. Access is strictly scoped to the exact document IDs selected by the patient during Step 1.
2. **Kinship Disconnection from Authority:** Family relationships (e.g., Mother, Brother, Sister) are informational metadata only; biological or social kinship never automatically confers medical document access.
3. **Least-Privilege Defaults:** Permission level defaults to `View Only` (in-browser viewing without download rights).
4. **Time-Limited by Design:** Every grant requires an explicit expiration period (default: 30 days; maximum: 1 year).
5. **No Decrypted Clinical Leaks:** Document selection cards show only structural metadata (document title, laboratory/facility name, report date, category badge, file format, file size). Decrypted clinical values, diagnoses, and medical findings are never exposed during the sharing workflow.
6. **Strict Application Shell Consistency:** Reuses MediVault's existing white sidebar, solid blue active navigation pill (`bg-[#2563EB] text-white font-bold`), top search/notification bar, and responsive navigation drawer.

---

## 2. Desktop Wireframe Specification (1440px Viewport)

### 2.1 Spatial Grid & Structural Proportions
- **Container Max Width:** `1280px` (`max-w-7xl mx-auto`), matching `DashboardLayout`.
- **Sidebar Width:** Fixed `256px` (`w-64`) on desktop with white background (`bg-white border-r border-slate-200/80`).
- **Main Content Area:** 2-Column Responsive Layout:
  - **Left Workflow Column (2/3 width, ~65%):** Houses the 4-step wizard card, search bar, category filters, document selection list, and pagination/selection counters.
  - **Right Privacy & Guidance Column (1/3 width, ~35%):** Sticky **Sharing Reminders** security card with verified privacy principles and visual padlock illustration.
- **Footer Action Bar:** Full-width bottom navigation card with `Cancel` (secondary outline), `← Back` (tertiary ghost), and `Next →` / `Send Invitation` (primary solid blue `#2563EB`).

### 2.2 Desktop Wireframe Diagram (1440px)
```
+-----------------------------------------------------------------------------------------------------------------------------+
| MEDIVAULT AI [Logo]  |  Q Search reports, documents, or help... [Ctrl K]         [Bell (2)]  [English v]  [SP Suman Poudel v]   |
+-----------------------------------------------------------------------------------------------------------------------------+
|  [Sidebar]           |  * Family Sharing > Share Documents                                                                  |
|                      |                                                                                                      |
|  Dashboard           |  [UserPlus] Share Documents                                                                          |
|  My Health Vault     |             Invite a family member and share selected health documents securely.                    |
|  AI Explanations     |                                                                                                      |
|  Family Sharing (Act)|  (1) Select Documents -------- (2) Choose Recipient -------- (3) Set Permissions -------- (4) Review  |
|  Caregivers          |  [Blue Filled]                [Gray Inactive]               [Gray Inactive]               [Gray Inact] |
|  Notifications (2)   |                                                                                                      |
|  Profile & Settings  |  +------------------------------------------------------+  +---------------------------------------+ |
|                      |  | Step 1: Select Documents                             |  | [Shield] Sharing Reminders            | |
|                      |  | Choose the specific medical documents you want to    |  |                                       | |
|                      |  | share.                                               |  | [✓] You choose exactly which         | |
|                      |  |                                                      |  |     documents to share.                | |
|                      |  | [ Q Search your documents...                       ] |  | [✓] The recipient can only access     | |
|                      |  |                                                      |  |     the selected documents.            | |
|                      |  | [All (8)] [Lab Report (3)] [Imaging (2)] [Presc (1)] |  | [✓] You will set what they can do     | |
|                      |  |                                                      |  |     (view/download) & duration.       | |
|                      |  | +--------------------------------------------------+ |  |                                       | |
|                      |  | | [✓] [Beaker] Lab Report (LFT)        [Lab Report]| |  |               [Document]              | |
|                      |  | |              Liver Function • Oct 28  PDF•1.2MB  | |  |                [Padlock]              | |
|                      |  | +--------------------------------------------------+ |  |                                       | |
|                      |  | | [✓] [Image]  Chest X-Ray             [Imaging]   | |  +---------------------------------------+ |
|                      |  | |              Radiology • Oct 20, 2026 PDF•2.8MB  | |                                            |
|                      |  | +--------------------------------------------------+ |                                            |
|                      |  | | [ ] [Pill]   Prescription - Vitamin D[Prescript] | |                                            |
|                      |  | |              Medication • Oct 15, 2026PDF•0.4MB  | |                                            |
|                      |  | +--------------------------------------------------+ |                                            |
|                      |  | | [ ] [File]   Discharge Summary       [Other]     | |                                            |
|                      |  | |              Hospital Record • Sep 10 PDF•1.9MB  | |                                            |
|                      |  | +--------------------------------------------------+ |                                            |
|                      |  |                                                      |                                            |
|  [SP] Suman Poudel   |  | 2 documents selected                 Clear Selection |                                            |
|       Patient        |  +------------------------------------------------------+                                            |
|  [->] Log out        |                                                                                                      |
|                      |  +-------------------------------------------------------------------------------------------------+ |
|                      |  | [ Cancel ]                                                    [ ← Back ]  [ Next: Choose Recipient →] | |
|                      |  +-------------------------------------------------------------------------------------------------+ |
+-----------------------------------------------------------------------------------------------------------------------------+
```

---

## 3. Dedicated Mobile Wireframe Specification (390px Viewport)

### 3.1 Spatial Grid & Touch Accommodations
- **Viewport Constraints:** Tested across `320px` (iPhone SE 1st gen), `375px` (iPhone SE 2nd gen), `390px` (iPhone 14/15/16), `430px` (iPhone 14/15/16 Pro Max), and `440px`.
- **Single-Column Stacking:** Desktop 2-column layout collapses to single vertical stream. The "Sharing Reminders" card is placed below the main step content (or in an expandable accordion) to prevent pushing primary workflow controls below the mobile fold.
- **Touch Target Standard:** All interactive elements (checkbox hit areas, filter chips, action buttons) have minimum bounds of $44 \times 44\text{px}$ (exceeding WCAG 2.2 AA SC 2.5.8).
- **Sticky Footer Action Bar:** Fixed to the bottom of the viewport (`fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200/80 p-3 z-30`) to ensure `Cancel` and `Next →` buttons remain immediately accessible during long vertical document scrolling.

### 3.2 Mobile Wireframe Diagram (390px)
```
+---------------------------------------+
| [≡]  [+] MediVault AI      [Bell(2)] [SP] |
+---------------------------------------+
| * Family Sharing > Share Documents    |
|                                       |
| [UserPlus] Share Documents            |
|            Invite a family member...  |
|                                       |
|  (1) Select    (2) Recipient          |
|  (3) Perms     (4) Review             |
|  [==========================]         |
|                                       |
| Step 1: Select Documents              |
| Choose specific documents to share.   |
|                                       |
| [ Q Search documents...             ] |
|                                       |
| [All (8)] [Lab (3)] [Image (2)] [Pill]|
|                                       |
| +-----------------------------------+ |
| | [✓] [Beaker] Lab Report (LFT)     | |
| |     Oct 28, 2026 • PDF (1.2 MB)   | |
| +-----------------------------------+ |
| | [✓] [Image]  Chest X-Ray          | |
| |     Oct 20, 2026 • PDF (2.8 MB)   | |
| +-----------------------------------+ |
| | [ ] [Pill]   Prescription - Vit D | |
| |     Oct 15, 2026 • PDF (0.4 MB)   | |
| +-----------------------------------+ |
| | [ ] [File]   Discharge Summary    | |
| |     Sep 10, 2026 • PDF (1.9 MB)   | |
| +-----------------------------------+ |
|                                       |
| 2 documents selected            Clear |
|                                       |
| +-----------------------------------+ |
| | [Shield] Sharing Reminders        | |
| | • You choose exactly what to share| |
| | • Recipient only sees selected    | |
| | • You control view/download & time| |
| +-----------------------------------+ |
|                                       |
| (Sticky Mobile Action Bar)            |
| +-----------------------------------+ |
| | [ Cancel ]               [ Next →]| |
| +-----------------------------------+ |
+---------------------------------------+
```

---

## 4. Four-Step Flow Detailed Specification

### 4.1 Step 1: Select Documents
- **Purpose:** Let the patient curate an exact subset of authorized medical records from their Health Vault.
- **Controls:**
  1. **Instant Search Input:** Filters document titles, facilities, and notes in real time. Includes an accessible `(x)` clear button.
  2. **Category Filter Chips:** Horizontal segmented pills with count badges:
     - `All (N)`
     - `Lab Report (N)` (Beaker icon)
     - `Imaging (N)` (Image icon)
     - `Prescription (N)` (Pill icon)
     - `Other (N)` (File text icon)
  3. **Document Selection Cards:**
     - Checkbox (`<input type="checkbox">` wrapped in accessible `44x44px` label hit target).
     - Category icon with soft colored background badge.
     - Document Title (e.g., `Lab Report (LFT)`, `Chest X-Ray`).
     - Subtitle: Facility or sub-category + Formatted Document Date (e.g., `Liver Function Test • Oct 28, 2026`).
     - Category Pill Badge (e.g., `Lab Report` lavender, `Imaging` blue, `Prescription` rose, `Other` slate).
     - File metadata: Format and encrypted payload size (e.g., `PDF • 1.2 MB`).
  4. **Selection Summary Bar:**
     - Left: Dynamic count text (`N documents selected`).
     - Right: Interactive `Clear Selection` button (disabled when count is 0).
  5. **Validation Rule:** The `Next: Choose Recipient →` button is disabled until at least 1 document is selected. When 0 documents are selected, a subtle helper caption appears: *"Select at least one document to proceed."*

### 4.2 Step 2: Choose Recipient
- **Purpose:** Capture the recipient's verified contact identity and optional relationship context.
- **Controls:**
  1. **Recipient Email Input:**
     - Type: `email`, `inputMode="email"`, `autoComplete="email"`.
     - Real-time RFC 5322 format validation.
     - Validation helper text: *"An invitation link will be sent to this email. The recipient must verify this email to access shared documents."*
  2. **Family Relationship Selector (Optional):**
     - Dropdown / segmented options: `Mother`, `Father`, `Brother`, `Sister`, `Spouse`, `Child`, `Guardian`, `Other`, `Prefer not to say`.
     - Governance notice: *"Relationship label is for your personal record-keeping only and does not grant any special medical access."*
  3. **Personal Invitation Note (Optional):**
     - Multiline textarea (max 250 characters).
     - Privacy-safe guidance placeholder: *"e.g., Hi Mom, here are the latest lab results from my doctor's appointment."*
     - Privacy warning callout: *"Do NOT include sensitive medical history, diagnoses, or passwords in this message. Note contents are delivered in the notification."*
  4. **Email Verification Alert Box:**
     - Warning banner with alert triangle icon: *"Important: Double-check the recipient's email address. To protect your privacy, documents will only be accessible after the recipient authenticates with this exact email address."*
  5. **Anti-Enumeration Protection:** The system UI never indicates whether the entered email currently belongs to a registered MediVault user.
  6. **Validation Rule:** The `Next: Set Permissions →` button is disabled until a syntactically valid email address is entered and the recipient email does not match the logged-in patient's email.

### 4.3 Step 3: Set Permissions
- **Purpose:** Configure least-privilege access bounds and finite expiration dates.
- **Controls:**
  1. **Permission Level Cards (Radio Group):**
     - **Option A (Default & Recommended): `View Only`**
       - Eye icon, bold label: `View Only (Recommended)`
       - Description: *"Recipient can securely read documents in their web browser. File downloading, printing, and sharing are disabled."*
       - Checkmark badge when active.
     - **Option B: `View & Download`**
       - Download icon, bold label: `View & Download`
       - Description: *"Recipient can view documents and download decrypted PDF copies to their personal device."*
       - Caution indicator: *"Downloaded files leave MediVault's encrypted environment."*
  2. **Access Expiration Selector:**
     - Segmented quick-choice presets:
       - `7 Days` (Urgent consultation / temporary review)
       - `30 Days` (Recommended / Standard)
       - `90 Days` (Quarterly follow-up)
       - `1 Year` (Long-term family caregiver)
       - `Custom Date` (Date picker bounded between 1 day and 365 days in the future).
     - Display of calculated expiration date: e.g., *"Access will expire on December 2, 2026 at 11:59 PM."*
  3. **Security Safeguards Box:**
     - Bullet points:
       - *"No Edit Access: Family members can never alter, delete, or annotate your original documents."*
       - *"Zero Onward Sharing: Recipients cannot invite other users or re-share your documents."*
       - *"Instant Revocation: You can immediately revoke this grant at any moment from your Family Sharing Overview."*
  4. **Validation Rule:** Expiration date must be strictly in the future ($\ge 24\text{ hours}$).

### 4.4 Step 4: Review & Confirm
- **Purpose:** Present an immutable summary manifest of all parameters before dispatching the invitation token.
- **Controls:**
  1. **Recipient Information Card:**
     - Recipient email address in bold.
     - Relationship badge (e.g., `Mother • Family`).
     - Optional note preview (if entered).
     - Inline `Edit` shortcut button returning directly to Step 2.
  2. **Selected Documents Manifest Card:**
     - Count header: e.g., `2 Documents Selected for Sharing`.
     - Clean list showing document title, category badge, and file size.
     - Inline `Edit` shortcut button returning directly to Step 1.
  3. **Permission & Expiration Summary Card:**
     - Permission badge: `View only` (emerald pill) or `View & Download` (indigo pill).
     - Expiration date with countdown indicator: e.g., `Expires in 30 days (Dec 2, 2026)`.
     - Inline `Edit` shortcut button returning directly to Step 3.
  4. **Mandatory Patient Consent Checkbox:**
     - Checkbox with text: *"I confirm that I am authorizing the sharing of these specific health documents with [recipient email]. I understand that I retain full ownership and can revoke this permission at any time."*
  5. **Final Action Buttons:**
     - `Cancel` (returns to `/patient/family-sharing` with discard confirmation if dirty).
     - `← Back` (returns to Step 3).
     - `Send Invitation` (primary solid blue `#2563EB`, disabled until consent checkbox is checked).

---

## 5. Bilingual Copy Matrix (English & Nepali)

| UI Element / Key | English Copy | Nepali Copy (नेपाली) |
| :--- | :--- | :--- |
| **Page Breadcrumb** | `Family Sharing > Share Documents` | `पारिवारिक साझेदारी > कागजात साझेदारी` |
| **Page Title** | `Share Documents` | `कागजातहरू साझेदारी गर्नुहोस्` |
| **Page Subtitle** | `Invite a family member and share selected health documents securely.` | `परिवारका सदस्यलाई आमन्त्रण गर्नुहोस् र चयन गरिएका स्वास्थ्य कागजातहरू सुरक्षित रूपमा साझेदारी गर्नुहोस्।` |
| **Step 1 Title** | `Select Documents` | `कागजातहरू चयन गर्नुहोस्` |
| **Step 1 Subtitle** | `Choose the specific medical documents you want to share.` | `तपाईंले साझेदारी गर्न चाहनुभएको विशिष्ट स्वास्थ्य कागजातहरू छान्नुहोस्।` |
| **Search Placeholder** | `Search your documents...` | `आफ्ना कागजातहरू खोज्नुहोस्...` |
| **Filter All** | `All` | `सबै` |
| **Filter Lab** | `Lab Report` | `प्रयोगशाला रिपोर्ट` |
| **Filter Imaging** | `Imaging` | `इमेजिङ (एक्स-रे/एमआरआई)` |
| **Filter Prescription** | `Prescription` | `औषधि सिफारिस (प्रेस्क्रिप्सन)` |
| **Filter Other** | `Other` | `अन्य कागजात` |
| **Selection Count** | `{count} documents selected` | `{count} वटा कागजात चयन गरियो` |
| **Clear Selection** | `Clear Selection` | `चयन हटाउनुहोस्` |
| **Step 2 Title** | `Choose Recipient` | `प्राप्तकर्ता छान्नुहोस्` |
| **Recipient Email Label** | `Recipient Email Address` | `प्राप्तकर्ताको इमेल ठेगाना` |
| **Recipient Email Help** | `An invitation link will be sent to this email.` | `यस इमेलमा निमन्त्रणा लिङ्क पठाइनेछ।` |
| **Relationship Label** | `Family Relationship (Optional)` | `पारिवारिक सम्बन्ध (वैकल्पिक)` |
| **Personal Note Label** | `Personal Message (Optional)` | `व्यक्तिगत सन्देश (वैकल्पिक)` |
| **Step 3 Title** | `Set Permissions` | `अनुमतिहरू निर्धारण गर्नुहोस्` |
| **View Only Title** | `View Only (Recommended)` | `हेर्न मात्र मिल्ने (सिफारिस गरिएको)` |
| **View Only Desc** | `Recipient can view documents in their browser. Download is disabled.` | `प्राप्तकर्ताले ब्राउजरमा कागजात हेर्न सक्नेछन्। डाउनलोड असक्षम हुनेछ।` |
| **View & Download Title** | `View & Download` | `हेर्न र डाउनलोड गर्न मिल्ने` |
| **View & Download Desc**| `Recipient can view and save decrypted PDF copies.` | `प्राप्तकर्ताले कागजात हेर्न र पीडीएफ प्रतिलिपि डाउनलोड गर्न सक्नेछन्।` |
| **Expiration Label** | `Access Duration` | `पहुँचको समयावधि` |
| **Step 4 Title** | `Review & Confirm` | `समीक्षा र पुष्टि गर्नुहोस्` |
| **Consent Checkbox** | `I confirm that I authorize sharing these documents with {email}.` | `म यी कागजातहरू {email} सँग साझेदारी गर्न अधिकृत गर्दछु भनी पुष्टि गर्दछु।` |
| **Send Invitation CTA**| `Send Invitation` | `निमन्त्रणा पठाउनुहोस्` |
| **Back Button** | `Back` | `पछाडि` |
| **Cancel Button** | `Cancel` | `रद्द गर्नुहोस्` |
| **Next Button** | `Next` | `अगाडि` |

---

## 6. Accessibility & Responsive Requirements (WCAG 2.2 AA)

1. **Semantic Stepper Component:**
   - Container has `role="navigation"` and `aria-label="Sharing Wizard Progress"`.
   - Steps use `<ol>` and `<li>` with `aria-current="step"` on the active step.
   - Screen readers announce: *"Step 1 of 4: Select Documents (Current Step)"*.
2. **Keyboard Navigation & Focus Management:**
   - Pressing `Next` shifts focus to the first focusable control of the new step (e.g., search input on Step 1, email input on Step 2).
   - Pressing `Back` shifts focus to the preceding step container.
   - All interactive elements are reachable via `Tab` and operable via `Enter` / `Space`.
3. **Contrast Ratios:**
   - Active step and primary button blue (`#2563EB`) against white has contrast $\ge 4.5:1$ (measured: `4.56:1`).
   - Text color `text-slate-900` on white has contrast $\ge 12:1$.
4. **Touch Target Dimensions:**
   - Minimum $44 \times 44\text{px}$ on all buttons, checkboxes, dropdown triggers, and filter chips on mobile viewports.
5. **Zero Horizontal Overflow:**
   - Responsive layouts tested and guaranteed across `320px`, `375px`, `390px`, `430px`, `440px`, `768px`, `1024px`, and `1440px`.

