import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LandingCopy } from '../../data/landingTranslations';

interface FamilyAndCaregiversProps {
  copy: LandingCopy['familiesAndRoadmap'];
}

export const FamilyAndCaregivers: React.FC<FamilyAndCaregiversProps> = ({ copy }) => {
  return (
    <section className="py-16 sm:py-20 bg-[#FEFDFB]" aria-label="Family Sharing and Upcoming Scope">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16 sm:space-y-20">
        {/* Part 1: Controlled Family Sharing (Editorial Copy + Paper Ledger Sheet) */}
        <div id="for-families" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Editorial Column (No Pill Badge Above Heading) */}
            <div className="lg:col-span-6 text-left">
              <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#252D31] tracking-tight leading-[1.24] mb-4">
                {copy.familyHeading}
              </h2>

              <p className="text-sm sm:text-[15.5px] text-[#53616A] leading-[1.68] mb-6">
                {copy.familyBody}
              </p>

              <ul className="space-y-3.5 mb-7 list-none p-0 m-0">
                {copy.familyPoints.map((point) => (
                  <li
                    key={point.strong}
                    className="border-l-2 border-[#077A45]/75 pl-4 py-0.5 text-[13.5px] sm:text-[14.5px] leading-relaxed"
                  >
                    <strong className="font-semibold text-[#252D31]">{point.strong}</strong>{' '}
                    <span className="text-[#53616A]">{point.text}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/auth/register"
                className="inline-flex items-center gap-2 rounded-full border border-[#2F6D4B]/70 bg-white hover:bg-[#F2F8F4] text-[#075D30] font-semibold text-sm px-6 py-3 min-h-[44px] transition-colors"
              >
                <span>{copy.familyCta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Right Realistic Family Access Ledger (Fully Translated in EN & NP) */}
            <div className="lg:col-span-6 lg:mt-1">
              <div className="bg-white rounded-[16px] border border-[#D8E4DC] shadow-[0_2px_12px_rgba(20,45,32,0.035)] overflow-hidden text-left">
                <div className="px-5 sm:px-6 py-3.5 bg-[#FAFDFB] border-b border-[#E5EEE8] flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-[#252D31]">{copy.sheetTitle}</h3>
                  <span className="text-xs text-[#64737B]">{copy.sheetSubtitle}</span>
                </div>

                <div className="divide-y divide-[#E8EFEA]">
                  {copy.sharedRows.map((row) => (
                    <div
                      key={row.relation}
                      className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold text-[#252D31]">
                          {row.relation}
                        </p>
                        <p className="text-[13px] text-[#53616A] mt-0.5">{row.docTitle}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 text-xs">
                        <div className="sm:text-right">
                          <p className="font-medium text-[#252D31]">{row.permission}</p>
                          <p className="text-[#64737B] mt-0.5 tabular-nums">{row.expiry}</p>
                        </div>
                        <span
                          aria-hidden="true"
                          className="text-xs font-medium text-[#7A3E3E] border border-[#E5D4D4] bg-[#FCF9F9] px-2.5 py-1 rounded-md select-none"
                        >
                          {copy.revokeLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="px-5 sm:px-6 py-3 bg-[#FAFDFB] border-t border-[#E5EEE8] text-xs text-[#53616A] leading-relaxed">
                  {copy.sheetFooter}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Quiet Ruled Roadmap Band (Preserves Planned Reminders & Hospital Companions Scope) */}
        <div id="companions" className="scroll-mt-24 pt-14 border-t border-[#E4ECE6] relative">
          <span id="caregivers" className="sr-only" aria-hidden="true" />

          <div className="max-w-3xl mb-8 text-left">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#252D31] tracking-tight mb-2">
              {copy.roadmapHeading}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#53616A] leading-relaxed">
              {copy.roadmapIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 text-left">
            {copy.roadmapItems.map((item) => (
              <div key={item.title} className="border-t border-[#D3E0D7] pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                  <h3 className="text-[16px] font-bold text-[#252D31] leading-snug">
                    {item.title}
                  </h3>
                  <span className="text-xs font-medium text-[#64737B]">{item.timing}</span>
                </div>
                <p className="text-[13.5px] sm:text-[14px] text-[#53616A] leading-[1.65]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs sm:text-[13px] text-[#53616A] leading-relaxed text-left max-w-4xl">
            {copy.roadmapBoundary}
          </p>
        </div>
      </div>
    </section>
  );
};
