// frontend/src/components/family/invitation/InvitationDeclinedState.tsx
// MediVault AI — Screen 05: Invitation Declined Terminal State
// Confirms that zero access grants were provisioned and status is permanently DECLINED.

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
    <div
      data-testid="invitation-declined-state"
      className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs max-w-xl mx-auto text-center space-y-6 animate-in zoom-in-95 duration-200"
    >
      {/* Icon */}
      <div className="w-16 h-16 rounded-3xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto shadow-2xs">
        <ShieldX className="w-8 h-8 text-slate-500" aria-hidden="true" />
      </div>

      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold mb-2">
          Status: Declined
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight">
          {t.screen05DeclinedTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
          {t.screen05DeclinedSubtitle}
          {inviterName ? ` (${inviterName})` : ''}
        </p>
      </div>

      {/* Confirmation Note */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed text-left space-y-1.5">
        <p className="font-semibold text-slate-800">
          ✓ Zero Access Grants Created
        </p>
        <p>
          You will not have access to any medical documents under this invitation. If this was done by mistake, please request a new invitation link from the patient.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onGoHome}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors min-h-[44px]"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>{t.screen05DeclinedHomeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onGoDashboard}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors min-h-[44px]"
        >
          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
          <span>{t.screen05ReturnDashboardBtn}</span>
        </button>
      </div>
    </div>
  );
};

