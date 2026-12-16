import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { LandingCopy } from '../../data/landingTranslations';

interface AboutSectionProps {
  copy: LandingCopy['about'];
}

export const AboutSection: React.FC<AboutSectionProps> = ({ copy }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="about"
      className="py-16 sm:py-20 bg-[#F6FAF7] border-t border-[#E4ECE6] scroll-mt-20"
      aria-label="About MediVault AI and Common Questions"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Authentic Human Healthcare Context (Zero Icon-Box Cards) */}
          <div className="lg:col-span-5 text-left">
            <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#252D31] tracking-tight mb-4">
              {copy.heading}
            </h2>
            <div className="space-y-4 text-sm sm:text-[15.5px] text-[#53616A] leading-[1.72]">
              <p>{copy.paragraph1}</p>
              <p>{copy.paragraph2}</p>
            </div>
          </div>

          {/* Right Column: Clean Hairline-Divided Common Questions */}
          <div className="lg:col-span-7 text-left">
            <h3 className="text-[15px] font-bold text-[#252D31] mb-3">{copy.faqHeading}</h3>

            <div className="border-t border-[#D6E2DA] divide-y divide-[#D6E2DA]">
              {copy.faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                const buttonId = `landing-faq-btn-${idx}`;
                const panelId = `landing-faq-panel-${idx}`;

                return (
                  <div key={faq.question}>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full py-4 flex items-start justify-between gap-4 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50 rounded-sm"
                    >
                      <span className="text-[15px] sm:text-[15.5px] font-semibold text-[#252D31] group-hover:text-[#075D30] transition-colors leading-snug">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-[#076839] shrink-0 mt-1 transition-transform"
                      >
                        {isOpen ? (
                          <Minus className="w-4 h-4 stroke-[2]" />
                        ) : (
                          <Plus className="w-4 h-4 stroke-[2]" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="pb-4 pr-6 text-[14px] sm:text-[14.5px] text-[#53616A] leading-[1.68]"
                      >
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
