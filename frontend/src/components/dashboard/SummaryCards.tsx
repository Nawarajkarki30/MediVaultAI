import React from 'react';
import { FileText, Users, FileSearch } from 'lucide-react';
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

  const cards = [
    {
      id: 'reports',
      title: t.cardReportsTitle,
      value: stats.totalReports,
      icon: FileText,
      onClick: onReportsCardClick,
    },
    {
      id: 'family',
      title: t.cardFamilyTitle,
      value: stats.familyMembersCount,
      icon: Users,
      onClick: onFamilyCardClick,
    },
    {
      id: 'ai',
      title: t.cardAITitle,
      value: stats.aiExplanationsCount,
      icon: FileSearch,
      onClick: onAICardClick,
    },
  ];

  return (
    <section aria-label="Health Summary Metrics">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={card.onClick}
              className="group bg-white rounded-[18px] p-5 border border-[#E7EDE9] shadow-landing-card hover:shadow-landing-card-hover hover:border-[#CFE2D5] transition-all duration-200 flex items-center gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40"
            >
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-[14px] bg-[#EFF7F1] border border-[#DFEFE3] group-hover:bg-[#E6F4EB] transition-colors flex items-center justify-center text-[#077A45] shrink-0"
              >
                <Icon className="w-5 h-5 stroke-[1.9]" />
              </div>

              <div className="min-w-0">
                <span className="text-[26px] leading-none font-extrabold text-[#252D31] tabular-nums tracking-tight block">
                  {card.value}
                </span>
                <span className="text-[13px] font-medium text-[#53616A] group-hover:text-[#075D30] transition-colors block mt-1.5 truncate">
                  {card.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
