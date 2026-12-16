// frontend/src/components/family/sharedWithMe/SharedWithMeToolbar.tsx
// MediVault AI — Screen 06: Search & Sort Toolbar with Mobile Filter Trigger
// Renders document count, debounced search, sort dropdown, and mobile filter trigger.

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

  // Debounce search input by 300ms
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

  // Sync external filter changes to local state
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
    <div className="space-y-3 mb-4">
      {/* Top Bar: Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Count Heading */}
        <h2 className="text-lg sm:text-xl font-extrabold text-navy-950 tracking-tight flex items-center gap-2">
          <span>{t.screen06DocumentsCount}</span>
          <span className="text-slate-400 font-bold">({totalCount})</span>
        </h2>

        {/* Controls: Search, Sort, Mobile Filter */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={onOpenMobileFilters}
            aria-label="Open filter options"
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px] shadow-2xs transition-colors shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-600" />
            <span>{t.screen06MobileFilterBtn}</span>
            {activeFiltersCount > 0 && (
              <span className="ml-1 w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {/* Search Box */}
          <div className="relative flex-1 sm:w-64 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={t.screen06SearchPlaceholder}
              aria-label={t.screen06SearchPlaceholder}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 min-h-[40px] transition-colors"
            />
            {localSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative shrink-0">
            <select
              value={filters.sortBy}
              onChange={handleSortChange}
              aria-label="Sort documents"
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[40px] cursor-pointer shadow-2xs transition-colors"
            >
              <option value="newest">{t.screen06SortBy} {t.screen06SortNewest}</option>
              <option value="oldest">{t.screen06SortBy} {t.screen06SortOldest}</option>
              <option value="title">{t.screen06SortBy} {t.screen06SortTitle}</option>
              <option value="expiry">{t.screen06SortBy} {t.screen06SortExpiry}</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};

