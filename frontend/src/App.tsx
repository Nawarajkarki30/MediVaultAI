import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { PatientDashboardPage } from './pages/patient/PatientDashboardPage';
import { PatientVaultPage } from './pages/patient/PatientVaultPage';
import { PatientDocumentDetailPage } from './pages/patient/PatientDocumentDetailPage';
import { PatientDocumentIntelligencePage } from './pages/patient/PatientDocumentIntelligencePage';
import { PatientAIExplanationDetailPage } from './pages/patient/PatientAIExplanationDetailPage';
import { PatientFamilySharingPage } from './pages/patient/PatientFamilySharingPage';
import { PatientFamilyInvitePage } from './pages/patient/PatientFamilyInvitePage';
import { PatientSettingsPage } from './pages/patient/PatientSettingsPage';
import { PatientCompanionsPage } from './pages/patient/PatientCompanionsPage';
import { CompanionDashboardPage } from './pages/companion/CompanionDashboardPage';
import { CompanionApplyPage } from './pages/companion/CompanionApplyPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { FamilyInvitationPage } from './pages/family/FamilyInvitationPage';
import { SharedWithMePage } from './pages/family/SharedWithMePage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import { TermsOfServicePage } from './pages/legal/TermsOfServicePage';
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
          {/* Public Landing & Legal Pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route path="/terms-of-service" element={<Navigate to="/terms" replace />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />

          {/* Authentication & Verification Routes (Phase 2A) */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

          {/* Authenticated Patient Dashboard Shell */}
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Personal Health Vault (Phase 2C.1) */}
          <Route
            path="/patient/vault"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientVaultPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/vault/:documentId"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientDocumentDetailPage />
              </ProtectedRoute>
            }
          />
          {/* Document Intelligence Review UI (Phase 2D.1) */}
          <Route
            path="/patient/vault/:documentId/intelligence"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientDocumentIntelligencePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/intelligence"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientDocumentIntelligencePage />
              </ProtectedRoute>
            }
          />

          {/* AI Explanation Detail (Screen 02 - Dual Mode 3D Body + Normal Explanation) */}
          <Route
            path="/patient/explanations/:documentId"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientAIExplanationDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/explanations"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientAIExplanationDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/vault/:documentId/explanation"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientAIExplanationDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Direct Demonstration Route for Screen 02 Viva / Prototype Presentation */}
          <Route
            path="/demo/explanation/:documentId"
            element={<PatientAIExplanationDetailPage />}
          />
          <Route path="/demo/explanation" element={<PatientAIExplanationDetailPage />} />

          {/* Family Sharing Overview (Screen 03) */}
          <Route
            path="/patient/family-sharing"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientFamilySharingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/family"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientFamilySharingPage />
              </ProtectedRoute>
            }
          />

          {/* Family Sharing Document Invite Wizard (Screen 04) */}
          <Route
            path="/patient/family-sharing/invite"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientFamilyInvitePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/family/invite"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientFamilyInvitePage />
              </ProtectedRoute>
            }
          />

          {/* Family Invitation Acceptance Gateway (Screen 05 — Checkpoint 3) */}
          <Route path="/family/invitation" element={<FamilyInvitationPage />} />
          <Route path="/family-sharing/invite/accept" element={<FamilyInvitationPage />} />

          {/* Recipient Shared Documents Workspace (Screen 06 — Checkpoint 3) */}
          <Route
            path="/family/shared-with-me"
            element={
              <ProtectedRoute>
                <SharedWithMePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/family/shared"
            element={<Navigate to="/family/shared-with-me" replace />}
          />

          {/* Direct Demonstration Route for Screen 03, 04 & 06 Viva / Prototype Presentation */}
          <Route path="/demo/family-sharing" element={<PatientFamilySharingPage />} />
          <Route path="/demo/family" element={<PatientFamilySharingPage />} />
          <Route path="/demo/family-sharing/invite" element={<PatientFamilyInvitePage />} />
          <Route path="/demo/family/invite" element={<PatientFamilyInvitePage />} />
          <Route
            path="/demo/family/shared-with-me"
            element={<SharedWithMePage isDemo={true} />}
          />
          <Route
            path="/demo/shared-with-me"
            element={<SharedWithMePage isDemo={true} />}
          />

          {/* Hospital Companions (Non-Medical Patient Support Assistants) */}
          <Route
            path="/patient/companions"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientCompanionsPage />
              </ProtectedRoute>
            }
          />

          {/* Patient Profile & Settings */}
          <Route
            path="/patient/settings"
            element={
              <ProtectedRoute allowedRoles={['PATIENT']}>
                <PatientSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Hospital Companion Portal (Role.COMPANION — Zero-PHI Isolation) */}
          <Route path="/companion/apply" element={<CompanionApplyPage />} />
          <Route
            path="/companion/dashboard"
            element={
              <ProtectedRoute allowedRoles={['COMPANION']}>
                <CompanionDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/demo/companion"
            element={<CompanionDashboardPage isDemo={true} />}
          />

          {/* Zero-PHI Trust & Safety Admin Panel (Role.ADMIN) */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/demo/admin" element={<AdminDashboardPage isDemo={true} />} />

          {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppErrorBoundary>
  );
};

export default App;
