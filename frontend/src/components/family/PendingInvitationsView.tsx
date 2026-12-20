// frontend/src/components/family/PendingInvitationsView.tsx
// MediVault AI — Pending Invitations Double-Bezel Sheet

import React from 'react';
import { Send, Clock, RefreshCw, XCircle } from 'lucide-react';
import { PendingInvitation } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { localizeFamilyName } from '../../lib/familyLocalization';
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
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-[#EEF1EC]">
          <h2 className="text-[15px] sm:text-base font-bold text-[#1E2629] tracking-tight">
            {t.tabPendingInvitations}
          </h2>
          <p className="text-xs text-[#64737A] mt-0.5">
            {language === 'ne'
              ? 'परिवारका सदस्यले स्वीकृति दिन बाँकी रहेका आमन्त्रणहरू।'
              : 'Sent invitations waiting for your family member to accept.'}
          </p>
        </div>

        {/* Invitation Rows */}
        <div className="divide-y divide-[#EEF1EC]">
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#FDF6EA] border border-[#F2DFBA] flex items-center justify-center text-[#C9851A] shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[13px] sm:text-sm text-[#1E2629]">
                      {localizeFamilyName(inv.name, language)}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FDF6EA] text-[#9A630F] border border-[#F2DFBA]">
                      {t.memberStatusPending}
                    </span>
                  </div>

                  <p className="text-xs text-[#64737A] mt-0.5 truncate">{inv.email}</p>

                  <div className="text-[11px] text-[#64737A] mt-1.5 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2">
                    <span>
                      {inv.sharedDocumentsCount} {t.documentsCountLabel} ·{' '}
                      {language === 'ne' ? `पठाइएको: ${inv.invitedAt}` : `Invited ${inv.invitedAt}`}
                    </span>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#C9851A] font-medium">
                      {language === 'ne' ? `म्याद: ${inv.expiresIn}` : `Expires ${inv.expiresIn}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => onResend(inv)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] hover:bg-[#F1F3EE] text-xs font-semibold text-[#1E2629] transition-colors min-h-[42px] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                  <span>{language === 'ne' ? 'पुनः पठाउनुहोस्' : 'Resend'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCancel(inv)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#F3D4D4] bg-white hover:bg-[#FDF2F2] text-xs font-semibold text-[#C23B3B] transition-colors min-h-[42px] cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5 text-[#C23B3B]" aria-hidden="true" />
                  <span>{language === 'ne' ? 'रद्द गर्नुहोस्' : 'Cancel'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Quiet Footnote */}
        <div className="px-4 sm:px-6 py-3 bg-[#FAF9F5] border-t border-[#EEF1EC] text-[11px] text-[#64737A]">
          {language === 'ne'
            ? 'स्वीकार नगरिएका आमन्त्रणहरू ७ दिनपछि स्वतः समाप्त हुन्छन्।'
            : 'Pending invitations expire after 7 days. Recipients verify their account before viewing reports.'}
        </div>
      </div>
    </section>
  );
};
