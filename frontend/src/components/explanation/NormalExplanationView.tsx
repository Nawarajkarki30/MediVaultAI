// frontend/src/components/explanation/NormalExplanationView.tsx
// MediVault AI — Screen 02: Single Calm Hairline Editorial Sheet (List View)
// Zero stacked banners or nested boxes: unified editorial sheet with prioritized 3-zone biomarker rows.

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';
import { ReportExplanationData, AnalyteResult } from '../../types/explanation';
import { ORGAN_METADATA_MAP } from '../../data/demoExplanation';
import {
  BiomarkerRangeTrack,
  ListenPillButton,
  formatLocalizedNumber,
  getPlainTestLabel,
  sortAnalytesByAttention,
  useOnDeviceSpeech,
} from './BiomarkerRangeTrack';

interface NormalExplanationViewProps {
  data: ReportExplanationData;
  language: 'en' | 'ne';
  className?: string;
}

export const NormalExplanationView: React.FC<NormalExplanationViewProps> = ({
  data,
  language,
  className = '',
}) => {
  const organ = ORGAN_METADATA_MAP[data.primaryOrgan];
  const sortedAnalytes = useMemo(() => sortAnalytesByAttention(data.analytes), [data.analytes]);
  const speech = useOnDeviceSpeech(language);

  const [openQuestions, setOpenQuestions] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    sortedAnalytes.forEach((a) => {
      if (a.status === 'above-range' || a.status === 'below-range') {
        initial[a.id] = true;
      }
    });
    return initial;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleQuestions = (id: string) => {
    setOpenQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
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

  return (
    <div
      className={`space-y-5 max-w-4xl mx-auto ${className}`}
      data-testid="normal-explanation-view"
    >
      {/* Single Calm Editorial White Sheet */}
      <section className="bg-white rounded-3xl border border-[#E5E9E4] p-5 sm:p-7 space-y-5">
        {/* Concise Report Overview (No repetitive twin paragraphs) */}
        <div className="space-y-2 pb-4 border-b border-[#ECEFE9]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-[#1E2629]">
                {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
              </h3>
              <span className="text-[11px] font-medium text-[#075D30]">
                {language === 'en' ? 'In Simple Terms' : 'सरल भाषामा'}
              </span>
            </div>

            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-[#E5E9E4] text-[#526066]">
              {language === 'en' ? organ.nameEn : organ.nameNe}
            </span>
          </div>

          <p className="text-xs sm:text-[13px] text-[#4B5B62] leading-relaxed">
            {language === 'en' ? data.simpleTermsEn : data.simpleTermsNe}
          </p>
        </div>

        {/* Prioritized Hairline-Divided Biomarker List */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64737A]">
              {language === 'en'
                ? `Reviewed Test Parameters (${data.analytes.length})`
                : `रुजु गरिएका परीक्षण मानहरू (${formatLocalizedNumber(data.analytes.length, 'ne')})`}
            </h4>
            <span className="text-[11px] text-[#075D30] font-medium inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {language === 'en' ? 'Patient-Confirmed Source' : 'बिरामीद्वारा प्रमाणित'}
              </span>
            </span>
          </div>

          <div className="divide-y divide-[#ECEFE9] border-t border-b border-[#ECEFE9]">
            {sortedAnalytes.map((analyte) => {
              const isWithin = analyte.status === 'within-range';
              const plainLabel = getPlainTestLabel(analyte, language);
              const officialName = language === 'en' ? analyte.testName : analyte.testNameNe;
              const statusText = language === 'en' ? analyte.statusLabelEn : analyte.statusLabelNe;
              const meaningText =
                language === 'en' ? analyte.educationalMeaningEn : analyte.educationalMeaningNe;
              const questions =
                language === 'en' ? analyte.doctorQuestionsEn : analyte.doctorQuestionsNe;
              const isQuestionsOpen = !!openQuestions[analyte.id];
              const singleSpeechText = `${plainLabel || officialName}. ${statusText}. ${meaningText}`;

              return (
                <article
                  key={analyte.id}
                  className={`py-4 space-y-2.5 ${
                    !isWithin ? 'bg-[#FFFDF8] -mx-5 sm:-mx-7 px-5 sm:px-7' : ''
                  }`}
                >
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      {isWithin ? (
                        <CheckCircle2 className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-[#C9851A] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        {plainLabel ? (
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <h5 className="text-sm font-semibold text-[#1E2629] leading-snug">
                              {plainLabel}
                            </h5>
                            <span className="text-xs text-[#7D8C92]">{officialName}</span>
                          </div>
                        ) : (
                          <h5 className="text-sm font-semibold text-[#1E2629] leading-snug">
                            {officialName}
                          </h5>
                        )}
                        {!isWithin && (
                          <span className="inline-block mt-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FEF3DF] text-[#9A600E]">
                            {statusText}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {analyte.numericValue !== null ? (
                        <p className="text-sm sm:text-base font-bold text-[#1E2629] tabular-nums whitespace-nowrap">
                          {analyte.extractedValue} {analyte.unit}
                        </p>
                      ) : null}
                      {isWithin && (
                        <p className="text-[11px] font-medium text-[#075D30] whitespace-nowrap">
                          {statusText}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Visual 3-Zone Range Track */}
                  <div className="pl-6">
                    <BiomarkerRangeTrack analyte={analyte} language={language} />
                  </div>

                  {/* Plain-Language Meaning */}
                  <p className="pl-6 text-xs sm:text-[13px] text-[#4B5B62] leading-relaxed">
                    {meaningText}
                  </p>

                  {/* Action Row */}
                  <div className="pl-6 flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => toggleQuestions(analyte.id)}
                      aria-expanded={isQuestionsOpen}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075D30] hover:text-[#054A26] py-0.5 transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>
                        {language === 'en'
                          ? `Questions for your doctor (${questions.length})`
                          : `डाक्टरसँग सोध्ने प्रश्नहरू (${formatLocalizedNumber(questions.length, 'ne')})`}
                      </span>
                      {isQuestionsOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px] text-[#88969C]">
                        {language === 'en'
                          ? `Page ${analyte.sourcePage}, Row ${analyte.sourceRow}`
                          : `पृष्ठ ${formatLocalizedNumber(analyte.sourcePage, 'ne')}, पङ्क्ति ${formatLocalizedNumber(analyte.sourceRow, 'ne')}`}
                      </span>
                      <ListenPillButton
                        speechId={`list-analyte-${analyte.id}`}
                        text={singleSpeechText}
                        language={language}
                        speech={speech}
                        compact
                      />
                    </div>
                  </div>

                  {/* Borderless Left-Accent Doctor Questions */}
                  {isQuestionsOpen && (
                    <div className="ml-6 pl-3.5 border-l-2 border-[#075D30]/35 space-y-1.5 text-xs animate-in fade-in-50 duration-150">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1E2629]">
                          {language === 'en'
                            ? 'Bring these questions to your next visit'
                            : 'अर्को पटक डाक्टर भेट्दा सोध्न सकिने प्रश्न'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyQuestions(analyte)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64737A] hover:text-[#075D30]"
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
                        {questions.map((q, idx) => (
                          <li key={idx} className="leading-relaxed">
                            · {q}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Quiet Integrated Clinical Safety & MedlinePlus Footer */}
        <div className="pt-1 space-y-2 text-xs text-[#64737A]">
          <div className="flex items-start gap-2 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
            <p>{language === 'en' ? data.disclaimerEn : data.disclaimerNe}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7D8C92] pl-6">
            <span>{language === 'en' ? data.sourceNoticeEn : data.sourceNoticeNe}</span>
            {data.medlinePlusTopicUrl && (
              <a
                href={data.medlinePlusTopicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#075D30] hover:text-[#054A26] hover:underline"
              >
                <span>{language === 'en' ? 'MedlinePlus Guide' : 'MedlinePlus गाइड'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
