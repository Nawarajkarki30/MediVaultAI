import React from 'react';
import { Plus } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { useAuth } from '../../contexts/AuthContext';

interface WelcomeHeroProps {
  language: DashboardLanguage;
  greetingKey: 'greetingMorning' | 'greetingAfternoon' | 'greetingEvening';
  onUploadClick: () => void;
  onExploreVaultClick?: () => void;
}

export const WelcomeHero: React.FC<WelcomeHeroProps> = ({
  language,
  greetingKey,
  onUploadClick,
}) => {
  const { user } = useAuth();
  const t = TRANSLATIONS[language];

  const displayName = user?.fullName || 'Nawaraj';
  const firstName = displayName.split(' ')[0] || displayName;
  const greetingText = t[greetingKey];

  return (
    <section
      aria-label="Welcome Overview"
      className="flex items-end sm:items-center justify-between gap-4 pt-1"
    >
      <div className="text-left min-w-0">
        {/* Mobile: Relaxed 2-line greeting so narrow phones never crowd the CTA */}
        <p className="text-xs font-medium text-[#6A787F] sm:hidden">{greetingText}</p>
        <h1 className="text-[22px] sm:text-[26px] font-bold text-[#1E2629] tracking-[-0.02em] leading-tight truncate">
          <span className="hidden sm:inline">{greetingText}, </span>
          {firstName}
        </h1>
        <p className="hidden sm:block text-[13.5px] text-[#5C6B72] mt-0.5 leading-relaxed">
          {t.heroSubtitle}
        </p>
      </div>

      {/* Refined Proportion Upload CTA */}
      <button
        type="button"
        onClick={onUploadClick}
        aria-label={t.uploadReportBtn}
        className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl bg-[#075D30] hover:bg-[#054A26] active:bg-[#043C1F] text-white font-semibold text-xs sm:text-[13px] px-3 sm:px-4 h-9 sm:h-10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]/50"
      >
        <Plus className="w-3.5 h-3.5 stroke-[2.3]" aria-hidden="true" />
        <span className="sm:hidden">{language === 'en' ? 'Upload' : 'अपलोड'}</span>
        <span className="hidden sm:inline">{t.uploadReportBtn}</span>
      </button>
    </section>
  );
};
