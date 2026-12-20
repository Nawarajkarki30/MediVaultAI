import React from 'react';
import { Inbox, RotateCcw } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface VaultEmptyStateProps {
  language: DashboardLanguage;
  onResetFilters: () => void;
  onResetAllDocs?: () => void;
  isAllCleared?: boolean;
}

export const VaultEmptyState: React.FC<VaultEmptyStateProps> = ({
  language,
  onResetFilters,
  onResetAllDocs,
  isAllCleared = false,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="bg-white rounded-2xl border border-[#E4ECE7] p-10 sm:p-12 text-center space-y-4">
      <div className="w-12 h-12 mx-auto rounded-full bg-[#F3F7F4] text-[#076839] flex items-center justify-center border border-[#E0EAE3]">
        <Inbox className="w-5 h-5" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm sm:text-base font-semibold text-[#1E2629]">{t.noVaultDocsFound}</h3>
        <p className="text-xs text-[#64737B] max-w-sm mx-auto leading-relaxed">
          {t.noVaultDocsDesc}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-xs font-semibold text-[#075D30] bg-[#EAF5EC] hover:bg-[#DCF0E0] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.resetVaultFilters}</span>
        </button>

        {isAllCleared && onResetAllDocs && (
          <button
            type="button"
            onClick={onResetAllDocs}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
          >
            <span>Restore Records</span>
          </button>
        )}
      </div>
    </div>
  );
};
