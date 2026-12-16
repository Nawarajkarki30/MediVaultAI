// frontend/src/components/family/PendingInvitationsView.tsx
// MediVault AI — Screen 03: Pending Invitations Tab View
// Displays outstanding invitations awaiting family member acceptance with accessible actions.

import React from 'react';
import { Send, Clock, Folder, RefreshCw, XCircle, AlertCircle } from 'lucide-react';
import { PendingInvitation } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { SharingEmptyState } from './SharingEmptyState';

interface PendingInvitationsViewProps {
  invitations: PendingInvitation[];
  onResend: (invitation: PendingInvitation) => void;
  onCancel: (invitation: PendingInvitation) => void;
  language: DashboardLanguage;
}

export const PendingInvitationsView: React.FC<PendingInvitationsViewProps> = ({
  invitations,
  onResend,
  onCancel,
  language,
}) => {
  const t = TRANSLATIONS[language];

  if (invitations.length === 0) {
    return (
      <SharingEmptyState icon={Send} title={t.emptyPendingTitle} description={t.emptyPendingDesc} />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-navy-950">{t.tabPendingInvitations}</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Sent invitations waiting for family member acceptance via email token.
        </p>
      </div>

      {/* Invitations Table/List */}
      <div className="divide-y divide-slate-100/80">
        {invitations.map((inv) => (
          <div
            key={inv.id}
            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-1 last:pb-1"
          >
            {/* Left Info */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs sm:text-sm text-navy-950">{inv.name}</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                    {t.memberStatusPending}
                  </span>
                </div>

                <p className="text-xs text-slate-400 font-mono mt-0.5">{inv.email}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Folder className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {inv.sharedDocumentsCount} {t.documentsCountLabel}
                    </span>
                  </span>
                  <span>•</span>
                  <span>Invited {inv.invitedAt}</span>
                  <span>•</span>
                  <span className="text-amber-700 font-medium">Expires {inv.expiresIn}</span>
                </div>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => onResend(inv)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors min-h-[44px]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Resend</span>
              </button>

              <button
                type="button"
                onClick={() => onCancel(inv)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors min-h-[44px]"
              >
                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Security notice */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-2.5 text-xs text-slate-500">
        <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          Pending invitations expire after 7 days if not accepted. Recipients must verify their
          identity before access is activated.
        </p>
      </div>
    </div>
  );
};
