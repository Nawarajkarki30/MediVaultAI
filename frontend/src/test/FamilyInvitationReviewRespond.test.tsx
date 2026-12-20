// @vitest-environment jsdom
// frontend/src/test/FamilyInvitationReviewRespond.test.tsx
// MediVault AI — Screen 05 Checkpoint 4: Recipient Review & Respond Test Suite
// Verifies all mandated scenarios covering Screen B manifest rendering, document list,
// permission level disclosures, consent enforcement, atomic accept, decline modal,
// terminal result states, zero-PHI pre-auth boundaries, and bilingual localization.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { FamilyInvitationPage } from '../pages/family/FamilyInvitationPage';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';
import { familySharingApi } from '../services/familySharing.api';
import { InvitationReviewDTO, AcceptInvitationResponse } from '../types/familySharingInvite';

// Polyfill ResizeObserver for jsdom
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Polyfill window.scrollTo
window.scrollTo = vi.fn();

const mockRecipientUser: SafeUser = {
  id: 'usr-recipient-1',
  fullName: 'Recipient Bipul',
  email: 'recipient.bipul@example.com',
  role: 'PATIENT',
  emailVerified: true,
  emailVerifiedAt: '2026-11-01T00:00:00.000Z',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const sampleReviewData: InvitationReviewDTO = {
  id: 'inv-test-screen05-review',
  inviterName: 'Suman Poudel',
  recipientEmail: 'recipient.bipul@example.com',
  relationship: 'Brother',
  invitationNote: 'Please review my latest reports before our consultation.',
  permissionLevel: 'VIEW_ONLY',
  grantDurationDays: 30,
  status: 'PENDING',
  tokenExpiresAt: '2026-11-10T12:00:00.000Z',
  documents: [
    {
      id: 'doc-1',
      title: 'Blood Test Report.pdf',
      category: 'LABORATORY_REPORT',
      fileSizeBytes: 1258291, // ~1.2 MB
      mimeType: 'application/pdf',
    },
    {
      id: 'doc-2',
      title: 'Chest X-Ray.pdf',
      category: 'IMAGING_REPORT',
      fileSizeBytes: 2936012, // ~2.8 MB
      mimeType: 'application/pdf',
    },
  ],
  restrictions: {
    viewOnlyDoesNotPreventScreenshots: true,
    attachmentDownloadPermitted: false,
  },
};

const createMockAuthContext = (overrides: Partial<AuthContextType> = {}): AuthContextType => ({
  user: mockRecipientUser,
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn().mockResolvedValue(undefined),
  register: vi.fn().mockResolvedValue(undefined),
  logout: vi.fn().mockResolvedValue(undefined),
  refreshUser: vi.fn().mockResolvedValue(mockRecipientUser),
  ...overrides,
});

const renderInvitationPage = (
  initialEntries = ['/family/invitation?token=valid-recipient-token-hex12345'],
  authContext = createMockAuthContext()
) => {
  return render(
    <AuthContext.Provider value={authContext}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/family/invitation" element={<FamilyInvitationPage />} />
          <Route path="/patient/dashboard" element={<div data-testid="dashboard-page">Patient Dashboard</div>} />
          <Route path="/" element={<div data-testid="home-page">Home Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('MediVault AI — Screen 05 Checkpoint 4: Invitation Review & Respond Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    // Default review API returns sample manifest
    vi.spyOn(familySharingApi, 'getInvitationReview').mockResolvedValue({
      success: true,
      invitation: sampleReviewData,
    });
  });

  it('1. renders Screen B Review Invitation manifest for authenticated, verified recipient', async () => {
    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /Review Invitation/i })).toBeInTheDocument();
    });

    // Inviter details
    expect(screen.getByText(/Suman Poudel/i)).toBeInTheDocument();
    expect(screen.getByText(/\(Brother\)/i)).toBeInTheDocument();

    // Permission badge
    const badge = screen.getByTestId('permission-level-badge');
    expect(badge).toHaveTextContent(/View Only/i);

    // Duration and deadline
    expect(screen.getAllByText(/30 days/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Nov 10, 2026/i)).toBeInTheDocument();

    // Personal Note
    expect(screen.getByText(/Please review my latest reports before our consultation/i)).toBeInTheDocument();
  });

  it('2. displays document manifest matching backend response with PDF badges, categories, and sizes', async () => {
    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('selected-documents-manifest')).toBeInTheDocument();
    });

    // Check count header
    expect(screen.getByRole('heading', { level: 3, name: /Selected Documents/i })).toBeInTheDocument();

    // Document items
    expect(screen.getByText('Blood Test Report.pdf')).toBeInTheDocument();
    expect(screen.getByText('1.2 MB')).toBeInTheDocument();
    expect(screen.getByText('Lab Report')).toBeInTheDocument();

    expect(screen.getByText('Chest X-Ray.pdf')).toBeInTheDocument();
    expect(screen.getByText('2.8 MB')).toBeInTheDocument();
    expect(screen.getByText('Imaging')).toBeInTheDocument();
  });

  it('3. renders View & Download permission badge and explanatory footnote when permissionLevel is VIEW_AND_DOWNLOAD', async () => {
    vi.spyOn(familySharingApi, 'getInvitationReview').mockResolvedValue({
      success: true,
      invitation: {
        ...sampleReviewData,
        permissionLevel: 'VIEW_AND_DOWNLOAD',
      },
    });

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('permission-level-badge')).toHaveTextContent(/View & Download/i);
    });

    expect(screen.getByText(/downloading authorized document attachments/i)).toBeInTheDocument();
  });

  it('4. unauthenticated visitor cannot access manifest and renders Screen A Auth Gate', async () => {
    renderInvitationPage(['/family/invitation?token=secret-token-abc'], createMockAuthContext({
      isAuthenticated: false,
      user: null,
    }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /Sign In or Register/i })).toBeInTheDocument();
    });

    // Zero-PHI pre-auth boundary
    expect(screen.queryByText('Suman Poudel')).not.toBeInTheDocument();
    expect(screen.queryByText('Blood Test Report.pdf')).not.toBeInTheDocument();
    expect(screen.queryByTestId('selected-documents-manifest')).not.toBeInTheDocument();
  });

  it('5. wrong account cannot access manifest and renders Account Mismatch state', async () => {
    vi.spyOn(familySharingApi, 'getInvitationReview').mockRejectedValue({
      status: 403,
      code: 'SHARING_EMAIL_MISMATCH',
      message: 'Invitation is bound to a different email address.',
    });

    renderInvitationPage(['/family/invitation?token=secret-token-abc']);

    await waitFor(() => {
      expect(screen.getByTestId('account-mismatch-state')).toBeInTheDocument();
    });

    expect(screen.queryByText('Suman Poudel')).not.toBeInTheDocument();
    expect(screen.queryByText('Blood Test Report.pdf')).not.toBeInTheDocument();
  });

  it('6. unverified email cannot access manifest and renders Email Unverified state', async () => {
    renderInvitationPage(['/family/invitation?token=secret-token-abc'], createMockAuthContext({
      user: { ...mockRecipientUser, emailVerified: false },
    }));

    await waitFor(() => {
      expect(screen.getByTestId('email-unverified-state')).toBeInTheDocument();
    });

    expect(screen.queryByText('Suman Poudel')).not.toBeInTheDocument();
  });

  it('7. enforces recipient consent checkbox before accepting', async () => {
    const acceptSpy = vi.spyOn(familySharingApi, 'acceptInvitation');

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('accept-invitation-button')).toBeInTheDocument();
    });

    // Click Accept without checking consent
    fireEvent.click(screen.getByTestId('accept-invitation-button'));

    // Should display validation error and NOT call API
    expect(screen.getByTestId('consent-error-message')).toBeInTheDocument();
    expect(acceptSpy).not.toHaveBeenCalled();
  });

  it('8. calls familySharingApi.acceptInvitation with token when consent is checked and transitions to InvitationAcceptedState', async () => {
    const acceptSpy = vi.spyOn(familySharingApi, 'acceptInvitation').mockResolvedValue({
      success: true,
      message: 'Invitation accepted successfully.',
      grant: {
        id: 'grant-uuid-12345',
        patientId: 'patient-uuid-1',
        recipientUserId: 'usr-recipient-1',
        invitationId: 'inv-test-screen05-review',
        status: 'ACTIVE',
        permissionLevel: 'VIEW_ONLY',
        relationship: 'Brother',
        expiresAt: '2026-12-03T12:00:00.000Z',
        documentCount: 2,
      },
    });

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('recipient-consent-checkbox')).toBeInTheDocument();
    });

    // Check consent box
    fireEvent.click(screen.getByTestId('recipient-consent-checkbox'));

    // Click Accept
    fireEvent.click(screen.getByTestId('accept-invitation-button'));

    await waitFor(() => {
      expect(acceptSpy).toHaveBeenCalledWith('valid-recipient-token-hex12345');
      expect(screen.getByTestId('invitation-accepted-state')).toBeInTheDocument();
    });

    // Confirm terminal success state details
    expect(screen.getByText(/Invitation Accepted Successfully!/i)).toBeInTheDocument();
    expect(screen.getByText(/2 documents/i)).toBeInTheDocument();
    expect(screen.getByText(/December 3, 2026/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go to Dashboard/i })).toBeInTheDocument();
  });

  it('9. prevents duplicate accept submissions while accepting', async () => {
    let resolveAccept: (value: AcceptInvitationResponse) => void;
    vi.spyOn(familySharingApi, 'acceptInvitation').mockImplementation(() => {
      return new Promise((resolve) => {
        resolveAccept = resolve;
      });
    });

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('recipient-consent-checkbox')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('recipient-consent-checkbox'));

    const acceptBtn = screen.getByTestId('accept-invitation-button');
    fireEvent.click(acceptBtn);

    // Button should be disabled and show loading text
    await waitFor(() => {
      expect(acceptBtn).toBeDisabled();
      expect(screen.getByText(/Accepting.../i)).toBeInTheDocument();
    });

    // Resolve promise
    resolveAccept!({
      success: true,
      message: 'Accepted',
      grant: {
        id: 'grant-123',
        patientId: 'p-1',
        recipientUserId: 'r-1',
        invitationId: 'i-1',
        status: 'ACTIVE',
        permissionLevel: 'VIEW_ONLY',
        relationship: 'Brother',
        expiresAt: '2026-12-03T00:00:00.000Z',
        documentCount: 2,
      },
    });

    await waitFor(() => {
      expect(screen.getByTestId('invitation-accepted-state')).toBeInTheDocument();
    });
  });

  it('10. opens DeclineConfirmModal with warning and optional reason input', async () => {
    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('decline-invitation-button')).toBeInTheDocument();
    });

    // Click Decline button
    fireEvent.click(screen.getByTestId('decline-invitation-button'));

    // Modal should appear
    expect(screen.getByTestId('decline-confirm-modal')).toBeInTheDocument();
    expect(screen.getByText(/You will not receive access to any of the shared documents/i)).toBeInTheDocument();
    expect(screen.getByTestId('decline-reason-input')).toBeInTheDocument();
  });

  it('11. closes DeclineConfirmModal when clicking Keep Invitation without declining', async () => {
    const declineSpy = vi.spyOn(familySharingApi, 'declineInvitation');

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('decline-invitation-button')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('decline-invitation-button'));
    expect(screen.getByTestId('decline-confirm-modal')).toBeInTheDocument();

    // Click Keep Invitation
    fireEvent.click(screen.getByRole('button', { name: /Keep Invitation/i }));

    // Modal should close, decline API not called
    expect(screen.queryByTestId('decline-confirm-modal')).not.toBeInTheDocument();
    expect(declineSpy).not.toHaveBeenCalled();
  });

  it('12. calls familySharingApi.declineInvitation with sanitized reason and transitions to InvitationDeclinedState', async () => {
    const declineSpy = vi.spyOn(familySharingApi, 'declineInvitation').mockResolvedValue({
      success: true,
      message: 'Invitation declined.',
      invitation: { id: 'inv-test-screen05-review', status: 'DECLINED' },
    });

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('decline-invitation-button')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('decline-invitation-button'));

    // Enter optional reason
    const reasonInput = screen.getByTestId('decline-reason-input');
    fireEvent.change(reasonInput, { target: { value: 'Not needed at this time.' } });

    // Confirm decline
    fireEvent.click(screen.getByTestId('confirm-decline-button'));

    await waitFor(() => {
      expect(declineSpy).toHaveBeenCalledWith('valid-recipient-token-hex12345', 'Not needed at this time.');
      expect(screen.getByTestId('invitation-declined-state')).toBeInTheDocument();
    });

    expect(screen.getByText(/Invitation Declined/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero Access Grants Created/i)).toBeInTheDocument();
  });

  it('13. displays error alert when accept API fails', async () => {
    vi.spyOn(familySharingApi, 'acceptInvitation').mockRejectedValue({
      message: 'Invitation has already expired.',
    });

    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByTestId('recipient-consent-checkbox')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('recipient-consent-checkbox'));
    fireEvent.click(screen.getByTestId('accept-invitation-button'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Invitation has already expired/i);
    });
  });

  it('14. raw token secret is never rendered in document manifest or leaked in text', async () => {
    const secretToken = 'ultra_secret_cryptographic_raw_token_xyz987654321';
    renderInvitationPage([`/family/invitation?token=${secretToken}`]);

    await waitFor(() => {
      expect(screen.getByTestId('screen-b-container')).toBeInTheDocument();
    });

    expect(screen.queryByText(secretToken)).not.toBeInTheDocument();
  });

  it('15. switches language dynamically to Nepali and renders localized Screen B headings', async () => {
    renderInvitationPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /Review Invitation/i })).toBeInTheDocument();
    });

    // Open language dropdown
    const langBtn = screen.getByRole('button', { name: /Language/i });
    fireEvent.click(langBtn);

    // Select Nepali
    const nepaliItem = screen.getByRole('menuitem', { name: /नेपाली/i });
    fireEvent.click(nepaliItem);

    // Assert localized Nepali heading
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /चरण २: निमन्त्रणा समीक्षा गर्नुहोस्/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: /चयन गरिएका कागजातहरू/i })).toBeInTheDocument();
      expect(screen.getByText(/ल्याब रिपोर्ट/i)).toBeInTheDocument();
    });
  });
});
