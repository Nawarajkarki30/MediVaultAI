// frontend/src/components/family/invitation/InvitationAcceptedState.tsx
// MediVault AI — Screen 05: Acceptance Success Terminal State
// Renders celebration confirmation, active grant expiration, and honest workspace guidance.

import React from 'react';
import { CheckCircle2, Shield, Calendar, FileText, LayoutDashboard, Home } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';
import { DashboardLanguage } from '../../../types/dashboard';
import { AcceptInvitationResponse } from '../../../types/familySharingInvite';

interface InvitationAcceptedStateProps {
  grant?: AcceptInvitationResponse['grant'];
  inviterName: string;
  t: TranslationDictionary;
  language: DashboardLanguage;
  onGoDashboard: () => void;
  onGoHome: () => void;
}

export const InvitationAcceptedState: React.FC<InvitationAcceptedStateProps> = ({
  grant,
  inviterName,
  t,
  language,
  onGoDashboard,
  onGoHome,
}) => {
  // Localized expiration date from backend grant
  const formattedExpiresAt = React.useMemo(() => {
    if (!grant?.expiresAt) return 'Active per patient settings';
    try {
      const d = new Date(grant.expiresAt);
      if (isNaN(d.getTime())) return grant.expiresAt;
      return d.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return grant.expiresAt;
    }
  }, [grant?.expiresAt, language]);

  const isViewOnly = grant?.permissionLevel === 'VIEW_ONLY';

  return (
    <div
      data-testid="invitation-accepted-state"
      className="bg-white rounded-3xl border border-emerald-200/80 p-6 sm:p-10 shadow-xs max-w-2xl mx-auto text-center space-y-6 animate-in zoom-in-95 duration-200"
    >
      {/* Celebration Icon */}
      <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto shadow-2xs">
        <CheckCircle2 className="w-9 h-9 text-emerald-600" aria-hidden="true" />
      </div>

      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
          ✓ Access Granted
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight">
          {t.screen05AcceptedTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
          {t.screen05AcceptedSubtitle} (Invited by <strong className="text-slate-800">{inviterName}</strong>)
        </p>
      </div>

      {/* Granted Access Summary Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left space-y-3.5">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
          {t.screen05AcceptedSummaryHeading}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200/70 text-xs">
          {/* Permission */}
          <div className="p-3 bg-white rounded-xl border border-slate-200/80">
            <span className="text-slate-400 block mb-1">{t.screen05AcceptedPermission}</span>
            <span className="font-bold text-slate-900 inline-flex items-center gap-1">
              {isViewOnly ? t.screen05ViewOnly : t.screen05ViewAndDownload}
            </span>
          </div>

          {/* Documents */}
          <div className="p-3 bg-white rounded-xl border border-slate-200/80">
            <span className="text-slate-400 block mb-1">{t.screen05AcceptedDocuments}</span>
            <span className="font-bold text-slate-900 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-brand-600" />
              {grant?.documentCount || 0} {language === 'ne' ? 'कागजात' : 'documents'}
            </span>
          </div>

          {/* Expiration */}
          <div className="p-3 bg-white rounded-xl border border-slate-200/80">
            <span className="text-slate-400 block mb-1">{t.screen05AcceptedExpires}</span>
            <span className="font-bold text-slate-900 flex items-center gap-1 truncate" title={formattedExpiresAt}>
              <Calendar className="w-3.5 h-3.5 text-brand-600 shrink-0" />
              {formattedExpiresAt}
            </span>
          </div>
        </div>
      </div>

      {/* Honest Workspace Guidance Callout */}
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-left text-xs text-brand-900 leading-relaxed space-y-1">
        <p className="font-semibold text-brand-950 flex items-center gap-1.5">
          <span>ℹ️</span> {language === 'ne' ? 'अर्को चरण सूचना' : 'Next Action Guidance'}
        </p>
        <p>{t.screen05AcceptedWorkspaceNotice}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onGoDashboard}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors min-h-[44px]"
        >
          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
          <span>{t.screen05AcceptedDashboardBtn}</span>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors min-h-[44px]"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>{t.screen05BackToHomeBtn}</span>
        </button>
      </div>
    </div>
  );
};
