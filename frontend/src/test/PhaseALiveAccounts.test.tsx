import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { PatientDashboardPage } from '../pages/patient/PatientDashboardPage';
import { PatientVaultPage } from '../pages/patient/PatientVaultPage';
import { PatientAIExplanationDetailPage } from '../pages/patient/PatientAIExplanationDetailPage';
import { PatientCompanionsPage } from '../pages/patient/PatientCompanionsPage';
import { PatientSettingsPage } from '../pages/patient/PatientSettingsPage';
import { PatientFamilySharingPage } from '../pages/patient/PatientFamilySharingPage';
import { vaultApi } from '../services/vault.api';
import { familySharingApi } from '../services/familySharing.api';
import { companionsApi } from '../services/companions.api';
import { patientProfileApi } from '../services/patientProfile.api';

const liveAuthContext: AuthContextType = {
  user: {
    id: 'usr-live-1',
    fullName: 'Nawaraj Karki',
    email: 'nawaraj@medivault.ai',
    role: 'PATIENT',
    emailVerified: true,
    emailVerifiedAt: '2026-12-24T00:00:00.000Z',
    createdAt: '2026-12-24T00:00:00.000Z',
    updatedAt: '2026-12-24T00:00:00.000Z',
  },
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshUser: vi.fn(),
};

function renderLiveRoute(initialEntry: string, element: React.ReactNode, routePath = initialEntry) {
  return render(
    <AuthContext.Provider value={liveAuthContext}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path={routePath} element={element} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Phase A — Live Accounts Show Strictly Real Data (Zero Sample Leaks)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('medivault_live_session', 'true');
    window.localStorage.setItem('medivault_dashboard_lang', 'en');

    vi.spyOn(vaultApi, 'listDocuments').mockResolvedValue({
      success: true,
      documents: [],
      stats: { usedBytes: 0, quotaBytes: 100 * 1024 * 1024, documentCount: 0, usedPercentage: 0 },
    });
    vi.spyOn(familySharingApi, 'getPatientGrants').mockResolvedValue({ grants: [] });
    vi.spyOn(familySharingApi, 'getPatientInvitations').mockResolvedValue({
      success: true,
      invitations: [],
    });
    vi.spyOn(familySharingApi, 'getPatientHistory').mockResolvedValue({ events: [] });
    vi.spyOn(companionsApi, 'listCompanions').mockResolvedValue({
      success: true,
      companions: [],
    });
    vi.spyOn(companionsApi, 'listVisits').mockResolvedValue({
      success: true,
      visits: [],
    });
    vi.spyOn(patientProfileApi, 'getProfile').mockResolvedValue({
      success: true,
      profile: {
        bloodGroup: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        preferredLanguage: 'en',
        audioSlowMode: false,
        updatedAt: null,
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('Dashboard: new live account sees empty AI preview (no vitamin D sample) and 0 unread notifications', async () => {
    renderLiveRoute('/patient/dashboard', <PatientDashboardPage />);

    await waitFor(() => {
      expect(screen.getByText(/No report summaries yet/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/vitamin D slightly low/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/City Medical Center/i)).not.toBeInTheDocument();
  });

  it('Health Vault: new live account sees empty vault state, zero fake documents, and no Restore Records button', async () => {
    renderLiveRoute('/patient/vault', <PatientVaultPage />);

    await waitFor(() => {
      expect(screen.getByText(/Your Health Vault is empty/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Blood Test Report/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Restore Records/i })).not.toBeInTheDocument();
  });

  it('AI Explanations: new live account sees clean empty state and never synthetic demonstration liver panel', async () => {
    renderLiveRoute(
      '/patient/explanations',
      <PatientAIExplanationDetailPage />,
      '/patient/explanations'
    );

    await waitFor(() => {
      expect(screen.getByText(/No report selected to explain yet/i)).toBeInTheDocument();
    });
    expect(screen.queryByTestId('synthetic-demo-banner')).not.toBeInTheDocument();
    expect(screen.queryByText(/Liver Function Panel/i)).not.toBeInTheDocument();
  });

  it('Hospital Companions: new live account has 0 visits and no hardcoded Oct 31 / Gate Code 4829 visit', async () => {
    renderLiveRoute('/patient/companions', <PatientCompanionsPage />);

    await waitFor(() => {
      expect(companionsApi.listVisits).toHaveBeenCalled();
    });
    expect(screen.queryByText(/Gate Code 4829/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Oct 31/i)).not.toBeInTheDocument();
  });

  it('Profile & Settings: new live account has empty emergency contact fields (no Ramesh Karki fixture)', async () => {
    renderLiveRoute('/patient/settings', <PatientSettingsPage />);

    await waitFor(() => {
      expect(patientProfileApi.getProfile).toHaveBeenCalled();
    });
    const nameInput = screen.getByLabelText(/Emergency Contact/i) as HTMLInputElement;
    const phoneInput = screen.getByLabelText(/Emergency Phone Number/i) as HTMLInputElement;
    expect(nameInput.value).toBe('');
    expect(phoneInput.value).toBe('');
  });

  it('Family Sharing: live account hides the developer demo switcher footer', async () => {
    renderLiveRoute('/patient/family-sharing', <PatientFamilySharingPage />);

    await waitFor(() => {
      expect(familySharingApi.getPatientGrants).toHaveBeenCalled();
    });
    expect(screen.queryByTestId('sample-mode-footer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('live-mode-footer')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Switch to Live/i })).not.toBeInTheDocument();
  });
});
