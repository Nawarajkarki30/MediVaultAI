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
              badgeCode: 'MV-COMP-101',
              nameEn: 'Kiran Thapa',
              nameNe: 'किरण थापा',
              gender: 'male',
              initials: 'KT',
              avatarBg: '#E6F2EB',
              avatarText: '#075D30',
              cityEn: 'Lalitpur',
              cityNe: 'ललितपुर',
              baseLat: 27.6644,
              baseLng: 85.3188,
              serviceRadiusKm: 3,
              isOnline: false,
              fixedFeeNpr: 450,
              verificationTagEn: 'Pending MediVault Citizenship & OPCR Review',
              verificationTagNe: 'जाँच बाँकी',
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
              suspensionReason: null,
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
    expect(
      screen.getByRole('heading', { level: 1, name: /Coverage & Availability/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^5 km$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save Coverage & Profile/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Coverage area, radius, and profile saved/i);

    // Switch to Nepali
    fireEvent.click(screen.getByRole('button', { name: /^ने$/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /सेवा क्षेत्र र उपलब्धता/i })
    ).toBeInTheDocument();
  });

  it('7. allows verified Biratnagar companion to accept a nearby 3 km request and toggle Online/Offline', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Nearby Requests \(Within 3 km\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Hari K\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Accept Request/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Accepted request at Koshi Hospital/i);

    const onlineToggle = screen.getByRole('switch');
    fireEvent.click(onlineToggle);
    expect(screen.getByText(/You are currently Offline/i)).toBeInTheDocument();
  });

  it('8. displays Suspended Account lockout screen when verificationStatus is SUSPENDED', () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage
            initialProfileOverride={{
              id: 'comp-susp-1',
              badgeCode: 'MV-COMP-099',
              nameEn: 'Test Companion',
              nameNe: 'Test Companion',
              gender: 'male',
              initials: 'TC',
              avatarBg: '#E6F2EB',
              avatarText: '#075D30',
              cityEn: 'Biratnagar',
              cityNe: 'विराटनगर',
              baseLat: 26.4565,
              baseLng: 87.2745,
              serviceRadiusKm: 3,
              isOnline: false,
              fixedFeeNpr: 450,
              verificationTagEn: 'Suspended',
              verificationTagNe: 'निलम्बित',
              hospitalAreas: ['biratnagar'],
              familiarHospitalsEn: ['Koshi Hospital'],
              familiarHospitalsNe: ['कोशी अस्पताल'],
              languagesEn: ['Nepali'],
              languagesNe: ['नेपाली'],
              supportSkills: ['opd-registration'],
              completedVisits: 3,
              verificationStatus: 'SUSPENDED',
              nationalIdVerified: true,
              backgroundCheckedAt: null,
              suspensionReason: 'Auto-suspended due to THEFT_OR_MISSING_VALUABLES safety report.',
              availabilityEn: 'Suspended',
              availabilityNe: 'निलम्बित',
              bioEn: 'Bio',
              bioNe: 'Bio',
              credentialsEn: [],
              credentialsNe: [],
            }}
          />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Account Suspended — Under Safety Review/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Accept Request/i })).not.toBeInTheDocument();
  });

  it('9. enforces mandatory non-medical boundary pledge on /companion/apply', () => {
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
    fireEvent.change(screen.getByLabelText(/Nepal mobile number/i), {
      target: { value: '+977 9812-449012' },
    });
    fireEvent.change(screen.getByLabelText(/Citizenship Certificate No/i), {
      target: { value: '14-01-76-04108' },
    });
    fireEvent.change(screen.getByLabelText(/Nepal Police OPCR Ref/i), {
      target: { value: 'OPCR-2026-99104' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/Brief introduction/i), {
      target: { value: 'Experienced guiding seniors around Patan Hospital OPD and pharmacy.' },
    });

    // Submit without ticking non-medical pledge
    fireEvent.click(screen.getByRole('button', { name: /Submit Companion Application/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/non-medical hospital accompaniment boundary/i);
  });

  it('10. renders visit-day Call Patient button and Companion Emergency (102/100/1145) sheet', async () => {
    render(
      <AuthContext.Provider value={buildAuthContext(companionUser)}>
        <MemoryRouter initialEntries={['/companion/dashboard']}>
          <CompanionDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    const callLink = screen.getByRole('link', { name: /Call Patient/i });
    expect(callLink).toHaveAttribute('href', 'tel:+9779842-119044');

    fireEvent.click(screen.getByRole('button', { name: /Emergency \(102 \/ 100\)/i }));
    expect(screen.getByText(/Visit Emergency & Safety/i)).toBeInTheDocument();
    expect(screen.getByText(/Women's Helpline/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Log Emergency Alert/i }));
    await waitFor(() => {
      expect(screen.getByText(/Emergency Alert Logged/i)).toBeInTheDocument();
    });
  });
});
