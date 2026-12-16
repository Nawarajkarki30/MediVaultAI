// frontend/src/components/family/sharedWithMe/SharedWithMeFilterDrawer.tsx
// MediVault AI — Screen 06: Mobile Filter Drawer (Bottom Sheet)
// Accessible mobile drawer with min 44px touch targets and full keyboard/escape support.

import React, { useEffect, useRef } from 'react';
import { X, RotateCcw, CheckSquare, Square, Check } from 'lucide-react';
import {
  SharingMemberFacet,
  CategoryFacet,
  SharedDocumentsSummary,
  SharedDocumentsFilterState,
  SharedPermissionLevel,
  SharedAccessStatus,
} from '../../../types/sharedWithMe';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: SharedDocumentsFilterState;
  onFilterChange: (updater: (prev: SharedDocumentsFilterState) => SharedDocumentsFilterState) => void;
  onClearFilters: () => void;
  sharingMembers: SharingMemberFacet[];
  categories: CategoryFacet[];
  summary: SharedDocumentsSummary;
  t: TranslationDictionary;
}

export const SharedWithMeFilterDrawer: React.FC<SharedWithMeFilterDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onFilterChange,
  onClearFilters,
  sharingMembers,
  categories,
  summary,
  t,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'LABORATORY_REPORT':
        return t.screen05CategoryLab || 'Lab Report';
      case 'IMAGING_REPORT':
        return t.screen05CategoryImaging || 'Imaging';
      case 'PRESCRIPTION':
        return t.screen05CategoryPrescription || 'Prescription';
      case 'DISCHARGE_SUMMARY':
        return t.screen05CategoryDischarge || 'Discharge Summary';
      default:
        return category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    }
  };

  const handleMemberToggle = (memberId: string) => {
    onFilterChange((prev) => ({
      ...prev,
      sharingMemberId: prev.sharingMemberId === memberId ? undefined : memberId,
      page: 1,
    }));
  };

  const handlePermissionToggle = (perm: SharedPermissionLevel) => {
    onFilterChange((prev) => ({
      ...prev,
      permission: prev.permission === perm ? undefined : perm,
      page: 1,
    }));
  };

  const handleStatusToggle = (status: SharedAccessStatus) => {
    onFilterChange((prev) => ({
      ...prev,
      status: prev.status === status ? 'ALL' : status,
      page: 1,
    }));
  };

  const handleCategoryToggle = (cat: string) => {
    onFilterChange((prev) => ({
      ...prev,
      category: prev.category === cat ? 'ALL' : cat,
      page: 1,
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.screen06FilterDrawerTitle}
      className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Sheet Content */}
      <div
        ref={drawerRef}
        className="relative z-10 bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-slate-200 animate-in slide-in-from-bottom duration-300"
      >
        {/* Handle bar */}
        <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 mb-2 shrink-0" />

        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-navy-950">
              {t.screen06FilterDrawerTitle}
            </h2>
            <p className="text-xs text-slate-500">
              {summary.totalAccessibleDocuments} {t.screen06MetricSharedDocs}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Filters Body */}
        <div className="px-5 py-4 space-y-5 overflow-y-auto min-h-0 flex-1">
          {/* 1. Sharing Member */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              {t.screen06FilterSharingMember}
            </h3>
            <div className="space-y-1.5">
              {sharingMembers.map((member) => {
                const isSelected = filters.sharingMemberId === member.patientId;
                return (
                  <button
                    key={member.patientId}
                    type="button"
                    onClick={() => handleMemberToggle(member.patientId)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left min-h-[44px] ${
                      isSelected
                        ? 'bg-blue-50 text-brand-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 border border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span>{member.patientName}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-semibold">
                      ({member.documentCount})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Access Permission */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              {t.screen06FilterAccessPermission}
            </h3>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handlePermissionToggle('VIEW_ONLY')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left min-h-[44px] ${
                  filters.permission === 'VIEW_ONLY'
                    ? 'bg-blue-50 text-brand-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 border border-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {filters.permission === 'VIEW_ONLY' ? (
                    <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <span>{t.screen06PermViewOnly}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold">
                  ({summary.accessTypesCount.viewOnly})
                </span>
              </button>

              <button
                type="button"
                onClick={() => handlePermissionToggle('VIEW_AND_DOWNLOAD')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left min-h-[44px] ${
                  filters.permission === 'VIEW_AND_DOWNLOAD'
                    ? 'bg-blue-50 text-brand-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 border border-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {filters.permission === 'VIEW_AND_DOWNLOAD' ? (
                    <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <span>{t.screen06PermViewDownload}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold">
                  ({summary.accessTypesCount.viewAndDownload})
                </span>
              </button>
            </div>
          </div>

          {/* 3. Access Status */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              {t.screen06FilterAccessStatus}
            </h3>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleStatusToggle('ACTIVE')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left min-h-[44px] ${
                  filters.status === 'ACTIVE'
                    ? 'bg-blue-50 text-brand-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 border border-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {filters.status === 'ACTIVE' ? (
                    <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <span>{t.screen06StatusActive}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold">
                  ({summary.totalAccessibleDocuments})
                </span>
              </button>
            </div>
          </div>

          {/* 4. Document Category */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              {t.screen06FilterCategory}
            </h3>
            <div className="space-y-1.5">
              {categories.map((cat) => {
                const isSelected = filters.category === cat.category;
                return (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => handleCategoryToggle(cat.category)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left min-h-[44px] ${
                      isSelected
                        ? 'bg-blue-50 text-brand-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 border border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span>{getCategoryLabel(cat.category)}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-semibold">
                      ({cat.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 flex items-center gap-3 shrink-0 bg-slate-50/50">
          <button
            type="button"
            onClick={onClearFilters}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 min-h-[44px] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.screen06ClearFilters}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-brand-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs min-h-[44px] transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>{t.screen06ApplyFilters}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

