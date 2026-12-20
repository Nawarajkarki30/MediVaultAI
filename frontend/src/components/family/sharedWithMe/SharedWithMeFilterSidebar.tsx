// frontend/src/components/family/sharedWithMe/SharedWithMeFilterSidebar.tsx
// MediVault AI — Calm Emerald Desktop Filter Sidebar

import React from 'react';
import { RotateCcw, CheckSquare, Square } from 'lucide-react';
import {
  SharingMemberFacet,
  CategoryFacet,
  SharedDocumentsSummary,
  SharedDocumentsFilterState,
  SharedPermissionLevel,
  SharedAccessStatus,
} from '../../../types/sharedWithMe';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeFilterSidebarProps {
  filters: SharedDocumentsFilterState;
  onFilterChange: (updater: (prev: SharedDocumentsFilterState) => SharedDocumentsFilterState) => void;
  onClearFilters: () => void;
  sharingMembers: SharingMemberFacet[];
  categories: CategoryFacet[];
  summary: SharedDocumentsSummary;
  t: TranslationDictionary;
}

export const SharedWithMeFilterSidebar: React.FC<SharedWithMeFilterSidebarProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
  sharingMembers,
  categories,
  summary,
  t,
}) => {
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

  const hasActiveFilters =
    Boolean(filters.sharingMemberId) ||
    Boolean(filters.permission) ||
    filters.status !== 'ACTIVE' ||
    filters.category !== 'ALL' ||
    Boolean(filters.search.trim());

  const itemClass = (isSelected: boolean) =>
    `w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors text-left cursor-pointer ${
      isSelected
        ? 'bg-[#EEF5F0] text-[#075D30] font-semibold'
        : 'text-[#4C5A61] hover:bg-[#FAF9F5] font-medium'
    }`;

  return (
    <aside
      aria-label="Filter documents sidebar"
      className="w-64 shrink-0 bg-white rounded-2xl border border-[#E5E9E4] p-5 space-y-5"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#EEF1EC]">
        <h2 className="text-sm font-bold text-[#1E2629] tracking-tight">
          {t.screen06FiltersHeading}
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            aria-label={t.screen06ClearFilters}
            className="text-xs font-semibold text-[#075D30] hover:text-[#054A26] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>{t.screen06ClearFilters}</span>
          </button>
        )}
      </div>

      {/* 1. Sharing Member */}
      <div>
        <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
          {t.screen06FilterSharingMember}
        </h3>
        <div className="space-y-1" role="group" aria-label={t.screen06FilterSharingMember}>
          {sharingMembers.length === 0 ? (
            <p className="text-xs text-[#8A979E] italic">No sharing members</p>
          ) : (
            sharingMembers.map((member) => {
              const isSelected = filters.sharingMemberId === member.patientId;
              return (
                <button
                  key={member.patientId}
                  type="button"
                  onClick={() => handleMemberToggle(member.patientId)}
                  className={itemClass(isSelected)}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                    )}
                    <span className="truncate">{member.patientName}</span>
                  </div>
                  <span className="text-[11px] text-[#7B8990] font-medium tabular-nums ml-2">
                    ({member.documentCount})
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Access Permission */}
      <div>
        <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
          {t.screen06FilterAccessPermission}
        </h3>
        <div className="space-y-1" role="group" aria-label={t.screen06FilterAccessPermission}>
          <button
            type="button"
            onClick={() => handlePermissionToggle('VIEW_ONLY')}
            className={itemClass(filters.permission === 'VIEW_ONLY')}
            aria-pressed={filters.permission === 'VIEW_ONLY'}
          >
            <div className="flex items-center gap-2">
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
            className={itemClass(filters.permission === 'VIEW_AND_DOWNLOAD')}
            aria-pressed={filters.permission === 'VIEW_AND_DOWNLOAD'}
          >
            <div className="flex items-center gap-2">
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

      {/* 3. Access Status */}
      <div>
        <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
          {t.screen06FilterAccessStatus}
        </h3>
        <div className="space-y-1" role="group" aria-label={t.screen06FilterAccessStatus}>
          <button
            type="button"
            onClick={() => handleStatusToggle('ACTIVE')}
            className={itemClass(filters.status === 'ACTIVE')}
            aria-pressed={filters.status === 'ACTIVE'}
          >
            <div className="flex items-center gap-2">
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

          <button
            type="button"
            onClick={() => handleStatusToggle('EXPIRED')}
            className={itemClass(filters.status === 'EXPIRED')}
            aria-pressed={filters.status === 'EXPIRED'}
          >
            <div className="flex items-center gap-2">
              {filters.status === 'EXPIRED' ? (
                <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
              )}
              <span>{t.screen06StatusExpired}</span>
            </div>
            <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">(0)</span>
          </button>

          <button
            type="button"
            onClick={() => handleStatusToggle('REVOKED')}
            className={itemClass(filters.status === 'REVOKED')}
            aria-pressed={filters.status === 'REVOKED'}
          >
            <div className="flex items-center gap-2">
              {filters.status === 'REVOKED' ? (
                <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
              )}
              <span>{t.screen06StatusRevoked}</span>
            </div>
            <span className="text-[11px] text-[#7B8990] font-medium tabular-nums">(0)</span>
          </button>
        </div>
      </div>

      {/* 4. Document Category */}
      <div>
        <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider mb-2">
          {t.screen06FilterCategory}
        </h3>
        <div className="space-y-1" role="group" aria-label={t.screen06FilterCategory}>
          {categories.length === 0 ? (
            <p className="text-xs text-[#8A979E] italic">No categories</p>
          ) : (
            categories.map((cat) => {
              const isSelected = filters.category === cat.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => handleCategoryToggle(cat.category)}
                  className={itemClass(isSelected)}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#075D30] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#C2CCC6] shrink-0" />
                    )}
                    <span className="truncate">{getCategoryLabel(cat.category)}</span>
                  </div>
                  <span className="text-[11px] text-[#7B8990] font-medium tabular-nums ml-2">
                    ({cat.count})
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="pt-1">
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#DCE2DC] text-xs font-semibold text-[#4C5A61] hover:bg-[#FAF9F5] hover:text-[#1E2629] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#7B8990]" aria-hidden="true" />
          <span>{t.screen06ClearFilters}</span>
        </button>
      </div>
    </aside>
  );
};
