// frontend/src/components/family/SharingRecentActivityCard.tsx
// MediVault AI — Calm Stationery Recent Activity Card

import React from 'react';
import { Eye, Download, ShieldAlert, UserCheck, ArrowRight, Clock } from 'lucide-react';
import { SharingActivityItem } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import {
  localizeFamilyName,
  localizeFamilyDocumentTitle,
} from '../../lib/familyLocalization';

interface SharingRecentActivityCardProps {
  activities: SharingActivityItem[];
  onViewAll?: () => void;
  language: DashboardLanguage;
}

export const SharingRecentActivityCard: React.FC<SharingRecentActivityCardProps> = ({
  activities,
  onViewAll,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const getActionIcon = (type: SharingActivityItem['actionType']) => {
    switch (type) {
      case 'downloaded':
        return <Download className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />;
      case 'granted':
      case 'accepted':
        return <UserCheck className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />;
      case 'revoked':
        return <ShieldAlert className="w-3.5 h-3.5 text-[#C23B3B]" aria-hidden="true" />;
      case 'viewed':
      default:
        return <Eye className="w-3.5 h-3.5 text-[#64737A]" aria-hidden="true" />;
    }
  };

  const getActionTitle = (item: SharingActivityItem) => {
    const actor = localizeFamilyName(item.actorName, language);
    const targetDoc = localizeFamilyDocumentTitle(item.targetDocument, language);
    if (language === 'ne') {
      if (item.actionType === 'downloaded') {
        return `${actor} ले ${targetDoc} डाउनलोड गरे`;
      }
      if (item.actionType === 'revoked') {
        return `${actor} को पहुँच रद्द गरियो (${targetDoc})`;
      }
      if (item.actionType === 'granted') {
        return `${actor} को अनुमति अद्यावधिक गरियो (${targetDoc})`;
      }
      return `${actor} ले ${targetDoc} हेरे`;
    }
    if (item.actionType === 'downloaded') {
      return `${actor} downloaded ${targetDoc}`;
    }
    if (item.actionType === 'revoked') {
      return `Revoked ${actor}'s access (${targetDoc})`;
    }
    if (item.actionType === 'granted') {
      return `Updated ${actor}'s access (${targetDoc})`;
    }
    return `${actor} viewed ${targetDoc}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-[14px] sm:text-[15px] font-bold text-[#1E2629] tracking-tight">
            {t.recentActivityTitle}
          </h3>

          {onViewAll && activities.length > 0 && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#075D30] hover:text-[#054A26] py-1 min-h-[36px] cursor-pointer"
            >
              <span>{t.viewAllActivity}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {activities.length === 0 ? (
          <div className="py-8 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-[#7B8990] flex items-center justify-center">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-xs font-medium text-[#354349]">
              {language === 'ne' ? 'अहिलेसम्म कुनै गतिविधि छैन' : 'No sharing activity yet'}
            </p>
            <p className="text-[11.5px] text-[#64737A] max-w-xs leading-relaxed">
              {t.emptyHistoryDesc}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EEF1EC]">
            {activities.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    item.actionType === 'revoked'
                      ? 'bg-[#FDF2F2] border border-[#F3D4D4]'
                      : 'bg-[#F4F6F2] border border-[#E5E9E4]'
                  }`}
                >
                  {getActionIcon(item.actionType)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1E2629] leading-snug truncate">
                    {getActionTitle(item)}
                  </p>
                  <p className="text-[11px] text-[#7B8990] mt-0.5">{item.dateFormatted}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
