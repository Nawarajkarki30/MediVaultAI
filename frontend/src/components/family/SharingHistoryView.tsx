// frontend/src/components/family/SharingHistoryView.tsx
// MediVault AI — Audited Sharing History Double-Bezel Sheet

import React from 'react';
import { Clock, Eye, Download, ShieldCheck, UserCheck, ShieldAlert } from 'lucide-react';
import { SharingActivityItem } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import {
  localizeFamilyName,
  localizeFamilyDocumentTitle,
} from '../../lib/familyLocalization';
import { SharingEmptyState } from './SharingEmptyState';

interface SharingHistoryViewProps {
  activities: SharingActivityItem[];
  language: DashboardLanguage;
}

export const SharingHistoryView: React.FC<SharingHistoryViewProps> = ({ activities, language }) => {
  const t = TRANSLATIONS[language];

  if (activities.length === 0) {
    return (
      <SharingEmptyState
        icon={Clock}
        title={t.emptyHistoryTitle}
        description={t.emptyHistoryDesc}
      />
    );
  }

  const getActionBadge = (type: SharingActivityItem['actionType']) => {
    switch (type) {
      case 'downloaded':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF5F0] text-[#075D30]">
            <Download className="w-3 h-3" aria-hidden="true" />
            <span>{language === 'ne' ? 'डाउनलोड' : 'Download'}</span>
          </span>
        );
      case 'granted':
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF5F0] text-[#075D30]">
            <UserCheck className="w-3 h-3" aria-hidden="true" />
            <span>{language === 'ne' ? 'अनुमति' : 'Granted'}</span>
          </span>
        );
      case 'revoked':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FDF2F2] text-[#C23B3B]">
            <ShieldAlert className="w-3 h-3" aria-hidden="true" />
            <span>{language === 'ne' ? 'रद्द' : 'Revoked'}</span>
          </span>
        );
      case 'viewed':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F3F4F0] text-[#4C5A61]">
            <Eye className="w-3 h-3" aria-hidden="true" />
            <span>{language === 'ne' ? 'हेरेको' : 'View'}</span>
          </span>
        );
    }
  };

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] overflow-hidden">
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-[#EEF1EC]">
          <h2 className="text-[15px] sm:text-base font-bold text-[#1E2629] tracking-tight">
            {t.tabSharingHistory}
          </h2>
          <p className="text-xs text-[#64737A] mt-0.5">
            {language === 'ne'
              ? 'कागजात हेरेको, डाउनलोड गरेको र अनुमति परिवर्तनको पूर्ण विवरण।'
              : 'Audited record of document views, downloads, and permission updates.'}
          </p>
        </div>

        <div className="divide-y divide-[#EEF1EC]">
          {activities.map((item) => (
            <div
              key={item.id}
              className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-[13px] text-[#1E2629] truncate">
                    {localizeFamilyName(item.actorName, language)}
                  </span>
                  {getActionBadge(item.actionType)}
                </div>
                <p className="text-xs text-[#64737A] truncate mt-0.5">
                  {localizeFamilyDocumentTitle(item.targetDocument, language)}
                </p>
              </div>

              <span className="text-[11px] text-[#7B8990] shrink-0 tabular-nums">
                {item.dateFormatted}
              </span>
            </div>
          ))}
        </div>

        <div className="px-4 sm:px-6 py-3 bg-[#FAF9F5] border-t border-[#EEF1EC] flex items-center gap-2 text-[11px] text-[#64737A]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#075D30] shrink-0" aria-hidden="true" />
          <span>
            {language === 'ne'
              ? 'हरेक पहुँच गतिविधि सुरक्षित रूपमा अभिलेख राखिन्छ।'
              : 'Access logs are recorded automatically for your personal review.'}
          </span>
        </div>
      </div>
    </section>
  );
};
