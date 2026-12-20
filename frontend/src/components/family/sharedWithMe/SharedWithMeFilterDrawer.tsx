// frontend/src/components/family/sharedWithMe/SharedWithMeFilterDrawer.tsx
// MediVault AI — Warm Mobile Filter Bottom Sheet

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
        return category
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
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

  const rowClass = (isSelected: boolean) =>
    `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-colors text-left min-h-[44px] cursor-pointer ${
      isSelected
        ? 'bg-[#EEF5F0] text-[#075D30] font-semibold border border-[#CFE2D5]'
        : 'bg-white text-[#1E2629] hover:bg-[#F3F5F1] font-medium border border-[#E5E9E4]'
    }`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.screen06FilterDrawerTitle}
      className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1E2629]/45 backdrop-blur-[2px] animate-in fade-in"
      />

      <div
        ref={drawerRef}
        className="relative z-10 bg-[#FAF9F5] rounded-t-[28px] max-h-[85vh] flex flex-col shadow-2xl border-t border-[#E0E5DF] animate-in slide-in-from-bottom duration-200"
      >
        <div className="w-9 h-1 bg-[#D3DAD4] rounded-full mx-auto mt-3 mb-1.5 shrink-0" />

        <div className="px-5 py-3 border-b border-[#E5E9E4] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-sm font-bold text-[#1E2629]">{t.screen06FilterDrawerTitle}</h2>
            <p className="text-[11px] text-[#64737A]">
              {summary.totalAccessibleDocuments} {t.screen06MetricSharedDocs}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="p-2 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#EFEFE9] min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5 overflow-y-auto min-h-0 flex-1">
          <div>
            <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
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
                    className={rowClass(isSelected)}
                  >
                    <div className="flex items-center gap-2.5">
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                      )}
                      <span>{member.patientName}</span>
                    </div>
                    <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">
                      ({member.documentCount})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
              {t.screen06FilterAccessPermission}
            </h3>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handlePermissionToggle('VIEW_ONLY')}
                className={rowClass(filters.permission === 'VIEW_ONLY')}
              >
                <div className="flex items-center gap-2.5">
                  {filters.permission === 'VIEW_ONLY' ? (
                    <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                  )}
                  <span>{t.screen06PermViewOnly}</span>
                </div>
                <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">
                  ({summary.accessTypesCount.viewOnly})
                </span>
              </button>

              <button
                type="button"
                onClick={() => handlePermissionToggle('VIEW_AND_DOWNLOAD')}
                className={rowClass(filters.permission === 'VIEW_AND_DOWNLOAD')}
              >
                <div className="flex items-center gap-2.5">
                  {filters.permission === 'VIEW_AND_DOWNLOAD' ? (
                    <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                  )}
                  <span>{t.screen06PermViewDownload}</span>
                </div>
                <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">
                  ({summary.accessTypesCount.viewAndDownload})
                </span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
              {t.screen06FilterAccessStatus}
            </h3>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleStatusToggle('ACTIVE')}
                className={rowClass(filters.status === 'ACTIVE')}
              >
                <div className="flex items-center gap-2.5">
                  {filters.status === 'ACTIVE' ? (
                    <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                  )}
                  <span>{t.screen06StatusActive}</span>
                </div>
                <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">
                  ({summary.totalAccessibleDocuments})
                </span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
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
                    className={rowClass(isSelected)}
                  >
                    <div className="flex items-center gap-2.5">
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                      )}
                      <span>{getCategoryLabel(cat.category)}</span>
                    </div>
                    <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">
                      ({cat.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#E5E9E4] flex items-center gap-2.5 shrink-0 bg-white">
          <button
            type="button"
            onClick={onClearFilters}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-[#DCE2DC] text-xs font-semibold text-[#1E2629] hover:bg-[#FAF9F5] min-h-[44px] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#64737A]" />
            <span>{t.screen06ClearFilters}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold min-h-[44px] transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{t.screen06ApplyFilters}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
