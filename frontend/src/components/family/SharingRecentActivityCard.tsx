// frontend/src/components/family/SharingRecentActivityCard.tsx
// MediVault AI — Screen 03: Recent Activity Card Component
// Displays audited view and download events matching the approved wireframe.

import React from 'react';
import { Clock, Eye, Download, ShieldCheck, UserCheck } from 'lucide-react';
import { SharingActivityItem } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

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
        return <Download className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />;
      case 'granted':
      case 'accepted':
        return <UserCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />;
      case 'viewed':
      default:
        return <Eye className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />;
    }
  };

  const getActionTitle = (item: SharingActivityItem) => {
    if (language === 'ne') {
      if (item.actionType === 'downloaded') {
        return `${item.actorName} ले ${item.targetDocument} डाउनलोड गरे`;
      }
      return `${item.actorName} ले ${item.targetDocument} हेरे`;
    }
    if (item.actionType === 'downloaded') {
      return `${item.actorName} downloaded ${item.targetDocument}`;
    }
    return `${item.actorName} viewed ${item.targetDocument}`;
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-navy-950 font-bold text-sm sm:text-base">
            <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <h3>{t.recentActivityTitle}</h3>
          </div>

          {onViewAll && activities.length > 0 && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-semibold text-[#2563EB] hover:text-blue-700 hover:underline min-h-[44px] sm:min-h-0 py-1"
            >
              {t.viewAllActivity}
            </button>
          )}
        </div>

        {/* Timeline Items */}
        {activities.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">{t.emptyHistoryDesc}</div>
        ) : (
          <div className="space-y-4">
            {activities.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100/70 flex items-center justify-center shrink-0 mt-0.5">
                  {getActionIcon(item.actionType)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-navy-950 leading-snug truncate">
                    {getActionTitle(item)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.dateFormatted}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Footnote */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        <span className="truncate">Cryptographically recorded tamper-evident vault audit logs</span>
      </div>
    </div>
  );
};
