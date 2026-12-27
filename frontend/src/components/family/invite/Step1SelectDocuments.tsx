// frontend/src/components/family/invite/Step1SelectDocuments.tsx
// MediVault AI — Step 1: Select Documents Inside Double-Bezel Sheet

import React, { useMemo } from 'react';
import {
  Search,
  X,
  FlaskConical,
  ImageIcon,
  Pill,
  FileText,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  SharableDocument,
  DocumentCategoryFilter,
} from '../../../types/familySharingInvite';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface Step1SelectDocumentsProps {
  documents: SharableDocument[];
  selectedDocumentIds: string[];
  onToggleDocument: (id: string) => void;
  onClearSelection: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: DocumentCategoryFilter;
  onCategoryChange: (cat: DocumentCategoryFilter) => void;
  isLoading?: boolean;
  error?: string | null;
  language: DashboardLanguage;
}

export const Step1SelectDocuments: React.FC<Step1SelectDocumentsProps> = ({
  documents,
  selectedDocumentIds,
  onToggleDocument,
  onClearSelection,
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  isLoading = false,
  error = null,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return language === 'ne' ? 'हालै' : 'Recent';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const normalizeCategory = (raw: string): Exclude<DocumentCategoryFilter, 'ALL'> => {
    switch (raw) {
      case 'LAB_REPORT':
      case 'LABORATORY_REPORT':
        return 'LAB_REPORT';
      case 'IMAGING':
      case 'IMAGING_REPORT':
        return 'IMAGING';
      case 'PRESCRIPTION':
        return 'PRESCRIPTION';
      default:
        return 'OTHER';
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<DocumentCategoryFilter, number> = {
      ALL: documents.length,
      LAB_REPORT: 0,
      IMAGING: 0,
      PRESCRIPTION: 0,
      OTHER: 0,
    };
    documents.forEach((doc) => {
      const normalized = normalizeCategory(doc.category);
      counts[normalized]++;
    });
    return counts;
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (activeCategory !== 'ALL' && normalizeCategory(doc.category) !== activeCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const titleMatch = doc.title.toLowerCase().includes(q);
        const notesMatch = doc.notes?.toLowerCase().includes(q) || false;
        const filenameMatch = doc.originalFileName.toLowerCase().includes(q);
        if (!titleMatch && !notesMatch && !filenameMatch) {
          return false;
        }
      }
      return true;
    });
  }, [documents, activeCategory, searchQuery]);

  const getCategoryIcon = (category: string) => {
    switch (normalizeCategory(category)) {
      case 'LAB_REPORT':
        return <FlaskConical className="w-4 h-4 text-[#075D30]" aria-hidden="true" />;
      case 'IMAGING':
        return <ImageIcon className="w-4 h-4 text-[#4C5A61]" aria-hidden="true" />;
      case 'PRESCRIPTION':
        return <Pill className="w-4 h-4 text-[#075D30]" aria-hidden="true" />;
      default:
        return <FileText className="w-4 h-4 text-[#64737A]" aria-hidden="true" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (normalizeCategory(category)) {
      case 'LAB_REPORT':
        return t.wizardFilterLab;
      case 'IMAGING':
        return t.wizardFilterImaging;
      case 'PRESCRIPTION':
        return t.wizardFilterPrescription;
      default:
        return t.wizardFilterOther;
    }
  };

  const filters: Array<{
    id: DocumentCategoryFilter;
    label: string;
    count: number;
  }> = [
    { id: 'ALL', label: t.wizardFilterAll, count: categoryCounts.ALL },
    { id: 'LAB_REPORT', label: t.wizardFilterLab, count: categoryCounts.LAB_REPORT },
    { id: 'IMAGING', label: t.wizardFilterImaging, count: categoryCounts.IMAGING },
    { id: 'PRESCRIPTION', label: t.wizardFilterPrescription, count: categoryCounts.PRESCRIPTION },
    { id: 'OTHER', label: t.wizardFilterOther, count: categoryCounts.OTHER },
  ];

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Step Heading (Hidden visually on mobile since top progress bar already labels Step 1 of 4 · Select Documents) */}
        <div>
          <h2 className="sr-only sm:not-sr-only text-[16px] sm:text-lg font-bold text-[#1E2629] tracking-tight">
            {t.wizardStep1Heading}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#64737A] sm:mt-0.5 leading-snug">
            {t.wizardStep1Desc}
          </p>
        </div>

        {/* Search + Filter Controls */}
        <div className="space-y-2.5">
          <div className="relative">
            <label htmlFor="wizard-doc-search" className="sr-only">
              {t.wizardSearchPlaceholder}
            </label>
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B8990]"
              aria-hidden="true"
            />
            <input
              id="wizard-doc-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.wizardSearchPlaceholder}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] text-xs sm:text-sm text-[#1E2629] placeholder-[#7B8990] focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#7B8990] hover:text-[#1E2629] rounded-lg cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative">
            <div
              role="group"
              aria-label="Filter documents by category"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pr-6 sm:pr-0 no-scrollbar"
            >
              {filters.map((filter) => {
                const isActive = activeCategory === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onCategoryChange(filter.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] cursor-pointer ${
                      isActive
                        ? 'bg-[#075D30] text-white'
                        : 'bg-[#F4F5F0] text-[#4C5A61] hover:bg-[#EAECE6] border border-[#E5E9E4]/70'
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#E5E8E2] text-[#4C5A61]'
                      }`}
                    >
                      {filter.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-7 bg-gradient-to-l from-white to-transparent sm:hidden"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#F3D4D4] text-[#C23B3B] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Selectable Document Rows */}
        <div className="space-y-2 min-h-[180px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 text-[#64737A] gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#075D30]" />
              <p className="text-xs font-medium">
                {language === 'ne' ? 'कागजातहरू लोड हुँदैछन्...' : 'Loading your reports...'}
              </p>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-1">
              <FileText className="w-7 h-7 text-[#9BA7AD] mx-auto" />
              <p className="text-sm font-semibold text-[#1E2629]">
                {language === 'ne' ? 'कुनै कागजात फेला परेन' : 'No reports match your filter'}
              </p>
              <p className="text-xs text-[#64737A]">
                {language === 'ne'
                  ? 'खोजी शब्द वा वर्ग परिवर्तन गरेर पुन: प्रयास गर्नुहोस्।'
                  : 'Try clearing your search or switching category filters.'}
              </p>
            </div>
          ) : (
            filteredDocuments.map((doc) => {
              const isSelected = selectedDocumentIds.includes(doc.id);
              const inputId = `doc-checkbox-${doc.id}`;

              return (
                <label
                  key={doc.id}
                  htmlFor={inputId}
                  className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border transition-colors cursor-pointer select-none ${
                    isSelected
                      ? 'bg-[#F5FAF7] border-[#075D30] ring-1 ring-[#075D30]/15'
                      : 'bg-white border-[#E5E9E4] hover:border-[#CFD6D0] hover:bg-[#FAF9F5]/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex items-center justify-center w-5 h-5 shrink-0">
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleDocument(doc.id)}
                        className="w-4 h-4 accent-[#075D30] rounded border-[#C8D0CA] focus:ring-[#075D30] cursor-pointer"
                      />
                    </div>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-[#EEF5F0] border-[#CFE2D5]'
                          : 'bg-[#FAF9F5] border-[#E5E9E4]'
                      }`}
                    >
                      {getCategoryIcon(doc.category)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13px] sm:text-sm font-semibold text-[#1E2629] truncate leading-snug">
                        {doc.title}
                      </h3>
                      <p className="text-[11px] text-[#64737A] truncate mt-0.5">
                        {formatDate(doc.documentDate)} · {formatBytes(doc.fileSize)}
                        {doc.notes ? ` · ${doc.notes}` : ''}
                      </p>
                    </div>
                  </div>

                  <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F4F5F0] text-[#4C5A61] border border-[#E5E9E4] shrink-0">
                    {getCategoryLabel(doc.category)}
                  </span>
                </label>
              );
            })
          )}
        </div>

        {/* Selection Summary Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[#EEF1EC] text-xs">
          <span className="font-semibold text-[#1E2629] tabular-nums">
            {t.wizardDocumentsSelected.replace('{count}', String(selectedDocumentIds.length))}
          </span>

          <button
            type="button"
            onClick={onClearSelection}
            disabled={selectedDocumentIds.length === 0}
            className={`font-semibold transition-colors ${
              selectedDocumentIds.length > 0
                ? 'text-[#075D30] hover:text-[#054A26] cursor-pointer'
                : 'text-[#B2BCB7] cursor-not-allowed'
            }`}
          >
            {t.wizardClearSelection}
          </button>
        </div>
      </div>
    </section>
  );
};
