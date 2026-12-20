// frontend/src/components/family/invitation/InvitationDeclinedState.tsx
// MediVault AI — Calm Stationery Invitation Declined Terminal Card

import React from 'react';
import { ShieldX, Home, LayoutDashboard } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';
import { DashboardLanguage } from '../../../types/dashboard';

interface InvitationDeclinedStateProps {
  inviterName?: string;
  t: TranslationDictionary;
  language: DashboardLanguage;
  onGoHome: () => void;
  onGoDashboard: () => void;
}

export const InvitationDeclinedState: React.FC<InvitationDeclinedStateProps> = ({
  inviterName,
  t,
  onGoHome,
  onGoDashboard,
}) => {
  return (
    <div className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 max-w-xl mx-auto animate-in zoom-in-95 duration-200">
      <div
        data-testid="invitation-declined-state"
        className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-8 text-center space-y-5"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#F4F5F0] border border-[#E0E5DF] flex items-center justify-center text-[#64737A] mx-auto">
          <ShieldX className="w-6 h-6" aria-hidden="true" />
        </div>

        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F4F5F0] text-[#5B6970] text-[11px] font-semibold mb-2">
            Declined
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight">
            {t.screen05DeclinedTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#64737A] mt-1 max-w-md mx-auto leading-relaxed">
            {t.screen05DeclinedSubtitle}
            {inviterName ? ` (${inviterName})` : ''}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-xs text-[#5B6970] leading-relaxed text-left space-y-1">
          <p className="font-semibold text-[#1E2629]">Zero Access Grants Created</p>
          <p>
            You will not have access to any medical documents under this invitation. If you changed
            your mind, please ask the patient for a new invitation link.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onGoHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t.screen05DeclinedHomeBtn}</span>
          </button>

          <button
            type="button"
            onClick={onGoDashboard}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#DCE2DC] text-[#1E2629] hover:bg-[#FAF9F5] text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4 text-[#64737A]" aria-hidden="true" />
            <span>{t.screen05ReturnDashboardBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
