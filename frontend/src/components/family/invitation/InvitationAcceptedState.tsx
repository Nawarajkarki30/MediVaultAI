// frontend/src/components/family/invitation/InvitationAcceptedState.tsx
// MediVault AI — Calm Emerald Acceptance Confirmation Double-Bezel Card

import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Shield, Calendar, FileText, LayoutDashboard, Home, ArrowRight } from 'lucide-react';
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
    <div className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 max-w-2xl mx-auto animate-in zoom-in-95 duration-200">
      <div
        data-testid="invitation-accepted-state"
        className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-8 text-center space-y-5"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#EEF5F0] border border-[#CFE2D5] flex items-center justify-center text-[#075D30] mx-auto">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF5F0] text-[#075D30] text-[11px] font-semibold mb-2">
            Access Granted
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight">
            {t.screen05AcceptedTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#64737A] mt-1 max-w-md mx-auto">
            {t.screen05AcceptedSubtitle} (Invited by{' '}
            <strong className="text-[#1E2629] font-semibold">{inviterName}</strong>)
          </p>
        </div>

        <div className="bg-[#FAF9F5] border border-[#E5E9E4] rounded-2xl p-4 sm:p-5 text-left space-y-3">
          <h3 className="text-[11px] font-bold text-[#64737A] uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
            {t.screen05AcceptedSummaryHeading}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#E8ECE7] text-xs">
            <div className="p-3 bg-white rounded-xl border border-[#E5E9E4]">
              <span className="text-[#64737A] block mb-0.5">{t.screen05AcceptedPermission}</span>
              <span className="font-semibold text-[#1E2629]">
                {isViewOnly ? t.screen05ViewOnly : t.screen05ViewAndDownload}
              </span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-[#E5E9E4]">
              <span className="text-[#64737A] block mb-0.5">{t.screen05AcceptedDocuments}</span>
              <span className="font-semibold text-[#1E2629] inline-flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                {grant?.documentCount || 0} {language === 'ne' ? 'कागजात' : 'documents'}
              </span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-[#E5E9E4]">
              <span className="text-[#64737A] block mb-0.5">{t.screen05AcceptedExpires}</span>
              <span
                className="font-semibold text-[#1E2629] inline-flex items-center gap-1 truncate max-w-full"
                title={formattedExpiresAt}
              >
                <Calendar className="w-3.5 h-3.5 text-[#075D30] shrink-0" aria-hidden="true" />
                <span className="truncate">{formattedExpiresAt}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F5FAF7] border border-[#DCEAE0] text-left text-xs text-[#2D4739] leading-relaxed">
          <p className="font-semibold text-[#075D30] mb-0.5">
            {language === 'ne' ? 'अर्को चरण' : 'Next step'}
          </p>
          <p>{t.screen05AcceptedWorkspaceNotice}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <Link
            to="/family/shared-with-me"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[44px]"
          >
            <span>{language === 'ne' ? 'साझा कागजातहरू खोल्नुहोस्' : 'Open Shared Documents'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={onGoDashboard}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#DCE2DC] text-[#1E2629] hover:bg-[#FAF9F5] text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4 text-[#64737A]" aria-hidden="true" />
            <span>{t.screen05AcceptedDashboardBtn}</span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[#5B6970] hover:text-[#1E2629] hover:bg-[#FAF9F5] text-xs sm:text-sm font-medium transition-colors min-h-[44px] cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#64737A]" aria-hidden="true" />
            <span>{t.screen05BackToHomeBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
