// frontend/src/components/family/sharedWithMe/SharedWithMeMetrics.tsx
// MediVault AI — Screen 06: Four Summary Metric Cards
// Strictly derives metrics from server response: Shared Documents, Sharing Members, Access Types, Earliest Expiry.

import React from 'react';
import { FileText, Users, Shield, Calendar } from 'lucide-react';
import { SharedDocumentsSummary } from '../../../types/sharedWithMe';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedWithMeMetricsProps {
  summary: SharedDocumentsSummary;
  t: TranslationDictionary;
}

export const SharedWithMeMetrics: React.FC<SharedWithMeMetricsProps> = ({
  summary,
  t,
}) => {
  // Count how many distinct access types are active (e.g. 1 if only viewOnly, 2 if both)
  const accessTypesDistinctCount =
    (summary.accessTypesCount.viewOnly > 0 ? 1 : 0) +
    (summary.accessTypesCount.viewAndDownload > 0 ? 1 : 0);

  // Format earliest expiry string
  const formattedExpiry =
    summary.earliestExpiryDays !== null && summary.earliestExpiryDays !== undefined
      ? `${summary.earliestExpiryDays} ${t.screen06MetricDays}`
      : t.screen06MetricNoExpiry;

  return (
    <div
      role="region"
      aria-label="Sharing summary metrics"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6"
    >
      {/* 1. Shared Documents */}
      <div
        data-testid="metric-shared-documents"
        className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow flex items-start gap-3 sm:gap-4"
      >
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-600 shrink-0">
          <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-brand-600" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-extrabold text-navy-950 tracking-tight leading-tight">
            {summary.totalAccessibleDocuments}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
            {t.screen06MetricSharedDocs}
          </p>
        </div>
      </div>

      {/* 2. Sharing Members */}
      <div
        data-testid="metric-sharing-members"
        className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow flex items-start gap-3 sm:gap-4"
      >
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-600 shrink-0">
          <Users className="w-5 h-5 sm:w-6 sm:h-6 text-brand-600" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-extrabold text-navy-950 tracking-tight leading-tight">
            {summary.totalSharingMembers}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
            {t.screen06MetricSharingMembers}
          </p>
        </div>
      </div>

      {/* 3. Access Types */}
      <div
        data-testid="metric-access-types"
        className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow flex items-start gap-3 sm:gap-4"
      >
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-600 shrink-0">
          <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-brand-600" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-extrabold text-navy-950 tracking-tight leading-tight">
            {accessTypesDistinctCount || 1}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
            {t.screen06MetricAccessTypes}
          </p>
          <p className="text-[10px] text-slate-400 truncate hidden sm:block">
            {t.screen06MetricAccessTypesSub}
          </p>
        </div>
      </div>

      {/* 4. Earliest Expiry */}
      <div
        data-testid="metric-earliest-expiry"
        className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow flex items-start gap-3 sm:gap-4"
      >
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-600 shrink-0">
          <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-brand-600" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-extrabold text-navy-950 tracking-tight leading-tight">
            {formattedExpiry}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
            {t.screen06MetricEarliestExpiry}
          </p>
        </div>
      </div>
    </div>
  );
};

