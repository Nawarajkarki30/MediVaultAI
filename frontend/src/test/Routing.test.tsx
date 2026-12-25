import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { TermsOfServicePage } from '../pages/legal/TermsOfServicePage';
import { PrivacyPolicyPage } from '../pages/legal/PrivacyPolicyPage';
import { NotFoundPage } from '../pages/NotFoundPage';

describe('MediVault AI Frontend Routing Tests', () => {
  it('renders HomePage at root path "/"', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<HomePage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Manage Your\s*Health Records\s*Smarter\s*with AI/i
    );
  });

  it('renders LoginPage at "/auth/login"', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/login']}>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Welcome back/i);
    expect(screen.getByRole('button', { name: /Log in/i })).toBeInTheDocument();
  });

  it('renders RegisterPage at "/auth/register"', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/auth/register']}>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Create your account/i);
    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
  });

  it('renders NotFoundPage for unknown routes', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/unknown-route-test']}>
          <Routes>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Page Not Found/i);
    expect(screen.getByText(/Return to Homepage/i)).toBeInTheDocument();
  });

  it('renders bilingual TermsOfServicePage at "/terms"', () => {
    window.localStorage.setItem('medivault_dashboard_lang', 'en');
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/terms']}>
          <Routes>
            <Route path="/terms" element={<TermsOfServicePage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Terms of Service/i);
    expect(screen.getByText(/Informational Tool Only/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Toggle language/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/सेवाका सर्तहरू/i);
  });

  it('renders PrivacyPolicyPage at "/privacy"', () => {
    window.localStorage.setItem('medivault_dashboard_lang', 'en');
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/privacy']}>
          <Routes>
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Privacy Policy/i);
    expect(screen.getByText(/AES-256-GCM Envelope Encryption/i)).toBeInTheDocument();
  });
});
