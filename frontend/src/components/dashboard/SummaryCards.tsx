import React from 'react';
import { DashboardStats, DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SummaryCardsProps {
  stats: DashboardStats;
  language: DashboardLanguage;
  onReportsCardClick: () => void;
  onFamilyCardClick: () => void;
  onAICardClick: () => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  stats,
  language,
  onReportsCardClick,
  onFamilyCardClick,
  onAICardClick,
}) => {
  const t = TRANSLATIONS[language];

  const metrics = [
    {
      id: 'reports',
      title: t.cardReportsTitle,
      shortTitle: language === 'en' ? 'Reports' : 'रिपोर्टहरू',
      value: stats.totalReports,
      onClick: onReportsCardClick,
    },
    {
      id: 'family',
      title: t.cardFamilyTitle,
      shortTitle: language === 'en' ? 'Shared' : 'साझेदारी',
      value: stats.familyMembersCount,
      onClick: onFamilyCardClick,
    },
    {
      id: 'ai',
      title: t.cardAITitle,
      shortTitle: language === 'en' ? 'AI Summaries' : 'AI व्याख्या',
      value: stats.aiExplanationsCount,
      onClick: onAICardClick,
    },
  ];

  return (
    <section aria-label="Health Summary Metrics">
      {/* Quiet Single-Hairline Overview Strip (No Heavy Bezel — Keeps Primary Focus on Recent Reports) */}
      <div className="bg-white rounded-2xl border border-[#E5E9E4] divide-x divide-[#EEF1EC] grid grid-cols-3 overflow-hidden">
        {metrics.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className="group px-3.5 py-2.5 sm:px-5 sm:py-3.5 text-left hover:bg-[#FAFBF9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#075D30]/35 min-w-0"
          >
            <span className="text-[18px] sm:text-[22px] leading-none font-bold text-[#1E2629] tabular-nums tracking-tight block">
              {item.value}
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-[#64737A] group-hover:text-[#075D30] transition-colors block mt-1 truncate">
              <span className="sm:hidden">{item.shortTitle}</span>
              <span className="hidden sm:inline">{item.title}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
