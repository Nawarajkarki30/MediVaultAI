import React from 'react';
import { Plus, X } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface VaultHeaderProps {
  language: DashboardLanguage;
  onUploadClick: () => void;
  isBannerDismissed: boolean;
  onDismissBanner: () => void;
}

export const VaultHeader: React.FC<VaultHeaderProps> = ({
  language,
  onUploadClick,
  isBannerDismissed,
  onDismissBanner,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="space-y-2">
      {/* Compact Single-Row Header (Matches v8 Dashboard — Zero Full-Width Green Brick on Mobile) */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[21px] sm:text-[25px] font-bold text-[#1E2629] tracking-[-0.02em] leading-tight truncate">
            {t.vaultTitle}
          </h1>
          <p className="hidden sm:block text-[13px] text-[#5C6B72] mt-0.5 leading-snug">
            <span>{t.vaultSubtitle}</span>
            <span className="text-[#B6C2BC] mx-2" aria-hidden="true">
              ·
            </span>
            <span className="text-[#075D30] font-medium">{t.privateOrganizedControl}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onUploadClick}
          aria-label={t.uploadDocumentBtn}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 h-9 sm:h-10 rounded-lg sm:rounded-xl bg-[#075D30] hover:bg-[#054A26] active:bg-[#043C1F] text-white font-semibold text-xs sm:text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]/50"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.3]" aria-hidden="true" />
          <span className="sm:hidden">{language === 'en' ? 'Upload' : 'अपलोड'}</span>
          <span className="hidden sm:inline">{t.uploadDocumentBtn}</span>
        </button>
      </div>

      {!isBannerDismissed && t.vaultDemoBanner && (
        <div className="flex items-center justify-between gap-3 border-l-2 border-[#077A45]/45 pl-3 py-0.5 text-[12px] text-[#637178]">
          <p className="leading-snug">{t.vaultDemoBanner}</p>
          <button
            type="button"
            onClick={onDismissBanner}
            aria-label="Dismiss notice"
            className="p-1 rounded-md text-[#85949B] hover:text-[#1D2427] hover:bg-[#ECEFE9] transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
