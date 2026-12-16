// frontend/src/components/family/invitation/InvitationHeroHeader.tsx
// MediVault AI — Hero Envelope Header for Screen 05 (Zero-PHI Pre-Auth Presentation)

import React from 'react';
import { Mail, Shield, Check } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationHeroHeaderProps {
  t: TranslationDictionary;
}

export const InvitationHeroHeader: React.FC<InvitationHeroHeaderProps> = ({ t }) => {
  return (
    <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 px-4">
      {/* Illustrated Envelope Badge */}
      <div className="relative inline-block mb-5">
        <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-2xl bg-gradient-to-b from-blue-50 to-blue-100 border border-blue-200/80 shadow-xs flex items-center justify-center relative">
          {/* Envelope Body */}
          <Mail className="w-8 h-8 sm:w-10 sm:h-10 text-brand-500" strokeWidth={1.75} />

          {/* Central Blue Shield */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white shadow-xs flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-600 fill-brand-100" />
            </div>
          </div>
        </div>

        {/* Emerald Checkmark Badge */}
        <div
          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white shadow-xs"
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        </div>
      </div>

      {/* Main Heading */}
      <h1 className="text-2xl sm:text-3xl lg:text-3xl font-extrabold text-navy-950 tracking-tight mb-2.5">
        {t.screen05HeroTitle}
      </h1>

      {/* Neutral Pre-Auth Subtitle */}
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">
        {t.screen05HeroSubtitle}
      </p>
    </div>
  );
};

