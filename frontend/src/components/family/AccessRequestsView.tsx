// frontend/src/components/family/AccessRequestsView.tsx
// MediVault AI — Access Requests Double-Bezel Sheet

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
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] overflow-hidden">
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-[#EEF1EC]">
          <h2 className="text-[15px] sm:text-base font-bold text-[#1E2629] tracking-tight">
            {t.tabAccessRequests}
          </h2>
          <p className="text-xs text-[#64737A] mt-0.5">
            {language === 'ne'
              ? 'थप कागजात पहुँचका लागि परिवारका सदस्यहरूका अनुरोधहरू।'
              : 'Pending requests from family members for additional document access.'}
          </p>
        </div>

        <div className="divide-y divide-[#EEF1EC]">
          {requests.map((req) => (
            <div key={req.id} className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-semibold text-[13px] text-[#1E2629] block truncate">
                  {req.requesterName}
                </span>
                <p className="text-xs text-[#64737A] truncate mt-0.5">{req.documentTitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
