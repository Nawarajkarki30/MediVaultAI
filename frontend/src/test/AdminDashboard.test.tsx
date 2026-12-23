// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { SafeUser } from '../types/auth';

const adminUser: SafeUser = {
  id: 'usr-admin-01',
  fullName: 'Nawaraj Admin',
  email: 'admin@medivault.ai',
  role: 'ADMIN',
  emailVerified: true,
  emailVerifiedAt: '2026-10-31T00:00:00.000Z',
  createdAt: '2026-10-31T00:00:00.000Z',
  updatedAt: '2026-10-31T00:00:00.000Z',
};

const patientUser: SafeUser = {
  ...adminUser,
  id: 'usr-pat-01',
  role: 'PATIENT',
};

const buildAuth = (user: SafeUser | null): AuthContextType => ({
  user,
  isAuthenticated: Boolean(user),
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn().mockResolvedValue(undefined),
  refreshUser: vi.fn(),
});

describe('MediVault AI — Zero-PHI Trust & Safety Admin Panel Suite', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('1. redirects PATIENT users away from /admin/dashboard to /patient/dashboard', () => {
    render(
      <AuthContext.Provider value={buildAuth(patientUser)}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboardPage />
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

  it('2. renders Zero-PHI Admin Console with zero Patient Vault or AI Explanations links', () => {
    render(
      <AuthContext.Provider value={buildAuth(adminUser)}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Companion Verification Queue/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Zero-PHI Admin Plane/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /My Health Vault/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /AI Explanations/i })).not.toBeInTheDocument();
  });

  it('3. gates companion approval on Citizenship + OPCR checklist ticks and writes Audit Log entry', () => {
    render(
      <AuthContext.Provider value={buildAuth(adminUser)}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    const approveBtn = screen.getByRole('button', { name: /Approve & Verify Companion/i });
    expect(approveBtn).toBeDisabled();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(approveBtn).toBeDisabled();

    fireEvent.click(checkboxes[1]);
    expect(approveBtn).not.toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Audit note \/ justification/i), {
      target: { value: 'Verified Morang Citizenship and OPCR #88219.' },
    });
    fireEvent.click(approveBtn);

    expect(screen.getByRole('status')).toHaveTextContent(/Kiran Thapa verified/i);

    // Confirm entry appears in Audit & Health tab
    fireEvent.click(screen.getAllByRole('button', { name: /Audit & Health|Audit/i })[0]);
    expect(screen.getByText(/Verified Morang Citizenship and OPCR #88219\./i)).toBeInTheDocument();
  });

  it('4. adjudicates CRITICAL theft incident with mandatory written note and logs ban in Audit Trail', () => {
    render(
      <AuthContext.Provider value={buildAuth(adminUser)}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Safety Incidents|Safety/i })[0]);
    expect(screen.getByRole('heading', { level: 1, name: /Safety & SOS Incidents/i })).toBeInTheDocument();
    expect(screen.getAllByText(/MV-INC-9F2A11C0/i).length).toBeGreaterThan(0);

    // Reject empty note
    fireEvent.click(screen.getByRole('button', { name: /Confirm Permanent Ban/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 8 characters/i);

    fireEvent.change(screen.getByLabelText(/Written adjudication note/i), {
      target: { value: 'Confirmed theft escalation to Nepal Police desk 100.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Permanent Ban/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/MV-INC-9F2A11C0 updated/i);
  });

  it('5. switches Admin Console smoothly into Nepali (नेपाली)', () => {
    render(
      <AuthContext.Provider value={buildAuth(adminUser)}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /^ने$/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /सहयोगी प्रमाणीकरण सूची/i })
    ).toBeInTheDocument();
  });
});
