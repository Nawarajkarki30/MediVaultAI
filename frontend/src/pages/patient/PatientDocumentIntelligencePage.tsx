// frontend/src/pages/patient/PatientDocumentIntelligencePage.tsx
// MediVault AI — Human-First Verify Extracted Data (Document Intelligence) Page

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  XCircle,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDashboardData } from '../../hooks/useDashboardData';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import {
  IntelligenceReviewLayout,
  FieldCorrectionDialog,
  FieldToEdit,
  ReviewStatusBadge,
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const PatientDocumentIntelligencePage: React.FC = () => {
  const { documentId: routeDocumentId } = useParams<{ documentId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashboard = useDashboardData();
  const { language } = dashboard;
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !window.location.pathname.startsWith('/demo');

  const documentId = routeDocumentId || (isLiveSession ? '' : 'doc-01');
  const isUuidDocument = UUID_REGEX.test(documentId);

  const explicitStateParam = searchParams.get('state');
  const initialState = explicitStateParam || (isLiveSession ? 'live' : 'standard');
  const [activeDemoState, setActiveDemoState] = useState<string>(initialState);

  // Live API State
  const [isLiveLoading, setIsLiveLoading] = useState<boolean>(false);
  const [liveJobStatus, setLiveJobStatus] = useState<string>('IDLE');
  const [liveData, setLiveData] = useState<DocumentIntelligenceData | null>(null);
  const [revisionNumber, setRevisionNumber] = useState<number>(0);
  const [liveErrorMessage, setLiveErrorMessage] = useState<string | null>(null);

  // Default mobile view directly to 'extracted' so patients immediately see triage + values!
  const [activePage, setActivePage] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<IntelligenceTab>('summary');
  const [mobileView, setMobileView] = useState<MobileIntelligenceView>('extracted');

  const [corrections, setCorrections] = useState<Record<string, PatientCorrection>>({});
  const [fieldToEdit, setFieldToEdit] = useState<FieldToEdit | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchLiveResult = useCallback(async () => {
    if (activeDemoState !== 'live' || !isUuidDocument) return;
    setIsLiveLoading(true);
    setLiveErrorMessage(null);
    try {
      const res = await intelligenceApi.getIntelligenceResult(documentId);
      setLiveJobStatus(res?.jobStatus || 'NOT_REQUESTED');
      if (res?.data) {
        setLiveData(res.data);
        setRevisionNumber(res.revisionNumber ?? 0);
      }
    } catch (err: unknown) {
      setLiveErrorMessage((err as Error).message);
    } finally {
      setIsLiveLoading(false);
    }
  }, [activeDemoState, documentId, isUuidDocument]);

  useEffect(() => {
    if (activeDemoState === 'live') {
      fetchLiveResult();
    }
  }, [activeDemoState, fetchLiveResult]);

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
          showToast('Local document extraction completed and ready for review.');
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

  const baseData = useMemo(() => {
    if (activeDemoState === 'live' && liveData) {
      return liveData;
    }
    const fixture = getDemoExtraction(
      documentId,
      activeDemoState === 'live' ? 'standard' : activeDemoState
    );
    // Reflect the authenticated patient's real name so the end-to-end story is always cohesive
    if (user?.fullName && fixture.patientInfo.fullName.value === 'Nawaraj Karki') {
      return {
        ...fixture,
        patientInfo: {
          ...fixture.patientInfo,
          fullName: {
            ...fixture.patientInfo.fullName,
            value: user.fullName,
          },
        },
      };
    }
    return fixture;
  }, [documentId, activeDemoState, liveData, user?.fullName]);

  const [checklist, setChecklist] = useState<ReviewChecklistItem[]>(baseData.checklist);

  useEffect(() => {
    setChecklist(baseData.checklist);
  }, [baseData]);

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

  const handleSelectDemoState = (newState: string) => {
    setActiveDemoState(newState);
    setSearchParams(newState === 'standard' ? {} : { state: newState });
    setCorrections({});
    setActivePage(1);
    setActiveTab('summary');
    if (newState === 'live') {
      showToast('Switched to live encrypted vault extraction.');
    } else {
      showToast(`Switched document view: ${newState}`);
    }
  };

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

  const handleCancelLiveExtraction = async () => {
    try {
      await intelligenceApi.cancelJob(documentId);
      setLiveJobStatus('CANCELLED');
      showToast('Extraction job cancelled.');
    } catch (err: unknown) {
      showToast(`Cancel failed: ${(err as Error).message}`);
    }
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, completed: !item.completed } : item))
    );
  };

  const handleOpenEditField = (field: FieldToEdit) => {
    setFieldToEdit(field);
    setIsEditDialogOpen(true);
  };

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

    showToast('Correction saved for review.');
  };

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
      showToast('Patient corrections saved.');
    }
  };

  const handleCancelCorrections = () => {
    setCorrections({});
    showToast('Patient corrections reset.');
  };

  const handleDownloadOriginal = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.URL?.createObjectURL === 'function') {
        const element = window.document.createElement('a');
        const fileContent = `MEDIVAULT AI — MEDICAL DOCUMENT RECORD\n\nTitle: ${mergedData.documentTitle}\nCategory: ${mergedData.documentCategory}\nDate: ${mergedData.uploadedAtDisplay}\nStatus: ${mergedData.status}\n\nNotice: MediVault AI is an informational tool and does not provide medical advice.`;
        const file = new Blob([fileContent], { type: 'text/plain' });
        element.href = window.URL.createObjectURL(file);
        element.download = `${mergedData.documentTitle.replace(/\s+/g, '_')}.txt`;
        window.document.body.appendChild(element);
        element.click();
        window.document.body.removeChild(element);
      }
    } catch {
      // Ignored in headless/test environments
    }
    showToast('Original document downloaded.');
  };

  // On live accounts without an explicit demo ?state=, never fall back to fake City Medical Center CBC data
  if (isLiveSession && !explicitStateParam) {
    if (!isUuidDocument) {
      return (
        <DashboardLayout dashboard={dashboard}>
          <div className="max-w-xl mx-auto p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
            <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-8 sm:p-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EAF4EE] text-[#075D30] flex items-center justify-center">
                <Play className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-semibold text-[#1E2629] tracking-tight">
                  {isEn ? 'Choose a Vault Report to Extract' : 'विवरण निकाल्न भल्टबाट रिपोर्ट छान्नुहोस्'}
                </h1>
                <p className="text-xs sm:text-[13px] text-[#526066] leading-relaxed max-w-md mx-auto">
                  {isEn
                    ? 'Open any uploaded report in your Health Vault and select "Extract & Review Fields" to verify lab values locally before generating plain-language AI explanations.'
                    : 'आफ्नो हेल्थ भल्टमा अपलोड गरिएको रिपोर्ट खोलेर स्थानीय रूपमा मानहरू निकाल्नुहोस् र रुजु गर्नुहोस्।'}
                </p>
              </div>
              <div className="pt-1">
                <Link
                  to="/patient/vault"
                  className="inline-flex items-center gap-1.5 px-5 h-10 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
                >
                  <span>{isEn ? 'Open My Health Vault' : 'मेरो हेल्थ भल्ट खोल्नुहोस्'}</span>
                </Link>
              </div>
            </div>
          </div>
        </DashboardLayout>
      );
    }

    if (!liveData) {
      const isProcessing = liveJobStatus === 'QUEUED' || liveJobStatus === 'PROCESSING';
      return (
        <DashboardLayout dashboard={dashboard}>
          <div className="max-w-xl mx-auto space-y-4">
            <Link
              to={`/patient/vault/${documentId}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526066] hover:text-[#075D30]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.backToVault}</span>
            </Link>

            <div className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
              <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-7 sm:p-9 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EAF4EE] text-[#075D30] flex items-center justify-center">
                  {isProcessing || isLiveLoading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-lg font-semibold text-[#1E2629]">
                    {isProcessing
                      ? isEn
                        ? 'Extracting report values locally…'
                        : 'रिपोर्टका मानहरू स्थानीय रूपमा निकालिँदैछ…'
                      : isEn
                        ? 'Local Document Intelligence Ready'
                        : 'स्थानीय कागजात विश्लेषण तयार छ'}
                  </h1>
                  <p className="text-xs text-[#526066] leading-relaxed max-w-md mx-auto">
                    {isProcessing
                      ? isEn
                        ? 'Your encrypted document is being processed offline on the local extraction worker. This page updates automatically when ready for your review.'
                        : 'तपाईंको सुरक्षित कागजात स्थानीय प्रणालीमा प्रशोधन हुँदैछ। तयार हुनासाथ यहाँ देखिनेछ।'
                      : isEn
                        ? 'Run offline extraction to pull lab values and reference ranges from your encrypted file. You review and confirm every value before AI Explanations unlock.'
                        : 'आफ्नो सुरक्षित फाइलबाट ल्याब मानहरू निकाल्न तल थिच्नुहोस्। तपाईंले रुजु गरेपछि मात्र सरल व्याख्या खुल्छ।'}
                  </p>
                </div>

                {liveErrorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-xs text-[#8E2828] text-left"
                  >
                    {liveErrorMessage}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {isProcessing ? (
                    <button
                      type="button"
                      onClick={() => {
                        void handleCancelLiveExtraction();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#FAF9F5] border border-[#DCE2DC] text-xs font-semibold text-[#526066] hover:text-[#A83232]"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Cancel Extraction' : 'रद्द गर्नुहोस्'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isLiveLoading}
                      onClick={() => {
                        void handleRequestLiveExtraction();
                      }}
                      className="inline-flex items-center gap-1.5 px-5 h-10 rounded-full bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isEn ? 'Extract Values Locally' : 'मानहरू स्थानीय रूपमा निकाल्नुहोस्'}
                      </span>
                    </button>
                  )}

                  {liveErrorMessage && (
                    <button
                      type="button"
                      onClick={() => {
                        void fetchLiveResult();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#FAF9F5] border border-[#DCE2DC] text-xs font-semibold text-[#1E2629]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Try Again' : 'पुनः प्रयास'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DashboardLayout>
      );
    }
  }

  return (
    <DashboardLayout dashboard={dashboard}>
      <div
        className="space-y-3 max-w-6xl mx-auto"
        data-testid="patient-document-intelligence-page"
      >
        {/* 1. Compact Native-App Header Row (Back Button + Title Left · Status Pill Right · Unclipped Date Below) */}
        <header className="space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                to={`/patient/vault/${documentId}`}
                aria-label={t.backToVault}
                className="w-8 h-8 rounded-xl bg-white border border-[#E5E9E4] hover:bg-[#F3F6F2] text-[#354349] hover:text-[#075D30] flex items-center justify-center shrink-0 transition-colors"
                data-testid="back-to-vault-link"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>

              <h1
                aria-label={`${mergedData.documentTitle} — ${t.intelligenceTitle}`}
                className="text-[18px] sm:text-[21px] font-bold text-[#1E2629] tracking-[-0.02em] leading-tight truncate"
              >
                {mergedData.documentTitle}
              </h1>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <ReviewStatusBadge status={mergedData.status} language={language} size="sm" />

              {/* Scenario switcher shown only on non-live / demo test renders */}
              {!isLiveSession && (
                <details className="relative group">
                <summary
                  aria-label="Extraction engine options"
                  title="Extraction engine & review state"
                  className="list-none w-7 h-7 rounded-lg text-[#9AA69F] hover:text-[#1E2629] hover:bg-[#EFF2EE] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </summary>
                <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-2xl shadow-lg border border-[#E2E6E1] p-3 z-40 space-y-2">
                  <label
                    htmlFor="demo-state-select"
                    className="block text-[11px] font-semibold text-[#5C6B72]"
                  >
                    {isEn ? 'Extraction Source / Scenario' : t.stateSwitcherLabel}
                  </label>
                  <select
                    id="demo-state-select"
                    value={activeDemoState}
                    onChange={(e) => handleSelectDemoState(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl bg-[#FAF9F5] border border-[#DCE2DD] text-xs font-medium text-[#1E2629] focus:outline-none focus:border-[#075D30]"
                    data-testid="demo-state-selector"
                  >
                    <option value="standard">Blood Test Report (CBC &amp; Lipid)</option>
                    <option value="live">Live Vault Extraction (Local Engine)</option>
                    <option value="patient-corrected">Patient Reviewed</option>
                    <option value="unprocessed">Unprocessed Document</option>
                    <option value="missing-fields">Missing Fields</option>
                    <option value="unreadable">Handwritten Prescription</option>
                    <option value="ambiguous-med">Ambiguous Medication</option>
                    <option value="empty">Empty Extraction</option>
                    <option value="preview-unavailable">Preview Unavailable</option>
                    <option value="extraction-failed">Extraction Failed</option>
                  </select>
                </div>
              </details>
              )}
            </div>
          </div>

          <p className="pl-[42px] text-[11.5px] text-[#64737A] tabular-nums">
            {mergedData.uploadedAtDisplay}
            <span className="sr-only"> · {t.betaBadge}</span>
          </p>
        </header>

        {/* Live Mode: Job Status & Extraction Triggers */}
        {activeDemoState === 'live' && (
          <div className="bg-white border border-[#E5E9E4] rounded-2xl px-4 py-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64736A]">
                    Extraction Status
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      liveJobStatus === 'REVIEW_REQUIRED'
                        ? 'text-[#075D30]'
                        : liveJobStatus === 'FAILED'
                          ? 'text-[#9E2B2B]'
                          : 'text-[#4C5C53]'
                    }`}
                  >
                    {liveJobStatus}
                  </span>
                  {revisionNumber > 0 && (
                    <span className="text-xs text-[#64736A] tabular-nums">
                      · Revision #{revisionNumber}
                    </span>
                  )}
                </div>
                {liveErrorMessage && (
                  <p className="text-xs text-[#9E2B2B] mt-1">{liveErrorMessage}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {(liveJobStatus === 'IDLE' ||
                  liveJobStatus === 'NOT_REQUESTED' ||
                  liveJobStatus === 'FAILED' ||
                  liveJobStatus === 'CANCELLED') && (
                  <button
                    type="button"
                    onClick={handleRequestLiveExtraction}
                    disabled={isLiveLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#075D30] hover:bg-[#054A26] text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {liveJobStatus === 'FAILED' ? 'Retry Extraction' : 'Run Local Extraction'}
                    </span>
                  </button>
                )}

                {(liveJobStatus === 'QUEUED' || liveJobStatus === 'PROCESSING') && (
                  <button
                    type="button"
                    onClick={handleCancelLiveExtraction}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FDF4F4] hover:bg-[#FBE9E9] text-[#9E2B2B] rounded-lg text-xs font-semibold transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel Job</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={fetchLiveResult}
                  disabled={isLiveLoading}
                  className="p-1.5 text-[#5A6760] hover:text-[#1E2629] rounded-lg hover:bg-[#EEF2EE] transition-colors"
                  title="Refresh status"
                  aria-label="Refresh status"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isLiveLoading ? 'animate-spin text-[#075D30]' : ''}`}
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
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[60] flex items-center gap-2 bg-[#16201B] text-[#FAF9F5] border border-[#2C3A33] px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium"
            data-testid="toast-notification"
          >
            <CheckCircle2 className="w-4 h-4 text-[#4EC47F] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Main Triage-First Review Layout */}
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
              setActivePage(2);
              setActiveTab('meds');
            } else if (item.targetSection === 'lab') {
              setActivePage(1);
              setActiveTab('labs');
            }
          }}
          onEditField={handleOpenEditField}
          onDownloadOriginal={handleDownloadOriginal}
          onViewInVault={() => navigate(`/patient/vault/${mergedData.documentId}`)}
          onShareDocument={() => navigate('/patient/family-sharing/invite')}
          onExplainSimply={() => navigate(`/patient/explanations/${mergedData.documentId}`)}
          onSaveCorrectionsDemo={handleSaveAllCorrections}
          onCancelCorrections={handleCancelCorrections}
        />

        {/* Single Quiet App Footnote at Bottom (Zero Top Warning Boxes!) */}
        <p
          className="text-[11px] text-[#83908A] text-center pb-4 px-2 leading-relaxed"
          data-testid="clinical-safety-banner"
        >
          {isEn
            ? 'Informational scan — Patient-reviewed information is not medically verified. Match highlighted items with your paper report.'
            : 'सूचनामूलक स्क्यान — Patient-reviewed information is not medically verified. मूल कागजातसँग रुजु गर्नुहोस्।'}
        </p>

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
