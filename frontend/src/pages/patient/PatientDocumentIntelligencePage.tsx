// frontend/src/pages/patient/PatientDocumentIntelligencePage.tsx
// MediVault AI — Phase 2D.1 + Phase 2D.3A: Advanced Medical Document Intelligence Review Page
// Connects real local extraction API with optimistic concurrency control,
// preserving the complete synthetic evaluation suite and demo states.

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  XCircle,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { useDashboardData } from '../../hooks/useDashboardData';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import {
  IntelligenceReviewLayout,
  FieldCorrectionDialog,
  FieldToEdit,
} from '../../components/intelligence';
import { getDemoExtraction } from '../../data/demoExtraction';
import {
  DocumentIntelligenceData,
  IntelligenceTab,
  MobileIntelligenceView,
  PatientCorrection,
  ReviewChecklistItem,
} from '../../types/documentIntelligence';
import { intelligenceApi } from '../../services/intelligence.api';
import { TRANSLATIONS } from '../../lib/translations';

export const PatientDocumentIntelligencePage: React.FC = () => {
  const { documentId = 'doc-01' } = useParams<{ documentId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dashboard = useDashboardData();
  const { language } = dashboard;
  const t = TRANSLATIONS[language];

  // State Selector: allows instant switching between synthetic fixture states and live mode
  const stateQuery = searchParams.get('state') || 'standard';
  const [activeDemoState, setActiveDemoState] = useState<string>(stateQuery);

  // Live API State
  const [isLiveLoading, setIsLiveLoading] = useState<boolean>(false);
  const [liveJobStatus, setLiveJobStatus] = useState<string>('IDLE');
  const [liveData, setLiveData] = useState<DocumentIntelligenceData | null>(null);
  const [revisionNumber, setRevisionNumber] = useState<number>(0);
  const [liveErrorMessage, setLiveErrorMessage] = useState<string | null>(null);

  // Page, Tab & Mobile View Navigation State
  const [activePage, setActivePage] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<IntelligenceTab>('summary');
  const [mobileView, setMobileView] = useState<MobileIntelligenceView>('original');

  // Local Patient Corrections & Checklist State
  const [corrections, setCorrections] = useState<Record<string, PatientCorrection>>({});

  // Field Correction Modal State
  const [fieldToEdit, setFieldToEdit] = useState<FieldToEdit | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch real document intelligence results from backend
  const fetchLiveResult = useCallback(async () => {
    if (activeDemoState !== 'live') return;
    setIsLiveLoading(true);
    setLiveErrorMessage(null);
    try {
      const res = await intelligenceApi.getIntelligenceResult(documentId);
      setLiveJobStatus(res.jobStatus);
      if (res.data) {
        setLiveData(res.data);
        setRevisionNumber(res.revisionNumber);
      }
    } catch (err: unknown) {
      setLiveErrorMessage((err as Error).message);
    } finally {
      setIsLiveLoading(false);
    }
  }, [activeDemoState, documentId]);

  useEffect(() => {
    if (activeDemoState === 'live') {
      fetchLiveResult();
    }
  }, [activeDemoState, fetchLiveResult]);

  // Polling for live job when QUEUED or PROCESSING
  useEffect(() => {
    if (activeDemoState !== 'live') return;
    if (liveJobStatus !== 'QUEUED' && liveJobStatus !== 'PROCESSING') return;

    const interval = setInterval(async () => {
      try {
        const res = await intelligenceApi.getIntelligenceResult(documentId);
        setLiveJobStatus(res.jobStatus);
        if (res.jobStatus === 'REVIEW_REQUIRED' || res.data) {
          setLiveData(res.data);
          setRevisionNumber(res.revisionNumber);
          clearInterval(interval);
          showToast('Local document extraction completed! Ready for review.');
        } else if (res.jobStatus === 'FAILED') {
          clearInterval(interval);
          setLiveErrorMessage('Document extraction failed. Please retry.');
        }
      } catch (err: unknown) {
        clearInterval(interval);
        setLiveErrorMessage((err as Error).message);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [activeDemoState, liveJobStatus, documentId]);

  // Load baseline demonstration extraction fixture
  const baseData = useMemo(() => {
    if (activeDemoState === 'live' && liveData) {
      return liveData;
    }
    return getDemoExtraction(documentId, activeDemoState === 'live' ? 'standard' : activeDemoState);
  }, [documentId, activeDemoState, liveData]);

  const [checklist, setChecklist] = useState<ReviewChecklistItem[]>(baseData.checklist);

  // Synchronize checklist when baseData changes
  useEffect(() => {
    setChecklist(baseData.checklist);
  }, [baseData]);

  // Merge baseline fixture with patient state corrections
  const mergedData: DocumentIntelligenceData = useMemo(() => {
    const updatedLabResults = baseData.labResults.map((r) => {
      if (corrections[r.id]) {
        return {
          ...r,
          extractedValue: corrections[r.id].correctedValue,
          userCorrection: corrections[r.id],
        };
      }
      return r;
    });

    const updatedPatientInfo = { ...baseData.patientInfo };
    Object.keys(updatedPatientInfo).forEach((key) => {
      const field = updatedPatientInfo[key as keyof typeof updatedPatientInfo];
      if (corrections[field.id]) {
        updatedPatientInfo[key as keyof typeof updatedPatientInfo] = {
          ...field,
          value: corrections[field.id].correctedValue,
          userCorrection: corrections[field.id],
        };
      }
    });

    const reviewedCount = baseData.reviewedFieldsCount + Object.keys(corrections).length;

    return {
      ...baseData,
      labResults: updatedLabResults,
      patientInfo: updatedPatientInfo,
      reviewedFieldsCount: Math.min(reviewedCount, baseData.totalFieldsCount),
    };
  }, [baseData, corrections]);

  // Switch state selector
  const handleSelectDemoState = (newState: string) => {
    setActiveDemoState(newState);
    setSearchParams(newState === 'standard' ? {} : { state: newState });
    setCorrections({});
    setActivePage(1);
    setActiveTab('summary');
    if (newState === 'live') {
      showToast('Switched to live encrypted vault extraction mode.');
    } else {
      showToast(`Switched to demonstration state: ${newState}`);
    }
  };

  // Trigger live extraction
  const handleRequestLiveExtraction = async () => {
    setIsLiveLoading(true);
    setLiveErrorMessage(null);
    try {
      const res = await intelligenceApi.requestExtraction(documentId);
      setLiveJobStatus(res.data.status);
      showToast('Document queued for local offline processing.');
    } catch (err: unknown) {
      setLiveErrorMessage((err as Error).message);
    } finally {
      setIsLiveLoading(false);
    }
  };

  // Cancel live extraction
  const handleCancelLiveExtraction = async () => {
    try {
      await intelligenceApi.cancelJob(documentId);
      setLiveJobStatus('CANCELLED');
      showToast('Extraction job cancelled.');
    } catch (err: unknown) {
      showToast(`Cancel failed: ${(err as Error).message}`);
    }
  };

  // Checklist toggle
  const handleToggleChecklistItem = (itemId: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, completed: !item.completed } : item))
    );
  };

  // Open correction modal
  const handleOpenEditField = (field: FieldToEdit) => {
    setFieldToEdit(field);
    setIsEditDialogOpen(true);
  };

  // Save correction in local state
  const handleSaveCorrection = (fieldId: string, newValue: string, reason?: string) => {
    const originalVal =
      fieldToEdit?.originalValue ||
      mergedData.labResults.find((r) => r.id === fieldId)?.extractedValue ||
      '';

    setCorrections((prev) => ({
      ...prev,
      [fieldId]: {
        originalValue: originalVal,
        correctedValue: newValue,
        reason,
        timestamp: new Date().toISOString(),
      },
    }));

    if (activeDemoState === 'live') {
      showToast('Correction updated for review.');
    } else {
      showToast('Correction saved in local session (Demo Only)');
    }
  };

  // Save all corrections handler (supports both Live Vault API and Demo Mode)
  const handleSaveAllCorrections = async () => {
    if (activeDemoState === 'live') {
      try {
        setIsLiveLoading(true);
        const result = await intelligenceApi.submitReview(documentId, {
          expectedRevisionNumber: revisionNumber,
          corrections: {
            correctionsMap: corrections,
            savedAt: new Date().toISOString(),
          },
          summary: {
            fieldsEditedCount: Object.keys(corrections).length,
          },
        });
        setRevisionNumber(result.revisionNumber);
        setCorrections({});
        showToast(
          `Patient corrections saved to encrypted vault (Revision ${result.revisionNumber}).`
        );
      } catch (err: unknown) {
        showToast(`Save failed: ${(err as Error).message}`);
      } finally {
        setIsLiveLoading(false);
      }
    } else {
      showToast('All patient corrections updated in local state (Demo Only).');
    }
  };

  // Reset corrections
  const handleCancelCorrections = () => {
    setCorrections({});
    showToast('Patient corrections reset.');
  };

  // Download synthetic report handler
  const handleDownloadOriginal = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.URL?.createObjectURL === 'function') {
        const element = window.document.createElement('a');
        const fileContent = `MEDIVAULT AI — SYNTHETIC DEMONSTRATION DOCUMENT\n\nTitle: ${mergedData.documentTitle}\nCategory: ${mergedData.documentCategory}\nDate: ${mergedData.uploadedAtDisplay}\nStatus: ${mergedData.status}\n\n[CLINICAL SAFETY DISCLAIMER: This document contains purely synthetic medical data generated for UI/UX evaluation. Not real patient records.]`;
        const file = new Blob([fileContent], { type: 'text/plain' });
        element.href = window.URL.createObjectURL(file);
        element.download = `${mergedData.documentTitle.replace(/\s+/g, '_')}_synthetic.txt`;
        window.document.body.appendChild(element);
        element.click();
        window.document.body.removeChild(element);
      }
    } catch {
      // Ignored in headless/test environments
    }
    showToast('Downloaded synthetic demonstration file.');
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-4 max-w-7xl mx-auto" data-testid="patient-document-intelligence-page">
        {/* Top Breadcrumb & Demo State Switcher Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <Link
              to="/patient/vault"
              className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
              data-testid="back-to-vault-link"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              {t.backToVault}
            </Link>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#2675F5]" />
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                {t.intelligenceTitle}
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/60 text-[#2675F5] dark:text-blue-300">
                {t.betaBadge}
              </span>
            </div>
          </div>

          {/* Interactive Mode & Demo State Selector */}
          <div className="flex items-center space-x-2 self-start sm:self-auto text-xs">
            <label
              htmlFor="demo-state-select"
              className="text-slate-500 dark:text-slate-400 font-medium"
            >
              {t.stateSwitcherLabel}
            </label>
            <select
              id="demo-state-select"
              value={activeDemoState}
              onChange={(e) => handleSelectDemoState(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-2xs focus:ring-2 focus:ring-[#2675F5] outline-none"
              data-testid="demo-state-selector"
            >
              <option value="standard">1. Standard Lab Report (Wireframe)</option>
              <option value="unprocessed">2. Unprocessed Document</option>
              <option value="missing-fields">3. Missing Fields</option>
              <option value="unreadable">4. Unreadable Handwritten</option>
              <option value="ambiguous-med">5. Ambiguous Medication</option>
              <option value="patient-corrected">6. Patient Corrected</option>
              <option value="empty">7. Empty Extraction</option>
              <option value="preview-unavailable">8. Preview Unavailable</option>
              <option value="extraction-failed">9. Extraction Failed</option>
              <option value="live">10. Live Vault Document Extraction (Local Engine)</option>
            </select>
          </div>
        </div>

        {/* Mandatory Clinical Safety Disclaimer Banner */}
        <div
          className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-xl p-3 flex items-start space-x-3 text-xs text-amber-900 dark:text-amber-200 shadow-2xs"
          data-testid="clinical-safety-banner"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold uppercase tracking-wider text-[11px] mr-1.5 text-amber-700 dark:text-amber-400">
              Medical Safety Notice:
            </span>
            Patient-reviewed information is not medically verified. This information has not been
            reviewed by a healthcare provider. All extracted fields require explicit verification
            before confirmation.
          </div>
          <div className="hidden sm:flex items-center space-x-1 text-[11px] text-amber-700 dark:text-amber-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Local AI</span>
          </div>
        </div>

        {/* Live Mode: Job Status & Extraction Triggers */}
        {activeDemoState === 'live' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Live Status:
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      liveJobStatus === 'REVIEW_REQUIRED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : liveJobStatus === 'PROCESSING' || liveJobStatus === 'QUEUED'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : liveJobStatus === 'FAILED'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {liveJobStatus}
                  </span>
                  {revisionNumber > 0 && (
                    <span className="text-xs text-slate-500 font-medium">
                      (Patient Revision #{revisionNumber})
                    </span>
                  )}
                </div>
                {liveErrorMessage && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                    {liveErrorMessage}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {(liveJobStatus === 'IDLE' ||
                  liveJobStatus === 'NOT_REQUESTED' ||
                  liveJobStatus === 'FAILED' ||
                  liveJobStatus === 'CANCELLED') && (
                  <button
                    onClick={handleRequestLiveExtraction}
                    disabled={isLiveLoading}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#2675F5] hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {liveJobStatus === 'FAILED' ? 'Retry Extraction' : 'Run Local Extraction'}
                    </span>
                  </button>
                )}

                {(liveJobStatus === 'QUEUED' || liveJobStatus === 'PROCESSING') && (
                  <button
                    onClick={handleCancelLiveExtraction}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 rounded-lg text-xs font-semibold border border-rose-200 dark:border-rose-800 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel Job</span>
                  </button>
                )}

                <button
                  onClick={fetchLiveResult}
                  disabled={isLiveLoading}
                  className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Refresh status"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isLiveLoading ? 'animate-spin text-[#2675F5]' : ''}`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-medium animate-in fade-in slide-in-from-bottom-3"
            data-testid="toast-notification"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Main 3-Panel Desktop / 3-Screen Mobile Review Layout */}
        <IntelligenceReviewLayout
          data={mergedData}
          language={language}
          activePage={activePage}
          onPageChange={setActivePage}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          mobileView={mobileView}
          onMobileViewChange={setMobileView}
          checklist={checklist}
          onToggleChecklistItem={handleToggleChecklistItem}
          onSelectAttentionItem={(item) => {
            if (item.targetSection === 'medication') {
              setActiveTab('meds');
            } else if (item.targetSection === 'lab') {
              setActiveTab('labs');
            }
          }}
          onEditField={handleOpenEditField}
          onDownloadOriginal={handleDownloadOriginal}
          onViewInVault={() => navigate(`/patient/vault/${mergedData.documentId}`)}
          onShareDocument={() => showToast('Family sharing will be available in Phase 2E.')}
          onSaveCorrectionsDemo={handleSaveAllCorrections}
          onCancelCorrections={handleCancelCorrections}
        />

        {/* Modal Dialog for Editing an Extracted Field */}
        <FieldCorrectionDialog
          isOpen={isEditDialogOpen}
          field={fieldToEdit}
          language={language}
          onSave={handleSaveCorrection}
          onClose={() => setIsEditDialogOpen(false)}
        />
      </div>
    </DashboardLayout>
  );
};
