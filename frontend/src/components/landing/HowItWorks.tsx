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
      className="py-16 sm:py-20 bg-[#F6FAF7] border-y border-[#E4ECE6] scroll-mt-20"
      aria-label="How MediVault AI Works"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Clean Editorial Heading (No Eyebrow Pill) */}
        <div className="max-w-2xl mb-11 text-left">
          <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#252D31] tracking-tight mb-2.5">
            {copy.heading}
          </h2>
          <p className="text-sm sm:text-[15.5px] text-[#53616A] leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        {/* 3 Open Ruled Typographic Columns (No Repeated Icon-Box Cards) */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 text-left list-none p-0 m-0">
          {copy.steps.map((step) => (
            <li
              key={step.number}
              className="border-t border-[#CFDED4] pt-5 flex flex-col justify-start"
            >
              <span className="font-mono text-[13px] font-semibold tracking-wider text-[#076839] mb-2.5 block">
                {step.number}
              </span>
              <h3 className="text-[17px] sm:text-[18px] font-bold text-[#252D31] mb-2 leading-snug">
                {step.title}
              </h3>
              <p className="text-[14px] sm:text-[14.5px] text-[#53616A] leading-[1.65]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        {/* Paper-Style Clinical Report Reading Sheet */}
        <div
          id="sample-explanation"
          className="mt-12 scroll-mt-24 bg-white border border-[#D8E4DC] rounded-[16px] shadow-[0_2px_12px_rgba(20,45,32,0.035)] overflow-hidden text-left"
        >
          {/* Sheet Top Bar */}
          <div className="px-5 sm:px-7 py-3.5 bg-[#FAFDFB] border-b border-[#E5EEE8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="text-[13.5px] font-semibold text-[#252D31]">
                {copy.sampleSheet.sheetLabel}
              </span>
              <span aria-hidden="true" className="text-[#B2C2B8] hidden sm:inline">
                &middot;
              </span>
              <span className="text-xs text-[#64737B]">{copy.sampleSheet.sampleTag}</span>
            </div>

            {/* Interactive English / नेपाली Reading Switch */}
            <div
              role="group"
              aria-label="Report explanation language"
              className="inline-flex items-center rounded-lg border border-[#D5E1D9] bg-[#F2F7F4] p-0.5"
            >
              <button
                type="button"
                aria-pressed={readingLang === 'en'}
                onClick={() => setReadingLang('en')}
                className={`px-3 py-1 rounded-[6px] text-xs transition-colors min-h-[30px] ${
                  readingLang === 'en'
                    ? 'bg-white text-[#075D30] font-semibold shadow-sm'
                    : 'text-[#53616A] hover:text-[#252D31] font-medium'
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
                    : 'text-[#53616A] hover:text-[#252D31] font-medium'
                }`}
              >
                नेपाली
              </button>
            </div>
          </div>

          {/* Two-Column Split: Printed Lab Line vs. Plain-Language Reading */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5EEE8]">
            {/* Left: Lab Printout Excerpt */}
            <div className="lg:col-span-5 p-5 sm:p-7 bg-[#FCFDFC]">
              <p className="text-[11.5px] font-medium text-[#64737B] mb-3">
                {copy.sampleSheet.testColumnLabel}
              </p>
              <p className="text-[16px] font-bold text-[#252D31] leading-snug">
                {copy.sampleSheet.testName}
              </p>

              <dl className="mt-4 border-t border-[#E8EFEA] divide-y divide-[#E8EFEA] text-[13.5px]">
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#53616A]">{copy.sampleSheet.observedLabel}</dt>
                  <dd className="font-mono font-semibold text-[#252D31] tabular-nums">
                    {copy.sampleSheet.observedValue}
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#53616A]">{copy.sampleSheet.rangeLabel}</dt>
                  <dd className="font-mono text-[#53616A] tabular-nums">
                    {copy.sampleSheet.rangeValue}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right: Plain-Language Explanation */}
            <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <p className="text-[11.5px] font-medium text-[#076839] mb-2">
                  {copy.sampleSheet.explanationHeading}
                </p>
                <p
                  lang={readingLang === 'ne' ? 'ne' : 'en'}
                  className="text-[14.5px] sm:text-[15px] text-[#252D31] leading-[1.7]"
                >
                  {activeExplanation}
                </p>
              </div>

              <p className="mt-4 pt-3.5 border-t border-[#ECF2EE] text-[13px] text-[#53616A] leading-relaxed">
                <span className="font-medium text-[#3B484E]">
                  {copy.sampleSheet.doctorQuestionLabel}
                </span>{' '}
                <span
                  lang={readingLang === 'ne' ? 'ne' : 'en'}
                  className="text-[#252D31]"
                >
                  {activeDoctorQuestion}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Plain-Text Medical Notice */}
        <p className="mt-5 text-xs sm:text-[13px] text-[#53616A] leading-relaxed text-left max-w-4xl">
          <strong className="text-[#252D31] font-semibold">{copy.noticeStrong}</strong>{' '}
          {copy.noticeBody}
        </p>
      </div>
    </section>
  );
};
