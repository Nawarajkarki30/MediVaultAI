// frontend/src/pages/patient/PatientFamilyInvitePage.tsx
// MediVault AI — Screen 04: Invite Family Member & Share Documents
// Complete 4-step wizard implementing granular document sharing with cryptographic security.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Users,
  Copy,
  Check,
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

// Step Components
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

  // Synchronize activeNavTab to 'family'
  useEffect(() => {
    if (activeNavTab !== 'family') {
      setActiveNavTab('family');
    }
  }, [activeNavTab, setActiveNavTab]);

  // Mode detection: /demo/family-sharing/invite or /patient/family-sharing/invite
  const isDirectDemoRoute = location.pathname.startsWith('/demo');
  const [isDemoMode, setIsDemoMode] = useState<boolean>(isDirectDemoRoute || !user);

  const t = TRANSLATIONS[language];

  // Wizard Navigation State
  const [currentStep, setCurrentStep] = useState<SharingWizardStep>(1);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

  // Step 1 State: Document Selection
  const [documents, setDocuments] = useState<SharableDocument[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState<boolean>(true);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<DocumentCategoryFilter>('ALL');

  // Step 2 State: Choose Recipient
  const [recipientEmail, setRecipientEmail] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('');
  const [invitationNote, setInvitationNote] = useState<string>('');
  const [recipientError, setRecipientError] = useState<string | null>(null);

  // Step 3 State: Set Permissions
  const [permissionLevel, setPermissionLevel] =
    useState<SharingPermissionLevel>('VIEW_ONLY');
  const [grantDurationDays, setGrantDurationDays] = useState<number>(30);
  const [customDurationDate, setCustomDurationDate] = useState<string>('');

  // Step 4 State: Review & Submit
  const [patientConsent, setPatientConsent] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Completion State
  const [createdInvitation, setCreatedInvitation] =
    useState<CreatedInvitationSummary | null>(null);
  const [copiedToken, setCopiedToken] = useState<boolean>(false);

  // Load sharable documents from backend API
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

  // Handle document toggle
  const handleToggleDocument = (id: string) => {
    setSelectedDocumentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearSelection = () => {
    setSelectedDocumentIds([]);
  };

  // Derive selected document objects
  const selectedDocuments = useMemo(() => {
    return documents.filter((doc) => selectedDocumentIds.includes(doc.id));
  }, [documents, selectedDocumentIds]);

  // Determine if state is dirty (unsaved patient work)
  const isDirty = useMemo(() => {
    return (
      selectedDocumentIds.length > 0 ||
      recipientEmail.trim() !== '' ||
      invitationNote.trim() !== '' ||
      permissionLevel !== 'VIEW_ONLY' ||
      grantDurationDays !== 30
    );
  }, [
    selectedDocumentIds,
    recipientEmail,
    invitationNote,
    permissionLevel,
    grantDurationDays,
  ]);

  // Step validation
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

  // Step Navigation handlers
  const handleNext = async () => {
    if (!validateStep(currentStep)) return;

    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as SharingWizardStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Step 4 Submission to Backend API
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

  // Dispatch Invitation to API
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

  // Handle Token Copy for Viva / Demonstration
  const handleCopyToken = () => {
    if (createdInvitation?.rawTokenForDev) {
      navigator.clipboard.writeText(createdInvitation.rawTokenForDev);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2500);
    }
  };

  // Active step button disabled condition
  const isNextDisabled = useMemo(() => {
    if (currentStep === 1) return selectedDocumentIds.length === 0;
    if (currentStep === 2) return !recipientEmail.trim();
    if (currentStep === 3) return grantDurationDays < 1;
    if (currentStep === 4) return !patientConsent;
    return false;
  }, [currentStep, selectedDocumentIds, recipientEmail, grantDurationDays, patientConsent]);

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-6 animate-in fade-in-50 duration-200 max-w-7xl mx-auto pb-24 sm:pb-8">
        {/* Synthetic Demo Mode / Live State Disclosure Banner */}
        {isDemoMode ? (
          <div
            data-testid="synthetic-demo-banner"
            role="status"
            className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-indigo-950 shadow-2xs"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <Sparkles
                className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <div>
                <span className="font-bold text-indigo-900 block sm:inline mr-2">
                  {t.syntheticDemoNoticeTitle}
                </span>
                <span className="text-indigo-800/90 text-[11px] leading-relaxed">
                  {t.syntheticDemoNoticeText}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDemoMode(false)}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50 transition-colors shadow-2xs self-start sm:self-auto min-h-[36px]"
            >
              {t.toggleLiveStateBtn}
            </button>
          </div>
        ) : (
          <div
            data-testid="live-state-banner"
            role="status"
            className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700 shadow-2xs"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <div>
                <span className="font-bold text-navy-950 block sm:inline mr-2">
                  Authenticated Patient Vault Environment
                </span>
                <span className="text-slate-500 text-[11px]">
                  Real invitations and cryptographically enforced grants for {user?.email || 'patient session'}.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDemoMode(true)}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-brand-50 border border-brand-200 text-brand-600 font-semibold text-[11px] hover:bg-brand-100 transition-colors shadow-2xs self-start sm:self-auto min-h-[36px]"
            >
              {t.toggleDemoStateBtn}
            </button>
          </div>
        )}

        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-slate-500 font-medium"
        >
          <button
            type="button"
            onClick={() => navigate('/patient/family-sharing')}
            className="text-slate-500 hover:text-[#2563EB] transition-colors"
          >
            {t.wizardBreadcrumbPrefix}
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 font-semibold">{t.wizardBreadcrumbCurrent}</span>
        </nav>

        {/* Page Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-[#2563EB] shrink-0 shadow-2xs">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight">
              {t.wizardTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {t.wizardSubtitle}
            </p>
          </div>
        </div>

        {/* If Invitation is Created Successfully, Render Success Card */}
        {createdInvitation ? (
          <div className="bg-white rounded-3xl border border-emerald-200/90 p-6 sm:p-8 shadow-sm space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-navy-950">
                  {t.wizardInviteSuccessTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {t.wizardInviteSuccessSubtitle}
                </p>
              </div>
            </div>

            {/* Created Invitation Summary Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 text-xs">
              <div>
                <span className="text-slate-400 font-medium block">
                  {t.wizardInviteRecipientLabel}
                </span>
                <span className="font-bold text-navy-950 break-all">
                  {createdInvitation.recipientEmail}
                </span>
                {createdInvitation.relationship && (
                  <span className="text-[10px] text-slate-500 block">
                    ({createdInvitation.relationship})
                  </span>
                )}
              </div>

              <div>
                <span className="text-slate-400 font-medium block">
                  {t.wizardReviewPermissionsTitle}
                </span>
                <span className="font-bold text-navy-950">
                  {createdInvitation.permissionLevel === 'VIEW_ONLY'
                    ? t.permViewOnly
                    : t.permViewAndDownload}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {createdInvitation.grantDurationDays} days access
                </span>
              </div>

              <div>
                <span className="text-slate-400 font-medium block">
                  Selected Documents
                </span>
                <span className="font-bold text-navy-950">
                  {createdInvitation.documentCount} medical reports
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold block">
                  Status: PENDING
                </span>
              </div>
            </div>

            {/* Dev / Prototype Token Copy Notice */}
            {createdInvitation.rawTokenForDev && (
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-blue-900">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                  <span>{t.wizardInviteDevTokenNotice}</span>
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-blue-200">
                  <code className="text-xs font-mono text-blue-950 truncate select-all">
                    {createdInvitation.rawTokenForDev}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyToken}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 transition-colors shrink-0 cursor-pointer min-h-[32px]"
                  >
                    {copiedToken ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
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

            {/* Return Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => navigate('/patient/family-sharing')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow-xs cursor-pointer min-h-[42px]"
              >
                <span>{t.wizardBtnReturnOverview}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* 4-Step Stepper Header */}
            <SharingWizardStepper
              currentStep={currentStep}
              onStepClick={(step) => {
                if (step < currentStep) setCurrentStep(step);
              }}
              language={language}
            />

            {/* Main Content Area: 2 Columns on Desktop, Single Column on Mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (Wizard Current Step) */}
              <div className="lg:col-span-8 space-y-6">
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

                {/* Footer Action Bar (Bottom of Step) */}
                <WizardFooterActionBar
                  currentStep={currentStep}
                  onCancel={handleCancel}
                  onBack={handleBack}
                  onNext={handleNext}
                  isNextDisabled={isNextDisabled}
                  isSubmitting={isSubmitting}
                  language={language}
                />
              </div>

              {/* Right Column (Sharing Reminders Card) */}
              <div className="lg:col-span-4 space-y-6">
                <SharingRemindersCard language={language} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Discard Confirmation Dialog */}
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
