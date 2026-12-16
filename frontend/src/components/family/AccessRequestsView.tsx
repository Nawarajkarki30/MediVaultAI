// frontend/src/components/family/AccessRequestsView.tsx
// MediVault AI — Screen 03: Access Requests Tab View
// Displays incoming requests from verified family members to view specific health records.

import React from 'react';
import { UserCheck } from 'lucide-react';
import { AccessRequest } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { SharingEmptyState } from './SharingEmptyState';

interface AccessRequestsViewProps {
  requests: AccessRequest[];
  language: DashboardLanguage;
}

export const AccessRequestsView: React.FC<AccessRequestsViewProps> = ({ requests, language }) => {
  const t = TRANSLATIONS[language];

  if (requests.length === 0) {
    return (
      <SharingEmptyState
        icon={UserCheck}
        title={t.emptyRequestsTitle}
        description={t.emptyRequestsDesc}
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
      <div>
        <h2 className="text-base sm:text-lg font-bold text-navy-950">{t.tabAccessRequests}</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pending requests from family members for additional document access.
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {requests.map((req) => (
          <div key={req.id} className="py-3 flex items-center justify-between">
            <div>
              <span className="font-bold text-xs text-navy-950">{req.requesterName}</span>
              <p className="text-[11px] text-slate-500">{req.documentTitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
