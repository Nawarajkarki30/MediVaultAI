// frontend/src/components/explanation/ExplanationContentTabs.tsx
// MediVault AI — Screen 02: Flat Editorial Explanation Surface (Function Health / Apple Health craft)
// Single calm white surface with hairline dividers — zero card-in-card-in-card nesting.

import React, { useState, useMemo } from 'react';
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
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExplanationTab, ReportExplanationData, AnalyteResult } from '../../types/explanation';
import {
  BiomarkerRangeTrack,
  ListenPillButton,
  buildReportDigest,
  formatLocalizedNumber,
  getPlainTestLabel,
  sortAnalytesByAttention,
  stripLeadingDisclaimerLabel,
  useOnDeviceSpeech,
} from './BiomarkerRangeTrack';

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
  const sortedAnalytes = useMemo(() => sortAnalytesByAttention(data.analytes), [data.analytes]);
  const digest = useMemo(() => buildReportDigest(data), [data]);
  const speech = useOnDeviceSpeech(language);

  const defaultExpanded = useMemo(() => {
    const firstAttention = sortedAnalytes.find(
      (a) => a.status === 'above-range' || a.status === 'below-range'
    );
    return firstAttention ? firstAttention.id : null;
  }, [sortedAnalytes]);

  const [expandedAnalyteId, setExpandedAnalyteId] = useState<string | null>(defaultExpanded);
  const [showClinicalAbout, setShowClinicalAbout] = useState(false);
  const [resultsFilter, setResultsFilter] = useState<'all' | 'attention'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleAnalyteExpand = (id: string) => {
    setExpandedAnalyteId((prev) => (prev === id ? null : id));
  };

  const handleCopyQuestions = async (analyte: AnalyteResult) => {
    const questions = language === 'en' ? analyte.doctorQuestionsEn : analyte.doctorQuestionsNe;
    const header = language === 'en' ? analyte.testName : analyte.testNameNe;
    const text = `${header} (${analyte.extractedValue}${analyte.unit ? ` ${analyte.unit}` : ''}):\n${questions
      .map((q) => `- ${q}`)
      .join('\n')}`;
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(analyte.id);
      setTimeout(() => setCopiedId((curr) => (curr === analyte.id ? null : curr)), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const filteredAnalytes = useMemo(() => {
    if (resultsFilter === 'attention') {
      return sortedAnalytes.filter((a) => a.status === 'above-range' || a.status === 'below-range');
    }
    return sortedAnalytes;
  }, [sortedAnalytes, resultsFilter]);

  const renderAnalyteRow = (analyte: AnalyteResult) => {
    const isWithin = analyte.status === 'within-range';
    const isExpanded = expandedAnalyteId === analyte.id;
    const plainLabel = getPlainTestLabel(analyte, language);
    const officialName = language === 'en' ? analyte.testName : analyte.testNameNe;
    const statusText = language === 'en' ? analyte.statusLabelEn : analyte.statusLabelNe;
    const meaningText =
      language === 'en' ? analyte.educationalMeaningEn : analyte.educationalMeaningNe;
    const questions = language === 'en' ? analyte.doctorQuestionsEn : analyte.doctorQuestionsNe;
    const singleSpeechText = `${plainLabel || officialName}. ${statusText}. ${meaningText}`;

    return (
      <div
        key={analyte.id}
        className={`transition-colors ${
          !isWithin ? 'bg-[#FFFDF8] -mx-4 sm:-mx-6 px-4 sm:px-6' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => toggleAnalyteExpand(analyte.id)}
          aria-expanded={isExpanded}
          className="w-full text-left py-3.5 space-y-2 focus:outline-hidden group"
        >
          {/* Row 1: Dual-Label Title on left, Value + Chevron on right */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              {isWithin ? (
                <CheckCircle2 className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#C9851A] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                {plainLabel ? (
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="text-[13.5px] font-semibold text-[#1E2629] leading-snug group-hover:text-[#075D30] transition-colors">
                      {plainLabel}
                    </span>
                    <span className="text-[11.5px] text-[#7D8C92]">{officialName}</span>
                  </div>
                ) : (
                  <p className="text-[13.5px] font-semibold text-[#1E2629] leading-snug">
                    {officialName}
                  </p>
                )}
                {!isWithin && (
                  <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FEF3DF] text-[#9A600E]">
                    {statusText}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right">
                {analyte.numericValue !== null ? (
                  <p className="text-sm font-bold text-[#1E2629] tabular-nums whitespace-nowrap">
                    {analyte.extractedValue} {analyte.unit}
                  </p>
                ) : null}
                {isWithin && (
                  <p className="text-[11px] font-medium text-[#075D30] whitespace-nowrap">
                    {statusText}
                  </p>
                )}
              </div>
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-[#88969C] shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#88969C] shrink-0" />
              )}
            </div>
          </div>

          {/* Row 2: Sleek 3-Zone Visual Range Bar */}
          <div className="pl-6">
            <BiomarkerRangeTrack analyte={analyte} language={language} />
          </div>
        </button>

        {/* Row 3: Open Borderless Progressive Disclosure (No nested boxes!) */}
        {isExpanded && (
          <div className="pl-6 pb-4 pt-1 space-y-3.5 text-xs animate-in fade-in-50 duration-150">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-[#1E2629]">
                  {language === 'en' ? 'What this measures' : 'यसले के जाँच गर्छ'}
                </p>
                <ListenPillButton
                  speechId={`analyte-${analyte.id}`}
                  text={singleSpeechText}
                  language={language}
                  speech={speech}
                  compact
                />
              </div>
              <p className="text-[#4B5B62] leading-relaxed">{meaningText}</p>
            </div>

            {/* Clean Left-Accent Doctor Questions (No nested card border) */}
            <div className="pl-3.5 border-l-2 border-[#075D30]/35 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-[#075D30]">
                  {language === 'en'
                    ? 'Questions to ask your doctor'
                    : 'डाक्टरसँग सोध्न सकिने प्रश्नहरू'}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyQuestions(analyte)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64737A] hover:text-[#075D30] transition-colors"
                >
                  {copiedId === analyte.id ? (
                    <>
                      <Check className="w-3 h-3 text-[#075D30]" />
                      <span className="text-[#075D30]">
                        {language === 'en' ? 'Copied' : 'कपी भयो'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>{language === 'en' ? 'Copy' : 'कपी'}</span>
                    </>
                  )}
                </button>
              </div>
              <ul className="space-y-1 text-[#3F4F55]">
                {questions.map((q, qIdx) => (
                  <li key={qIdx} className="leading-relaxed">
                    · {q}
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[11px] text-[#88969C]">
              {language === 'en'
                ? `Page ${analyte.sourcePage}, Row ${analyte.sourceRow} · ${analyte.citationSource}`
                : `पृष्ठ ${formatLocalizedNumber(analyte.sourcePage, 'ne')}, पङ्क्ति ${formatLocalizedNumber(analyte.sourceRow, 'ne')} · ${analyte.citationSource}`}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-5 ${className}`}>
      {/* Recessed Editorial Tab Bar */}
      <div
        className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EFEFE9] border border-[#E0E5DF]"
        role="tablist"
        aria-label="Explanation sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          onClick={() => onChangeTab('overview')}
          className={`flex items-center justify-center gap-1.5 py-2 px-1.5 sm:px-2.5 rounded-xl text-[11.5px] sm:text-xs font-semibold transition-all min-h-[36px] whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-white text-[#075D30] shadow-2xs'
              : 'text-[#526066] hover:text-[#1E2629]'
          } focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35`}
        >
          <Info className="hidden sm:block w-3.5 h-3.5 shrink-0" />
          <span>{language === 'en' ? 'Overview' : 'सारांश'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'test-results'}
          onClick={() => onChangeTab('test-results')}
          className={`flex items-center justify-center gap-1.5 py-2 px-1.5 sm:px-2.5 rounded-xl text-[11.5px] sm:text-xs font-semibold transition-all min-h-[36px] whitespace-nowrap ${
            activeTab === 'test-results'
              ? 'bg-white text-[#075D30] shadow-2xs'
              : 'text-[#526066] hover:text-[#1E2629]'
          } focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35`}
        >
          <TestTube2 className="hidden sm:block w-3.5 h-3.5 shrink-0" />
          <span>{language === 'en' ? 'Test Results' : 'नतिजाहरू'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'source-safety'}
          onClick={() => onChangeTab('source-safety')}
          className={`flex items-center justify-center gap-1.5 py-2 px-1.5 sm:px-2.5 rounded-xl text-[11.5px] sm:text-xs font-semibold transition-all min-h-[36px] whitespace-nowrap ${
            activeTab === 'source-safety'
              ? 'bg-white text-[#075D30] shadow-2xs'
              : 'text-[#526066] hover:text-[#1E2629]'
          } focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35`}
        >
          <ShieldCheck className="hidden sm:block w-3.5 h-3.5 shrink-0" />
          <span>{language === 'en' ? 'Source & Safety' : 'स्रोत र सुरक्षा'}</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: OVERVIEW (Open Editorial Rhythm, Zero Nested Cards) */}
      {/* =================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-5 animate-in fade-in-50 duration-200" role="tabpanel">
          {/* Single Concise Plain-Language Block (Replaces repetitive twin paragraphs) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm sm:text-[15px] font-semibold text-[#1E2629]">
                {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
              </h3>
              <span className="text-[11px] font-medium text-[#075D30]">
                {language === 'en' ? 'In Simple Terms' : 'सरल भाषामा'}
              </span>
            </div>

            <p className="text-xs sm:text-[13px] text-[#4B5B62] leading-relaxed">
              {language === 'en' ? data.simpleTermsEn : data.simpleTermsNe}{' '}
              {!showClinicalAbout && (
                <button
                  type="button"
                  onClick={() => setShowClinicalAbout(true)}
                  className="text-[#075D30] font-medium hover:underline inline"
                >
                  {language === 'en' ? 'More details' : 'थप पढ्नुहोस्'}
                </button>
              )}
            </p>

            {showClinicalAbout && (
              <p className="text-xs text-[#64737A] leading-relaxed pt-1">
                {language === 'en' ? data.aboutTextEn : data.aboutTextNe}
              </p>
            )}
          </div>

          {/* Key Tests — Single Clean Hairline-Divided List */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 pb-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64737A]">
                {language === 'en' ? 'Key Tests in This Report' : 'मुख्य परीक्षणहरू'}
              </h4>
              {sortedAnalytes.length > 4 && (
                <button
                  type="button"
                  onClick={() => onChangeTab('test-results')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#075D30] hover:text-[#054A26] transition-colors"
                >
                  <span>
                    {language === 'en'
                      ? `All ${sortedAnalytes.length} results`
                      : `सबै ${formatLocalizedNumber(sortedAnalytes.length, 'ne')} हेर्नुहोस्`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="divide-y divide-[#ECEFE9] border-t border-b border-[#ECEFE9]">
              {sortedAnalytes.slice(0, 4).map((analyte) => renderAnalyteRow(analyte))}
            </div>
          </div>

          {/* Quiet Borderless Educational Footnote */}
          <div className="flex items-start gap-2 text-[11.5px] text-[#64737A] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold text-[#35444A]">
                {language === 'en' ? 'Educational note: ' : 'शैक्षिक जानकारी: '}
              </span>
              {stripLeadingDisclaimerLabel(
                language === 'en' ? data.disclaimerEn : data.disclaimerNe
              )}
            </p>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: ALL TESTED PARAMETERS */}
      {/* =================================================================== */}
      {activeTab === 'test-results' && (
        <div className="space-y-3 animate-in fade-in-50 duration-200" role="tabpanel">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <h3 className="text-sm font-semibold text-[#1E2629]">
              {language === 'en'
                ? `All Tested Parameters (${data.analytes.length})`
                : `सम्पूर्ण परीक्षण सूची (${formatLocalizedNumber(data.analytes.length, 'ne')})`}
            </h3>

            {digest.attentionCount > 0 && (
              <div className="inline-flex items-center p-0.5 rounded-full bg-[#EFEFE9] border border-[#E0E5DF]">
                <button
                  type="button"
                  onClick={() => setResultsFilter('all')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    resultsFilter === 'all'
                      ? 'bg-white text-[#1E2629] shadow-2xs'
                      : 'text-[#64737A] hover:text-[#1E2629]'
                  }`}
                >
                  {language === 'en'
                    ? `All (${data.analytes.length})`
                    : `सबै (${formatLocalizedNumber(data.analytes.length, 'ne')})`}
                </button>
                <button
                  type="button"
                  onClick={() => setResultsFilter('attention')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    resultsFilter === 'attention'
                      ? 'bg-white text-[#A3640C] shadow-2xs'
                      : 'text-[#64737A] hover:text-[#1E2629]'
                  }`}
                >
                  {language === 'en'
                    ? `To discuss (${digest.attentionCount})`
                    : `सोध्नुपर्ने (${formatLocalizedNumber(digest.attentionCount, 'ne')})`}
                </button>
              </div>
            )}
          </div>

          <div className="divide-y divide-[#ECEFE9] border-t border-b border-[#ECEFE9]">
            {filteredAnalytes.map((analyte) => renderAnalyteRow(analyte))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: SOURCE & SAFETY (Clean Hairline Sections) */}
      {/* =================================================================== */}
      {activeTab === 'source-safety' && (
        <div
          className="divide-y divide-[#ECEFE9] animate-in fade-in-50 duration-200"
          role="tabpanel"
        >
          {/* Source Review Verification */}
          <div className="pb-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64737A]">
                {language === 'en' ? 'Source Review Verification' : 'स्रोत समीक्षा प्रमाणीकरण'}
              </h4>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {language === 'en' ? 'Source Reviewed' : 'स्रोत रुजु गरिएको'}
              </span>
            </div>

            <p className="text-xs text-[#4B5B62] leading-relaxed">
              {language === 'en' ? data.sourceNoticeEn : data.sourceNoticeNe}
            </p>

            <p className="text-[11.5px] text-[#64737A] leading-relaxed">
              <strong className="text-[#35444A]">
                {language === 'en'
                  ? 'Clinical Verification Not Performed: '
                  : 'चिकित्सकीय प्रमाणीकरण नगरिएको: '}
              </strong>
              {language === 'en'
                ? 'Patient confirmation verifies that extracted numbers match your physical report. Explanations are educational only and never replace a licensed physician.'
                : 'बिरामीको रुजुले कागजातका मानहरू सही उतारिएको पुष्टि गर्छ। यो केवल शैक्षिक जानकारी हो र चिकित्सकको सल्लाहको विकल्प होइन।'}
            </p>

            <div className="pt-1">
              <Link
                to={`/patient/vault/${data.documentId}/intelligence`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF9F5] hover:bg-[#EFEFE9] border border-[#E0E5DF] text-[#1E2629] text-xs font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#075D30]" />
                <span>
                  {language === 'en' ? 'View Extracted Report Values' : 'निकालिएका मानहरू हेर्नुहोस्'}
                </span>
                <ExternalLink className="w-3 h-3 text-[#64737A]" />
              </Link>
            </div>
          </div>

          {/* Medical Knowledge Literature */}
          <div className="py-4 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64737A]">
              {language === 'en' ? 'Medical Knowledge Literature' : 'चिकित्सा स्रोत तथा सन्दर्भ'}
            </h4>
            <p className="text-xs text-[#4B5B62] leading-relaxed">
              {language === 'en'
                ? 'Definitions and physiological roles are grounded in curated public medical literature from the U.S. National Library of Medicine (MedlinePlus), the World Health Organization (WHO), and LOINC terminology standards.'
                : 'यसमा उल्लेखित परिभाषा तथा जानकारीहरू अमेरिकी राष्ट्रिय चिकित्सा पुस्तकालय (MedlinePlus), विश्व स्वास्थ्य संगठन (WHO) र LOINC मानकहरूमा आधारित छन्।'}
            </p>
            {data.medlinePlusTopicUrl && (
              <a
                href={data.medlinePlusTopicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#075D30] hover:text-[#054A26] hover:underline"
              >
                <span>
                  {language === 'en' ? 'MedlinePlus Topic Guide' : 'MedlinePlus आधिकारिक गाइड'}
                </span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* On-Device Privacy Guarantee */}
          <div className="pt-4 space-y-1.5 text-xs text-[#3E5248]">
            <h4 className="font-semibold flex items-center gap-1.5 text-[#075D30]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {language === 'en'
                ? 'On-Device Privacy Guarantee'
                : 'गोपनीयता तथा सुरक्षा ग्यारेन्टी'}
            </h4>
            <p className="leading-relaxed text-[#4B5B62]">
              {language === 'en'
                ? 'Your personal health data and audio read-aloud are processed within your authenticated session. No personal medical numbers are sent to external third-party AI APIs.'
                : 'तपाईंको स्वास्थ्य सम्बन्धी जानकारी र अडियो पठन कुनै तेस्रो पक्ष वा बाह्य AI सर्भरमा पठाइँदैन। सबै प्रक्रिया सुरक्षित रूपमा स्थानीय रूपमा चल्छ।'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
