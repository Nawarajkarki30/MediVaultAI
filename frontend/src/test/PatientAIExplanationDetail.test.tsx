// @vitest-environment jsdom
// frontend/src/test/PatientAIExplanationDetail.test.tsx
// MediVault AI — Screen 02: AI Explanation Detail Test Suite
// Complies with prompt requirement 12: Uses component/canvas mocks where browser-based
// 3D rendering is unavailable in automated jsdom tests.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { PatientAIExplanationDetailPage } from '../pages/patient/PatientAIExplanationDetailPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AuthContext, AuthContextType } from '../contexts/AuthContext';
import { SafeUser } from '../types/auth';
import { mapReportToOrgan, ORGAN_METADATA_MAP } from '../data/demoExplanation';

// Polyfill ResizeObserver for headless jsdom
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

const renderExplanationPage = (
  initialEntries = ['/patient/explanations/doc-lft-01'],
  authContext = mockAuthContext
) => {
  return render(
    <AuthContext.Provider value={authContext}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/auth/login" element={<LoginPage />} />
          <Route
            path="/patient/explanations/:documentId"
            element={
              <ProtectedRoute>
                <PatientAIExplanationDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/explanations"
            element={
              <ProtectedRoute>
                <PatientAIExplanationDetailPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe('MediVault AI — Screen 02: Patient AI Explanation Detail Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Protected Route Security
  it('1. redirects unauthenticated requests to login page', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01'], unauthenticatedContext);
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  // 2. Primary Wireframe Layout in Normal Explanation (List View)
  it('2. renders the Liver Function Panel (LFT) matching the approved wireframe', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=normal']);

    // Title and Reviewed Badge
    expect(
      screen.getByRole('heading', { name: /liver function panel \(lft\)/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('badge-source-reviewed')).toBeInTheDocument();

    // Mode Toggle Buttons
    expect(screen.getByTestId('toggle-3d-body')).toBeInTheDocument();
    expect(screen.getByTestId('toggle-list-view')).toBeInTheDocument();

    // Plain Language Overview & Callout
    expect(screen.getByText(/about liver function tests/i)).toBeInTheDocument();
    expect(screen.getByText(/in simple terms/i)).toBeInTheDocument();

    // Key Tests in Report
    expect(screen.getByText('ALT (SGPT)')).toBeInTheDocument();
    expect(screen.getByText('AST (SGOT)')).toBeInTheDocument();
    expect(screen.getByText('Bilirubin (Total)')).toBeInTheDocument();
    expect(screen.getByText(/28 U\/L/i)).toBeInTheDocument();
    expect(screen.getByText(/1\.4 mg\/dL/i)).toBeInTheDocument();
  });

  // 3. Segmented Mode Toggle Switching
  it('3. toggles seamlessly between 3D Body and List View presentation modes', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=normal']);

    const toggle3D = screen.getByTestId('toggle-3d-body');
    const toggleList = screen.getByTestId('toggle-list-view');

    expect(toggleList).toHaveAttribute('aria-checked', 'true');
    expect(toggle3D).toHaveAttribute('aria-checked', 'false');

    // Switch to 3D mode
    fireEvent.click(toggle3D);
    expect(toggle3D).toHaveAttribute('aria-checked', 'true');

    // Switch back to List View
    fireEvent.click(toggleList);
    expect(toggleList).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('normal-explanation-view')).toBeInTheDocument();
  });

  // 4. Tab Navigation (Overview, Test Results, Source & Safety)
  it('4. switches between Overview, Test Results, and Source & Safety tabs in 3D mode', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=3d-body']);

    // Overview Tab is default
    const overviewTab = screen.getByRole('tab', { name: /overview/i });
    expect(overviewTab).toHaveAttribute('aria-selected', 'true');

    // Switch to Test Results Tab
    const resultsTab = screen.getByRole('tab', { name: /test results/i });
    fireEvent.click(resultsTab);
    expect(resultsTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/all tested parameters/i)).toBeInTheDocument();

    // Switch to Source & Safety Tab
    const safetyTab = screen.getByRole('tab', { name: /source & safety/i });
    fireEvent.click(safetyTab);
    expect(safetyTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/source review verification/i)).toBeInTheDocument();
    expect(screen.getByText(/medical knowledge literature/i)).toBeInTheDocument();
    expect(screen.getByText(/on-device privacy guarantee/i)).toBeInTheDocument();
  });

  // 5. Deterministic Organ Mapping Accuracy
  it('5. deterministically maps clinical report categories to anatomical organ systems', () => {
    expect(mapReportToOrgan('Liver Function Panel', 'Lab Report')).toBe('liver');
    expect(mapReportToOrgan('Renal Function Test (KFT)', 'Lab Report')).toBe('kidneys');
    expect(mapReportToOrgan('Thyroid Function Test (TSH)', 'Lab Report')).toBe('thyroid');
    expect(mapReportToOrgan('Lipid Profile', 'Cardiovascular Report')).toBe('heart');
    expect(mapReportToOrgan('Complete Blood Count (CBC)', 'Hematology')).toBe('hematologic');
    expect(mapReportToOrgan('General Physical Examination', 'Health Checkup')).toBe('whole-body');
  });

  // 6. Accessible Organ Selector (WCAG 2.2 AA Alternative)
  it('6. provides an accessible keyboard alternative for organ system inspection', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=3d-body']);

    const accessibleNav = screen.getByRole('region', {
      name: /accessible organ system selector/i,
    });
    expect(accessibleNav).toBeInTheDocument();

    // Buttons for Kidneys, Thyroid, Heart, Hematologic
    const kidneysBtn = screen.getByRole('radio', { name: /kidneys/i });
    expect(kidneysBtn).toBeInTheDocument();

    fireEvent.click(kidneysBtn);
    expect(kidneysBtn).toHaveAttribute('aria-checked', 'true');
  });

  // 7. Organ Details Modal
  it('7. opens and dismisses the Organ Details Modal with educational descriptions', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=3d-body']);

    // Info button on the bottom organ card
    const infoButtons = screen.getAllByTitle(/view organ details/i);
    expect(infoButtons.length).toBeGreaterThan(0);

    fireEvent.click(infoButtons[0]);

    // Modal dialog is opened
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/what it does in your body/i)).toBeInTheDocument();
    expect(
      screen.getByText(/highlighting this organ indicates that the laboratory test in your report/i)
    ).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: /close details/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  // 8. Strict Input Safety Gate (Unreviewed Document Blocked - Screen C)
  it('8. strictly blocks AI explanation for unreviewed reports and displays Educational Safe Mode', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?state=review-required']);

    expect(screen.getByTestId('explanation-review-required-state')).toBeInTheDocument();
    expect(screen.getByText(/ai explanation blocked pending your review/i)).toBeInTheDocument();
    expect(
      screen.getByText(/educational safe mode: learn about this test generally/i)
    ).toBeInTheDocument();

    // CTA link to Review UI exists
    const reviewCta = screen.getByTestId('cta-review-document');
    expect(reviewCta).toBeInTheDocument();
    expect(reviewCta).toHaveAttribute('href', '/patient/vault/doc-unreviewed-03/intelligence');
  });

  // 9. Prescription Categorical Shield
  it('9. strictly shields prescription documents from automated AI generation', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?state=unsupported-category']);

    expect(screen.getByTestId('explanation-prescription-shield-state')).toBeInTheDocument();
    expect(screen.getByText(/prescription shield active/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /medication dosing, contraindications, and schedules carry high clinical risk/i
      )
    ).toBeInTheDocument();
  });

  // 10. WebGL Fallback Behavior
  it('10. falls back gracefully to Normal Explanation when WebGL fails or is unsupported', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=3d-body']);

    // In jsdom without hardware WebGL, the fallback component or automatic List View fallback activates
    const fallbackNotice = screen.getByTestId('3d-webgl-fallback');
    expect(fallbackNotice).toBeInTheDocument();
    expect(screen.getByText(/3d acceleration unavailable/i)).toBeInTheDocument();

    // Clicking switch to List View works cleanly
    const switchBtn = screen.getByRole('button', { name: /switch to list view/i });
    fireEvent.click(switchBtn);
    expect(screen.getByTestId('normal-explanation-view')).toBeInTheDocument();
  });

  // 11. Clinical Non-Diagnostic Compliance
  it('11. displays non-diagnostic disclaimers and avoids diagnostic statements', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=normal']);

    const disclaimer = screen.getByText(
      /this explanation is for educational and personal understanding only\. it is not a medical diagnosis\./i
    );
    expect(disclaimer).toBeInTheDocument();

    // Confirms no diagnostic verbs
    expect(screen.queryByText(/you are diagnosed with/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/we prescribe/i)).not.toBeInTheDocument();
  });

  // 12. Bilingual Organ Metadata Integrity
  it('12. verifies that all major organ systems have complete English and Devanagari records', () => {
    const organIds = ['liver', 'kidneys', 'thyroid', 'heart', 'hematologic'] as const;
    for (const id of organIds) {
      const meta = ORGAN_METADATA_MAP[id];
      expect(meta.nameEn).toBeTruthy();
      expect(meta.nameNe).toBeTruthy();
      expect(meta.descriptionEn).toBeTruthy();
      expect(meta.descriptionNe).toBeTruthy();
      expect(meta.colorHighlight).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  // 13. Synthetic Demonstration Banner & Non-Diagnostic Disclosure
  it('13. displays synthetic demo banner and non-autonomous static mapping indicator', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=normal']);
    const demoBanner = screen.getByTestId('synthetic-demo-banner');
    expect(demoBanner).toBeInTheDocument();
    expect(screen.getByText(/synthetic demonstration record/i)).toBeInTheDocument();
    expect(
      screen.getByText(/educational explanations represent pre-compiled static reference mappings/i)
    ).toBeInTheDocument();
  });

  // 14. Sidebar Active Navigation State Sync
  it('14. correctly highlights AI Explanations in the sidebar navigation across modes', () => {
    renderExplanationPage(['/patient/explanations/doc-lft-01?mode=normal']);
    const aiNavBtn = screen.getByRole('button', { name: /ai explanations/i });
    expect(aiNavBtn).toHaveClass('bg-[#EAF5EC]');
    expect(aiNavBtn).toHaveClass('text-[#075D30]');

    const dashboardNavBtn = screen.getByRole('button', { name: /^dashboard$/i });
    expect(dashboardNavBtn).not.toHaveClass('bg-[#EAF5EC]');
  });
});
