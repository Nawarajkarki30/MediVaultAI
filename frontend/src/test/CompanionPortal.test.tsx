// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { CompanionDashboardPage } from '../pages/companion/CompanionDashboardPage';
import { CompanionApplyPage } from '../pages/companion/CompanionApplyPage';
import { SafeUser } from '../types/auth';

const companionUser: SafeUser = {
  id: 'usr-comp-01',
  fullName: 'Sita Gurung',
  email: 'sita.companion@example.com',
  role: 'COMPANION',
  emailVerified: true,
  emailVerifiedAt: '2026-10-31T00:00:00.000Z',
  createdAt: '2026-10-31T00:00:00.000Z',
  updatedAt: '2026-10-31T00:00:00.000Z',
};

const patientUser: SafeUser = {
  ...companionUser,
  id: 'usr-pat-01',
  role: 'PATIENT',
};

const buildAuthContext = (user: SafeUser | null): AuthContextType => ({
  user,
  isAuthenticated: Boolean(user),
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn().mockResolvedValue(undefined),
  refreshUser: vi.fn(),
});

describe('MediVault AI — Hospital Companion Portal (Role.COMPANION) Suite', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('1. redirects PATIENT users away from /companion/dashboard to /patient/dashboard', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(patientUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <Routes>
            <Route
              path="/companion/dashboard"
              element={
                <ProtectedRoute allowedRoles={['COMPANION']}>
                  <CompanionDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/patient/dashboard" element={<div>Patient Home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText('Patient Home')).toBeInTheDocument();
  });

  it('2. renders verified Companion Portal with Zero-PHI isolation and zero Vault/AI navigation links', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Namaste, Sita/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Zero Health Vault Access|Zero Vault Access/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Ram Prasad Karki/i)).toBeInTheDocument();
    expect(screen.getByText(/Main OPD Registration Gate/i)).toBeInTheDocument();

    // Strict Zero-PHI UI check: no Health Vault or AI Explanations nav items exist in Companion shell
    expect(screen.queryByRole('button', { name: /My Health Vault/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /AI Explanations/i })).not.toBeInTheDocument();
  });

  it('3. enforces 4-digit Gate Handshake Code verification (rejects wrong PIN, accepts 4829)', async () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Enter 4-Digit Gate Code/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const digit1 = screen.getByLabelText(/Gate code digit 1/i);
    const digit2 = screen.getByLabelText(/Gate code digit 2/i);
    const digit3 = screen.getByLabelText(/Gate code digit 3/i);
    const digit4 = screen.getByLabelText(/Gate code digit 4/i);

    // Wrong code first
    fireEvent.change(digit1, { target: { value: '1' } });
    fireEvent.change(digit2, { target: { value: '2' } });
    fireEvent.change(digit3, { target: { value: '3' } });
    fireEvent.change(digit4, { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Gate Handshake/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Incorrect 4-digit Gate Handshake Code/i);
    });

    // Correct code 4829
    fireEvent.change(digit1, { target: { value: '4829' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Gate Handshake/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Mark Arrived at OPD \/ Lab/i })).toBeInTheDocument();
    });
  });

  it('4. advances visit through At OPD / Lab and requires 2 safety checkboxes to complete Returned Safely', async () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    // Step 1 -> 2 via Gate Code 4829
    fireEvent.click(screen.getByRole('button', { name: /Enter 4-Digit Gate Code/i }));
    fireEvent.change(screen.getByLabelText(/Gate code digit 1/i), { target: { value: '4829' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Gate Handshake/i }));

    // Step 2 -> 3 At OPD / Lab
    const opdBtn = await screen.findByRole('button', { name: /Mark Arrived at OPD \/ Lab/i });
    fireEvent.click(opdBtn);

    // Step 3 -> 4 Confirm Returned Safely
    const returnBtn = await screen.findByRole('button', { name: /Confirm Returned Safely/i });
    fireEvent.click(returnBtn);

    const completeBtn = screen.getByRole('button', { name: /Complete Visit/i });
    expect(completeBtn).toBeDisabled();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(completeBtn).toBeDisabled();

    fireEvent.click(checkboxes[1]);
    expect(completeBtn).not.toBeDisabled();

    fireEvent.click(completeBtn);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Visit completed safely/i);
      expect(screen.getByText(/43 visits completed/i)).toBeInTheDocument();
    });
  });

  it('5. renders calm Pending Verification state when companion profile is PENDING', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage
            initialProfileOverride={{
              id: 'comp-pending-1',
              nameEn: 'Kiran Thapa',
              nameNe: 'किरण थापा',
              initials: 'KT',
              avatarBg: '#E6F2EB',
              avatarText: '#075D30',
              cityEn: 'Lalitpur',
              cityNe: 'ललितपुर',
              hospitalAreas: ['patan'],
              familiarHospitalsEn: ['Patan Hospital'],
              familiarHospitalsNe: ['पाटन अस्पताल'],
              languagesEn: ['Nepali', 'English'],
              languagesNe: ['नेपाली', 'अंग्रेजी'],
              supportSkills: ['opd-registration'],
              completedVisits: 0,
              verificationStatus: 'PENDING',
              nationalIdVerified: false,
              backgroundCheckedAt: null,
              availabilityEn: 'Available weekdays',
              availabilityNe: 'हप्ताको दिनमा उपलब्ध',
              bioEn: 'Helping elderly visitors at Patan Hospital.',
              bioNe: 'पाटन अस्पतालमा सहयोग गर्ने।',
              credentialsEn: ['Non-Medical Hospital Accompaniment Pledge Signed'],
              credentialsNe: ['प्रतिबद्धता हस्ताक्षरित'],
            }}
          />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Your Companion Profile Is Under Review/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enter 4-Digit Gate Code/i })).not.toBeInTheDocument();
  });

  it('6. allows updating availability in Profile tab and switching full workspace to Nepali', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    // Switch to Profile tab
    fireEvent.click(screen.getAllByRole('button', { name: /Availability & Profile|Profile/i })[0]);
    expect(screen.getByText(/Availability & Hospital Coverage/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Available today & tomorrow/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save Profile Changes/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Availability and coverage profile updated/i);

    // Switch to Nepali
    fireEvent.click(screen.getByRole('button', { name: /^ने$/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: /उपलब्धता र अस्पताल क्षेत्र/i })
    ).toBeInTheDocument();
  });

  it('7. enforces mandatory non-medical boundary pledge on /companion/apply', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(null)}>
        <MemoryRouter initialEntries={['/companion/apply']}>
          <CompanionApplyPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Apply as a Hospital Companion/i })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Kiran Thapa' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'kiran@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/Brief introduction/i), {
      target: { value: 'Experienced guiding seniors around Patan Hospital OPD and pharmacy.' },
    });

    // Submit without ticking non-medical pledge
    fireEvent.click(screen.getByRole('button', { name: /Submit Companion Application/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/non-medical hospital accompaniment boundary/i);
  });
});
