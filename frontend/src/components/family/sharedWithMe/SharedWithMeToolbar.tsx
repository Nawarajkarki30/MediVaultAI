// frontend/src/components/family/sharedWithMe/SharedWithMeToolbar.tsx
// MediVault AI — Calm Search, Sort & Mobile Filter Toolbar

import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import { SharedDocumentsFilterState } from '../../../types/sharedWithMe';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeToolbarProps {
  totalCount: number;
  filters: SharedDocumentsFilterState;
  onFilterChange: (updater: (prev: SharedDocumentsFilterState) => SharedDocumentsFilterState) => void;
  onOpenMobileFilters: () => void;
  activeFiltersCount: number;
  t: TranslationDictionary;
}

export const SharedWithMeToolbar: React.FC<SharedWithMeToolbarProps> = ({
  totalCount,
  filters,
  onFilterChange,
  onOpenMobileFilters,
  activeFiltersCount,
  t,
}) => {
  const [localSearch, setLocalSearch] = useState(filters.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== filters.search) {
        onFilterChange((prev) => ({
          ...prev,
          search: localSearch,
          page: 1,
        }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, filters.search, onFilterChange]);

  useEffect(() => {
    setLocalSearch(filters.search);
  }, [filters.search]);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as 'newest' | 'oldest' | 'title' | 'expiry';
    const sortOrder = val === 'oldest' || val === 'title' || val === 'expiry' ? 'asc' : 'desc';
    onFilterChange((prev) => ({
      ...prev,
      sortBy: val,
      sortOrder,
      page: 1,
    }));
  };

  const handleClearSearch = () => {
    setLocalSearch('');
    onFilterChange((prev) => ({
      ...prev,
      search: '',
      page: 1,
    }));
  };

  return (
    <div className="space-y-3 mb-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h2 className="text-[15px] sm:text-base font-bold text-[#1E2629] tracking-tight flex items-center gap-1.5">
          <span>{t.screen06DocumentsCount}</span>
          <span className="text-[#7B8990] font-semibold tabular-nums">({totalCount})</span>
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          {/* Search Box (Full-width row 1 on mobile, compact on desktop) */}
          <div className="relative w-full sm:w-60">
            <Search
              className="w-3.5 h-3.5 text-[#7B8990] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={t.screen06SearchPlaceholder}
              aria-label={t.screen06SearchPlaceholder}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-[#DCE2DC] bg-white text-xs text-[#1E2629] placeholder:text-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] min-h-[40px] transition-all"
            />
            {localSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7B8990] hover:text-[#1E2629] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Balanced Row 2 on Mobile: Filters + Sort side-by-side */}
          <div className="flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={onOpenMobileFilters}
              aria-label="Open filter options"
              className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE2DC] bg-white text-xs font-semibold text-[#1E2629] hover:bg-[#FAF9F5] min-h-[40px] transition-colors shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
              <span>{t.screen06MobileFilterBtn}</span>
              {activeFiltersCount > 0 && (
                <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#075D30] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <div className="relative flex-1 sm:flex-none shrink-0">
              <select
                value={filters.sortBy}
                onChange={handleSortChange}
                aria-label="Sort documents"
                className="w-full sm:w-auto appearance-none pl-3 pr-8 py-2 rounded-xl border border-[#DCE2DC] bg-white text-xs font-medium text-[#1E2629] hover:bg-[#FAF9F5] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] min-h-[40px] cursor-pointer transition-colors"
              >
                <option value="newest">
                  {t.screen06SortBy} {t.screen06SortNewest}
                </option>
                <option value="oldest">
                  {t.screen06SortBy} {t.screen06SortOldest}
                </option>
                <option value="title">
                  {t.screen06SortBy} {t.screen06SortTitle}
                </option>
                <option value="expiry">
                  {t.screen06SortBy} {t.screen06SortExpiry}
                </option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#7B8990] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
