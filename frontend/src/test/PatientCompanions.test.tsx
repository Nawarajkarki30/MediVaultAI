// @vitest-environment jsdom
// frontend/src/test/PatientCompanions.test.tsx
// MediVault AI — Hospital Companions (Non-Medical Patient Support Assistants) Test Suite

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { PatientCompanionsPage } from '../pages/patient/PatientCompanionsPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';

const mockUser: SafeUser = {
  id: 'usr-nawaraj',
  fullName: 'Nawaraj Karki',
  email: 'nawaraj@medivault.ai',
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

const renderCompanions = (auth = mockAuthContext) => {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/patient/companions']}>
        <Routes>
          <Route path="/auth/login" element={<LoginPage />} />
          <Route
            path="/patient/companions"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientCompanionsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('MediVault AI — Hospital Companions Workspace Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.setItem('medivault_dashboard_lang', 'en');
  });

  it('1. redirects unauthenticated users to /auth/login', () => {
    renderCompanions(unauthenticatedContext);
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('2. renders verified Nepal companions and strict non-medical safeguards', () => {
    renderCompanions();

    expect(
      screen.getByRole('heading', { level: 1, name: /hospital companions/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/national id & background verified/i)).toBeInTheDocument();
    expect(screen.getByText(/zero access to medical records/i)).toBeInTheDocument();

    expect(screen.getByText('Sita Gurung')).toBeInTheDocument();
    expect(screen.getByText('Bikash Shrestha')).toBeInTheDocument();
    expect(screen.getByText('Meena Jha')).toBeInTheDocument();
    expect(screen.getByText('Rajan Adhikari')).toBeInTheDocument();
  });

  it('3. filters companions by hospital area and spoken language', () => {
    renderCompanions();

    fireEvent.click(screen.getByRole('button', { name: /^patan hospital$/i }));
    expect(screen.getByText('Bikash Shrestha')).toBeInTheDocument();
    expect(screen.queryByText('Rajan Adhikari')).not.toBeInTheDocument();

    const langSelect = screen.getByLabelText(/filter by spoken language/i);
    fireEvent.change(langSelect, { target: { value: 'Newari' } });
    expect(screen.getByText('Bikash Shrestha')).toBeInTheDocument();
    expect(screen.queryByText('Meena Jha')).not.toBeInTheDocument();
  });

  it('4. opens CompanionProfileModal with credentials and non-medical scope boundaries', () => {
    renderCompanions();

    const profileBtns = screen.getAllByRole('button', { name: /^profile$/i });
    fireEvent.click(profileBtns[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/national citizenship id verified/i)).toBeInTheDocument();
    expect(screen.getByText(/can help with/i)).toBeInTheDocument();
    expect(screen.getByText(/does not provide/i)).toBeInTheDocument();
    expect(screen.getByText(/viewing your private health vault documents/i)).toBeInTheDocument();
  });

  it('5. displays My Visits with 4-digit Secure Handshake Gate Code and live progress stages', () => {
    renderCompanions();

    fireEvent.click(screen.getByRole('tab', { name: /my visits/i }));

    expect(screen.getByText(/gate handshake code/i)).toBeInTheDocument();
    expect(screen.getByText('4829')).toBeInTheDocument();
    expect(screen.getByText(/^Confirmed$/i)).toBeInTheDocument();
    expect(screen.getByText(/met at gate/i)).toBeInTheDocument();
    expect(screen.getByText(/returned safely/i)).toBeInTheDocument();
  });

  it('6. enforces mandatory non-medical consent in 2-step Request Visit sheet and creates a visit', () => {
    renderCompanions();

    fireEvent.click(screen.getByTestId('request-companion-cta'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /continue to review/i }));

    const confirmBtn = screen.getByTestId('confirm-companion-visit-btn');
    expect(confirmBtn).toBeDisabled();

    fireEvent.click(screen.getByTestId('companion-boundary-checkbox'));
    expect(confirmBtn).toBeEnabled();

    fireEvent.click(confirmBtn);

    // Switches to My Visits and displays toast with new 4-digit gate code
    expect(screen.getByRole('status')).toHaveTextContent(/gate code:/i);
    expect(screen.getAllByText(/gate handshake code/i).length).toBe(2);
  });

  it('7. highlights Hospital Companions in sidebar navigation', () => {
    renderCompanions();
    const companionsNav = screen.getByRole('button', { name: /hospital companions/i });
    expect(companionsNav).toHaveClass('bg-white');
    expect(companionsNav).toHaveClass('text-[#075D30]');
  });
});
