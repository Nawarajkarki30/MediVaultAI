import React, { useState, useEffect } from 'react';
import { LandingCopy, LandingLanguage } from '../../data/landingTranslations';

interface HowItWorksProps {
  copy: LandingCopy['howItWorks'];
  language: LandingLanguage;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ copy, language }) => {
  const [readingLang, setReadingLang] = useState<LandingLanguage>(language);

  useEffect(() => {
    setReadingLang(language);
  }, [language]);

  const activeExplanation =
    readingLang === 'ne' ? copy.sampleSheet.explanationNe : copy.sampleSheet.explanationEn;
  const activeDoctorQuestion =
    readingLang === 'ne'
      ? copy.sampleSheet.doctorQuestionNe
      : copy.sampleSheet.doctorQuestionEn;

  return (
    <section
      id="how-it-works"
      className="py-14 sm:py-20 bg-[#F3F5F1] border-y border-[#E4E9E3] scroll-mt-20"
      aria-label="How MediVault AI Works"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Clean Editorial Heading */}
        <div className="max-w-2xl mb-10 text-left">
          <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#1E2629] tracking-tight mb-2.5">
            {copy.heading}
          </h2>
          <p className="text-sm sm:text-[15.5px] text-[#53616A] leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        {/* 3 Open Ruled Typographic Columns */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-12 text-left list-none p-0 m-0">
          {copy.steps.map((step) => (
            <li
              key={step.number}
              className="border-t border-[#D6DED7] pt-5 flex flex-col justify-start"
            >
              <span className="font-mono text-[12.5px] font-semibold tracking-wider text-[#075D30] mb-2 block">
                {step.number}
              </span>
              <h3 className="text-[16.5px] sm:text-[18px] font-bold text-[#1E2629] mb-1.5 leading-snug">
                {step.title}
              </h3>
              <p className="text-[13.5px] sm:text-[14.5px] text-[#53616A] leading-[1.65]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        {/* Signature Double-Bezel Clinical Report Reading Sheet (Previews Actual App Design!) */}
        <div
          id="sample-explanation"
          className="mt-11 scroll-mt-24 rounded-[22px] bg-[#EFEFE9]/95 border border-[#DFE4DE] p-1.5"
        >
          <div className="bg-white border border-[#E5EAE5] rounded-[17px] shadow-[0_1px_3px_rgba(14,38,24,0.03)] overflow-hidden text-left">
            {/* Sheet Top Bar */}
            <div className="px-5 sm:px-7 py-3.5 bg-[#FAFBF9] border-b border-[#EAEFEA] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-[13.5px] font-semibold text-[#1E2629]">
                  {copy.sampleSheet.sheetLabel}
                </span>
                <span aria-hidden="true" className="text-[#B8C4BD] hidden sm:inline">
                  &middot;
                </span>
                <span className="text-xs text-[#64737B]">{copy.sampleSheet.sampleTag}</span>
              </div>

              {/* Interactive English / नेपाली Reading Switch */}
              <div
                role="group"
                aria-label="Report explanation language"
                className="inline-flex items-center rounded-lg border border-[#DCE3DD] bg-[#F1F3EF] p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={readingLang === 'en'}
                  onClick={() => setReadingLang('en')}
                  className={`px-3 py-1 rounded-[6px] text-xs transition-colors min-h-[30px] ${
                    readingLang === 'en'
                      ? 'bg-white text-[#075D30] font-semibold shadow-sm'
                      : 'text-[#53616A] hover:text-[#1E2629] font-medium'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  aria-pressed={readingLang === 'ne'}
                  onClick={() => setReadingLang('ne')}
                  className={`px-3 py-1 rounded-[6px] text-xs transition-colors min-h-[30px] ${
                    readingLang === 'ne'
                      ? 'bg-white text-[#075D30] font-semibold shadow-sm'
                      : 'text-[#53616A] hover:text-[#1E2629] font-medium'
                  }`}
                >
                  नेपाली
                </button>
              </div>
            </div>

            {/* Two-Column Split: Printed Lab Line + Visual Range Bar vs. Plain-Language Reading */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#EAEFEA]">
              {/* Left: Lab Printout Excerpt + Visual Reference Range Bar */}
              <div className="lg:col-span-5 p-5 sm:p-7 bg-[#FCFDFC]">
                <p className="text-[11.5px] font-medium text-[#64737B] mb-2.5">
                  {copy.sampleSheet.testColumnLabel}
                </p>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[16px] font-bold text-[#1E2629] leading-snug">
                    {copy.sampleSheet.testName}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#075D30] shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#075D30]" aria-hidden="true" />
                    {readingLang === 'ne' ? 'सामान्य दायरामा' : 'In normal range'}
                  </span>
                </div>

                {/* Uniform Visual Range Bar Matching In-App Report Breakdown */}
                <div className="mt-3.5 mb-4">
                  <div className="relative w-full h-1.5 rounded-full bg-[#ECEFE9]">
                    <div className="absolute inset-y-0 left-[22%] right-[22%] rounded-full bg-[#CFE7D8]" />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#075D30] ring-2 ring-white"
                      style={{ left: '34%' }}
                    />
                  </div>
                </div>

                <dl className="border-t border-[#E8EEEA] divide-y divide-[#E8EEEA] text-[13.5px]">
                  <div className="py-2.5 flex items-baseline justify-between gap-4">
                    <dt className="text-[#53616A]">{copy.sampleSheet.observedLabel}</dt>
                    <dd className="font-semibold text-[#1E2629] tabular-nums">
                      {copy.sampleSheet.observedValue}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-baseline justify-between gap-4">
                    <dt className="text-[#53616A]">{copy.sampleSheet.rangeLabel}</dt>
                    <dd className="text-[#53616A] tabular-nums">{copy.sampleSheet.rangeValue}</dd>
                  </div>
                </dl>
              </div>

              {/* Right: Plain-Language Explanation */}
              <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-[11.5px] font-semibold text-[#075D30] mb-2">
                    {copy.sampleSheet.explanationHeading}
                  </p>
                  <p
                    lang={readingLang === 'ne' ? 'ne' : 'en'}
                    className="text-[14.5px] sm:text-[15px] text-[#1E2629] leading-[1.7]"
                  >
                    {activeExplanation}
                  </p>
                </div>

                <p className="mt-4 pt-3.5 border-t border-[#ECF2EE] text-[13px] text-[#53616A] leading-relaxed">
                  <span className="font-medium text-[#3B484E]">
                    {copy.sampleSheet.doctorQuestionLabel}
                  </span>{' '}
                  <span lang={readingLang === 'ne' ? 'ne' : 'en'} className="text-[#1E2629]">
                    {activeDoctorQuestion}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Plain-Text Medical Notice */}
        <p className="mt-5 text-xs sm:text-[13px] text-[#5C6A72] leading-relaxed text-left max-w-4xl">
          <strong className="text-[#1E2629] font-semibold">{copy.noticeStrong}</strong>{' '}
          {copy.noticeBody}
        </p>
      </div>
    </section>
  );
};
