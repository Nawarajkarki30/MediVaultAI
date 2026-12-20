// frontend/src/components/family/invitation/InvitationDetailsCard.tsx
// MediVault AI — Compact, Scannable Inviter Header & Access Summary Card

import React from 'react';
import { Eye, Download, Calendar, Clock, MessageSquareQuote } from 'lucide-react';
import { SharingPermissionLevel } from '../../../types/familySharingInvite';
import { DashboardLanguage } from '../../../types/dashboard';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationDetailsCardProps {
  inviterName: string;
  relationship: string | null;
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  tokenExpiresAt: string;
  invitationNote?: string | null;
  language: DashboardLanguage;
  t: TranslationDictionary;
}

export const InvitationDetailsCard: React.FC<InvitationDetailsCardProps> = ({
  inviterName,
  relationship,
  permissionLevel,
  grantDurationDays,
  tokenExpiresAt,
  invitationNote,
  language,
  t,
}) => {
  const formattedDeadline = React.useMemo(() => {
    try {
      const d = new Date(tokenExpiresAt);
      if (isNaN(d.getTime())) return tokenExpiresAt;
      return d.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return tokenExpiresAt;
    }
  }, [tokenExpiresAt, language]);

  const tentativeEndDate = React.useMemo(() => {
    const target = new Date(Date.now() + grantDurationDays * 24 * 60 * 60 * 1000);
    return target.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [grantDurationDays, language]);

  const initials =
    inviterName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'PT';

  const isViewOnly = permissionLevel === 'VIEW_ONLY';

  return (
    <div className="space-y-2.5">
      <h3 className="text-xs font-bold text-[#64737A] uppercase tracking-wider">
        {t.screen05DetailsHeading}
      </h3>

      <div className="bg-[#FAF9F5] border border-[#E5E9E4] rounded-2xl p-4 space-y-3.5">
        {/* Top Row: Inviter Identity + Inline Permission Pill */}
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-full bg-[#EEF5F0] border border-[#CFE2D5] text-[#075D30] font-bold text-xs flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-[#64737A] font-medium block leading-tight">
                {t.screen05InvitedBy}
              </span>
              <p className="text-sm font-bold text-[#1E2629] leading-snug">
                {inviterName}{' '}
                <span className="text-[#64737A] font-normal">
                  ({relationship ? relationship : 'Patient'})
                </span>
              </p>
            </div>
          </div>

          <span
            data-testid="permission-level-badge"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${
              isViewOnly
                ? 'bg-white text-[#1E2629] border-[#DCE2DC]'
                : 'bg-[#EEF5F0] text-[#075D30] border-[#CFE2D5]'
            }`}
          >
            {isViewOnly ? (
              <>
                <Eye className="w-3 h-3 text-[#64737A]" aria-hidden="true" />
                <span>{t.screen05ViewOnly}</span>
              </>
            ) : (
              <>
                <Download className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                <span>{t.screen05ViewAndDownload}</span>
              </>
            )}
          </span>
        </div>

        {/* Concise Permission Clarification */}
        <p className="text-[11px] text-[#5B6970] leading-relaxed">
          {isViewOnly ? t.screen05ViewOnlyDesc : t.screen05ViewAndDownloadDesc}
        </p>

        {/* Compact 2-Column Duration & Deadline Strip */}
        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#E8ECE7]">
          <div className="bg-white rounded-xl border border-[#E5E9E4] px-3 py-2.5">
            <span className="text-[10.5px] sm:text-[11px] text-[#64737A] font-medium flex items-center gap-1 leading-tight">
              <Calendar className="w-3 h-3 text-[#075D30] shrink-0" aria-hidden="true" />
              <span>{t.screen05AccessDuration}</span>
            </span>
            <p className="text-xs sm:text-[13px] font-bold text-[#1E2629] mt-1 tabular-nums">
              {grantDurationDays} {language === 'ne' ? 'दिन' : 'days'}
            </p>
            <p className="text-[10px] text-[#64737A] mt-0.5 leading-snug">
              {language === 'ne' ? 'लगभग' : 'Approx.'} {tentativeEndDate}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E9E4] px-3 py-2.5">
            <span className="text-[10.5px] sm:text-[11px] text-[#64737A] font-medium flex items-center gap-1 leading-tight">
              <Clock className="w-3 h-3 text-[#075D30] shrink-0" aria-hidden="true" />
              <span>{t.screen05AcceptanceDeadline}</span>
            </span>
            <p className="text-xs sm:text-[13px] font-bold text-[#1E2629] mt-1 tabular-nums">
              {formattedDeadline}
            </p>
            <p className="text-[10px] text-[#64737A] mt-0.5 leading-snug">
              {t.screen05DurationFromAcceptance.replace('{days}', String(grantDurationDays))}
            </p>
          </div>
        </div>

        {/* Optional Personal Note */}
        {invitationNote && (
          <div className="pt-3 border-t border-[#E8ECE7] space-y-1.5">
            <span className="text-[#64737A] font-medium text-[11px] flex items-center gap-1.5">
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
              {t.screen05PersonalNote}
            </span>
            <div className="bg-white border border-[#E5E9E4] rounded-xl px-3 py-2.5 text-xs text-[#3B4A50] italic leading-relaxed">
              &ldquo;{invitationNote}&rdquo;
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
