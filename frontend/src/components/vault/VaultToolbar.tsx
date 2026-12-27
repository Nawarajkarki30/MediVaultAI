import React from 'react';
import { Search, SlidersHorizontal, LayoutGrid, List, RotateCcw, X } from 'lucide-react';
import {
  VaultCategory,
  VaultFileType,
  VaultProcessingStatus,
  VaultSortOption,
  VaultViewMode,
  VaultFilterState,
} from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface VaultToolbarProps {
  language: DashboardLanguage;
  filters: VaultFilterState;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: VaultCategory) => void;
  onFileTypeChange: (type: VaultFileType) => void;
  onStatusChange: (status: VaultProcessingStatus | 'all') => void;
  onSortChange: (sort: VaultSortOption) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
  categoryCounts: Record<VaultCategory, number>;
  viewMode: VaultViewMode;
  onViewModeChange: (mode: VaultViewMode) => void;
  onOpenMobileFilters: () => void;
}

export const VaultToolbar: React.FC<VaultToolbarProps> = ({
  language,
  filters,
  onSearchChange,
  onCategoryChange,
  onFileTypeChange,
  onStatusChange,
  onSortChange,
  onClearFilters,
  isFiltered,
  categoryCounts,
  viewMode,
  onViewModeChange,
  onOpenMobileFilters,
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const categoryTabs: {
    id: VaultCategory;
    fullLabel: string;
    shortLabel: string;
    count: number;
  }[] = [
    { id: 'all', fullLabel: t.filterAll, shortLabel: t.filterAll, count: categoryCounts.all },
    {
      id: 'lab-reports',
      fullLabel: t.catLabReports,
      shortLabel: isEn ? 'Lab Reports' : t.catLabReports,
      count: categoryCounts['lab-reports'],
    },
    {
      id: 'prescriptions',
      fullLabel: t.catPrescriptions,
      shortLabel: t.catPrescriptions,
      count: categoryCounts.prescriptions,
    },
    {
      id: 'imaging-reports',
      fullLabel: t.catImaging,
      shortLabel: isEn ? 'Imaging' : t.catImaging,
      count: categoryCounts['imaging-reports'],
    },
    {
      id: 'discharge-summaries',
      fullLabel: t.catDischarge,
      shortLabel: isEn ? 'Discharge' : t.catDischarge,
      count: categoryCounts['discharge-summaries'],
    },
    {
      id: 'consultation-notes',
      fullLabel: t.catConsultation,
      shortLabel: isEn ? 'Consultations' : t.catConsultation,
      count: categoryCounts['consultation-notes'],
    },
    {
      id: 'other',
      fullLabel: t.catOther,
      shortLabel: isEn ? 'Other' : t.catOther,
      count: categoryCounts.other,
    },
  ];

  const ghostSelectClasses =
    "pl-2.5 pr-7 h-9 rounded-lg bg-transparent hover:bg-[#EFEFE9] border border-transparent hover:border-[#DFE4DE] text-xs font-medium text-[#4C5B61] focus:bg-white focus:outline-none focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2213%22%20height%3D%2213%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:13px_13px] bg-[right_8px_center] bg-no-repeat";

  const searchPlaceholder = isEn
    ? 'Search test or clinic...'
    : 'परीक्षण वा क्लिनिक खोज्नुहोस्...';

  return (
    <div className="space-y-3">
      {/* 1. Primary Find-Anything Row (ONE Single Compact Row on Mobile & Desktop) */}
      <div className="flex items-center justify-between gap-2">
        {/* Human-Friendly Search Input */}
        <div className="relative flex-1 md:max-w-sm">
          <Search
            className="w-4 h-4 text-[#7C8A90] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search documents in Health Vault"
            className="w-full pl-9 pr-8 h-9 sm:h-10 rounded-xl bg-white border border-[#E2E6E1] text-[13px] text-[#1E2629] placeholder:text-[#849298] focus:outline-none focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 transition-colors"
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={isEn ? 'Clear search' : 'खोजी हटाउनुहोस्'}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-[#6C7A80] hover:text-[#1E2629] hover:bg-[#F1F3EF] flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Mobile Compact Filter Icon + List/Grid Toggle (Saves an Entire Vertical Row!) */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileFilters}
            aria-label={t.filterPanelTitle}
            className={`relative h-9 px-2.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
              isFiltered
                ? 'bg-[#EBF4EE] border-[#CBE0D2] text-[#075D30]'
                : 'bg-white border-[#E2E6E1] text-[#39464C] hover:bg-[#F5F7F4]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden min-[430px]:inline">
              {isEn ? 'Filter' : 'फिल्टर'}
            </span>
            {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-[#075D30]" />}
          </button>

          <div className="flex items-center bg-[#EFEFE9] p-0.5 rounded-xl border border-[#E2E6E1] h-9">
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`px-2 h-full rounded-[9px] flex items-center justify-center transition-all ${
                viewMode === 'list' ? 'bg-white text-[#1E2629] shadow-sm' : 'text-[#6D7C83]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`px-2 h-full rounded-[9px] flex items-center justify-center transition-all ${
                viewMode === 'grid' ? 'bg-white text-[#1E2629] shadow-sm' : 'text-[#6D7C83]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Desktop Quiet Secondary Filter Controls */}
        <div className="hidden md:flex items-center gap-1 shrink-0">
          <select
            value={filters.fileType}
            onChange={(e) => onFileTypeChange(e.target.value as VaultFileType)}
            aria-label={t.allFileTypes}
            className={ghostSelectClasses}
          >
            <option value="all">{t.allFileTypes}</option>
            <option value="PDF">PDF</option>
            <option value="JPG">JPG / JPEG</option>
            <option value="PNG">PNG</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => onStatusChange(e.target.value as VaultProcessingStatus | 'all')}
            aria-label={t.allStatus}
            className={ghostSelectClasses}
          >
            <option value="all">{t.allStatus}</option>
            <option value="uploaded">{t.statusUploaded}</option>
            <option value="pending-review">{t.statusPendingReview}</option>
            <option value="reviewed">{t.statusReviewed}</option>
            <option value="not-available">{t.statusNotAvailable}</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => onSortChange(e.target.value as VaultSortOption)}
            aria-label="Sort options"
            className={ghostSelectClasses}
          >
            <option value="newest">{t.sortNewest}</option>
            <option value="oldest">{t.sortOldest}</option>
            <option value="name-asc">{t.sortName}</option>
            <option value="recently-added">{t.sortRecentlyAdded}</option>
          </select>

          <div className="w-px h-4 bg-[#E2E6E1] mx-1" aria-hidden="true" />

          <div className="flex items-center bg-[#EFEFE9] p-0.5 rounded-xl border border-[#E2E6E1]">
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              title={t.viewList}
              className={`p-1.5 rounded-[9px] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 ${
                viewMode === 'list'
                  ? 'bg-white text-[#1E2629] shadow-sm'
                  : 'text-[#6D7C83] hover:text-[#1E2629]'
              }`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              title={t.viewGrid}
              className={`p-1.5 rounded-[9px] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 ${
                viewMode === 'grid'
                  ? 'bg-white text-[#1E2629] shadow-sm'
                  : 'text-[#6D7C83] hover:text-[#1E2629]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Friendly Category Filter Tabs (With Clean Mobile Right-Edge Scroll Fade) */}
      <div className="relative border-b border-[#E5E9E4] flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar -mb-px pr-10 sm:pr-0">
          {categoryTabs.map((tab) => {
            const isActive = filters.category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-label={`${tab.fullLabel} ${tab.count}`}
                onClick={() => onCategoryChange(tab.id)}
                className={`relative pb-2.5 pt-0.5 text-xs sm:text-[13px] transition-colors shrink-0 flex items-center gap-1.5 whitespace-nowrap focus:outline-none focus-visible:text-[#075D30] ${
                  isActive
                    ? 'text-[#1E2629] font-semibold'
                    : 'text-[#64737A] hover:text-[#1E2629] font-medium'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.fullLabel}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? 'text-[#075D30] font-semibold' : 'text-[#95A29B]'
                  }`}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#075D30] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Soft Right-Edge Scroll Fade on Mobile */}
        {!isFiltered && (
          <div
            aria-hidden="true"
            className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-0.5 w-8 bg-gradient-to-l from-[#FAF9F5] via-[#FAF9F5]/85 to-transparent"
          />
        )}

        {isFiltered && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 text-xs text-[#075D30] hover:underline font-medium pb-2 shrink-0"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">{t.clearFilters}</span>
          </button>
        )}
      </div>
    </div>
  );
};
