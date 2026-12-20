import React, { useEffect, useRef } from 'react';
import { X, RotateCcw, Check } from 'lucide-react';
import {
  VaultCategory,
  VaultFileType,
  VaultProcessingStatus,
  VaultSortOption,
  VaultFilterState,
} from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface FilterSortPanelProps {
  isOpen: boolean;
  onClose: () => void;
  language: DashboardLanguage;
  filters: VaultFilterState;
  onCategoryChange: (cat: VaultCategory) => void;
  onFileTypeChange: (type: VaultFileType) => void;
  onStatusChange: (status: VaultProcessingStatus | 'all') => void;
  onSortChange: (sort: VaultSortOption) => void;
  onDateRangeChange: (from: string, to: string) => void;
  onClearFilters: () => void;
}

export const FilterSortPanel: React.FC<FilterSortPanelProps> = ({
  isOpen,
  onClose,
  language,
  filters,
  onCategoryChange,
  onFileTypeChange,
  onStatusChange,
  onSortChange,
  onDateRangeChange,
  onClearFilters,
}) => {
  const t = TRANSLATIONS[language];
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fieldClasses =
    'w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] bg-[#FCFDFC] focus:bg-white focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15';

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] bg-[#16201B]/45 backdrop-blur-sm flex flex-col justify-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-panel-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative bg-white rounded-t-[24px] border-t border-[#DCE5DF] p-6 space-y-5 z-10 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#EFF4F1] pb-3">
          <h2 id="filter-panel-title" className="text-sm font-bold text-[#1E2629]">
            {t.filterPanelTitle}
          </h2>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-1.5 rounded-full text-[#7A8990] hover:text-[#1E2629] hover:bg-[#F2F6F3] min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="mob-cat" className="block text-xs font-medium text-[#2A3438] mb-1.5">
              {t.thCategory}
            </label>
            <select
              id="mob-cat"
              value={filters.category}
              onChange={(e) => onCategoryChange(e.target.value as VaultCategory)}
              className={fieldClasses}
            >
              <option value="all">{t.allCategories}</option>
              <option value="lab-reports">{t.catLabReports}</option>
              <option value="prescriptions">{t.catPrescriptions}</option>
              <option value="imaging-reports">{t.catImaging}</option>
              <option value="discharge-summaries">{t.catDischarge}</option>
              <option value="consultation-notes">{t.catConsultation}</option>
              <option value="other">{t.catOther}</option>
            </select>
          </div>

          <div>
            <label htmlFor="mob-file" className="block text-xs font-medium text-[#2A3438] mb-1.5">
              {t.fileType}
            </label>
            <select
              id="mob-file"
              value={filters.fileType}
              onChange={(e) => onFileTypeChange(e.target.value as VaultFileType)}
              className={fieldClasses}
            >
              <option value="all">{t.allFileTypes}</option>
              <option value="PDF">PDF</option>
              <option value="JPG">JPG / JPEG</option>
              <option value="PNG">PNG</option>
            </select>
          </div>

          <div>
            <label htmlFor="mob-status" className="block text-xs font-medium text-[#2A3438] mb-1.5">
              {t.thStatus}
            </label>
            <select
              id="mob-status"
              value={filters.status}
              onChange={(e) => onStatusChange(e.target.value as VaultProcessingStatus | 'all')}
              className={fieldClasses}
            >
              <option value="all">{t.allStatus}</option>
              <option value="uploaded">{t.statusUploaded}</option>
              <option value="pending-review">{t.statusPendingReview}</option>
              <option value="reviewed">{t.statusReviewed}</option>
              <option value="not-available">{t.statusNotAvailable}</option>
            </select>
          </div>

          <div>
            <label htmlFor="mob-sort" className="block text-xs font-medium text-[#2A3438] mb-1.5">
              Sort By
            </label>
            <select
              id="mob-sort"
              value={filters.sortBy}
              onChange={(e) => onSortChange(e.target.value as VaultSortOption)}
              className={fieldClasses}
            >
              <option value="newest">{t.sortNewest}</option>
              <option value="oldest">{t.sortOldest}</option>
              <option value="name-asc">{t.sortName}</option>
              <option value="recently-added">{t.sortRecentlyAdded}</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="mob-from" className="block text-xs font-medium text-[#2A3438] mb-1.5">
                {t.dateRangeFrom}
              </label>
              <input
                id="mob-from"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => onDateRangeChange(e.target.value, filters.dateTo)}
                className={fieldClasses}
              />
            </div>
            <div>
              <label htmlFor="mob-to" className="block text-xs font-medium text-[#2A3438] mb-1.5">
                {t.dateRangeTo}
              </label>
              <input
                id="mob-to"
                type="date"
                value={filters.dateTo}
                onChange={(e) => onDateRangeChange(filters.dateFrom, e.target.value)}
                className={fieldClasses}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EFF4F1]">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-4 h-11 rounded-full text-xs font-semibold text-[#53616A] hover:bg-[#F2F6F3]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.clearFilters}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 h-11 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26]"
          >
            <Check className="w-4 h-4" />
            <span>{t.applyFilters}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
