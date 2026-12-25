// frontend/src/pages/patient/PatientFamilyInvitePage.tsx
// MediVault AI — Screen 04: Share Documents & Invite Family Member (4-Step Flow)
// Compact single-header mobile-first flow putting selectable reports immediately above the fold.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import { useAuth } from '../../contexts/AuthContext';
import { TRANSLATIONS } from '../../lib/translations';
import {
  SharingWizardStep,
  DocumentCategoryFilter,
  SharableDocument,
  SharingPermissionLevel,
  CreatedInvitationSummary,
} from '../../types/familySharingInvite';
import { familySharingApi } from '../../services/familySharing.api';

import { SharingWizardStepper } from '../../components/family/invite/SharingWizardStepper';
import { Step1SelectDocuments } from '../../components/family/invite/Step1SelectDocuments';
import { Step2ChooseRecipient } from '../../components/family/invite/Step2ChooseRecipient';
import { Step3SetPermissions } from '../../components/family/invite/Step3SetPermissions';
import { Step4ReviewConfirm } from '../../components/family/invite/Step4ReviewConfirm';
import { SharingRemindersCard } from '../../components/family/invite/SharingRemindersCard';
import { WizardFooterActionBar } from '../../components/family/invite/WizardFooterActionBar';
import { DiscardWizardDialog } from '../../components/family/invite/DiscardWizardDialog';

export const PatientFamilyInvitePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const dashboard = useDashboardData();
  const { language, activeNavTab, setActiveNavTab } = dashboard;

  useEffect(() => {
    if (activeNavTab !== 'family') {
      setActiveNavTab('family');
    }
  }, [activeNavTab, setActiveNavTab]);

  const isDirectDemoRoute = location.pathname.startsWith('/demo');
  const [isDemoMode, setIsDemoMode] = useState<boolean>(isDirectDemoRoute || !user);

  const t = TRANSLATIONS[language];

  const [currentStep, setCurrentStep] = useState<SharingWizardStep>(1);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

  // Step 1
  const [documents, setDocuments] = useState<SharableDocument[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState<boolean>(true);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<DocumentCategoryFilter>('ALL');

  const navState = (location.state ?? {}) as {
    prefillEmail?: string;
    prefillRelationship?: string;
  };

  // Step 2
  const [recipientEmail, setRecipientEmail] = useState<string>(navState.prefillEmail ?? '');
  const [relationship, setRelationship] = useState<string>(navState.prefillRelationship ?? '');
  const [invitationNote, setInvitationNote] = useState<string>('');
  const [recipientError, setRecipientError] = useState<string | null>(null);

  // Step 3
  const [permissionLevel, setPermissionLevel] =
    useState<SharingPermissionLevel>('VIEW_ONLY');
  const [grantDurationDays, setGrantDurationDays] = useState<number>(30);
  const [customDurationDate, setCustomDurationDate] = useState<string>('');

  // Step 4
  const [patientConsent, setPatientConsent] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Completion
  const [createdInvitation, setCreatedInvitation] =
    useState<CreatedInvitationSummary | null>(null);
  const [copiedToken, setCopiedToken] = useState<boolean>(false);

  const fetchDocuments = useCallback(async () => {
    setIsLoadingDocs(true);
    setDocsError(null);
    try {
      const res = await familySharingApi.getSharableDocuments({
        isDemo: isDemoMode,
      });
      setDocuments(res.documents);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load eligible documents.';
      setDocsError(msg);
    } finally {
      setIsLoadingDocs(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleToggleDocument = (id: string) => {
    setSelectedDocumentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearSelection = () => {
    setSelectedDocumentIds([]);
  };

  const selectedDocuments = useMemo(() => {
    return documents.filter((doc) => selectedDocumentIds.includes(doc.id));
  }, [documents, selectedDocumentIds]);

  const isDirty = useMemo(() => {
    return (
      selectedDocumentIds.length > 0 ||
      recipientEmail.trim() !== '' ||
      invitationNote.trim() !== '' ||
      permissionLevel !== 'VIEW_ONLY' ||
      grantDurationDays !== 30
    );
  }, [selectedDocumentIds, recipientEmail, invitationNote, permissionLevel, grantDurationDays]);

  const validateStep = (step: SharingWizardStep): boolean => {
    if (step === 1) {
      if (selectedDocumentIds.length === 0) {
        setDocsError(t.wizardSelectAtLeastOne);
        return false;
      }
      setDocsError(null);
      return true;
    }

    if (step === 2) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const cleanEmail = recipientEmail.trim();

      if (!cleanEmail) {
        setRecipientError('Recipient email address is required.');
        return false;
      }
      if (!emailRegex.test(cleanEmail)) {
        setRecipientError('Please enter a valid recipient email address.');
        return false;
      }
      if (user?.email && cleanEmail.toLowerCase() === user.email.toLowerCase()) {
        setRecipientError('You cannot invite your own email address.');
        return false;
      }

      setRecipientError(null);
      return true;
    }

    if (step === 3) {
      if (grantDurationDays < 1 || grantDurationDays > 365) {
        return false;
      }
      return true;
    }

    if (step === 4) {
      if (!patientConsent) {
        setSubmitError('You must confirm patient authorization to proceed.');
        return false;
      }
      setSubmitError(null);
      return true;
    }

    return true;
  };

  const handleNext = async () => {
    if (!validateStep(currentStep)) return;

    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as SharingWizardStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      await handleSubmitInvitation();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as SharingWizardStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCancel = () => {
    if (isDirty && !createdInvitation) {
      setIsDiscardDialogOpen(true);
    } else {
      navigate('/patient/family-sharing');
    }
  };

  const handleConfirmDiscard = () => {
    setIsDiscardDialogOpen(false);
    navigate('/patient/family-sharing');
  };

  const handleSubmitInvitation = async () => {
    if (!patientConsent) {
      setSubmitError('You must confirm patient authorization to proceed.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await familySharingApi.createInvitation(
        {
          recipientEmail: recipientEmail.trim(),
          relationship: relationship.trim() || undefined,
          invitationNote: invitationNote.trim() || undefined,
          documentIds: selectedDocumentIds,
          permissionLevel,
          grantDurationDays,
          patientConsent: true,
        },
        isDemoMode
      );

      setCreatedInvitation(res.invitation);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to dispatch family sharing invitation. Please try again.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyToken = () => {
    if (createdInvitation?.rawTokenForDev) {
      navigator.clipboard.writeText(createdInvitation.rawTokenForDev);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2500);
    }
  };

  const isNextDisabled = useMemo(() => {
    if (currentStep === 1) return selectedDocumentIds.length === 0;
    if (currentStep === 2) return !recipientEmail.trim();
    if (currentStep === 3) return grantDurationDays < 1;
    if (currentStep === 4) return !patientConsent;
    return false;
  }, [currentStep, selectedDocumentIds, recipientEmail, grantDurationDays, patientConsent]);

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-4 sm:space-y-5 animate-in fade-in-50 duration-200 max-w-5xl mx-auto pb-28 sm:pb-8">
        {/* Compact Native App Header (Single row, zero stacked hero box) */}
        <header className="flex items-center justify-between gap-3 pt-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleCancel}
              aria-label={t.wizardBreadcrumbPrefix}
              className="w-9 h-9 rounded-xl border border-[#DCE2DC] bg-white hover:bg-[#F3F5F1] text-[#1E2629] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h1 className="text-[19px] sm:text-2xl font-bold text-[#1E2629] tracking-tight leading-tight truncate">
                {t.wizardTitle}
              </h1>
              <p className="hidden sm:block text-xs sm:text-sm text-[#64737A] mt-0.5">
                {t.wizardSubtitle}
              </p>
            </div>
          </div>

          {!createdInvitation && (
            <button
              type="button"
              onClick={handleCancel}
              className="sm:hidden text-xs font-semibold text-[#64737A] hover:text-[#1E2629] px-2 py-1.5 min-h-[36px] shrink-0"
            >
              {t.wizardBtnCancel}
            </button>
          )}
        </header>

        {/* Success State vs Active 4-Step Flow */}
        {createdInvitation ? (
          <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 animate-in zoom-in-95 duration-200">
            <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-7 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#EEF5F0] border border-[#CFE2D5] text-[#075D30] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#1E2629]">
                    {t.wizardInviteSuccessTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64737A] mt-0.5 leading-relaxed">
                    {t.wizardInviteSuccessSubtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] text-xs">
                <div>
                  <span className="text-[#64737A] font-medium block">
                    {t.wizardInviteRecipientLabel}
                  </span>
                  <span className="font-bold text-[#1E2629] break-all mt-0.5 block">
                    {createdInvitation.recipientEmail}
                  </span>
                  {createdInvitation.relationship && (
                    <span className="text-[11px] text-[#64737A] block">
                      {createdInvitation.relationship}
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[#64737A] font-medium block">
                    {t.wizardReviewPermissionsTitle}
                  </span>
                  <span className="font-bold text-[#1E2629] mt-0.5 block">
                    {createdInvitation.permissionLevel === 'VIEW_ONLY'
                      ? t.permViewOnly
                      : t.permViewAndDownload}
                  </span>
                  <span className="text-[11px] text-[#64737A] block">
                    {createdInvitation.grantDurationDays} days access
                  </span>
                </div>

                <div>
                  <span className="text-[#64737A] font-medium block">
                    {language === 'ne' ? 'चयन गरिएका कागजातहरू' : 'Shared Reports'}
                  </span>
                  <span className="font-bold text-[#1E2629] mt-0.5 block">
                    {createdInvitation.documentCount} medical reports
                  </span>
                  <span className="text-[11px] text-[#075D30] font-semibold block">
                    Status: PENDING
                  </span>
                </div>
              </div>

              {createdInvitation.rawTokenForDev && (
                <div className="p-4 rounded-2xl bg-[#F5FAF7] border border-[#DCEAE0] space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#075D30]">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.wizardInviteDevTokenNotice}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#DCE2DC]">
                    <code className="text-xs font-mono text-[#1E2629] truncate select-all">
                      {createdInvitation.rawTokenForDev}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyToken}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#075D30] text-white text-xs font-semibold hover:bg-[#054A26] transition-colors shrink-0 cursor-pointer min-h-[34px]"
                    >
                      {copiedToken ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Token</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/patient/family-sharing')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#075D30] text-white text-xs font-semibold hover:bg-[#054A26] transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>{t.wizardBtnReturnOverview}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Integrated 4-Step Progress Bar */}
            <SharingWizardStepper
              currentStep={currentStep}
              onStepClick={(step) => {
                if (step < currentStep) setCurrentStep(step);
              }}
              language={language}
            />

            {/* Main Grid: Active Step + Calm Right Rail */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8 space-y-4">
                {currentStep === 1 && (
                  <Step1SelectDocuments
                    documents={documents}
                    selectedDocumentIds={selectedDocumentIds}
                    onToggleDocument={handleToggleDocument}
                    onClearSelection={handleClearSelection}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                    isLoading={isLoadingDocs}
                    error={docsError}
                    language={language}
                  />
                )}

                {currentStep === 2 && (
                  <Step2ChooseRecipient
                    recipientEmail={recipientEmail}
                    onRecipientEmailChange={(email) => {
                      setRecipientEmail(email);
                      if (recipientError) setRecipientError(null);
                    }}
                    relationship={relationship}
                    onRelationshipChange={setRelationship}
                    invitationNote={invitationNote}
                    onInvitationNoteChange={setInvitationNote}
                    error={recipientError}
                    language={language}
                  />
                )}

                {currentStep === 3 && (
                  <Step3SetPermissions
                    permissionLevel={permissionLevel}
                    onPermissionLevelChange={setPermissionLevel}
                    grantDurationDays={grantDurationDays}
                    onGrantDurationDaysChange={setGrantDurationDays}
                    customDurationDate={customDurationDate}
                    onCustomDurationDateChange={setCustomDurationDate}
                    language={language}
                  />
                )}

                {currentStep === 4 && (
                  <Step4ReviewConfirm
                    recipientEmail={recipientEmail}
                    relationship={relationship}
                    invitationNote={invitationNote}
                    selectedDocuments={selectedDocuments}
                    permissionLevel={permissionLevel}
                    grantDurationDays={grantDurationDays}
                    patientConsent={patientConsent}
                    onPatientConsentChange={setPatientConsent}
                    onNavigateToStep={(step) => setCurrentStep(step)}
                    error={submitError}
                    language={language}
                  />
                )}

                <WizardFooterActionBar
                  currentStep={currentStep}
                  onCancel={handleCancel}
                  onBack={handleBack}
                  onNext={handleNext}
                  isNextDisabled={isNextDisabled}
                  isSubmitting={isSubmitting}
                  selectedCount={selectedDocumentIds.length}
                  language={language}
                />
              </div>

              <div className="lg:col-span-4">
                <SharingRemindersCard language={language} />
              </div>
            </div>
          </>
        )}

        {/* Preview Mode Footer — Shown strictly on /demo/* or unauthenticated test renders, never to live accounts */}
        {(isDirectDemoRoute || !user) && (
          <div
            data-testid={isDemoMode ? 'sample-mode-footer' : 'live-mode-footer'}
            className="pt-2 border-t border-[#E5E9E4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7B8990]"
          >
            <span>
              {isDemoMode
                ? language === 'ne'
                  ? 'नमूना कागजात सूची देखाइँदैछ।'
                  : 'Previewing sample vault reports.'
                : language === 'ne'
                  ? `प्रमाणित खाता: ${user?.email || 'बिरामी सत्र'}`
                  : `Signed in as ${user?.email || 'patient session'}.`}
            </span>
            <button
              type="button"
              onClick={() => setIsDemoMode((prev) => !prev)}
              className="font-medium text-[#075D30] hover:underline cursor-pointer"
            >
              {isDemoMode ? t.toggleLiveStateBtn : t.toggleDemoStateBtn}
            </button>
          </div>
        )}
      </div>

      <DiscardWizardDialog
        isOpen={isDiscardDialogOpen}
        onKeepEditing={() => setIsDiscardDialogOpen(false)}
        onConfirmDiscard={handleConfirmDiscard}
        language={language}
      />
    </DashboardLayout>
  );
};

export default PatientFamilyInvitePage;
