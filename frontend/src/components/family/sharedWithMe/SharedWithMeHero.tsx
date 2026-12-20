// frontend/src/components/family/sharedWithMe/SharedWithMeHero.tsx
// MediVault AI — Compact Left-Aligned App Header (Saves ~150px on Mobile)

import React from 'react';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeHeroProps {
  t: TranslationDictionary;
}

export const SharedWithMeHero: React.FC<SharedWithMeHeroProps> = ({ t }) => {
  return (
    <div className="pt-0.5 space-y-1.5">
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EEF5F0] text-[#075D30] text-[11px] font-semibold tracking-tight">
        {t.screen06Pill}
      </span>

      <h1 className="text-[22px] sm:text-[26px] font-bold text-[#1E2629] tracking-tight leading-tight">
        {t.screen06Title}
      </h1>

      <p className="text-xs sm:text-sm text-[#64737A] leading-snug max-w-xl">
        {t.screen06Subtitle}
      </p>
    </div>
  );
};
