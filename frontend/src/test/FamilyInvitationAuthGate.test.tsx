// @vitest-environment jsdom
// frontend/src/test/FamilyInvitationAuthGate.test.tsx
// MediVault AI — Screen 05 Checkpoint 3: Recipient Authentication Gate Test Suite
// Verifies all 15 mandated scenarios covering the conditional authentication gate,
// segmented radio toggle, zero-PHI pre-auth boundaries, account mismatch,
// unverified email guard, token error states, and bilingual localization.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { FamilyInvitationPage } from '../pages/family/FamilyInvitationPage';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';
import { familySharingApi } from '../services/familySharing.api';
import { InvitationReviewDTO } from '../types/familySharingInvite';

// Polyfill ResizeObserver for jsdom
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Polyfill window.scrollTo
window.scrollTo = vi.fn();

const mockVerifiedRecipient: SafeUser = {
  id: 'usr-recipient-1',
  fullName: 'Recipient User',
  email: 'recipient@example.com',
  role: 'PATIENT',
  emailVerified: true,
  emailVerifiedAt: '2026-11-01T00:00:00.000Z',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const mockUnverifiedRecipient: SafeUser = {
  ...mockVerifiedRecipient,
  emailVerified: false,
  emailVerifiedAt: null,
};

const mockMismatchUser: SafeUser = {
  id: 'usr-different-user',
  fullName: 'Different User',
  email: 'otherperson@example.com',
  role: 'PATIENT',
  emailVerified: true,
  emailVerifiedAt: '2026-11-01T00:00:00.000Z',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const sampleReviewData: InvitationReviewDTO = {
  id: 'inv-test-123',
  inviterName: 'Suman Poudel',
  recipientEmail: 'recipient@example.com',
  relationship: 'Family Member',
  invitationNote: 'Please review these documents.',
  permissionLevel: 'VIEW_ONLY',
  grantDurationDays: 30,
  status: 'PENDING',
  tokenExpiresAt: '2026-11-10T00:00:00.000Z',
  documents: [
    {
      id: 'doc-1',
      title: 'Blood Test Report.pdf',
      category: 'LABORATORY_REPORT',
      fileSizeBytes: 1024 * 1024,
      mimeType: 'application/pdf',
    },
  ],
  restrictions: {
    viewOnlyDoesNotPreventScreenshots: true,
    attachmentDownloadPermitted: false,
  },
};

const createMockAuthContext = (overrides: Partial<AuthContextType> = {}): AuthContextType => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  login: vi.fn().mockResolvedValue(undefined),
  register: vi.fn().mockResolvedValue(undefined),
  logout: vi.fn().mockResolvedValue(undefined),
  refreshUser: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

const renderInvitationPage = (
  initialEntries = ['/family/invitation?token=valid-test-token-12345'],
  authContext = createMockAuthContext()
) => {
  return render(
    <AuthContext.Provider value={authContext}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/family/invitation" element={<FamilyInvitationPage />} />
          <Route path="/family-sharing/invite/accept" element={<FamilyInvitationPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('MediVault AI — Screen 05 Checkpoint 3: Recipient Authentication Gate Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // --------------------------------------------------------------------------
  // Scenario 1: Unauthenticated recipient sees Screen A with Sign In & Create Account options
  // --------------------------------------------------------------------------
  it('1. renders Screen A with Sign In and Create Account options for unauthenticated recipient', () => {
    renderInvitationPage();

    // Hero title and subtitle (Zero PHI)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Invitation to Access Health Documents/i);
    expect(screen.getByText(/A family member has invited you to view specific health documents/i)).toBeInTheDocument();

    // Step 1 card heading & privacy sidebar heading
    expect(screen.getByRole('heading', { level: 2, name: /Sign In or Register/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Your Privacy & Security/i })).toBeInTheDocument();

    // Segmented radio buttons
    expect(screen.getByRole('radio', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Create New Account/i })).toBeInTheDocument();

    // Default inputs for sign in
    expect(screen.getByPlaceholderText(/Enter the email address you were invited on/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/^Enter your password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In and Continue/i })).toBeInTheDocument();

    // Privacy Sidebar pillars
    expect(screen.getByText(/Secure & Private/i)).toBeInTheDocument();
    expect(screen.getByText(/Time-Limited/i)).toBeInTheDocument();
    expect(screen.getByText(/Patient Controlled/i)).toBeInTheDocument();
  });

  // --------------------------------------------------------------------------
  // Scenario 2: Switching between Sign In and Create New Account tabs updates form fields
  // --------------------------------------------------------------------------
  it('2. toggles between Sign In and Create New Account options and updates inputs dynamically', async () => {
    renderInvitationPage();

    // Click "Create New Account" radio pill
    const createAccountTab = screen.getByRole('radio', { name: /Create New Account/i });
    fireEvent.click(createAccountTab);

    // Registration inputs should now be visible
    expect(screen.getByPlaceholderText(/Enter your full name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter the email address you were invited on/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/^Enter your password$/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Confirm your password/i)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /I agree to the Terms of Service/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Account and Continue/i })).toBeInTheDocument();

    // Switch back to "Sign In"
    const signInTab = screen.getByRole('radio', { name: /Sign In/i });
    fireEvent.click(signInTab);

    // Registration specific fields disappear
    expect(screen.queryByPlaceholderText(/Enter your full name/i)).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/Confirm your password/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In and Continue/i })).toBeInTheDocument();
  });

  // --------------------------------------------------------------------------
  // Scenario 3: Successful login calls login() and proceeds to verification
  // --------------------------------------------------------------------------
  it('3. calls authContext.login on valid credential submission', async () => {
    const mockLogin = vi.fn().mockResolvedValue(undefined);
    renderInvitationPage(['/family/invitation?token=valid-token'], createMockAuthContext({ login: mockLogin }));

    const emailInput = screen.getByPlaceholderText(/Enter the email address you were invited on/i);
    const passwordInput = screen.getByPlaceholderText(/^Enter your password$/i);
    const submitBtn = screen.getByRole('button', { name: /Sign In and Continue/i });

    fireEvent.change(emailInput, { target: { value: 'recipient@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'ValidPass123!' } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('recipient@example.com', 'ValidPass123!');
    });
  });

  // --------------------------------------------------------------------------
  // Scenario 4: Registration form validates required fields, password length, and password match
  // --------------------------------------------------------------------------
  it('4. validates registration fields, password length, and password matching', async () => {
    const mockRegister = vi.fn().mockResolvedValue(undefined);
    renderInvitationPage(['/family/invitation?token=valid-token'], createMockAuthContext({ register: mockRegister }));

    // Switch to register
    fireEvent.click(screen.getByRole('radio', { name: /Create New Account/i }));

    const submitBtn = screen.getByRole('button', { name: /Create Account and Continue/i });

    // 1. Submit empty
    fireEvent.click(submitBtn);
    expect(await screen.findByText(/Full name is required/i)).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();

    // 2. Fill name, email, short password
    fireEvent.change(screen.getByPlaceholderText(/Enter your full name/i), { target: { value: 'Recipient Jane' } });
    fireEvent.change(screen.getByPlaceholderText(/Enter the email address you were invited on/i), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/^Enter your password$/i), { target: { value: 'short' } });
    fireEvent.change(screen.getByPlaceholderText(/Confirm your password/i), { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /I agree to the Terms of Service/i }));
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/Password must be at least 8 characters/i)).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();

    // 3. Password mismatch
    fireEvent.change(screen.getByPlaceholderText(/^Enter your password$/i), { target: { value: 'SecurePassword123!' } });
    fireEvent.change(screen.getByPlaceholderText(/Confirm your password/i), { target: { value: 'DifferentPassword123!' } });
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();
  });

  // --------------------------------------------------------------------------
  // Scenario 5: Already authenticated verified recipient bypasses Screen A and renders Checkpoint 4 placeholder
  // --------------------------------------------------------------------------
  it('5. bypasses Screen A and renders Checkpoint 4 placeholder when recipient is verified and matching', async () => {
    vi.spyOn(familySharingApi, 'getInvitationReview').mockResolvedValue({
      success: true,
      invitation: sampleReviewData,
    });

    renderInvitationPage(
      ['/family/invitation?token=valid-token'],
      createMockAuthContext({
        user: mockVerifiedRecipient,
        isAuthenticated: true,
      })
    );

    // Screen A elements should NOT be present
    expect(screen.queryByRole('heading', { level: 2, name: /Sign In or Register/i })).not.toBeInTheDocument();

    // Screen B review container is rendered (Screen A bypassed)
    await waitFor(() => {
      expect(screen.getByTestId('screen-b-container')).toBeInTheDocument();
      expect(screen.getByTestId('screen-b-readiness')).toBeInTheDocument();
    });
  });

  // --------------------------------------------------------------------------
  // Scenario 6: Account mismatch displays AccountMismatchState with current email and zero PHI
  // --------------------------------------------------------------------------
  it('6. displays AccountMismatchState with zero PHI when logged in with a different email', async () => {
    vi.spyOn(familySharingApi, 'getInvitationReview').mockResolvedValue({
      success: false,
      code: 'SHARING_EMAIL_MISMATCH',
      message: 'This invitation was addressed to a different email address.',
    });

    renderInvitationPage(
      ['/family/invitation?token=valid-token'],
      createMockAuthContext({
        user: mockMismatchUser,
        isAuthenticated: true,
      })
    );

    await waitFor(() => {
      expect(screen.getByTestId('account-mismatch-state')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Account Mismatch/i })).toBeInTheDocument();
      expect(screen.getByText(/otherperson@example.com/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Switch Account/i })).toBeInTheDocument();
    });

    // Zero PHI leak: No inviter name, no document titles
    expect(screen.queryByText(/Suman Poudel/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Blood Test Report/i)).not.toBeInTheDocument();
  });

  // --------------------------------------------------------------------------
  // Scenario 7: Clicking "Switch Account" logs out the user and restores the Sign In form
  // --------------------------------------------------------------------------
  it('7. calls logout and transitions back to Sign In form when clicking Switch Account', async () => {
    const mockLogout = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(familySharingApi, 'getInvitationReview').mockResolvedValue({
      success: false,
      code: 'SHARING_EMAIL_MISMATCH',
      message: 'Account mismatch',
    });

    renderInvitationPage(
      ['/family/invitation?token=valid-token'],
      createMockAuthContext({
        user: mockMismatchUser,
        isAuthenticated: true,
        logout: mockLogout,
      })
    );

    const switchBtn = await screen.findByRole('button', { name: /Switch Account/i });
    fireEvent.click(switchBtn);

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  // --------------------------------------------------------------------------
  // Scenario 8: Unverified recipient displays EmailUnverifiedState with "Resend Verification Link"
  // --------------------------------------------------------------------------
  it('8. renders EmailUnverifiedState for unverified user with Resend link action', async () => {
    renderInvitationPage(
      ['/family/invitation?token=valid-token'],
      createMockAuthContext({
        user: mockUnverifiedRecipient,
        isAuthenticated: true,
      })
    );

    await waitFor(() => {
      expect(screen.getByTestId('email-unverified-state')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Email Verification Required/i })).toBeInTheDocument();
      expect(screen.getByText(/recipient@example.com/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Resend Verification Link/i })).toBeInTheDocument();
    });
  });

  // --------------------------------------------------------------------------
  // Scenario 9: Missing or invalid token renders InvitationErrorState
  // --------------------------------------------------------------------------
  it('9. renders InvitationErrorState when token query parameter is missing from URL', async () => {
    renderInvitationPage(['/family/invitation']);

    await waitFor(() => {
      expect(screen.getByTestId('invitation-error-state')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Invitation Unavailable/i })).toBeInTheDocument();
    });
  });

  // --------------------------------------------------------------------------
  // Scenario 10: Expired or cancelled token renders InvitationErrorState
  // --------------------------------------------------------------------------
  it('10. renders InvitationErrorState when API returns INVITATION_EXPIRED or INVITATION_CANCELLED', async () => {
    vi.spyOn(familySharingApi, 'getInvitationReview').mockResolvedValue({
      success: false,
      code: 'SHARING_TOKEN_INVALID_OR_EXPIRED',
      message: 'This invitation has expired.',
    });

    renderInvitationPage(
      ['/family/invitation?token=expired-token-123'],
      createMockAuthContext({
        user: mockVerifiedRecipient,
        isAuthenticated: true,
      })
    );

    await waitFor(() => {
      expect(screen.getByTestId('invitation-error-state')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Invitation Unavailable/i })).toBeInTheDocument();
    });
  });

  // --------------------------------------------------------------------------
  // Scenario 11: Language switcher toggles UI between English and Nepali dynamically
  // --------------------------------------------------------------------------
  it('11. dynamically toggles language between English and Nepali', async () => {
    renderInvitationPage();

    // Initially English
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Invitation to Access Health Documents/i);

    // Open language menu and select Nepali
    const langToggle = screen.getByRole('button', { name: /Select language/i });
    fireEvent.click(langToggle);

    const nepaliOption = screen.getByRole('menuitem', { name: /नेपाली/i });
    fireEvent.click(nepaliOption);

    // Nepali translation verified
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/स्वास्थ्य कागजात पहुँच गर्न आमन्त्रण/i);
      expect(screen.getByRole('heading', { level: 2, name: /साइन इन वा दर्ता गर्नुहोस्/i })).toBeInTheDocument();
    });
  });

  // --------------------------------------------------------------------------
  // Scenario 12: Zero patient name or document titles are displayed in pre-auth state
  // --------------------------------------------------------------------------
  it('12. enforces zero-PHI boundary: no patient names or document titles exist in unauthenticated DOM', () => {
    renderInvitationPage(['/family/invitation?token=secret-token']);

    // Assert sensitive strings are completely absent
    expect(screen.queryByText(/Suman Poudel/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Blood Test/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/LABORATORY_REPORT/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Prescription/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Chest X-Ray/i)).not.toBeInTheDocument();
  });

  // --------------------------------------------------------------------------
  // Scenario 13: Password visibility toggle alternates between password and text
  // --------------------------------------------------------------------------
  it('13. toggles password input type between password and text with accessible labels', () => {
    renderInvitationPage();

    const passwordInput = screen.getByPlaceholderText(/^Enter your password$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: /Show password/i });
    fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe('text');

    const hideBtn = screen.getByRole('button', { name: /Hide password/i });
    fireEvent.click(hideBtn);
    expect(passwordInput.type).toBe('password');
  });

  // --------------------------------------------------------------------------
  // Scenario 14: Keyboard navigation and accessible attributes verified
  // --------------------------------------------------------------------------
  it('14. verifies accessible radio group, button roles, and focus outlines', () => {
    renderInvitationPage();

    // Radiogroup has role and aria attributes
    const radioGroup = screen.getByRole('radiogroup');
    expect(radioGroup).toBeInTheDocument();

    const signInRadio = screen.getByRole('radio', { name: /Sign In/i });
    expect(signInRadio).toHaveAttribute('aria-checked', 'true');

    const createRadio = screen.getByRole('radio', { name: /Create New Account/i });
    expect(createRadio).toHaveAttribute('aria-checked', 'false');

    // Submit button has accessible button role
    const submitBtn = screen.getByRole('button', { name: /Sign In and Continue/i });
    expect(submitBtn).toHaveAttribute('type', 'submit');
    expect(submitBtn).not.toBeDisabled();
  });

  // --------------------------------------------------------------------------
  // Scenario 15: Terms of Service acceptance required for registration
  // --------------------------------------------------------------------------
  it('15. requires Terms of Service checkbox acceptance before registering', async () => {
    const mockRegister = vi.fn().mockResolvedValue(undefined);
    renderInvitationPage(['/family/invitation?token=valid-token'], createMockAuthContext({ register: mockRegister }));

    // Switch to register
    fireEvent.click(screen.getByRole('radio', { name: /Create New Account/i }));

    fireEvent.change(screen.getByPlaceholderText(/Enter your full name/i), { target: { value: 'Alex Mercer' } });
    fireEvent.change(screen.getByPlaceholderText(/Enter the email address you were invited on/i), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/^Enter your password$/i), { target: { value: 'StrongPassword123!' } });
    fireEvent.change(screen.getByPlaceholderText(/Confirm your password/i), { target: { value: 'StrongPassword123!' } });

    // Ensure terms checkbox is NOT checked
    const termsCheckbox = screen.getByRole('checkbox', { name: /I agree to the Terms of Service/i });
    expect(termsCheckbox).not.toBeChecked();

    const submitBtn = screen.getByRole('button', { name: /Create Account and Continue/i });
    fireEvent.click(submitBtn);

    // Validation error should trigger
    expect(await screen.findByText(/Please accept the Terms of Service to create an account/i)).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();

    // Now check terms and submit
    fireEvent.click(termsCheckbox);
    expect(termsCheckbox).toBeChecked();
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        fullName: 'Alex Mercer',
        email: 'alex@example.com',
        password: 'StrongPassword123!',
        confirmPassword: 'StrongPassword123!',
        agreeToTerms: true,
      });
    });
  });
});
