import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { KeyBenefits } from '../components/landing/KeyBenefits';
import { SecurityStrip } from '../components/landing/SecurityStrip';
import { HowItWorks } from '../components/landing/HowItWorks';
import { FamilyAndCaregivers } from '../components/landing/FamilyAndCaregivers';
import { AboutSection } from '../components/landing/AboutSection';
import { CtaSection } from '../components/landing/CtaSection';
import { Footer } from '../components/layout/Footer';
import { PolicyModal } from '../components/auth/PolicyModal';
import {
  LANDING_TRANSLATIONS,
  LandingLanguage,
} from '../data/landingTranslations';

const LANDING_LANG_STORAGE_KEY = 'medivault_landing_lang';

export const HomePage: React.FC = () => {
  const [language, setLanguage] = useState<LandingLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const saved = window.localStorage.getItem(LANDING_LANG_STORAGE_KEY);
      return saved === 'ne' ? 'ne' : 'en';
    } catch {
      return 'en';
    }
  });
  const [activePolicyModal, setActivePolicyModal] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANDING_LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [language]);

  const copy = LANDING_TRANSLATIONS[language];

  return (
    <div
      lang={language === 'ne' ? 'ne' : 'en'}
      className="landing-theme min-h-screen flex flex-col bg-[#FAF9F5] text-[#1E2629] antialiased selection:bg-[#078353]/15 selection:text-[#075D30]"
    >
      {/* Keyboard-Only Skip to Main Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-[#075D30] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-md"
      >
        {copy.skipToContent}
      </a>

      {/* Sticky Navigation Header */}
      <Navbar
        variant="landing"
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Main Public Landing Content */}
      <main id="main-content" className="flex-grow">
        {/* Hero Section: Headline + Layered Phone, Report, Stethoscope & Nepal Scenery */}
        <HeroSection copy={copy.hero} />

        {/* 4 Evenly Spaced Horizontal Feature Cards (Only Icon-Card Grid on Page) */}
        <KeyBenefits cards={copy.featureCards} />

        {/* Light-Green Security Assurance Strip */}
        <SecurityStrip security={copy.securityStrip} />

        {/* How MediVault AI Works (Open Editorial Columns + Calm Clinical Lab Reading Sheet) */}
        <HowItWorks copy={copy.howItWorks} language={language} />

        {/* Granular Family Sharing Sheet + Quiet Ruled Roadmap Note */}
        <FamilyAndCaregivers copy={copy.familiesAndRoadmap} />

        {/* Editorial About Story + Hairline Common Questions */}
        <AboutSection copy={copy.about} />

        {/* Final Call to Action Banner */}
        <CtaSection copy={copy.cta} />
      </main>

      {/* Quiet Typographic Site Footer */}
      <Footer
        copy={copy.footer}
        navCopy={copy.nav}
        onOpenPolicy={setActivePolicyModal}
      />

      {/* Accessible Privacy Policy & Terms of Service Modal */}
      {activePolicyModal && (
        <PolicyModal
          isOpen={true}
          type={activePolicyModal}
          onClose={() => setActivePolicyModal(null)}
        />
      )}
    </div>
  );
};
