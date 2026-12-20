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
      className="relative pt-1 pb-4 sm:pt-4 sm:pb-6 lg:pt-2 lg:pb-4 overflow-hidden"
      aria-label="MediVault AI Hero"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-8 lg:gap-4 items-center">
          {/* Left Column: Quiet Eyebrow, Editorial Headline, Supporting Copy, Matte CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start text-left z-20">
            {/* Calm Unboxed Editorial Eyebrow (Zero Puffy SaaS Pill Clutter) */}
            <p className="inline-flex items-center gap-1.5 text-[#075D30] text-[12px] sm:text-[13px] font-semibold tracking-[0.01em] mb-2.5 sm:mb-3.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#076E3C] stroke-[2.2] shrink-0" />
              <span>{copy.badge}</span>
            </p>

            {/* Crisp 3-Line Display Headline (Zero AI-Cliché Squiggly Underline) */}
            <h1 className="text-[2.05rem] [[lang=ne]_&]:text-[1.92rem] sm:text-[2.9rem] sm:[[lang=ne]_&]:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.55rem] font-extrabold text-[#1E2629] tracking-[-0.028em] leading-[1.08] [[lang=ne]_&]:leading-[1.32] mb-3.5 sm:mb-4.5">
              <span className="block">{copy.headlineLine1}</span>
              <span className="block">{copy.headlineLine2}</span>
              <span className="block text-[#075D30] mt-0.5">
                <span>{copy.headlineAccentWord}</span> <span>{copy.headlineAccentRest}</span>
              </span>
            </h1>

            {/* Supporting Paragraph */}
            <p className="text-[14.5px] sm:text-[16.5px] text-[#53616A] leading-[1.58] max-w-[500px] mb-4 sm:mb-6">
              {copy.subtitle}
            </p>

            {/* Primary Tactile Matte CTA + Restrained Secondary Link (Compact Mobile Ergonomics) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3.5 w-full sm:w-auto">
              <Link
                to="/auth/register"
                className="rounded-xl sm:rounded-full bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-[14.5px] sm:text-[15px] px-7 h-[46px] sm:h-[48px] shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] inline-flex items-center justify-center gap-2 transition-all"
              >
                <span>{copy.primaryCta}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.2]" />
              </Link>

              <a
                href="#how-it-works"
                className="rounded-xl sm:rounded-full bg-transparent sm:bg-white hover:bg-[#EFF3EF] sm:hover:bg-[#F3F7F4] text-[#252D31] font-semibold text-[14px] sm:text-[14.5px] px-5 h-[40px] sm:h-[48px] border border-transparent sm:border-[#D4DDD7] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full border-[1.7px] border-[#075D30] flex items-center justify-center text-[#075D30] shrink-0"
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
