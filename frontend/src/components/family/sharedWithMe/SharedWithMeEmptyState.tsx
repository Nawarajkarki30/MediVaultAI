// frontend/src/components/family/sharedWithMe/SharedWithMeEmptyState.tsx
// MediVault AI — Calm Stationery Empty & Filter Mismatch States

import React from 'react';
import { FolderSearch, SearchX, RotateCcw } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeEmptyStateProps {
  isFilterMismatch: boolean;
  onClearFilters: () => void;
  t: TranslationDictionary;
}

export const SharedWithMeEmptyState: React.FC<SharedWithMeEmptyStateProps> = ({
  isFilterMismatch,
  onClearFilters,
  t,
}) => {
  if (isFilterMismatch) {
    return (
      <div
        data-testid="shared-with-me-filter-mismatch"
        className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2"
      >
        <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-8 sm:p-10 text-center space-y-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#F4F5F0] border border-[#E0E5DF] flex items-center justify-center text-[#64737A] mx-auto">
            <SearchX className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#1E2629]">
              {t.screen06NoResultsTitle}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#64737A] mt-1 max-w-sm mx-auto">
              {t.screen06NoResultsDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EEF5F0] text-[#075D30] hover:bg-[#E1EFE6] font-semibold text-xs transition-colors min-h-[40px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.screen06ClearFilters}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="shared-with-me-true-empty"
      className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2"
    >
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-8 sm:p-10 text-center space-y-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#EEF5F0] border border-[#CFE2D5] flex items-center justify-center text-[#075D30] mx-auto">
          <FolderSearch className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#1E2629]">
            {t.screen06EmptyTitle}
          </h3>
          <p className="text-xs sm:text-[13px] text-[#64737A] mt-1 max-w-sm mx-auto leading-relaxed">
            {t.screen06EmptyDesc}
          </p>
        </div>
      </div>
    </div>
  );
};
