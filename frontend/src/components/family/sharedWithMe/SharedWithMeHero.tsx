// frontend/src/components/family/sharedWithMe/SharedWithMeHero.tsx
// MediVault AI — Screen 06: Recipient Workspace Hero Banner
// Displays folder icon, "Shared With Me" badge, and clean modern heading.

import React from 'react';
import { Folder, Users } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeHeroProps {
  t: TranslationDictionary;
}

export const SharedWithMeHero: React.FC<SharedWithMeHeroProps> = ({ t }) => {
  return (
    <div className="flex flex-col items-center text-center pt-2 pb-1 sm:pt-4 sm:pb-2">
      {/* Hero Icon with Folder and Sharing Glyph */}
      <div className="relative mb-3.5 inline-flex items-center justify-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
          <Folder className="w-8 h-8 sm:w-10 sm:h-10 text-white fill-white/20" strokeWidth={1.75} />
          <div className="absolute -bottom-1 -right-1 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-700 text-white flex items-center justify-center border-2 border-white shadow-xs">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={2.2} />
          </div>
        </div>
      </div>

      {/* Pill Badge */}
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100/80 text-brand-700 text-xs font-bold tracking-tight mb-2.5 border border-blue-200/60 shadow-2xs">
        {t.screen06Pill}
      </span>

      {/* Title */}
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy-950 tracking-tight max-w-2xl">
        {t.screen06Title}
      </h1>

      {/* Subtitle */}
      <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-lg leading-relaxed">
        {t.screen06Subtitle}
      </p>
    </div>
  );
};

