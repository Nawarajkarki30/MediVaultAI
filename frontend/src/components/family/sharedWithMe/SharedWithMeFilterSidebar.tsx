// frontend/src/components/family/sharedWithMe/SharedWithMeFilterSidebar.tsx
// MediVault AI — Screen 06: Desktop 280px Filter Sidebar
// Renders Sharing Member, Access Permission, Access Status, and Category facets matching approved 2026 wireframe.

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
  // Format Category display labels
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
      // If clicking already selected status, toggle to 'ALL', otherwise select status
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

  // Determine if any non-default filter is active
  const hasActiveFilters =
    Boolean(filters.sharingMemberId) ||
    Boolean(filters.permission) ||
    filters.status !== 'ACTIVE' ||
    filters.category !== 'ALL' ||
    Boolean(filters.search.trim());

  return (
    <aside
      aria-label="Filter documents sidebar"
      className="w-72 shrink-0 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h2 className="text-base font-bold text-navy-950 tracking-tight">
          {t.screen06FiltersHeading}
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            aria-label={t.screen06ClearFilters}
            className="text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.screen06ClearFilters}</span>
          </button>
        )}
      </div>

      {/* 1. Sharing Member */}
      <div>
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
          {t.screen06FilterSharingMember}
        </h3>
        <div className="space-y-1.5" role="group" aria-label={t.screen06FilterSharingMember}>
          {sharingMembers.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No sharing members</p>
          ) : (
            sharingMembers.map((member) => {
              const isSelected = filters.sharingMemberId === member.patientId;
              return (
                <button
                  key={member.patientId}
                  type="button"
                  onClick={() => handleMemberToggle(member.patientId)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
                    isSelected
                      ? 'bg-blue-50 text-brand-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                    <span className="truncate">{member.patientName}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-semibold ml-2">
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
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
          {t.screen06FilterAccessPermission}
        </h3>
        <div className="space-y-1.5" role="group" aria-label={t.screen06FilterAccessPermission}>
          {/* View Only */}
          <button
            type="button"
            onClick={() => handlePermissionToggle('VIEW_ONLY')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
              filters.permission === 'VIEW_ONLY'
                ? 'bg-blue-50 text-brand-700 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
            aria-pressed={filters.permission === 'VIEW_ONLY'}
          >
            <div className="flex items-center gap-2">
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

          {/* View & Download */}
          <button
            type="button"
            onClick={() => handlePermissionToggle('VIEW_AND_DOWNLOAD')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
              filters.permission === 'VIEW_AND_DOWNLOAD'
                ? 'bg-blue-50 text-brand-700 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
            aria-pressed={filters.permission === 'VIEW_AND_DOWNLOAD'}
          >
            <div className="flex items-center gap-2">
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
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
          {t.screen06FilterAccessStatus}
        </h3>
        <div className="space-y-1.5" role="group" aria-label={t.screen06FilterAccessStatus}>
          {/* Active */}
          <button
            type="button"
            onClick={() => handleStatusToggle('ACTIVE')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
              filters.status === 'ACTIVE'
                ? 'bg-blue-50 text-brand-700 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
            aria-pressed={filters.status === 'ACTIVE'}
          >
            <div className="flex items-center gap-2">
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

          {/* Expired */}
          <button
            type="button"
            onClick={() => handleStatusToggle('EXPIRED')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
              filters.status === 'EXPIRED'
                ? 'bg-blue-50 text-brand-700 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
            aria-pressed={filters.status === 'EXPIRED'}
          >
            <div className="flex items-center gap-2">
              {filters.status === 'EXPIRED' ? (
                <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-slate-300 shrink-0" />
              )}
              <span>{t.screen06StatusExpired}</span>
            </div>
            <span className="text-[11px] text-slate-400 font-semibold">(0)</span>
          </button>

          {/* Revoked */}
          <button
            type="button"
            onClick={() => handleStatusToggle('REVOKED')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
              filters.status === 'REVOKED'
                ? 'bg-blue-50 text-brand-700 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
            aria-pressed={filters.status === 'REVOKED'}
          >
            <div className="flex items-center gap-2">
              {filters.status === 'REVOKED' ? (
                <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-slate-300 shrink-0" />
              )}
              <span>{t.screen06StatusRevoked}</span>
            </div>
            <span className="text-[11px] text-slate-400 font-semibold">(0)</span>
          </button>
        </div>
      </div>

      {/* 4. Document Category */}
      <div>
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
          {t.screen06FilterCategory}
        </h3>
        <div className="space-y-1.5" role="group" aria-label={t.screen06FilterCategory}>
          {categories.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No categories</p>
          ) : (
            categories.map((cat) => {
              const isSelected = filters.category === cat.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => handleCategoryToggle(cat.category)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors text-left ${
                    isSelected
                      ? 'bg-blue-50 text-brand-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                    <span className="truncate">{getCategoryLabel(cat.category)}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-semibold ml-2">
                    ({cat.count})
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Clear Filter Link */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-950 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>{t.screen06ClearFilters}</span>
        </button>
      </div>
    </aside>
  );
};

