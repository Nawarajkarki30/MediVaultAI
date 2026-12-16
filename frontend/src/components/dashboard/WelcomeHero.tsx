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

  const displayName = user?.fullName || 'Suman';
  const firstName = displayName.split(' ')[0] || displayName;
  const greetingText = t[greetingKey];

  return (
    <section
      aria-label="Welcome Overview"
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-1"
    >
      {/* Left: Warm, Uncluttered 2-Line Personal Greeting */}
      <div className="text-left">
        <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#252D31] tracking-tight leading-tight">
          {greetingText}, {firstName}
        </h1>
        <p className="text-sm sm:text-[15px] text-[#53616A] mt-1 leading-relaxed">
          {t.heroSubtitle}
        </p>
      </div>

      {/* Right: Single Signature Homepage-Matched Pill CTA */}
      <button
        type="button"
        onClick={onUploadClick}
        className="self-start sm:self-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0E854F] to-[#065A30] hover:from-[#0B7545] hover:to-[#054C28] text-white font-semibold text-[13.5px] px-6 h-11 shadow-landing-cta transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#078353]/50"
      >
        <Plus className="w-4 h-4 stroke-[2.4]" aria-hidden="true" />
        <span>{t.uploadReportBtn}</span>
      </button>
    </section>
  );
};
