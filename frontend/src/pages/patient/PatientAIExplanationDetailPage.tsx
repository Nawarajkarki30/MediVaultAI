// frontend/src/pages/patient/PatientAIExplanationDetailPage.tsx
// MediVault AI — Screen 02: 2027 Consumer Health AI Explanation & 3D Body Atlas
// Mobile-first 3-second plain takeaway + audio above the fold, Botanical-Obsidian 3D Studio,
// flat hairline editorial typography, and strict clinical safety gates.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useSearchParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ChevronDown,
  Upload,
  WifiOff,
  RotateCcw,
} from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import { vaultApi, ApiDocument } from '../../services/vault.api';
import {
  ExplanationMode,
  ExplanationTab,
  OrganSystemId,
  ReportExplanationData,
} from '../../types/explanation';
import {
  getExplanationByDocumentId,
  mapReportToOrgan,
  ORGAN_METADATA_MAP,
} from '../../data/demoExplanation';
import { intelligenceApi } from '../../services/intelligence.api';
import { AnalyteResult } from '../../types/explanation';
import { Interactive3DBody } from '../../components/explanation/Interactive3DBody';
import { ExplanationModeToggle } from '../../components/explanation/ExplanationModeToggle';
import { ExplanationContentTabs } from '../../components/explanation/ExplanationContentTabs';
import { AccessibleOrganSelector } from '../../components/explanation/AccessibleOrganSelector';
import { NormalExplanationView } from '../../components/explanation/NormalExplanationView';
import { ExplanationUnavailableView } from '../../components/explanation/ExplanationUnavailableView';
import { OrganDetailsModal } from '../../components/explanation/OrganDetailsModal';
import {
  ListenPillButton,
  buildReportDigest,
  formatLocalizedNumber,
  useOnDeviceSpeech,
} from '../../components/explanation/BiomarkerRangeTrack';

const EXPLAINABLE_REPORT_OPTIONS = [
  {
    id: 'doc-lft-01',
    labelEn: 'Liver Function Panel (LFT)',
    labelNe: 'कलेजो परीक्षण (LFT)',
  },
  {
    id: 'doc-cbc-02',
    labelEn: 'Complete Blood Count (CBC)',
    labelNe: 'रगत परीक्षण (CBC)',
  },
  {
    id: 'doc-xray-01',
    labelEn: 'Pelvis & Hip X-Ray',
    labelNe: 'कम्मर तथा हिप एक्सरे',
  },
  {
    id: 'doc-demo-brain-01',
    labelEn: 'Brain MRI Evaluation',
    labelNe: 'मस्तिष्कको एमआरआई (MRI)',
  },
] as const;

const LOCALIZED_REPORT_TITLES: Record<string, { en: string; ne: string }> = {
  'doc-lft-01': { en: 'Liver Function Panel (LFT)', ne: 'कलेजो परीक्षण (LFT)' },
  'doc-cbc-02': { en: 'Complete Blood Count (CBC)', ne: 'कम्प्लिट ब्लड काउन्ट (CBC)' },
  'doc-xray-01': {
    en: 'Digital X-Ray — Pelvis & Hip Radiograph',
    ne: 'डिजिटल एक्सरे — कम्मर तथा हिप',
  },
  'doc-demo-brain-01': {
    en: 'Brain MRI (with Contrast) — Neurological Evaluation',
    ne: 'मस्तिष्कको एमआरआई (Brain MRI)',
  },
  'doc-unreviewed-03': { en: 'Thyroid Function Test (TFT)', ne: 'थाइराइड परीक्षण (TFT)' },
  'doc-rx-04': { en: 'Prescription - Dr. Sharma', ne: 'प्रेस्क्रिप्सन — डा. शर्मा' },
};

export const PatientAIExplanationDetailPage: React.FC = () => {
  const { documentId: routeDocumentId } = useParams<{ documentId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dashboard = useDashboardData();
  const { language } = dashboard;

  const isDemoRoute = location.pathname.startsWith('/demo');
  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !isDemoRoute;

  const [liveDocuments, setLiveDocuments] = useState<ApiDocument[]>([]);
  const [isLoadingLiveDocs, setIsLoadingLiveDocs] = useState<boolean>(isLiveSession);
  const [liveDocsError, setLiveDocsError] = useState<boolean>(false);

  const loadLiveDocuments = useCallback(() => {
    if (!isLiveSession) return;
    setIsLoadingLiveDocs(true);
    setLiveDocsError(false);
    vaultApi
      .listDocuments()
      .then((res) => {
        setLiveDocuments(res.documents || []);
      })
      .catch(() => {
        setLiveDocuments([]);
        setLiveDocsError(true);
      })
      .finally(() => {
        setIsLoadingLiveDocs(false);
      });
  }, [isLiveSession]);

  useEffect(() => {
    loadLiveDocuments();
  }, [loadLiveDocuments]);

  const documentId =
    routeDocumentId || (isLiveSession ? liveDocuments[0]?.id || '' : 'doc-lft-01');

  const isDemoRecord =
    isDemoRoute ||
    (!isLiveSession &&
      (documentId.startsWith('doc-demo') ||
        documentId.startsWith('doc-lft') ||
        documentId.startsWith('doc-cbc') ||
        documentId.startsWith('doc-xray')));

  const initialMode = useMemo<ExplanationMode>(() => {
    if (typeof window !== 'undefined') {
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return 'normal';
    }
    const modeParam = searchParams.get('mode');
    if (modeParam === 'normal' || modeParam === '3d-body') {
      return modeParam;
    }
    return '3d-body';
  }, [searchParams]);

  const [mode, setMode] = useState<ExplanationMode>(initialMode);
  const [activeTab, setActiveTab] = useState<ExplanationTab>('overview');

  const stateQuery = searchParams.get('state') || undefined;

  const isUuidDocument = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    documentId
  );

  const [liveExplanation, setLiveExplanation] = useState<ReportExplanationData | null>(null);
  const [isLoadingLiveExplanation, setIsLoadingLiveExplanation] = useState<boolean>(false);
  const [liveExplanationError, setLiveExplanationError] = useState<boolean>(false);

  // Hydrate live patient-confirmed intelligence data for real uploaded UUID documents,
  // strictly enforcing Clinical Input Safety Gate (unreviewed -> blocked) & Prescription Shield.
  useEffect(() => {
    if (!isUuidDocument || stateQuery || !isLiveSession) {
      setLiveExplanation(null);
      setIsLoadingLiveExplanation(false);
      setLiveExplanationError(false);
      return;
    }

    let cancelled = false;
    setIsLoadingLiveExplanation(true);
    setLiveExplanationError(false);
    intelligenceApi
      .getIntelligenceResult(documentId)
      .then((res) => {
        if (cancelled) return;
        const extracted = res.data;
        const docTitle = extracted?.documentTitle || 'Uploaded Medical Report';
        const docCat = extracted?.reportInfo?.documentType?.value
          ? String(extracted.reportInfo.documentType.value)
          : 'Lab Report';

        // Categorical Prescription Shield
        if (/prescription|\brx\b/i.test(docCat) || /prescription/i.test(docTitle)) {
          setLiveExplanation({
            ...getExplanationByDocumentId('doc-rx-04', 'unsupported-category'),
            documentId,
            documentTitle: docTitle,
          });
          return;
        }

        // Strict Clinical Input Safety Gate: require patient-confirmed revision >= 1
        if (res.revisionNumber < 1 || !extracted) {
          setLiveExplanation({
            ...getExplanationByDocumentId('doc-unreviewed-03', 'review-required'),
            documentId,
            documentTitle: docTitle,
          });
          return;
        }

        const primaryOrgan = mapReportToOrgan(docTitle, docCat);
        const mappedAnalytes: AnalyteResult[] = (extracted.labResults || []).map((lab, idx) => {
          const valStr = String(lab.userCorrection?.correctedValue ?? lab.extractedValue ?? '');
          const numericMatch = valStr.match(/-?\d+(\.\d+)?/);
          const numericValue = numericMatch ? Number(numericMatch[0]) : null;
          const rangeText = lab.referenceRange || '';
          const rangeParts = rangeText.match(/(-?\d+(?:\.\d+)?)\s*[-–]\s*(-?\d+(?:\.\d+)?)/);
          const rangeLow = rangeParts ? Number(rangeParts[1]) : null;
          const rangeHigh = rangeParts ? Number(rangeParts[2]) : null;

          let status: AnalyteResult['status'] = 'within-range';
          if (numericValue !== null && rangeLow !== null && rangeHigh !== null) {
            if (numericValue > rangeHigh) status = 'above-range';
            else if (numericValue < rangeLow) status = 'below-range';
          }

          return {
            id: lab.id || `live-lab-${idx}`,
            testCode: lab.testName.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
            testName: lab.testName,
            testNameNe: lab.testName,
            extractedValue: valStr,
            numericValue,
            unit: lab.unit || '',
            referenceRange: rangeText || 'See paper report',
            rangeLow,
            rangeHigh,
            status,
            statusLabelEn:
              status === 'within-range'
                ? 'Within typical range'
                : status === 'above-range'
                  ? 'Slightly higher than the reference range'
                  : 'Slightly lower than the reference range',
            statusLabelNe:
              status === 'within-range'
                ? 'सामान्य दायराभित्र'
                : status === 'above-range'
                  ? 'सामान्य दायराभन्दा केही बढी'
                  : 'सामान्य दायराभन्दा केही कम',
            educationalMeaningEn:
              'This value was extracted from your uploaded report and confirmed by you. Discuss its meaning in clinical context with your doctor.',
            educationalMeaningNe:
              'यो मान तपाईंले अपलोड र प्रमाणित गर्नुभएको रिपोर्टबाट लिइएको हो। यसको विस्तृत अर्थका लागि आफ्ना डाक्टरसँग सल्लाह गर्नुहोस्।',
            doctorQuestionsEn: [
              `What does my ${lab.testName} result mean alongside my symptoms and history?`,
            ],
            doctorQuestionsNe: [
              `मेरो ${lab.testName} को नतिजाले मेरो समग्र स्वास्थ्यबारे के संकेत गर्छ?`,
            ],
            sourcePage: lab.source?.page || 1,
            sourceRow: idx + 1,
            citationSource: 'Patient-Confirmed Document Extraction',
          };
        });

        setLiveExplanation({
          documentId,
          documentTitle: docTitle,
          documentCategory: docCat,
          documentCategoryNe: docCat,
          documentDate: new Date().toISOString().split('T')[0],
          documentDateDisplay: extracted.reportInfo?.reportDate?.value
            ? String(extracted.reportInfo.reportDate.value)
            : 'Confirmed Report',
          totalResultsCount: mappedAnalytes.length,
          reviewState: mappedAnalytes.length > 0 ? 'source-reviewed' : 'empty-fields',
          patientConfirmedAt: res.reviewedAt,
          primaryOrgan,
          aboutTitleEn: `About ${docTitle}`,
          aboutTitleNe: `${docTitle} को बारेमा`,
          aboutTextEn:
            'These reviewed parameters were confirmed directly from your uploaded document.',
          aboutTextNe: 'यी प्रमाणित मानहरू तपाईंले अपलोड गर्नुभएको कागजातबाट लिइएका हुन्।',
          simpleTermsEn:
            'This view translates your confirmed report numbers into visual ranges and doctor talking points.',
          simpleTermsNe:
            'यस दृश्यले तपाईंको प्रमाणित रिपोर्टका मानहरूलाई सरल दायरा र डाक्टरसँग सोध्ने प्रश्नमा देखाउँछ।',
          analytes: mappedAnalytes,
          disclaimerEn:
            'Important: This explanation is for educational and personal understanding only. It is not a medical diagnosis. Please consult a qualified healthcare professional for proper interpretation.',
          disclaimerNe:
            'महत्वपूर्ण: यो व्याख्या केवल शैक्षिक जानकारी र व्यक्तिगत बुझाइका लागि हो। यो कुनै चिकित्सकीय निदान होइन।',
          sourceNoticeEn: `Confirmed by patient (Document Revision #${res.revisionNumber}).`,
          sourceNoticeNe: `बिरामीद्वारा प्रमाणित (संस्करण #${res.revisionNumber})।`,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setLiveExplanation(null);
          setLiveExplanationError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLiveExplanation(false);
      });

    return () => {
      cancelled = true;
    };
  }, [documentId, isUuidDocument, stateQuery, isLiveSession]);

  const explanationData = useMemo<ReportExplanationData>(() => {
    if (liveExplanation) return liveExplanation;
    return getExplanationByDocumentId(documentId, stateQuery);
  }, [liveExplanation, documentId, stateQuery]);

  const digest = useMemo(() => buildReportDigest(explanationData), [explanationData]);
  const speech = useOnDeviceSpeech(language);

  const [selectedOrganId, setSelectedOrganId] = useState<OrganSystemId>(
    explanationData.primaryOrgan
  );

  useEffect(() => {
    if (dashboard.activeNavTab !== 'ai') {
      dashboard.setActiveNavTab('ai');
    }
  }, [dashboard]);

  useEffect(() => {
    setSelectedOrganId(explanationData.primaryOrgan);
    setActiveTab('overview');
  }, [explanationData.documentId, explanationData.primaryOrgan]);

  const [isOrganModalOpen, setIsOrganModalOpen] = useState<boolean>(false);
  const [organModalId, setOrganModalId] = useState<OrganSystemId>(explanationData.primaryOrgan);

  const handleOpenOrganDetails = useCallback((organId: OrganSystemId) => {
    setOrganModalId(organId);
    setIsOrganModalOpen(true);
  }, []);

  const handle3DFallback = useCallback(() => {
    setMode('normal');
  }, []);

  const handleChangeMode = (newMode: ExplanationMode) => {
    setMode(newMode);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('mode', newMode);
    setSearchParams(newParams, { replace: true });
  };

  const handleSwitchReport = (nextDocId: string) => {
    const base = location.pathname.startsWith('/demo')
      ? '/demo/explanation'
      : '/patient/explanations';
    const nextSearch = mode ? `?mode=${mode}` : '';
    navigate(`${base}/${nextDocId}${nextSearch}`);
  };

  const isReviewed = explanationData.reviewState === 'source-reviewed';
  const isPrescriptionShielded = explanationData.reviewState === 'unsupported-category';
  const isSafetyBlocked =
    explanationData.reviewState === 'review-required' ||
    explanationData.reviewState === 'unsupported-category' ||
    explanationData.reviewState === 'api-error' ||
    explanationData.reviewState === 'empty-fields';

  const localizedTitle =
    language === 'ne'
      ? LOCALIZED_REPORT_TITLES[explanationData.documentId]?.ne || explanationData.documentTitle
      : explanationData.documentTitle;

  const switcherOptions = isLiveSession
    ? liveDocuments.map((d) => ({ id: d.id, labelEn: d.title, labelNe: d.title }))
    : EXPLAINABLE_REPORT_OPTIONS;

  const switcherValue = switcherOptions.some((o) => o.id === explanationData.documentId)
    ? explanationData.documentId
    : switcherOptions[0]?.id || 'doc-lft-01';

  // Live accounts never fall back to synthetic demonstration lab records
  if (isLiveSession && !stateQuery) {
    const isEn = language === 'en';

    if (isLoadingLiveDocs || isLoadingLiveExplanation) {
      return (
        <DashboardLayout dashboard={dashboard}>
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-10 text-center text-xs text-[#64737A]">
            {isEn ? 'Loading your report explanation…' : 'तपाईंको रिपोर्टको व्याख्या लोड हुँदैछ…'}
          </div>
        </DashboardLayout>
      );
    }

    if (liveDocsError || liveExplanationError) {
      return (
        <DashboardLayout dashboard={dashboard}>
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#E8D6D6] p-8 sm:p-10 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FDF3F3] text-[#A83232] flex items-center justify-center border border-[#F2DCDC]">
              <WifiOff className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold text-[#1E2629]">
                {isEn ? "Couldn't load AI Explanations" : 'रिपोर्ट व्याख्या लोड गर्न सकिएन'}
              </h1>
              <p className="text-xs text-[#64737A] leading-relaxed max-w-sm mx-auto">
                {isEn
                  ? 'We could not connect to the MediVault server to load your uploaded reports. Check your connection and try again.'
                  : 'तपाईंका अपलोड गरिएका रिपोर्ट लोड गर्न सर्भरसँग जडान हुन सकेन। इन्टरनेट जाँच गरेर पुनः प्रयास गर्नुहोस्।'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={loadLiveDocuments}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? 'Try Again' : 'पुनः प्रयास गर्नुहोस्'}</span>
              </button>
              <Link
                to="/patient/vault"
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#FAF9F5] border border-[#DCE2DC] text-[#1E2629] text-xs font-semibold hover:bg-[#EFEFE9] transition-colors"
              >
                <span>{isEn ? 'Open Health Vault' : 'हेल्थ भल्ट खोल्नुहोस्'}</span>
              </Link>
            </div>
          </div>
        </DashboardLayout>
      );
    }

    if (!isUuidDocument || !liveExplanation) {
      return (
        <DashboardLayout dashboard={dashboard}>
          <div className="max-w-xl mx-auto p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
            <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-8 sm:p-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EAF4EE] text-[#075D30] flex items-center justify-center">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-semibold text-[#1E2629] tracking-tight">
                  {isEn ? 'No report selected to explain yet' : 'व्याख्याका लागि कुनै रिपोर्ट छैन'}
                </h1>
                <p className="text-xs sm:text-[13px] text-[#526066] leading-relaxed max-w-md mx-auto">
                  {isEn
                    ? 'Upload a lab report or scan in your Health Vault first. After you confirm the extracted values, MediVault explains each number in plain English or नेपाली with voice read-aloud and 3D anatomy.'
                    : 'पहिले आफ्नो हेल्थ भल्टमा ल्याब रिपोर्ट वा एक्सरे अपलोड गर्नुहोस्। मानहरू रुजु गरेपछि मेडिभल्टले अंग्रेजी वा नेपालीमा सरल व्याख्या, अडियो र 3D शरीर चित्रसहित देखाउँछ।'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <Link
                  to="/patient/vault"
                  className="inline-flex items-center gap-1.5 px-5 h-10 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {liveDocuments.length > 0
                      ? isEn
                        ? 'Choose a Report from Vault'
                        : 'भल्टबाट रिपोर्ट छान्नुहोस्'
                      : isEn
                        ? 'Upload Your First Report'
                        : 'पहिलो रिपोर्ट अपलोड गर्नुहोस्'}
                  </span>
                </Link>
              </div>
              <p className="text-[11px] text-[#728086] pt-2 border-t border-[#F1F3EF]">
                {isEn
                  ? 'Educational tool only — never replaces clinical advice from your doctor.'
                  : 'शैक्षिक जानकारीका लागि मात्र — डाक्टरको सल्लाहको विकल्प होइन।'}
              </p>
            </div>
          </div>
        </DashboardLayout>
      );
    }
  }

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-4 sm:space-y-5 pb-4 animate-in fade-in-50 duration-200">
        {/* ================================================================= */}
        {/* 1. COMPACT EDITORIAL HEADER (Zero duplicate title) */}
        {/* ================================================================= */}
        <header className="space-y-2.5">
          {/* Quiet Top Utility Row: Back to Vault + Clean "Switch report" control */}
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/patient/vault"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526066] hover:text-[#075D30] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Health Vault' : 'मेरो हेल्थ भल्ट'}</span>
            </Link>

            {!isSafetyBlocked && switcherOptions.length > 1 && (
              <div className="relative inline-flex items-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0E5DF] text-xs font-medium text-[#35444A] pointer-events-none">
                  <span>{language === 'en' ? 'Switch report' : 'अर्को रिपोर्ट'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64737A]" aria-hidden="true" />
                </span>
                <select
                  id="report-switcher"
                  aria-label={language === 'en' ? 'Switch explained report' : 'अर्को रिपोर्ट छान्नुहोस्'}
                  value={switcherValue}
                  onChange={(e) => handleSwitchReport(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  {switcherOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {language === 'en' ? opt.labelEn : opt.labelNe}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Title + Status Metadata + Recessed Mode Toggle */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-semibold text-[#1E2629] tracking-tight leading-snug">
                  {localizedTitle}
                </h1>

                {isReviewed ? (
                  <span
                    className="px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold inline-flex items-center gap-1"
                    data-testid="badge-source-reviewed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Source Reviewed' : 'स्रोत रुजु गरिएको'}</span>
                  </span>
                ) : isPrescriptionShielded ? (
                  <span
                    className="px-2.5 py-0.5 rounded-full bg-[#FDF2F2] text-[#9E2E2E] text-[11px] font-semibold inline-flex items-center gap-1"
                    data-testid="badge-prescription-shielded"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Prescription Shielded' : 'औषधि सुरक्षित'}</span>
                  </span>
                ) : (
                  <span
                    className="px-2.5 py-0.5 rounded-full bg-[#FEF3DF] text-[#9A600E] text-[11px] font-semibold inline-flex items-center gap-1"
                    data-testid="badge-review-required"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Review Required' : 'समीक्षा आवश्यक'}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64737A]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#88969C]" />
                  <span>{explanationData.documentDateDisplay}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatLocalizedNumber(explanationData.totalResultsCount, language)}{' '}
                  {language === 'en' ? 'results' : 'नतिजाहरू'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {language === 'en'
                    ? explanationData.documentCategory
                    : explanationData.documentCategoryNe}
                </span>
              </div>
            </div>

            {!isSafetyBlocked && (
              <div className="self-start md:self-end shrink-0">
                <ExplanationModeToggle
                  mode={mode}
                  onChangeMode={handleChangeMode}
                  language={language}
                />
              </div>
            )}
          </div>
        </header>

        {/* ================================================================= */}
        {/* 2. MOBILE-FIRST 3-SECOND TAKEAWAY + ON-DEVICE AUDIO STRIP */}
        {/*    Visible immediately above the fold on both phone & desktop! */}
        {/* ================================================================= */}
        {!isSafetyBlocked && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-2xl bg-white border border-[#E5E9E4]">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                  digest.attentionCount > 0 ? 'bg-[#C9851A]' : 'bg-[#075D30]'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-semibold text-[#1E2629] leading-snug">
                  {language === 'en' ? digest.headlineEn : digest.headlineNe}
                </p>
                <p className="text-xs text-[#526066] leading-relaxed">
                  {language === 'en' ? digest.sublineEn : digest.sublineNe}
                </p>
              </div>
            </div>

            <ListenPillButton
              speechId="page-top-summary"
              text={language === 'en' ? digest.spokenEn : digest.spokenNe}
              language={language}
              speech={speech}
            />
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. MAIN WORKSPACE (3D BODY ATLAS + FLAT SHEET | LIST VIEW | GATE) */}
        {/* ================================================================= */}
        {isSafetyBlocked ? (
          <ExplanationUnavailableView
            state={explanationData.reviewState}
            data={explanationData}
            language={language}
            onRetry={() => window.location.reload()}
          />
        ) : mode === '3d-body' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left Column: Botanical-Obsidian 3D Studio + Restrained Body Systems Rail */}
            <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-3.5">
              <Interactive3DBody
                highlightedOrganId={explanationData.primaryOrgan}
                selectedOrganId={selectedOrganId}
                onSelectOrgan={(organId) => setSelectedOrganId(organId)}
                onOpenOrganDetails={handleOpenOrganDetails}
                language={language}
                onErrorFallback={handle3DFallback}
              />

              <AccessibleOrganSelector
                selectedOrganId={selectedOrganId}
                highlightedOrganId={explanationData.primaryOrgan}
                onSelectOrgan={(organId) => setSelectedOrganId(organId)}
                onOpenOrganDetails={handleOpenOrganDetails}
                language={language}
              />
            </div>

            {/* Right Column: Flat Editorial Explanation Surface */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E9E4] p-4 sm:p-6">
              <ExplanationContentTabs
                data={explanationData}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                language={language}
              />
            </div>
          </div>
        ) : (
          <NormalExplanationView data={explanationData} language={language} />
        )}

        {/* ================================================================= */}
        {/* 4. QUIET FOOTER SAMPLE DISCLOSURE */}
        {/* ================================================================= */}
        {isDemoRecord && (
          <footer
            className="pt-4 border-t border-[#E5E9E4] text-[11px] text-[#64737A] leading-relaxed"
            role="status"
            data-testid="synthetic-demo-banner"
          >
            <span className="font-semibold text-[#526066]">
              {language === 'en' ? 'Synthetic Demonstration Record: ' : 'नमूना अभिलेख: '}
            </span>
            {language === 'en'
              ? 'Values shown are synthetic sample records. Educational explanations represent pre-compiled static reference mappings grounded in MedlinePlus, not live autonomous LLM diagnoses or clinical verification.'
              : 'देखाइएका मानहरू नमूना विवरण हुन्। शैक्षिक व्याख्याहरू MedlinePlus मा आधारित स्थिर सन्दर्भ गाइड हुन्, स्वायत्त AI निदान वा चिकित्सा प्रमाणीकरण होइनन्।'}
          </footer>
        )}

        {/* ================================================================= */}
        {/* 5. ORGAN DETAILS SHEET */}
        {/* ================================================================= */}
        <OrganDetailsModal
          organ={ORGAN_METADATA_MAP[organModalId]}
          isOpen={isOrganModalOpen}
          onClose={() => setIsOrganModalOpen(false)}
          language={language}
        />
      </div>
    </DashboardLayout>
  );
};

export default PatientAIExplanationDetailPage;
