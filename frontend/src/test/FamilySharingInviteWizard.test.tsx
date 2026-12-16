// @vitest-environment jsdom
// frontend/src/test/FamilySharingInviteWizard.test.tsx
// MediVault AI — Screen 04: Family Document Sharing Wizard Test Suite
// Verifies 4-step wizard navigation, validation, security boundaries,
// least-privilege defaults, consent enforcement, discard dialog, and localization.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { PatientFamilyInvitePage } from '../pages/patient/PatientFamilyInvitePage';
import { PatientFamilySharingPage } from '../pages/patient/PatientFamilySharingPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';
import { familySharingApi } from '../services/familySharing.api';
import { DEMO_SHARABLE_DOCUMENTS } from '../data/demoFamilySharing';

// Polyfill ResizeObserver for jsdom
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Polyfill window.scrollTo
window.scrollTo = vi.fn();

const mockUser: SafeUser = {
  id: 'usr-suman-poudel',
  fullName: 'Suman Poudel',
  email: 'suman.poudel@example.com',
  role: 'PATIENT',
  emailVerified: true,
  emailVerifiedAt: '2026-10-31T00:00:00.000Z',
  createdAt: '2026-10-31T00:00:00.000Z',
  updatedAt: '2026-10-31T00:00:00.000Z',
};

const mockAuthContext: AuthContextType = {
  user: mockUser,
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshUser: vi.fn(),
};

const unauthenticatedContext: AuthContextType = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshUser: vi.fn(),
};

const renderInviteWizardPage = (
  initialEntries = ['/patient/family-sharing/invite'],
  authContext = mockAuthContext
) => {
  return render(
    <AuthContext.Provider value={authContext}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route
            path="/patient/family-sharing/invite"
            element={
              <ProtectedRoute>
                <PatientFamilyInvitePage />
              </ProtectedRoute>
            }
          />
          <Route path="/demo/family-sharing/invite" element={<PatientFamilyInvitePage />} />
          <Route
            path="/patient/family-sharing"
            element={
              <ProtectedRoute>
                <PatientFamilySharingPage />
              </ProtectedRoute>
            }
          />
          <Route path="/demo/family-sharing" element={<PatientFamilySharingPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('MediVault AI — Screen 04: Family Sharing Wizard Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    // Default API mock for getSharableDocuments
    vi.spyOn(familySharingApi, 'getSharableDocuments').mockResolvedValue({
      success: true,
      documents: DEMO_SHARABLE_DOCUMENTS,
    });
  });

  it('1. redirects unauthenticated users attempting to access /patient/family-sharing/invite to /auth/login', () => {
    renderInviteWizardPage(['/patient/family-sharing/invite'], unauthenticatedContext);
    expect(
      screen.getByRole('heading', { level: 2, name: /log in to medivault ai/i })
    ).toBeInTheDocument();
  });

  it('2. navigates from Screen 03 "+ Share Documents" CTA to Screen 04 invite wizard', async () => {
    renderInviteWizardPage(['/patient/family-sharing']);

    // Find and click the "+ Share Documents" button on Screen 03
    const shareBtn = screen.getByRole('button', { name: /share documents/i });
    expect(shareBtn).toBeInTheDocument();
    fireEvent.click(shareBtn);

    // Screen 04 should now be rendered
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Share Documents' })).toBeInTheDocument();
      expect(screen.getByText(/step 1: select documents/i)).toBeInTheDocument();
    });
  });

  it('3. renders all 4 steps in the stepper navigation with Step 1 active and nothing preselected', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByRole('navigation', { name: /sharing wizard progress/i })).toBeInTheDocument();
    });

    expect(screen.getAllByText('Select Documents')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Choose Recipient')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Set Permissions')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Review & Confirm')[0]).toBeInTheDocument();

    // 0 documents selected initially
    expect(screen.getByText('0 documents selected')).toBeInTheDocument();

    // Next button should be disabled when 0 documents are selected
    const nextBtn = screen.getByRole('button', { name: /next: choose recipient/i });
    expect(nextBtn).toBeDisabled();
  });

  it('4. filters documents by category and search keyword in Step 1', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
      expect(screen.getByText('Chest X-Ray')).toBeInTheDocument();
    });

    // Filter by Imaging
    const imagingFilter = screen.getByRole('button', { name: /imaging/i });
    fireEvent.click(imagingFilter);

    // Should show Chest X-Ray and Brain MRI, but not Lab Report (LFT)
    expect(screen.getByText('Chest X-Ray')).toBeInTheDocument();
    expect(screen.getByText('Brain MRI Scan')).toBeInTheDocument();
    expect(screen.queryByText('Lab Report (LFT)')).not.toBeInTheDocument();

    // Search query
    const searchInput = screen.getByPlaceholderText(/search your documents/i);
    fireEvent.change(searchInput, { target: { value: 'Chest' } });
    expect(screen.getByText('Chest X-Ray')).toBeInTheDocument();
    expect(screen.queryByText('Brain MRI Scan')).not.toBeInTheDocument();
  });

  it('5. allows selecting and deselecting documents, updating count and clear button', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
    });

    const lftCheckbox = screen.getByLabelText(/lab report \(lft\)/i);
    fireEvent.click(lftCheckbox);
    expect(screen.getByText('1 documents selected')).toBeInTheDocument();

    const xrayCheckbox = screen.getByLabelText(/chest x-ray/i);
    fireEvent.click(xrayCheckbox);
    expect(screen.getByText('2 documents selected')).toBeInTheDocument();

    // Clear selection
    const clearBtn = screen.getByRole('button', { name: /clear selection/i });
    fireEvent.click(clearBtn);
    expect(screen.getByText('0 documents selected')).toBeInTheDocument();
    expect(clearBtn).toBeDisabled();
  });

  it('6. progresses to Step 2, enforces email validation and prevents self-invitation', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
    });

    // Select 1 document
    fireEvent.click(screen.getByLabelText(/lab report \(lft\)/i));

    // Click Next
    const nextBtn = screen.getByRole('button', { name: /next: choose recipient/i });
    expect(nextBtn).not.toBeDisabled();
    fireEvent.click(nextBtn);

    // Now on Step 2
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /step 2: choose recipient/i })).toBeInTheDocument();
    });

    const emailInput = screen.getByLabelText(/recipient email address/i);

    // Test self-invitation prevention
    fireEvent.change(emailInput, { target: { value: 'suman.poudel@example.com' } });
    const nextToPermsBtn = screen.getByRole('button', { name: /next: set permissions/i });
    fireEvent.click(nextToPermsBtn);

    expect(screen.getByText(/you cannot invite your own email address/i)).toBeInTheDocument();

    // Enter valid external email
    fireEvent.change(emailInput, { target: { value: 'sister.maya@example.com' } });
    expect(screen.queryByText(/you cannot invite your own email address/i)).not.toBeInTheDocument();
  });

  it('7. preserves previously selected documents when navigating backward from Step 2 to Step 1', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
    });

    // Select LFT
    fireEvent.click(screen.getByLabelText(/lab report \(lft\)/i));
    fireEvent.click(screen.getByRole('button', { name: /next: choose recipient/i }));

    // On Step 2, click Back
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /step 2: choose recipient/i })).toBeInTheDocument();
    });

    const backBtn = screen.getAllByRole('button', { name: /back/i })[0];
    fireEvent.click(backBtn);

    // Back on Step 1, verify 1 document remains selected
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /step 1: select documents/i })).toBeInTheDocument();
      expect(screen.getByText('1 documents selected')).toBeInTheDocument();
    });
  });

  it('8. defaults permissions to View Only (Recommended) on Step 3 and explains software boundary', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
    });

    // Step 1: Select doc
    fireEvent.click(screen.getByLabelText(/lab report \(lft\)/i));
    fireEvent.click(screen.getByRole('button', { name: /next: choose recipient/i }));

    // Step 2: Enter recipient email
    await waitFor(() => {
      expect(screen.getByLabelText(/recipient email address/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/recipient email address/i), {
      target: { value: 'brother.kiran@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /next: set permissions/i }));

    // Step 3: Permissions
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /step 3: set permissions/i })).toBeInTheDocument();
    });

    // View Only is checked by default
    const viewOnlyRadio = screen.getByRole('radio', { name: /view only \(recommended\)/i });
    expect(viewOnlyRadio).toHaveAttribute('aria-checked', 'true');

    // Software boundary disclosure visible
    expect(
      screen.getByText(/view only restricts software downloads, but cannot physically prevent screen captures/i)
    ).toBeInTheDocument();

    // Select View & Download
    const viewDownloadRadio = screen.getByRole('radio', { name: /view & download/i });
    fireEvent.click(viewDownloadRadio);
    expect(viewDownloadRadio).toHaveAttribute('aria-checked', 'true');
    expect(
      screen.getByText(/downloaded files leave medivault's encrypted environment/i)
    ).toBeInTheDocument();
  });

  it('9. renders complete manifest on Step 4 and requires explicit patient consent before dispatching', async () => {
    const createSpy = vi.spyOn(familySharingApi, 'createInvitation').mockResolvedValue({
      success: true,
      message: 'Family sharing invitation created successfully.',
      invitation: {
        id: 'inv-test-12345',
        recipientEmail: 'sister.maya@example.com',
        relationship: 'Sister',
        status: 'PENDING',
        permissionLevel: 'VIEW_ONLY',
        grantDurationDays: 30,
        tokenExpiresAt: '2026-11-10T00:00:00.000Z',
        documentCount: 1,
        createdAt: '2026-11-03T00:00:00.000Z',
        rawTokenForDev: 'mvt_inv_demo_token_32charslength12345',
      },
      rawTokenForDev: 'mvt_inv_demo_token_32charslength12345',
    });

    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
    });

    // Step 1: Select doc
    fireEvent.click(screen.getByLabelText(/lab report \(lft\)/i));
    fireEvent.click(screen.getByRole('button', { name: /next: choose recipient/i }));

    // Step 2: Recipient
    await waitFor(() => {
      expect(screen.getByLabelText(/recipient email address/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/recipient email address/i), {
      target: { value: 'sister.maya@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/family relationship/i), {
      target: { value: 'Sister' },
    });
    fireEvent.click(screen.getByRole('button', { name: /next: set permissions/i }));

    // Step 3: Permissions
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /step 3: set permissions/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /next: review & confirm/i }));

    // Step 4: Review & Confirm
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /step 4: review & confirm/i })).toBeInTheDocument();
    });

    // Verify manifest details
    expect(screen.getByText('sister.maya@example.com')).toBeInTheDocument();
    expect(screen.getByText('Sister')).toBeInTheDocument();
    expect(screen.getAllByText('Lab Report (LFT)')[0]).toBeInTheDocument();

    // Send invitation button should be disabled until consent is checked
    const sendBtn = screen.getAllByRole('button', { name: /send invitation/i })[0];
    expect(sendBtn).toBeDisabled();

    // Check consent checkbox
    const consentCheckbox = screen.getByLabelText(/i confirm that i am authorizing the sharing/i);
    fireEvent.click(consentCheckbox);
    expect(sendBtn).not.toBeDisabled();

    // Submit invitation
    fireEvent.click(sendBtn);

    // Verify API call payload
    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          recipientEmail: 'sister.maya@example.com',
          relationship: 'Sister',
          permissionLevel: 'VIEW_ONLY',
          grantDurationDays: 30,
          patientConsent: true,
        }),
        false
      );
    });

    // Verify success card is rendered
    await waitFor(() => {
      expect(screen.getByText(/invitation sent successfully/i)).toBeInTheDocument();
      expect(screen.getByText('mvt_inv_demo_token_32charslength12345')).toBeInTheDocument();
    });
  });

  it('10. prompts discard confirmation dialog when clicking Cancel with unsaved dirty state', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByText('Lab Report (LFT)')).toBeInTheDocument();
    });

    // Select document to make state dirty
    fireEvent.click(screen.getByLabelText(/lab report \(lft\)/i));

    // Click Cancel
    const cancelBtn = screen.getAllByRole('button', { name: /cancel/i })[0];
    fireEvent.click(cancelBtn);

    // Discard modal should appear
    expect(screen.getByRole('dialog', { name: /discard invitation/i })).toBeInTheDocument();
    expect(screen.getByText(/you have unsaved changes in this sharing wizard/i)).toBeInTheDocument();

    // Click Keep Editing
    const keepBtn = screen.getByRole('button', { name: /keep editing/i });
    fireEvent.click(keepBtn);
    expect(screen.queryByRole('dialog', { name: /discard invitation/i })).not.toBeInTheDocument();
  });

  it('11. switches language between English and Nepali dynamically', async () => {
    renderInviteWizardPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Share Documents' })).toBeInTheDocument();
    });

    // Switch to Nepali
    const langSelect = screen.getByRole('button', { name: /select language/i });
    fireEvent.click(langSelect);

    const nepaliOption = screen.getByRole('button', { name: /नेपाली/i });
    fireEvent.click(nepaliOption);

    // Verify Nepali copy
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'कागजातहरू साझेदारी गर्नुहोस्' })).toBeInTheDocument();
      expect(screen.getByText(/चरण १: कागजातहरू चयन गर्नुहोस्/i)).toBeInTheDocument();
      expect(screen.getByText('साझेदारी सम्झौता र सुरक्षा')).toBeInTheDocument();
    });
  });
});
