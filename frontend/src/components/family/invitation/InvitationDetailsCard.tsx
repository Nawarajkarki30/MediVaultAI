// frontend/src/components/family/invitation/InvitationDetailsCard.tsx
// MediVault AI — Screen 05: Invitation Details Card Component
// Displays inviter info, permission level, duration from acceptance, deadline, and personal note.

import React from 'react';
import { User, Shield, Eye, Download, Calendar, Clock, MessageSquareQuote } from 'lucide-react';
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
  // Format token expiration deadline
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

  // Compute calculated tentative end date from acceptance
  const tentativeEndDate = React.useMemo(() => {
    const target = new Date(Date.now() + grantDurationDays * 24 * 60 * 60 * 1000);
    return target.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [grantDurationDays, language]);

  const isViewOnly = permissionLevel === 'VIEW_ONLY';

  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <User className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
        <h3 className="text-sm font-bold text-navy-950 uppercase tracking-wider">
          {t.screen05DetailsHeading}
        </h3>
      </div>

      {/* Main Details Box */}
      <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
        {/* Row 1: Invited by */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
          <span className="text-slate-500 font-medium flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {t.screen05InvitedBy}
          </span>
          <span className="font-bold text-slate-900">
            {inviterName}{' '}
            <span className="text-slate-500 font-normal">
              ({relationship ? relationship : 'Patient'})
            </span>
          </span>
        </div>

        {/* Row 2: Access Permission */}
        <div className="space-y-1.5 pt-2 border-t border-slate-200/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
            <span className="text-slate-500 font-medium flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {t.screen05AccessPermission}
            </span>
            <span
              data-testid="permission-level-badge"
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border self-start sm:self-auto ${
                isViewOnly
                  ? 'bg-blue-50 text-blue-700 border-blue-200/80'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200/80'
              }`}
            >
              {isViewOnly ? (
                <>
                  <Eye className="w-3 h-3 text-blue-600" aria-hidden="true" />
                  <span>{t.screen05ViewOnly}</span>
                </>
              ) : (
                <>
                  <Download className="w-3 h-3 text-indigo-600" aria-hidden="true" />
                  <span>{t.screen05ViewAndDownload}</span>
                </>
              )}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 pl-5.5 leading-relaxed">
            {isViewOnly ? t.screen05ViewOnlyDesc : t.screen05ViewAndDownloadDesc}
          </p>
        </div>

        {/* Row 3: Access Duration */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 text-xs sm:text-sm pt-2 border-t border-slate-200/60">
          <span className="text-slate-500 font-medium flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {t.screen05AccessDuration}
          </span>
          <div className="text-left sm:text-right">
            <span className="font-bold text-slate-900 block">
              {grantDurationDays} {language === 'ne' ? 'दिन' : 'days'}
            </span>
            <span className="text-[11px] text-slate-500">
              ({t.screen05DurationFromAcceptance.replace('{days}', String(grantDurationDays))} — {language === 'ne' ? 'लगभग' : 'Approx.'} {tentativeEndDate})
            </span>
          </div>
        </div>

        {/* Row 4: Acceptance Deadline */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm pt-2 border-t border-slate-200/60">
          <span className="text-slate-500 font-medium flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {t.screen05AcceptanceDeadline}
          </span>
          <span className="font-semibold text-slate-700 text-xs">
            {formattedDeadline}
          </span>
        </div>

        {/* Row 5: Optional Personal Note */}
        {invitationNote && (
          <div className="pt-2 border-t border-slate-200/60 space-y-1">
            <span className="text-slate-500 font-medium text-xs flex items-center gap-1.5">
              <MessageSquareQuote className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {t.screen05PersonalNote}
            </span>
            <div className="bg-white/80 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 italic leading-relaxed">
              &ldquo;{invitationNote}&rdquo;
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

