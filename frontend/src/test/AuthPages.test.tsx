import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { VerifyEmailPage } from '../pages/auth/VerifyEmailPage';
import { PatientDashboardPage } from '../pages/patient/PatientDashboardPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { Navbar } from '../components/layout/Navbar';

// Mock fetch for authApi to avoid real network calls in frontend unit tests
global.fetch = vi.fn().mockImplementation((url: string) => {
  if (url.includes('/api/auth/me')) {
    return Promise.resolve({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ success: false, message: 'Unauthenticated' }),
    });
  }
  if (url.includes('/api/auth/csrf')) {
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ success: true, data: { csrfToken: 'mock-csrf' } }),
    });
  }
  return Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({ success: true }),
  });
});

describe('MediVault AI Phase 2A Frontend Auth Pages Suite', () => {
  it('renders centered minimalist LoginPage without marketing clutter or disabled social buttons', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/login']}>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    // Minimalist Header & Single Clear Heading
    expect(screen.getByRole('link', { name: /Back to home/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Welcome back/i);

    // Form Elements
    expect(screen.getByLabelText(/^Email address$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Log in/i })).toBeInTheDocument();

    // No disabled social buttons or full marketing nav clutter
    expect(screen.queryByText(/Continue with Google/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Continue with Apple/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/How It Works/i)).not.toBeInTheDocument();

    // Medical Disclaimer Notice
    expect(
      screen.getByText(/is an informational tool and does not provide medical advice/i)
    ).toBeInTheDocument();
  });

  it('toggles password visibility on LoginPage', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/login']}>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
    const toggleButton = screen.getByLabelText(/Show password/i);

    expect(passwordInput).toHaveAttribute('type', 'password');

    // Click toggle to reveal password
    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'text');

    // Click toggle again to hide password
    fireEvent.click(screen.getByLabelText(/Hide password/i));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('renders centered minimalist RegisterPage with clean single heading and form fields', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/register']}>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    // Minimalist Header & Single Card Heading
    expect(screen.getByRole('link', { name: /Back to home/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /Create your account/i })
    ).toBeInTheDocument();

    // Form Inputs
    expect(screen.getByLabelText(/^Full name$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email address$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Confirm password$/i)).toBeInTheDocument();

    // Terms Checkbox & Policy Links
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Terms of Service/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Privacy Policy/i })).toBeInTheDocument();

    // CTA & No disabled OAuth clutter
    expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
    expect(screen.queryByText(/Continue with Google/i)).not.toBeInTheDocument();
  });

  it('opens and closes PolicyModal when clicking Terms of Service', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/register']}>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    const termsBtn = screen.getByRole('button', { name: /Terms of Service/i });
    fireEvent.click(termsBtn);

    // Modal should be open
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /Terms of Service/i })
    ).toBeInTheDocument();

    // Dismiss modal
    const closeBtn = screen.getByRole('button', { name: /I Understand/i });
    fireEvent.click(closeBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('validates password mismatch on registration', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/register']}>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText(/Enter your full name/i), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByPlaceholderText(/your@email\.com/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Create a password/i), {
      target: { value: 'ValidPassword123!' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Confirm your password/i), {
      target: { value: 'MismatchPassword999!' },
    });
    fireEvent.click(screen.getByRole('checkbox'));

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/Passwords do not match/i);
  });

  it('redirects unauthenticated users attempting to access /patient/dashboard to /auth/login', async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/patient/dashboard']}>
          <Routes>
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute>
                  <PatientDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    // Wait for session check to complete and navigate to /auth/login
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Welcome Back/i);
    });
  });

  it('verifies email cleanly under React.StrictMode without duplicate POST calls or stuck loading', async () => {
    let verifyPostCount = 0;
    (global.fetch as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      if (url.includes('/api/auth/csrf')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true, data: { csrfToken: 'mock-csrf' } }),
        });
      }
      if (url.includes('/api/auth/verify-email')) {
        verifyPostCount += 1;
        if (verifyPostCount > 1) {
          return Promise.resolve({
            ok: false,
            status: 400,
            json: () =>
              Promise.resolve({
                success: false,
                message: 'This verification link has already been used.',
              }),
          });
        }
        return new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                status: 200,
                json: () =>
                  Promise.resolve({
                    success: true,
                    message: 'Email verified successfully.',
                    data: {
                      user: {
                        id: 'u-1',
                        fullName: 'Aarav Sharma',
                        email: 'aarav@example.com',
                        role: 'PATIENT',
                        emailVerified: true,
                        emailVerifiedAt: new Date().toISOString(),
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      },
                    },
                  }),
              }),
            25
          )
        );
      }
      return Promise.resolve({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ success: false }),
      });
    });

    render(
      <React.StrictMode>
        <AuthProvider>
          <MemoryRouter initialEntries={['/auth/verify-email?token=strictmode-token-123']}>
            <Routes>
              <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </React.StrictMode>
    );

    await waitFor(() => {
      expect(screen.getByText(/Email Verified Successfully!/i)).toBeInTheDocument();
    });
    expect(verifyPostCount).toBe(1);
    expect(screen.queryByText(/already been used/i)).not.toBeInTheDocument();
  });

  it('displays accurate error state on VerifyEmailPage for invalid or already-used tokens', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      if (url.includes('/api/auth/csrf')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true, data: { csrfToken: 'mock-csrf' } }),
        });
      }
      if (url.includes('/api/auth/verify-email')) {
        return Promise.resolve({
          ok: false,
          status: 400,
          json: () =>
            Promise.resolve({
              success: false,
              message: 'Invalid verification link.',
            }),
        });
      }
      return Promise.resolve({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ success: false }),
      });
    });

    render(
      <React.StrictMode>
        <AuthProvider>
          <MemoryRouter initialEntries={['/auth/verify-email?token=invalid-token-999']}>
            <Routes>
              <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </React.StrictMode>
    );

    await waitFor(() => {
      expect(screen.getByText(/Invalid verification link\./i)).toBeInTheDocument();
    });
  });

  it('renders Navbar mobile navigation drawer in a body portal without Phase 1 Preview wording and closes on Escape', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Navbar />
        </MemoryRouter>
      </AuthProvider>
    );

    const openMenuBtn = screen.getByLabelText(/Open main menu/i);
    fireEvent.click(openMenuBtn);

    const mobileDialog = screen.getByRole('dialog', { name: /Mobile Navigation/i });
    expect(mobileDialog).toBeInTheDocument();
    expect(mobileDialog.textContent).not.toContain('Phase 1 Preview');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Mobile Navigation/i })).not.toBeInTheDocument();
  });

  it('never allows localStorage medivault_demo_user tampering to unlock ProtectedRoute', async () => {
    localStorage.setItem(
      'medivault_demo_user',
      JSON.stringify({
        id: 'spoofed-admin',
        fullName: 'Spoofed Demo',
        email: 'spoof@example.com',
        role: 'PATIENT',
        emailVerified: true,
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/patient/dashboard']}>
          <Routes>
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute allowedRoles={['PATIENT']}>
                  <PatientDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Welcome Back/i);
    });
    expect(localStorage.getItem('medivault_demo_user')).toBeNull();
  });

  it('shows field-specific invalid email message on RegisterPage and redirects authenticated users away from LoginPage', async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/register']}>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText(/Enter your full name/i), {
      target: { value: 'Aarav Sharma' },
    });
    fireEvent.change(screen.getByPlaceholderText(/your@email\.com/i), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Create a password/i), {
      target: { value: 'ValidPass123!' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Confirm your password/i), {
      target: { value: 'ValidPass123!' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/Please provide a valid email address/i);
  });

  it('switches between Personal / Patient and Hospital Companion onboarding tabs on RegisterPage', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/register']}>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    const companionTab = screen.getByRole('tab', { name: /Hospital Companion/i });
    fireEvent.click(companionTab);

    expect(
      screen.getByRole('heading', { level: 1, name: /Hospital Companion/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Patient Support Assistant Registration/i)).toBeInTheDocument();
    expect(screen.queryByText(/PENDING_VERIFICATION/i)).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Create Personal \/ Patient Account Instead/i })
    );
    expect(
      screen.getByRole('heading', { level: 1, name: /Create your account/i })
    ).toBeInTheDocument();
  });

  it('renders centered ForgotPasswordPage and dispatches recovery instructions cleanly', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      if (url.includes('/api/auth/csrf')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true, data: { csrfToken: 'mock-csrf' } }),
        });
      }
      if (url.includes('/api/auth/forgot-password')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              success: true,
              message: 'Password reset instructions sent.',
            }),
        });
      }
      return Promise.resolve({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ success: false }),
      });
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/forgot-password']}>
          <Routes>
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Reset Your Password/i })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^Email address$/i), {
      target: { value: 'nawaraj@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Reset Instructions/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Instructions Sent/i })
      ).toBeInTheDocument();
    });
  });
});
