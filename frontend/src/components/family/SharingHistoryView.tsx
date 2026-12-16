// frontend/src/components/family/SharingHistoryView.tsx
// MediVault AI — Screen 03: Sharing History Tab View
// Full chronological timeline of cryptographic audit events related to family sharing.

import React from 'react';
import { Clock, Eye, Download, ShieldCheck, UserCheck, ShieldAlert } from 'lucide-react';
import { SharingActivityItem } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Download className="w-3 h-3 text-blue-600" />
            <span>Download</span>
          </span>
        );
      case 'granted':
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <UserCheck className="w-3 h-3 text-emerald-600" />
            <span>Granted</span>
          </span>
        );
      case 'revoked':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <ShieldAlert className="w-3 h-3 text-rose-600" />
            <span>Revoked</span>
          </span>
        );
      case 'viewed':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Eye className="w-3 h-3 text-slate-500" />
            <span>View</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-navy-950">{t.tabSharingHistory}</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Audited access log of family member document views, downloads, and permission changes.
        </p>
      </div>

      {/* Timeline List */}
      <div className="divide-y divide-slate-100/80">
        {activities.map((item) => (
          <div
            key={item.id}
            className="py-3.5 flex items-center justify-between gap-4 first:pt-1 last:pb-1"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs sm:text-sm text-navy-950 truncate">
                    {item.actorName}
                  </span>
                  {getActionBadge(item.actionType)}
                </div>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  Target: <span className="font-medium text-slate-700">{item.targetDocument}</span>
                </p>
              </div>
            </div>

            <span className="text-[11px] text-slate-400 shrink-0 font-mono">
              {item.dateFormatted}
            </span>
          </div>
        ))}
      </div>

      {/* Footnote */}
      <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        <span>Audit logs are immutable and cryptographically bound to session identities.</span>
      </div>
    </div>
  );
};
