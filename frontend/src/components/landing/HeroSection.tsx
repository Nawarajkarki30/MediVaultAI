import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { LandingCopy } from '../../data/landingTranslations';
import { HeroVisualScene } from './HeroVisualScene';

interface HeroSectionProps {
  copy: LandingCopy['hero'];
}

export const HeroSection: React.FC<HeroSectionProps> = ({ copy }) => {
  return (
    <section
      id="home"
      className="relative pt-1 pb-4 sm:pt-3 sm:pb-6 lg:pt-1 lg:pb-3 overflow-hidden"
      aria-label="MediVault AI Hero"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
          {/* Left Column: Badge, Headline, Supporting Copy, CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start text-left z-20">
            {/* Soft-green Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF5EC] border border-[#D4EAD9] text-[#075D30] text-xs sm:text-[13px] font-semibold mb-4">
              <ShieldCheck className="w-4 h-4 text-[#077A45] stroke-[2.2] shrink-0" />
              <span>{copy.badge}</span>
            </div>

            {/* 3-Line Display Headline with Hand-Drawn Underline Accent */}
            <h1 className="text-[2.2rem] sm:text-[2.95rem] lg:text-[3.25rem] xl:text-[3.6rem] font-extrabold text-[#252D31] tracking-[-0.025em] leading-[1.09] [[lang=ne]_&]:leading-[1.28] mb-4 sm:mb-5">
              <span className="block">{copy.headlineLine1}</span>
              <span className="block">{copy.headlineLine2}</span>
              <span className="block text-[#075D30] mt-0.5">
                <span className="relative inline-block pb-1">
                  {copy.headlineAccentWord}
                  {/* Restrained hand-drawn underline accent beneath "Smarter" */}
                  <svg
                    viewBox="0 0 210 14"
                    className="pointer-events-none absolute -bottom-1 left-0 w-full h-[10px] sm:h-[12px]"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 9.5C58 4.2 136 3.8 205 7.2"
                      stroke="#168A53"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M28 12.2C84 9.2 140 8.8 178 10.5"
                      stroke="#168A53"
                      strokeOpacity="0.55"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                <span>{copy.headlineAccentRest}</span>
              </span>
            </h1>

            {/* Supporting Paragraph */}
            <p className="text-[15px] sm:text-[17px] text-[#4C5A62] leading-[1.6] max-w-[520px] mb-6 sm:mb-7">
              {copy.subtitle}
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
              <Link
                to="/auth/register"
                className="rounded-full bg-gradient-to-b from-[#0E854F] to-[#065A30] hover:from-[#0B7545] hover:to-[#054C28] text-white font-semibold text-[15px] px-7 py-3.5 min-h-[50px] shadow-landing-cta inline-flex items-center justify-center gap-2.5 transition-all"
              >
                <span>{copy.primaryCta}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.2]" />
              </Link>

              <a
                href="#how-it-works"
                className="rounded-full bg-white hover:bg-[#F3F8F4] text-[#252D31] font-semibold text-[15px] px-6 py-3.5 min-h-[50px] border border-[#CBD6CF] shadow-[0_2px_6px_rgba(20,45,32,0.04)] inline-flex items-center justify-center gap-2.5 transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full border-[1.75px] border-[#076E3C] flex items-center justify-center text-[#076E3C] shrink-0"
                >
                  <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 ml-0.5" fill="currentColor">
                    <path d="M2.5 1.8L10 6L2.5 10.2V1.8Z" />
                  </svg>
                </span>
                <span>{copy.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Layered Smartphone, Report, Stethoscope & Nepal Mountain Scene */}
          <div className="lg:col-span-6 w-full">
            <HeroVisualScene copy={copy} />
          </div>
        </div>
      </div>
    </section>
  );
};
