// frontend/src/pages/patient/PatientAIExplanationDetailPage.tsx
// MediVault AI — Screen 02: AI Explanation Detail Page
// Dual-Mode Interface: Interactive 3D Holographic Body + Normal Explanation (List View)
// Compliant with WCAG 2.2 AA accessibility, bilingual English/Nepali localization,
// and strict Clinical Safety Input Gate.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useSearchParams, useLocation, Link } from 'react-router-dom';
import {
  Sparkles,
  Calendar,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import {
  ExplanationMode,
  ExplanationTab,
  OrganSystemId,
  ReportExplanationData,
} from '../../types/explanation';
import { getExplanationByDocumentId, ORGAN_METADATA_MAP } from '../../data/demoExplanation';
import { Interactive3DBody } from '../../components/explanation/Interactive3DBody';
import { ExplanationModeToggle } from '../../components/explanation/ExplanationModeToggle';
import { ExplanationContentTabs } from '../../components/explanation/ExplanationContentTabs';
import { AccessibleOrganSelector } from '../../components/explanation/AccessibleOrganSelector';
import { NormalExplanationView } from '../../components/explanation/NormalExplanationView';
import { ExplanationUnavailableView } from '../../components/explanation/ExplanationUnavailableView';
import { OrganDetailsModal } from '../../components/explanation/OrganDetailsModal';

export const PatientAIExplanationDetailPage: React.FC = () => {
  const { documentId = 'doc-lft-01' } = useParams<{ documentId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const dashboard = useDashboardData();
  const { language } = dashboard;

  const isDemoRecord =
    location.pathname.startsWith('/demo') ||
    documentId.startsWith('doc-demo') ||
    documentId.startsWith('doc-lft') ||
    documentId.startsWith('doc-cbc');

  // Presentation Mode: '3d-body' | 'normal' (Defaults to normal if prefers-reduced-motion)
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

  // State parameter for testing all 12 review/error states
  const stateQuery = searchParams.get('state') || undefined;

  // Load explanation data
  const explanationData = useMemo<ReportExplanationData>(() => {
    return getExplanationByDocumentId(documentId, stateQuery);
  }, [documentId, stateQuery]);

  // Selected Organ for 3D inspection
  const [selectedOrganId, setSelectedOrganId] = useState<OrganSystemId>(
    explanationData.primaryOrgan
  );

  // Sync active navigation tab to AI Explanations across modes
  useEffect(() => {
    if (dashboard.activeNavTab !== 'ai') {
      dashboard.setActiveNavTab('ai');
    }
  }, [dashboard]);

  // Sync organ if explanation data changes
  useEffect(() => {
    setSelectedOrganId(explanationData.primaryOrgan);
  }, [explanationData.primaryOrgan]);

  // Organ details modal
  const [isOrganModalOpen, setIsOrganModalOpen] = useState<boolean>(false);
  const [organModalId, setOrganModalId] = useState<OrganSystemId>(explanationData.primaryOrgan);

  const handleOpenOrganDetails = useCallback((organId: OrganSystemId) => {
    setOrganModalId(organId);
    setIsOrganModalOpen(true);
  }, []);

  // WebGL Fallback trigger
  const handle3DFallback = useCallback(() => {
    setMode('normal');
  }, []);

  // Sync mode changes to URL if desired
  const handleChangeMode = (newMode: ExplanationMode) => {
    setMode(newMode);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('mode', newMode);
    setSearchParams(newParams, { replace: true });
  };

  const isReviewed = explanationData.reviewState === 'source-reviewed';
  const isSafetyBlocked =
    explanationData.reviewState === 'review-required' ||
    explanationData.reviewState === 'unsupported-category' ||
    explanationData.reviewState === 'api-error' ||
    explanationData.reviewState === 'empty-fields';

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-5 animate-in fade-in-50 duration-200">
        {/* Synthetic Demonstration Record Banner (Demo Mode Only) */}
        {isDemoRecord && (
          <div
            className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200/90 flex items-start gap-3 text-xs text-indigo-950 shadow-2xs"
            role="status"
            data-testid="synthetic-demo-banner"
          >
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-indigo-900 flex items-center gap-2">
                <span>
                  {language === 'en' ? 'Synthetic Demonstration Record' : 'कृत्रिम नमूना अभिलेख'}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-300">
                  {language === 'en' ? 'Academic Prototype' : 'शैक्षिक प्रोटोटाइप'}
                </span>
              </p>
              <p className="text-indigo-800/90 leading-relaxed text-[11px]">
                {language === 'en'
                  ? 'All clinical values, units, and reference ranges are synthetic data constructed for UI/UX testing and academic defense. Educational explanations represent pre-compiled static reference mappings, not live autonomous LLM diagnoses. Patient confirmation does not constitute professional medical verification.'
                  : 'यस स्क्रिनका सबै परीक्षण मान र मानक दायराहरू UI/UX परीक्षणका लागि सिर्जना गरिएका कृत्रिम नमूना हुन्। शैक्षिक व्याख्याहरू पूर्व-संकलित स्थिर सन्दर्भ गाइड हुन्, स्वायत्त AI निदान होइनन्। बिरामीको पुष्टि चिकित्सा प्रमाणीकरण होइन।'}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 1. TOP BREADCRUMB & METRIC HEADER ROW */}
        {/* ================================================================= */}
        <div className="space-y-4">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumbs"
            className="flex items-center gap-2 text-xs font-medium text-slate-500"
          >
            <Link
              to="/patient/dashboard"
              className="flex items-center gap-1.5 hover:text-brand-600 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              <span>{language === 'en' ? 'AI Explanations' : 'AI व्याख्या'}</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-900 font-semibold" aria-current="page">
              {language === 'en' ? 'Explanation Detail' : 'विस्तृत व्याख्या'}
            </span>
          </nav>

          {/* Master Document Header Banner (Matches Approved Wireframe!) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Left: Document Icon & Title Info */}
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-brand-600 border border-blue-200 flex items-center justify-center shrink-0 shadow-2xs">
                <FileText className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    {explanationData.documentTitle}
                  </h1>

                  {/* Status Badge (Matches Wireframe!) */}
                  {isReviewed ? (
                    <span
                      className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1 shadow-2xs"
                      data-testid="badge-source-reviewed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{language === 'en' ? 'Source Reviewed' : 'स्रोत रुजु गरिएको'}</span>
                    </span>
                  ) : (
                    <span
                      className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1 shadow-2xs"
                      data-testid="badge-review-required"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>{language === 'en' ? 'Review Required' : 'समीक्षा आवश्यक'}</span>
                    </span>
                  )}
                </div>

                {/* Subtitle Metadata: Date, Results Count, Category */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{explanationData.documentDateDisplay}</span>
                  </span>
                  <span>•</span>
                  <span>
                    {explanationData.totalResultsCount} {language === 'en' ? 'results' : 'नतिजाहरू'}
                  </span>
                  <span>•</span>
                  <span>
                    {language === 'en'
                      ? explanationData.documentCategory
                      : explanationData.documentCategoryNe}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Segmented Mode Toggle (3D Body | List View) */}
            <div className="flex items-center gap-3 self-start md:self-center">
              <ExplanationModeToggle
                mode={mode}
                onChangeMode={handleChangeMode}
                language={language}
              />
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 2. MAIN VIEWPORT AREA (DUAL MODE OR SAFETY BLOCKED) */}
        {/* ================================================================= */}
        {isSafetyBlocked ? (
          /* Safety Gate Blocked / Unavailable View */
          <ExplanationUnavailableView
            state={explanationData.reviewState}
            data={explanationData}
            language={language}
            onRetry={() => window.location.reload()}
          />
        ) : mode === '3d-body' ? (
          /* 3D BODY VIEW (Dual Column Desktop / Single Column Mobile) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: 3D Holographic Body + Keyboard Organ Navigator (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="w-full h-[460px] sm:h-[500px] lg:h-[600px]">
                <Interactive3DBody
                  highlightedOrganId={explanationData.primaryOrgan}
                  selectedOrganId={selectedOrganId}
                  onSelectOrgan={(organId) => setSelectedOrganId(organId)}
                  onOpenOrganDetails={handleOpenOrganDetails}
                  language={language}
                  onErrorFallback={handle3DFallback}
                />
              </div>

              {/* Accessible Organ Selector (WCAG 2.2 Alternative) */}
              <AccessibleOrganSelector
                selectedOrganId={selectedOrganId}
                highlightedOrganId={explanationData.primaryOrgan}
                onSelectOrgan={(organId) => setSelectedOrganId(organId)}
                onOpenOrganDetails={handleOpenOrganDetails}
                language={language}
              />
            </div>

            {/* Right Column: Educational Content Tabs (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs">
              <ExplanationContentTabs
                data={explanationData}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                language={language}
              />
            </div>
          </div>
        ) : (
          /* NORMAL EXPLANATION / LIST VIEW MODE */
          <NormalExplanationView data={explanationData} language={language} />
        )}

        {/* ================================================================= */}
        {/* 3. MODALS */}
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
