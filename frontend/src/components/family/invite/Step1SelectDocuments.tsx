// frontend/src/components/family/invite/Step1SelectDocuments.tsx
// MediVault AI — Screen 04: Step 1 Select Documents Component
// Matches approved wireframe with search, category filter chips, multi-select cards, and counter.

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

  // Helper formatting for bytes
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  // Helper date formatter
  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return 'Recent';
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

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<DocumentCategoryFilter, number> = {
      ALL: documents.length,
      LAB_REPORT: 0,
      IMAGING: 0,
      PRESCRIPTION: 0,
      OTHER: 0,
    };
    documents.forEach((doc) => {
      if (counts[doc.category] !== undefined) {
        counts[doc.category]++;
      } else {
        counts.OTHER++;
      }
    });
    return counts;
  }, [documents]);

  // Filtered documents
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      // Category filter
      if (activeCategory !== 'ALL' && doc.category !== activeCategory) {
        return false;
      }
      // Search filter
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
    switch (category) {
      case 'LAB_REPORT':
        return <FlaskConical className="w-4 h-4 text-purple-600" aria-hidden="true" />;
      case 'IMAGING':
        return <ImageIcon className="w-4 h-4 text-blue-600" aria-hidden="true" />;
      case 'PRESCRIPTION':
        return <Pill className="w-4 h-4 text-rose-600" aria-hidden="true" />;
      default:
        return <FileText className="w-4 h-4 text-slate-600" aria-hidden="true" />;
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'LAB_REPORT':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            {t.wizardFilterLab}
          </span>
        );
      case 'IMAGING':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            {t.wizardFilterImaging}
          </span>
        );
      case 'PRESCRIPTION':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            {t.wizardFilterPrescription}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {t.wizardFilterOther}
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
      {/* Step Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
          {t.wizardStep1Heading}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
          {t.wizardStep1Desc}
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <label htmlFor="wizard-doc-search" className="sr-only">
          {t.wizardSearchPlaceholder}
        </label>
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="wizard-doc-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.wizardSearchPlaceholder}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-navy-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all bg-slate-50/50"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Chips */}
      <div
        role="group"
        aria-label="Filter documents by category"
        className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
      >
        <button
          type="button"
          onClick={() => onCategoryChange('ALL')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all min-h-[36px] ${
            activeCategory === 'ALL'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
          }`}
        >
          <span>{t.wizardFilterAll}</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeCategory === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {categoryCounts.ALL}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onCategoryChange('LAB_REPORT')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all min-h-[36px] ${
            activeCategory === 'LAB_REPORT'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.wizardFilterLab}</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeCategory === 'LAB_REPORT'
                ? 'bg-white/20 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {categoryCounts.LAB_REPORT}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onCategoryChange('IMAGING')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all min-h-[36px] ${
            activeCategory === 'IMAGING'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.wizardFilterImaging}</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeCategory === 'IMAGING'
                ? 'bg-white/20 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {categoryCounts.IMAGING}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onCategoryChange('PRESCRIPTION')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all min-h-[36px] ${
            activeCategory === 'PRESCRIPTION'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
          }`}
        >
          <Pill className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.wizardFilterPrescription}</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeCategory === 'PRESCRIPTION'
                ? 'bg-white/20 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {categoryCounts.PRESCRIPTION}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onCategoryChange('OTHER')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all min-h-[36px] ${
            activeCategory === 'OTHER'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-transparent'
          }`}
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.wizardFilterOther}</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeCategory === 'OTHER' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {categoryCounts.OTHER}
          </span>
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Document List Cards */}
      <div className="space-y-2.5 min-h-[220px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
            <p className="text-xs font-medium">Loading sharable documents...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-1">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No documents match your filter</p>
            <p className="text-xs text-slate-400">
              Try adjusting your search query or switching category filters.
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
                className={`flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer select-none group ${
                  isSelected
                    ? 'bg-blue-50/40 border-[#2563EB]/60 shadow-2xs ring-1 ring-[#2563EB]/20'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 pr-3">
                  {/* Accessible 44x44px checkbox wrapper */}
                  <div className="flex items-center justify-center w-6 h-6 shrink-0">
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleDocument(doc.id)}
                      className="w-4 h-4 text-[#2563EB] rounded border-slate-300 focus:ring-[#2563EB] cursor-pointer"
                    />
                  </div>

                  {/* Icon badge */}
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center shrink-0">
                    {getCategoryIcon(doc.category)}
                  </div>

                  {/* Document details */}
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-navy-950 truncate tracking-tight">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {doc.notes ? `${doc.notes} • ` : ''}
                      {formatDate(doc.documentDate)}
                      <span className="hidden sm:inline"> • PDF • {formatBytes(doc.fileSize)}</span>
                    </p>
                  </div>
                </div>

                {/* Right badges & mobile metadata */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:block">{getCategoryBadge(doc.category)}</div>
                  <div className="text-right text-[11px] text-slate-400 font-medium sm:hidden">
                    {formatBytes(doc.fileSize)}
                  </div>
                </div>
              </label>
            );
          })
        )}
      </div>

      {/* Selection Summary Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
        <div className="font-semibold text-slate-700">
          {t.wizardDocumentsSelected.replace('{count}', String(selectedDocumentIds.length))}
        </div>

        <button
          type="button"
          onClick={onClearSelection}
          disabled={selectedDocumentIds.length === 0}
          className={`font-semibold transition-colors ${
            selectedDocumentIds.length > 0
              ? 'text-[#2563EB] hover:text-blue-700 cursor-pointer'
              : 'text-slate-300 cursor-not-allowed'
          }`}
        >
          {t.wizardClearSelection}
        </button>
      </div>
    </div>
  );
};

