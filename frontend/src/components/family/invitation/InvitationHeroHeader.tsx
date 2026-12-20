// frontend/src/components/family/invitation/InvitationHeroHeader.tsx
// MediVault AI — Refined Zero-PHI Header for Family Invitation Gateway

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationHeroHeaderProps {
  t: TranslationDictionary;
}

export const InvitationHeroHeader: React.FC<InvitationHeroHeaderProps> = ({ t }) => {
  return (
    <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 px-2">
      <div className="w-11 h-11 rounded-2xl bg-[#EEF5F0] border border-[#CFE2D5] flex items-center justify-center text-[#075D30] mx-auto mb-3.5">
        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
      </div>

      <h1 className="text-[22px] sm:text-[28px] font-bold text-[#1E2629] tracking-tight leading-tight mb-2">
        {t.screen05HeroTitle}
      </h1>

      <p className="text-xs sm:text-sm text-[#64737A] leading-relaxed max-w-lg mx-auto">
        {t.screen05HeroSubtitle}
      </p>
    </div>
  );
};
