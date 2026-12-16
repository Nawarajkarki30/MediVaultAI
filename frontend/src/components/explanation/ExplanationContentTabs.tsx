// frontend/src/components/explanation/ExplanationContentTabs.tsx
// MediVault AI — Screen 02: Educational Content Tabs (Overview, Test Results, Source & Safety)
// Perfectly reproduces the approved wireframe layout with full English/Nepali localization.

import React, { useState } from 'react';
import {
  Info,
  TestTube2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  FileText,
  ExternalLink,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';
import { ExplanationTab, ReportExplanationData } from '../../types/explanation';
import { Link } from 'react-router-dom';

interface ExplanationContentTabsProps {
  data: ReportExplanationData;
  activeTab: ExplanationTab;
  onChangeTab: (tab: ExplanationTab) => void;
  language: 'en' | 'ne';
  className?: string;
}

export const ExplanationContentTabs: React.FC<ExplanationContentTabsProps> = ({
  data,
  activeTab,
  onChangeTab,
  language,
  className = '',
}) => {
  const [expandedAnalyteId, setExpandedAnalyteId] = useState<string | null>(null);

  const toggleAnalyteExpand = (id: string) => {
    setExpandedAnalyteId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Tab Segmented Bar */}
      <div
        className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80"
        role="tablist"
        aria-label="Explanation sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          onClick={() => onChangeTab('overview')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
            activeTab === 'overview'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          } focus:outline-hidden focus:ring-2 focus:ring-brand-500`}
        >
          <Info className="w-4 h-4" />
          <span>{language === 'en' ? 'Overview' : 'सिंहावलोकन (Overview)'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'test-results'}
          onClick={() => onChangeTab('test-results')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
            activeTab === 'test-results'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          } focus:outline-hidden focus:ring-2 focus:ring-brand-500`}
        >
          <TestTube2 className="w-4 h-4" />
          <span>{language === 'en' ? 'Test Results' : 'परीक्षण नतिजा'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'source-safety'}
          onClick={() => onChangeTab('source-safety')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
            activeTab === 'source-safety'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          } focus:outline-hidden focus:ring-2 focus:ring-brand-500`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{language === 'en' ? 'Source & Safety' : 'स्रोत र सुरक्षा'}</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: OVERVIEW */}
      {/* =================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-5 animate-in fade-in-50 duration-200" role="tabpanel">
          {/* About This Test Panel */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">
              {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {language === 'en' ? data.aboutTextEn : data.aboutTextNe}
            </p>
          </div>

          {/* In Simple Terms Callout Box (Matches Wireframe!) */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/70 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wide">
                {language === 'en' ? 'In Simple Terms' : 'सरल भाषामा'}
              </h4>
              <p className="text-xs text-blue-800 leading-relaxed">
                {language === 'en' ? data.simpleTermsEn : data.simpleTermsNe}
              </p>
            </div>
          </div>

          {/* Key Tests in This Report Table (Matches Wireframe!) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                {language === 'en' ? 'Key Tests in This Report' : 'यस रिपोर्टका मुख्य परीक्षणहरू'}
              </h4>
              <span className="text-xs text-slate-400 font-medium">
                {data.analytes.length} {language === 'en' ? 'tests analyzed' : 'परीक्षणहरू'}
              </span>
            </div>

            {/* Accessible Table / List */}
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-2xs divide-y divide-slate-100">
              {/* Header Row (Desktop) */}
              <div className="hidden sm:grid grid-cols-12 gap-3 px-4 py-2.5 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span className="col-span-4">{language === 'en' ? 'Test' : 'परीक्षण'}</span>
                <span className="col-span-2">{language === 'en' ? 'Your Result' : 'नतिजा'}</span>
                <span className="col-span-3">
                  {language === 'en' ? 'Reference Range' : 'मानक दायरा'}
                </span>
                <span className="col-span-3 text-right">
                  {language === 'en' ? 'Meaning (General)' : 'अर्थ (सामान्य)'}
                </span>
              </div>

              {/* Data Rows */}
              {data.analytes.slice(0, 5).map((analyte) => {
                const isWithin = analyte.status === 'within-range';
                const isExpanded = expandedAnalyteId === analyte.id;

                return (
                  <div key={analyte.id} className="transition-colors hover:bg-slate-50/80">
                    <button
                      type="button"
                      onClick={() => toggleAnalyteExpand(analyte.id)}
                      className="w-full text-left p-3.5 sm:px-4 sm:py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 items-center focus:outline-hidden focus:bg-blue-50/40"
                      aria-expanded={isExpanded}
                    >
                      {/* Column 1: Test Name + Icon */}
                      <div className="sm:col-span-4 flex items-center gap-2">
                        {isWithin ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                        )}
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {language === 'en' ? analyte.testName : analyte.testNameNe}
                        </span>
                      </div>

                      {/* Column 2: Extracted Value */}
                      <div className="sm:col-span-2 text-xs font-semibold text-slate-800">
                        <span className="sm:hidden text-slate-400 font-normal mr-1.5">Result:</span>
                        {analyte.extractedValue} {analyte.unit}
                      </div>

                      {/* Column 3: Reference Interval */}
                      <div className="sm:col-span-3 text-xs text-slate-500">
                        <span className="sm:hidden text-slate-400 mr-1.5">Normal:</span>
                        {analyte.referenceRange}
                      </div>

                      {/* Column 4: Meaning Status & Chevron */}
                      <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-2">
                        <span
                          className={`text-xs font-semibold truncate ${
                            isWithin ? 'text-slate-600' : 'text-amber-700'
                          }`}
                        >
                          {language === 'en' ? analyte.statusLabelEn : analyte.statusLabelNe}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </div>
                    </button>

                    {/* Expandable Accordion for Analyte Details */}
                    {isExpanded && (
                      <div className="p-4 bg-slate-50/90 border-t border-slate-100 text-xs space-y-3 animate-in fade-in-50 duration-150">
                        <div>
                          <p className="font-semibold text-slate-700 mb-1">
                            {language === 'en' ? 'What this measures:' : 'यसले के मापन गर्छ:'}
                          </p>
                          <p className="text-slate-600 leading-relaxed">
                            {language === 'en'
                              ? analyte.educationalMeaningEn
                              : analyte.educationalMeaningNe}
                          </p>
                        </div>

                        {/* Questions for Doctor */}
                        <div className="space-y-1">
                          <p className="font-semibold text-slate-700 flex items-center gap-1.5">
                            <HelpCircle className="w-3.5 h-3.5 text-brand-600" />
                            {language === 'en'
                              ? 'Suggested Questions for Your Doctor:'
                              : 'चिकित्सकसँग सोध्न सकिने प्रश्नहरू:'}
                          </p>
                          <ul className="list-disc list-inside space-y-0.5 text-slate-600 pl-1">
                            {(language === 'en'
                              ? analyte.doctorQuestionsEn
                              : analyte.doctorQuestionsNe
                            ).map((q, qIdx) => (
                              <li key={qIdx}>{q}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Source citation */}
                        <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                          {analyte.citationSource}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Important Medical Disclaimer Notice (Matches Wireframe!) */}
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-amber-900 leading-relaxed">
              <span className="font-bold">
                {language === 'en' ? 'Important Notice: ' : 'महत्वपूर्ण सूचना: '}
              </span>
              <span>{language === 'en' ? data.disclaimerEn : data.disclaimerNe}</span>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: DETAILED TEST RESULTS */}
      {/* =================================================================== */}
      {activeTab === 'test-results' && (
        <div className="space-y-4 animate-in fade-in-50 duration-200" role="tabpanel">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {language === 'en'
                ? `All Tested Parameters (${data.analytes.length})`
                : `सम्पूर्ण परीक्षण सूची (${data.analytes.length})`}
            </h3>
            <span className="text-xs text-slate-500">
              {language === 'en'
                ? 'Click card to view doctor prompts'
                : 'विवरण हेर्न कार्ड थिच्नुहोस्'}
            </span>
          </div>

          {/* Full List of Analytes */}
          <div className="space-y-3">
            {data.analytes.map((analyte) => {
              const isWithin = analyte.status === 'within-range';
              const isExpanded = expandedAnalyteId === analyte.id;

              return (
                <div
                  key={analyte.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs transition-all hover:border-slate-300"
                >
                  <button
                    type="button"
                    onClick={() => toggleAnalyteExpand(analyte.id)}
                    className="w-full text-left p-4 flex items-center justify-between gap-3 focus:outline-hidden"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isWithin
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            : 'bg-amber-50 text-amber-600 border border-amber-200'
                        }`}
                      >
                        {isWithin ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {language === 'en' ? analyte.testName : analyte.testNameNe}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {language === 'en' ? 'Normal Range:' : 'सामान्य सीमा:'}{' '}
                          {analyte.referenceRange}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-sm font-bold text-slate-900">
                          {analyte.extractedValue} {analyte.unit}
                        </span>
                        <p
                          className={`text-[11px] font-semibold ${
                            isWithin ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {language === 'en' ? analyte.statusLabelEn : analyte.statusLabelNe}
                        </p>
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Detail Panel */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-slate-50/60 space-y-4 text-xs">
                      <div>
                        <h5 className="font-bold text-slate-800 mb-1">
                          {language === 'en' ? 'Educational Significance' : 'शैक्षिक महत्व'}
                        </h5>
                        <p className="text-slate-600 leading-relaxed">
                          {language === 'en'
                            ? analyte.educationalMeaningEn
                            : analyte.educationalMeaningNe}
                        </p>
                      </div>

                      {/* Doctor Discussion Questions */}
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1.5">
                        <h5 className="font-bold text-brand-800 flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4 text-brand-600" />
                          {language === 'en'
                            ? 'Questions to Discuss with Your Doctor'
                            : 'चिकित्सकसँग परामर्श गर्दा सोध्न सकिने प्रश्नहरू'}
                        </h5>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 pl-1">
                          {(language === 'en'
                            ? analyte.doctorQuestionsEn
                            : analyte.doctorQuestionsNe
                          ).map((prompt, pIdx) => (
                            <li key={pIdx}>{prompt}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Grounding Citation Footer */}
                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/60">
                        <span>
                          {language === 'en'
                            ? `Location: Page ${analyte.sourcePage}, Row ${analyte.sourceRow}`
                            : `स्थान: पृष्ठ ${analyte.sourcePage}, पङ्क्ति ${analyte.sourceRow}`}
                        </span>
                        <span>{analyte.citationSource}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: SOURCE & SAFETY */}
      {/* =================================================================== */}
      {activeTab === 'source-safety' && (
        <div className="space-y-5 animate-in fade-in-50 duration-200" role="tabpanel">
          {/* Source Review Status Card */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {language === 'en'
                  ? 'Source Review Verification • Patient Confirmed'
                  : 'स्रोत समीक्षा प्रमाणीकरण • बिरामीद्वारा रुजु'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {language === 'en' ? 'Source Reviewed' : 'स्रोत रुजु गरिएको'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <strong>
                  {language === 'en'
                    ? 'Clinical Verification Not Performed: '
                    : 'चिकित्सकीय प्रमाणीकरण नगरिएको: '}
                </strong>
                {language === 'en'
                  ? 'Patient confirmation verifies transcription fidelity from the physical document. Educational explanations do not constitute medical advice or clinical validation.'
                  : 'बिरामीको रुजुले भौतिक कागजातबाट पाठ शुद्ध रूपमा उतारिएको पुष्टि गर्छ। यो कुनै चिकित्सा सल्लाह वा प्रमाणीकरण होइन।'}
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'en' ? data.sourceNoticeEn : data.sourceNoticeNe}
            </p>

            <div className="pt-2 flex flex-wrap gap-2">
              <Link
                to={`/patient/vault/${data.documentId}/intelligence`}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-slate-600" />
                <span>{language === 'en' ? 'View Review UI' : 'रिभ्यु इन्टरफेस खोल्नुहोस्'}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Educational Grounding & Citations */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {language === 'en' ? 'Medical Knowledge Literature' : 'चिकित्सा स्रोत तथा सन्दर्भ'}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'en'
                ? 'Definitions and physiological roles are grounded in curated literature from the U.S. National Library of Medicine (MedlinePlus), the World Health Organization (WHO), and LOINC terminology standards.'
                : 'यसमा उल्लेखित परिभाषा तथा जानकारीहरू अमेरिकी राष्ट्रिय चिकित्सा पुस्तकालय (MedlinePlus), विश्व स्वास्थ्य संगठन (WHO) र LOINC मानकहरूमा आधारित छन्।'}
            </p>
            {data.medlinePlusTopicUrl && (
              <a
                href={data.medlinePlusTopicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                <span>
                  {language === 'en' ? 'MedlinePlus Topic Guide' : 'MedlinePlus आधिकारिक गाइड'}
                </span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Privacy & Zero-Cloud Guarantee */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5 text-xs text-emerald-900">
            <h4 className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {language === 'en'
                ? 'On-Device Privacy Guarantee'
                : 'गोपनीयता तथा सुरक्षा ग्यारेन्टी'}
            </h4>
            <p className="leading-relaxed">
              {language === 'en'
                ? 'Your personal health data is processed entirely within your authenticated local session. No medical details or numbers are transmitted to external third-party AI APIs.'
                : 'तपाईंको स्वास्थ्य सम्बन्धी कुनै पनि जानकारी कुनै तेस्रो पक्ष वा बाह्य AI सर्भरमा पठाइँदैन। सबै प्रक्रिया स्थानीय रूपमा सुरक्षित रहन्छ।'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
