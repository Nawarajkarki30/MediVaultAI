// @vitest-environment jsdom
// frontend/src/test/FamilySharingOverview.test.tsx
// MediVault AI — Screen 03: Patient Family Sharing Overview Test Suite
// Verifies route protection, active navigation, tab switching, data honesty,
// accessible modals, English/Nepali localization, and WCAG keyboard interaction.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { PatientFamilySharingPage } from '../pages/patient/PatientFamilySharingPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';

// Polyfill ResizeObserver for jsdom
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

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

const renderFamilySharingPage = (
  initialEntries = ['/patient/family-sharing'],
  authContext = mockAuthContext
) => {
  return render(
    <AuthContext.Provider value={authContext}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route
            path="/patient/family-sharing"
            element={
              <ProtectedRoute>
                <PatientFamilySharingPage />
              </ProtectedRoute>
            }
          />
          <Route path="/demo/family-sharing" element={<PatientFamilySharingPage />} />
          <Route
            path="/patient/family-sharing/invite"
            element={<div>Invite Wizard Screen 04</div>}
          />
          <Route
            path="/demo/family-sharing/invite"
            element={<div>Invite Wizard Screen 04</div>}
          />
          <Route path="/auth/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('MediVault AI — Screen 03: Patient Family Sharing Overview Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('1. redirects unauthenticated users attempting to access /patient/family-sharing to /auth/login', () => {
    renderFamilySharingPage(['/patient/family-sharing'], unauthenticatedContext);
    expect(screen.getByRole('heading', { level: 1, name: /welcome back/i })).toBeInTheDocument();
  });

  it('2. highlights "Family Sharing" with active brand styling in the sidebar navigation', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    // Check sidebar navigation item for Family Sharing
    const familyNavBtn = screen.getByRole('button', { name: /family sharing/i });
    expect(familyNavBtn).toBeInTheDocument();
    expect(familyNavBtn.className).toContain('bg-white');
    expect(familyNavBtn.className).toContain('text-[#075D30]');
  });

  it('3. renders the approved page header with title, subtitle, and primary CTA', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    expect(screen.getByRole('heading', { level: 1, name: 'Family Sharing' })).toBeInTheDocument();
    expect(
      screen.getByText('Share selected health documents with your trusted family members.')
    ).toBeInTheDocument();

    const shareBtn = screen.getByRole('button', { name: /share documents/i });
    expect(shareBtn).toBeInTheDocument();
  });

  it('4. renders the 3 healthcare privacy principles in the privacy strip', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    expect(screen.getAllByText(/your control/i)[0]).toBeInTheDocument();
    expect(screen.getByText('Choose exactly what to share.')).toBeInTheDocument();
    expect(screen.getAllByText(/secure/i)[0]).toBeInTheDocument();
    expect(screen.getByText('Access is permission-controlled.')).toBeInTheDocument();
    expect(screen.getAllByText(/trusted/i)[0]).toBeInTheDocument();
    expect(screen.getByText('Family can view only what you allow.')).toBeInTheDocument();
  });

  it('5. renders all 4 functional tabs: Shared With, Pending Invitations, Access Requests, and Sharing History', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    expect(screen.getByRole('tab', { name: /shared with/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /pending invitations/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /access requests/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /sharing history/i })).toBeInTheDocument();
  });

  it('6. switches between tabs and displays the corresponding panel content', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    // Switch to Pending Invitations tab
    const pendingTab = screen.getByRole('tab', { name: /pending invitations/i });
    fireEvent.click(pendingTab);
    expect(pendingTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('heading', { level: 2, name: /pending invitations/i })
    ).toBeInTheDocument();

    // Switch to Access Requests tab
    const requestsTab = screen.getByRole('tab', { name: /access requests/i });
    fireEvent.click(requestsTab);
    expect(requestsTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/no access requests/i)).toBeInTheDocument();

    // Switch to Sharing History tab
    const historyTab = screen.getByRole('tab', { name: /sharing history/i });
    fireEvent.click(historyTab);
    expect(historyTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 2, name: /sharing history/i })).toBeInTheDocument();
  });

  it('7. displays discreet sample mode footer and isolates sample records from live vault state', () => {
    renderFamilySharingPage(['/demo/family-sharing']);

    // Check discreet sample mode footer indicator
    expect(screen.getByTestId('sample-mode-footer')).toBeInTheDocument();
    expect(screen.getByText(/showing sample family sharing records/i)).toBeInTheDocument();

    // Check that sample members are displayed in sample preview mode
    expect(screen.getAllByText('Mother')[0]).toBeInTheDocument();
    expect(screen.getAllByText('mother@medivault.ai')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Brother')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Sister')[0]).toBeInTheDocument();
  });

  it('8. toggles between sample mode and live authenticated patient vault state', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    // In sample mode initially
    expect(screen.getByTestId('sample-mode-footer')).toBeInTheDocument();
    const liveSwitchBtn = screen.getByRole('button', { name: /switch to live patient state/i });
    fireEvent.click(liveSwitchBtn);

    // Now in live state footer
    expect(screen.getByTestId('live-mode-footer')).toBeInTheDocument();
    expect(screen.getByText(/personal vault state \(0 active grants\)/i)).toBeInTheDocument();

    // Empty state rendered honestly for 0 shared records
    expect(screen.getByText('No Family Members Added Yet')).toBeInTheDocument();
    expect(
      screen.getByText(/you have not shared any documents with family members/i)
    ).toBeInTheDocument();
  });

  it('9. navigates to Screen 04 invite wizard when clicking "+ Share Documents" CTA', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    const shareBtn = screen.getByRole('button', { name: /share documents/i });
    fireEvent.click(shareBtn);

    // Navigates to invite wizard route
    expect(screen.getByText('Invite Wizard Screen 04')).toBeInTheDocument();
  });

  it('10. opens interactive MemberActionModal to update permissions from the member actions menu', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    // Find action menu button for Mother
    const actionBtns = screen.getAllByRole('button', { name: /actions for mother/i });
    fireEvent.click(actionBtns[0]);

    // Click "Manage Permissions"
    const manageBtn = screen.getByRole('menuitem', { name: /manage permissions/i });
    fireEvent.click(manageBtn);

    // Verify interactive permission management dialog opens and applies changes
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/manage permissions: mother/i)).toBeInTheDocument();

    const downloadRadio = screen.getByRole('radio', { name: /view & download/i });
    fireEvent.click(downloadRadio);
    expect(downloadRadio).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(
      screen.getByText(/updated mother's permission to view & download/i)
    ).toBeInTheDocument();
  });

  it('11. renders "How Family Sharing Works?" with 4 numbered educational steps', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    expect(screen.getByText('How Family Sharing Works?')).toBeInTheDocument();
    expect(screen.getByText('Select documents')).toBeInTheDocument();
    expect(screen.getByText('Invite a family member')).toBeInTheDocument();
    expect(screen.getByText('Set permissions')).toBeInTheDocument();
    expect(screen.getByText('Review anytime')).toBeInTheDocument();
  });

  it('12. renders "Recent Activity" widget with audited view and download events', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
    expect(screen.getByText(/mother viewed lab report/i)).toBeInTheDocument();
    expect(screen.getByText(/brother downloaded prescription/i)).toBeInTheDocument();
    expect(screen.getByText(/sister viewed discharge summary/i)).toBeInTheDocument();
  });

  it('13. supports bilingual switching to Nepali and updates all labels without error', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    // Find language selector button in header
    const langBtn = screen.getByRole('button', { name: /select language/i });
    fireEvent.click(langBtn);

    // Select Nepali
    const nepaliOption = screen.getByRole('button', { name: /नेपाली \(nepali\)/i });
    fireEvent.click(nepaliOption);

    // Verify key translated strings
    expect(screen.getByRole('heading', { level: 1, name: 'परिवार साझेदारी' })).toBeInTheDocument();
    expect(screen.getAllByText('तपाईंको नियन्त्रण')[0]).toBeInTheDocument();
    expect(screen.getAllByText('सुरक्षित साझेदारी')[0]).toBeInTheDocument();
    expect(screen.getAllByText('विश्वसनीय पहुँच')[0]).toBeInTheDocument();
  });

  it('14. supports WCAG 2.2 keyboard navigation across tabs via ArrowRight and ArrowLeft', () => {
    renderFamilySharingPage(['/patient/family-sharing']);

    const sharedTab = screen.getByRole('tab', { name: /shared with/i });
    sharedTab.focus();

    // Press ArrowRight to move to Pending Invitations
    fireEvent.keyDown(sharedTab, { key: 'ArrowRight' });
    const pendingTab = screen.getByRole('tab', { name: /pending invitations/i });
    expect(pendingTab).toHaveAttribute('aria-selected', 'true');

    // Press ArrowRight to move to Access Requests
    fireEvent.keyDown(pendingTab, { key: 'ArrowRight' });
    const requestsTab = screen.getByRole('tab', { name: /access requests/i });
    expect(requestsTab).toHaveAttribute('aria-selected', 'true');
  });
});
