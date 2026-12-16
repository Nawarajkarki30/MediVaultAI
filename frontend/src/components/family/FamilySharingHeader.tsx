// frontend/src/components/family/FamilySharingHeader.tsx
// MediVault AI — Screen 03: Page Header Card Component
// Matches the revised approved wireframe with icon box, title, subtitle, and primary "+ Share Documents" CTA.

import React from 'react';
import { Users, Plus, Sparkles } from 'lucide-react';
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

  return (
    <div className="space-y-3">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-slate-500 font-medium"
      >
        <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
        <span className="text-slate-700 font-semibold">{t.familySharingHeading}</span>
      </nav>

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-[#2563EB] shrink-0 shadow-2xs">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight">
              {t.familySharingHeading}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {t.familySharingPageSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onShareClick}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[44px] shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.shareDocumentsBtn}</span>
        </button>
      </div>
    </div>
  );
};
