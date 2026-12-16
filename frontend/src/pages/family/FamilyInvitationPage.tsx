// frontend/src/pages/family/FamilyInvitationPage.tsx
// MediVault AI — Screen 05: Family Invitation Acceptance Page (Screen A Gate + Screen B Review & Actions)
// Adheres strictly to the 2-screen conditional architecture (Design Doc v2.0.0).

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { familySharingApi } from '../../services/familySharing.api';
import { InvitationReviewDTO, AcceptInvitationResponse } from '../../types/familySharingInvite';
import { InvitationNavbar } from '../../components/family/invitation/InvitationNavbar';
import { InvitationHeroHeader } from '../../components/family/invitation/InvitationHeroHeader';
import { InvitationAuthGate } from '../../components/family/invitation/InvitationAuthGate';
import { InvitationPrivacySidebar } from '../../components/family/invitation/InvitationPrivacySidebar';
import { AccountMismatchState } from '../../components/family/invitation/AccountMismatchState';
import { EmailUnverifiedState } from '../../components/family/invitation/EmailUnverifiedState';
import { InvitationErrorState } from '../../components/family/invitation/InvitationErrorState';
import { InvitationReviewManifest } from '../../components/family/invitation/InvitationReviewManifest';
import { InvitationAcceptedState } from '../../components/family/invitation/InvitationAcceptedState';
import { InvitationDeclinedState } from '../../components/family/invitation/InvitationDeclinedState';
import { Loader2 } from 'lucide-react';

export const FamilyInvitationPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isLoading: isAuthLoading, logout, refreshUser } = useAuth();

  // Language state
  const [language, setLanguage] = useState<DashboardLanguage>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('medivault_dashboard_lang');
      if (stored === 'en' || stored === 'ne') return stored;
    }
    return 'en';
  });

  const handleLanguageChange = (lang: DashboardLanguage) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('medivault_dashboard_lang', lang);
    }
  };

  const t = TRANSLATIONS[language];

  // Token & initial email from query parameters
  const token = searchParams.get('token') || '';
  const initialEmail = searchParams.get('email') || '';

  // Review status
  const [isReviewLoading, setIsReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<{
    code?: string;
    message?: string;
  } | null>(null);
  const [invitationData, setInvitationData] = useState<InvitationReviewDTO | null>(null);

  // Terminal Action States
  const [pageResult, setPageResult] = useState<'NONE' | 'ACCEPTED' | 'DECLINED'>('NONE');
  const [acceptedGrant, setAcceptedGrant] = useState<AcceptInvitationResponse['grant'] | undefined>(undefined);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Fetch invitation review manifest when authenticated
  const fetchInvitationReview = useCallback(async () => {
    if (!token || !isAuthenticated || !user?.emailVerified) return;

    setIsReviewLoading(true);
    setReviewError(null);

    try {
      const res = await familySharingApi.getInvitationReview(token);
      if (res.success && res.invitation) {
        setInvitationData(res.invitation);
        setReviewError(null);
      } else {
        setReviewError({
          code: res.code || 'INVALID',
          message: res.message || 'Unable to review invitation.',
        });
        setInvitationData(null);
      }
    } catch (err) {
      const error = err as Error & { code?: string; status?: number };
      setReviewError({
        code: error.code || (error.status === 403 ? 'SHARING_EMAIL_MISMATCH' : 'INVALID'),
        message: error.message || 'Unable to review invitation.',
      });
      setInvitationData(null);
    } finally {
      setIsReviewLoading(false);
    }
  }, [token, isAuthenticated, user?.emailVerified]);

  useEffect(() => {
    if (isAuthenticated && token && user?.emailVerified) {
      fetchInvitationReview();
    }
  }, [isAuthenticated, token, user?.emailVerified, fetchInvitationReview]);

  // Handle account switch
  const handleSwitchAccount = async () => {
    await logout();
    setReviewError(null);
    setInvitationData(null);
    setPageResult('NONE');
  };

  // Handle successful login/registration inside the gate
  const handleAuthSuccess = async () => {
    const freshUser = await refreshUser();
    if (freshUser?.emailVerified && token) {
      fetchInvitationReview();
    }
  };

  // Handle Accept Invitation submission
  const handleAccept = async (invitationToken: string) => {
    setIsAccepting(true);
    setActionError(null);

    try {
      const res = await familySharingApi.acceptInvitation(invitationToken);
      if (res.success) {
        setAcceptedGrant(res.grant);
        setPageResult('ACCEPTED');
      } else {
        setActionError(res.message || 'Failed to accept invitation.');
      }
    } catch (err) {
      const error = err as Error & { code?: string; status?: number };
      setActionError(error.message || 'An error occurred while accepting the invitation.');
    } finally {
      setIsAccepting(false);
    }
  };

  // Handle Decline Invitation submission
  const handleDecline = async (invitationToken: string, reason?: string) => {
    setIsDeclining(true);
    setActionError(null);

    try {
      const res = await familySharingApi.declineInvitation(invitationToken, reason);
      if (res.success) {
        setPageResult('DECLINED');
      } else {
        setActionError(res.message || 'Failed to decline invitation.');
      }
    } catch (err) {
      const error = err as Error & { code?: string; status?: number };
      setActionError(error.message || 'An error occurred while declining the invitation.');
    } finally {
      setIsDeclining(false);
    }
  };

  const handleGoDashboard = () => {
    navigate('/patient/dashboard');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleBack = () => {
    if (isAuthenticated) {
      navigate('/patient/dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased selection:bg-brand-500 selection:text-white overflow-x-hidden w-full">
      {/* Compact Brand Navbar */}
      <InvitationNavbar language={language} onLanguageChange={handleLanguageChange} />

      {/* Main Container */}
      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        {/* Hero Header (Always visible for brand and purpose context) */}
        <InvitationHeroHeader t={t} />

        {/* Dynamic Conditional Content */}
        {(() => {
          // Terminal State: Accepted
          if (pageResult === 'ACCEPTED') {
            return (
              <InvitationAcceptedState
                grant={acceptedGrant}
                inviterName={invitationData?.inviterName || 'Patient'}
                t={t}
                language={language}
                onGoDashboard={handleGoDashboard}
                onGoHome={handleGoHome}
              />
            );
          }

          // Terminal State: Declined
          if (pageResult === 'DECLINED') {
            return (
              <InvitationDeclinedState
                inviterName={invitationData?.inviterName}
                t={t}
                language={language}
                onGoDashboard={handleGoDashboard}
                onGoHome={handleGoHome}
              />
            );
          }

          // 1. Missing Token State
          if (!token) {
            return (
              <InvitationErrorState
                t={t}
                customMessage="No invitation token was found in this link. Please check the email invitation you received and click the link again."
                isAuthenticated={isAuthenticated}
              />
            );
          }

          // QA / Demo Inspection State Switch (Zero Network Simulation)
          const demoState = searchParams.get('demoState');
          if (demoState === 'mismatch') {
            return (
              <AccountMismatchState
                currentEmail="logged.in.other@example.com"
                onSwitchAccount={handleSwitchAccount}
                t={t}
              />
            );
          }
          if (demoState === 'unverified') {
            return (
              <EmailUnverifiedState
                email="invited.recipient@example.com"
                onSwitchAccount={handleSwitchAccount}
                t={t}
              />
            );
          }
          if (demoState === 'accepted') {
            return (
              <InvitationAcceptedState
                grant={{
                  id: 'grant-sample-uuid',
                  patientId: 'patient-123',
                  recipientUserId: 'recipient-456',
                  invitationId: 'inv-sample-123',
                  status: 'ACTIVE',
                  permissionLevel: 'VIEW_ONLY',
                  relationship: 'Brother',
                  expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                  documentCount: 3,
                }}
                inviterName="Suman Poudel"
                t={t}
                language={language}
                onGoDashboard={handleGoDashboard}
                onGoHome={handleGoHome}
              />
            );
          }
          if (demoState === 'declined') {
            return (
              <InvitationDeclinedState
                inviterName="Suman Poudel"
                t={t}
                language={language}
                onGoDashboard={handleGoDashboard}
                onGoHome={handleGoHome}
              />
            );
          }
          if (demoState === 'review' || demoState === 'ready') {
            const sampleData: InvitationReviewDTO = {
              id: 'inv-sample-123',
              inviterName: 'Suman Poudel',
              recipientEmail: user?.email || 'bipul.recipient@example.com',
              relationship: 'Brother',
              invitationNote: 'Please review my latest laboratory and imaging reports.',
              permissionLevel: 'VIEW_ONLY',
              grantDurationDays: 30,
              status: 'PENDING',
              tokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              documents: [
                {
                  id: 'doc-1',
                  title: 'Blood Test Report.pdf',
                  category: 'LABORATORY_REPORT',
                  fileSizeBytes: 1258291,
                  mimeType: 'application/pdf',
                },
                {
                  id: 'doc-2',
                  title: 'Chest X-Ray.pdf',
                  category: 'IMAGING_REPORT',
                  fileSizeBytes: 2936012,
                  mimeType: 'application/pdf',
                },
                {
                  id: 'doc-3',
                  title: 'Prescription.pdf',
                  category: 'PRESCRIPTION',
                  fileSizeBytes: 629145,
                  mimeType: 'application/pdf',
                },
              ],
              restrictions: {
                viewOnlyDoesNotPreventScreenshots: true,
                attachmentDownloadPermitted: false,
              },
            };
            return (
              <InvitationReviewManifest
                invitationData={sampleData}
                token={token}
                t={t}
                language={language}
                onAccept={handleAccept}
                onDecline={handleDecline}
                onBack={handleBack}
                isAccepting={isAccepting}
                isDeclining={isDeclining}
                actionError={actionError}
              />
            );
          }

          // 2. Initial Auth / Verification Loading State
          if (
            isAuthLoading ||
            isReviewLoading ||
            (isAuthenticated && user?.emailVerified && !invitationData && !reviewError)
          ) {
            return (
              <div
                role="status"
                aria-label="Checking invitation security status"
                className="bg-white rounded-2xl border border-slate-200/90 p-12 max-w-xl mx-auto shadow-xs text-center flex flex-col items-center justify-center space-y-3"
              >
                <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
                <span className="text-sm font-semibold text-slate-700">
                  Verifying invitation and identity...
                </span>
              </div>
            );
          }

          // 3. Unauthenticated State (Screen A: Sign In / Register Gate)
          if (!isAuthenticated) {
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                {/* Left: Authentication Gate Form */}
                <div className="lg:col-span-7">
                  <InvitationAuthGate
                    t={t}
                    onAuthSuccess={handleAuthSuccess}
                    initialEmail={initialEmail}
                  />
                </div>

                {/* Right: Privacy & Security Sidebar */}
                <div className="lg:col-span-5">
                  <InvitationPrivacySidebar t={t} />
                </div>
              </div>
            );
          }

          // 4. Authenticated, but Email Unverified State
          if (!user?.emailVerified || reviewError?.code === 'SHARING_EMAIL_UNVERIFIED') {
            return (
              <EmailUnverifiedState
                email={user?.email || ''}
                onSwitchAccount={handleSwitchAccount}
                t={t}
              />
            );
          }

          // 5. Authenticated, but Wrong Account (Mismatch) State
          if (
            reviewError?.code === 'SHARING_EMAIL_MISMATCH' ||
            reviewError?.code === 'ACCOUNT_MISMATCH'
          ) {
            return (
              <AccountMismatchState
                currentEmail={user?.email || ''}
                onSwitchAccount={handleSwitchAccount}
                t={t}
              />
            );
          }

          // 6. Invalid, Expired, or Cancelled Token State
          if (
            reviewError?.code === 'SHARING_TOKEN_INVALID_OR_EXPIRED' ||
            reviewError?.code === 'INVITATION_EXPIRED' ||
            reviewError?.code === 'SHARING_TOKEN_CANCELLED' ||
            reviewError?.code === 'INVITATION_CANCELLED' ||
            reviewError?.code === 'SHARING_TOKEN_DECLINED' ||
            reviewError?.code === 'SHARING_TOKEN_ALREADY_REDEEMED' ||
            reviewError?.code === 'SHARING_TOKEN_INVALID' ||
            reviewError?.code === 'INVALID'
          ) {
            return (
              <InvitationErrorState
                t={t}
                customMessage={reviewError.message || t.screen05InvalidDesc}
                isAuthenticated={isAuthenticated}
              />
            );
          }

          // 7. Authenticated & Verified Intended Recipient: Screen B Review & Decision Interface
          if (invitationData) {
            return (
              <InvitationReviewManifest
                invitationData={invitationData}
                token={token}
                t={t}
                language={language}
                onAccept={handleAccept}
                onDecline={handleDecline}
                onBack={handleBack}
                isAccepting={isAccepting}
                isDeclining={isDeclining}
                actionError={actionError}
              />
            );
          }

          return null;
        })()}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/70 bg-white/60 py-6 px-4 text-center text-xs text-slate-400">
        MediVault AI — Secure Personal Health Record & Patient-Controlled Sharing System © 2026
      </footer>
    </div>
  );
};

export default FamilyInvitationPage;
