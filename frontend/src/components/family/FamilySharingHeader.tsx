// frontend/src/components/family/FamilySharingHeader.tsx
// MediVault AI — Patient Family Sharing Compact App Header

import React from 'react';
import { Plus } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface FamilySharingHeaderProps {
  language: DashboardLanguage;
  onShareClick: () => void;
}

export const FamilySharingHeader: React.FC<FamilySharingHeaderProps> = ({
  language,
  onShareClick,
}) => {
  const t = TRANSLATIONS[language];
  const mobileCta = language === 'ne' ? 'साझा गर्नुहोस्' : 'Share';

  return (
    <header className="flex items-start sm:items-center justify-between gap-3 pt-0.5">
      <div className="min-w-0">
        <h1 className="text-[22px] sm:text-[26px] font-bold text-[#1E2629] tracking-tight leading-tight">
          {t.familySharingHeading}
        </h1>
        <p className="text-xs sm:text-sm text-[#64737A] mt-1 leading-snug max-w-xl">
          {t.familySharingPageSubtitle}
        </p>
      </div>

      <button
        type="button"
        onClick={onShareClick}
        aria-label={t.shareDocumentsBtn}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4.5 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] active:bg-[#043D1F] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35 min-h-[44px] shrink-0 cursor-pointer"
      >
        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{t.shareDocumentsBtn}</span>
        <span className="sm:hidden">{mobileCta}</span>
      </button>
    </header>
  );
};
