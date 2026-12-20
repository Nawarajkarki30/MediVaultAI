// frontend/src/components/family/sharedWithMe/SharedWithMeMetrics.tsx
// MediVault AI — Unified 4-Cell Hairline Summary Strip (Zero Truncated Mobile Labels)

import React from 'react';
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
  const accessTypesDistinctCount =
    (summary.accessTypesCount.viewOnly > 0 ? 1 : 0) +
    (summary.accessTypesCount.viewAndDownload > 0 ? 1 : 0);

  const formattedExpiry =
    summary.earliestExpiryDays !== null && summary.earliestExpiryDays !== undefined
      ? `${summary.earliestExpiryDays} ${t.screen06MetricDays}`
      : t.screen06MetricNoExpiry;

  return (
    <div
      role="region"
      aria-label="Sharing summary metrics"
      className="bg-white rounded-2xl border border-[#E5E9E4] overflow-hidden"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[#EEF1EC]">
        <div data-testid="metric-shared-documents" className="px-4 py-3 sm:px-5 sm:py-3.5">
          <p className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight tabular-nums leading-tight">
            {summary.totalAccessibleDocuments}
          </p>
          <p className="text-[11px] font-medium text-[#64737A] mt-0.5 leading-snug">
            {t.screen06MetricSharedDocs}
          </p>
        </div>

        <div data-testid="metric-sharing-members" className="px-4 py-3 sm:px-5 sm:py-3.5">
          <p className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight tabular-nums leading-tight">
            {summary.totalSharingMembers}
          </p>
          <p className="text-[11px] font-medium text-[#64737A] mt-0.5 leading-snug">
            {t.screen06MetricSharingMembers}
          </p>
        </div>

        <div data-testid="metric-access-types" className="px-4 py-3 sm:px-5 sm:py-3.5">
          <p className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight tabular-nums leading-tight">
            {accessTypesDistinctCount || 1}
          </p>
          <p className="text-[11px] font-medium text-[#64737A] mt-0.5 leading-snug">
            {t.screen06MetricAccessTypes}
          </p>
        </div>

        <div data-testid="metric-earliest-expiry" className="px-4 py-3 sm:px-5 sm:py-3.5">
          <p className="text-lg sm:text-xl font-bold text-[#075D30] tracking-tight tabular-nums leading-tight">
            {formattedExpiry}
          </p>
          <p className="text-[11px] font-medium text-[#64737A] mt-0.5 leading-snug">
            {t.screen06MetricEarliestExpiry}
          </p>
        </div>
      </div>
    </div>
  );
};
