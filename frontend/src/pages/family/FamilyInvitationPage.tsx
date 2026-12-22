// frontend/src/pages/family/FamilyInvitationPage.tsx
// MediVault AI — Screen 05: Family Invitation Acceptance Page (Screen A Gate + Screen B Review & Actions)
// Adheres strictly to the 2-screen conditional architecture (Design Doc v2.0.0).

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { familySharingApi } from '../../services/familySharing.api';
import { InvitationReviewDTO, AcceptInvitationResponse } from '../../types/familySharingInvite';
import { InvitationNavbar } from '../../components/family/invitation/InvitationNavbar';
import { InvitationHeroHeader } from '../../components/family/invitation/InvitationHeroHeader';
import { InvitationAuthGate } from '../../components/family/invitation/InvitationAuthGate';
import { AccountMismatchState } from '../../components/family/invitation/AccountMismatchState';
import { EmailUnverifiedState } from '../../components/family/invitation/EmailUnverifiedState';
import { InvitationErrorState } from '../../components/family/invitation/InvitationErrorState';
import { InvitationReviewManifest } from '../../components/family/invitation/InvitationReviewManifest';
import { InvitationAcceptedState } from '../../components/family/invitation/InvitationAcceptedState';
import { InvitationDeclinedState } from '../../components/family/invitation/InvitationDeclinedState';
import { Logo } from '../../components/common/Logo';
import { Loader2, ArrowLeft, Check } from 'lucide-react';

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

  const demoState = searchParams.get('demoState');
  const isCleanAuthGateView =
    pageResult === 'NONE' &&
    Boolean(token) &&
    !demoState &&
    !isAuthLoading &&
    !isAuthenticated;

  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  if (isCleanAuthGateView) {
    return (
      <div className="landing-theme relative min-h-screen bg-[#FAF9F5] text-[#1E2629] flex flex-col overflow-x-hidden selection:bg-[#078353]/15 selection:text-[#075D30]">
        {/* Subtle Warm Botanical Ambient Wash — Identical to /auth/login */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              'radial-gradient(680px circle at 50% 0%, rgba(7, 104, 57, 0.055), rgba(250, 249, 245, 0) 72%)',
          }}
        />

        {/* Quiet Header: Back to home + EN · ने pill */}
        <header className="relative z-20 w-full max-w-[1200px] mx-auto px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#53616A] hover:text-[#075D30] transition-colors py-1.5 px-3 -ml-2 rounded-full hover:bg-[#EDEFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === 'ne' ? 'गृहपृष्ठमा फर्कनुहोस्' : 'Back to home'}</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsLangMenuOpen((prev) => !prev)}
              aria-label="Select language"
              aria-expanded={isLangMenuOpen}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#EFEFE9] hover:bg-white text-[#1E2629] hover:text-[#075D30] border border-[#E0E5DF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[36px] cursor-pointer"
            >
              {language === 'en' ? 'EN · ने' : 'ने · EN'}
            </button>

            {isLangMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl shadow-lg border border-[#E0E5DF] py-1 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    handleLanguageChange('en');
                    setIsLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'text-[#075D30] bg-[#EEF5F0] font-semibold'
                      : 'text-[#1E2629] hover:bg-[#FAF9F5] font-medium'
                  }`}
                >
                  <span>English</span>
                  {language === 'en' && <Check className="w-3.5 h-3.5 text-[#075D30]" />}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    handleLanguageChange('ne');
                    setIsLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                    language === 'ne'
                      ? 'text-[#075D30] bg-[#EEF5F0] font-semibold'
                      : 'text-[#1E2629] hover:bg-[#FAF9F5] font-medium'
                  }`}
                >
                  <span>नेपाली (Nepali)</span>
                  {language === 'ne' && <Check className="w-3.5 h-3.5 text-[#075D30]" />}
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Centered Focal Composition — Identical to /auth/login */}
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-3 pb-10 sm:py-8">
          <div className="mb-5 sm:mb-6">
            <Logo variant="emerald" size="md" />
          </div>

          <InvitationAuthGate
            t={t}
            language={language}
            onAuthSuccess={handleAuthSuccess}
            initialEmail={initialEmail}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex flex-col font-sans text-[#1E2629] antialiased selection:bg-[#075D30]/15 selection:text-[#075D30] overflow-x-hidden w-full">
      {/* Compact Brand Navbar */}
      <InvitationNavbar language={language} onLanguageChange={handleLanguageChange} />

      {/* Main Container */}
      <main className="flex-1 py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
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
                className="bg-white rounded-2xl border border-[#E5E9E4] p-10 max-w-lg mx-auto text-center flex flex-col items-center justify-center space-y-3"
              >
                <Loader2 className="w-7 h-7 text-[#075D30] animate-spin" />
                <span className="text-sm font-semibold text-[#4C5A61]">
                  Verifying invitation and identity...
                </span>
              </div>
            );
          }

          // 3. Unauthenticated State fallback
          if (!isAuthenticated) {
            return (
              <InvitationAuthGate
                t={t}
                language={language}
                onAuthSuccess={handleAuthSuccess}
                initialEmail={initialEmail}
              />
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
      <footer className="border-t border-[#E5E9E4] bg-[#F3F5F1] py-5 px-4 text-center text-xs text-[#64737A]">
        MediVault AI — Private, Patient-Controlled Health Record Sharing
      </footer>
    </div>
  );
};

export default FamilyInvitationPage;
