// frontend/src/components/family/sharedWithMe/SharedWithMeEmptyState.tsx
// MediVault AI — Screen 06: Honest Empty & Filter Mismatch States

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
        className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 text-center max-w-lg mx-auto shadow-2xs my-6 space-y-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
          <SearchX className="w-7 h-7 text-slate-400" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-navy-950">
            {t.screen06NoResultsTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            {t.screen06NoResultsDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-brand-700 hover:bg-blue-100 font-semibold text-xs transition-colors min-h-[40px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.screen06ClearFilters}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="shared-with-me-true-empty"
      className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 text-center max-w-lg mx-auto shadow-2xs my-6 space-y-4"
    >
      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-600 mx-auto">
        <FolderSearch className="w-7 h-7 text-brand-600" />
      </div>
      <div>
        <h3 className="text-base sm:text-lg font-bold text-navy-950">
          {t.screen06EmptyTitle}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
          {t.screen06EmptyDesc}
        </p>
      </div>
    </div>
  );
};

