// frontend/src/components/family/invitation/AccountMismatchState.tsx
// MediVault AI — Safe Account Mismatch State (Zero PHI & Non-Enumerating)

import React from 'react';
import { Link } from 'react-router-dom';
import { UserX, LogOut, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface AccountMismatchStateProps {
  currentEmail: string;
  onSwitchAccount: () => void;
  t: TranslationDictionary;
}

export const AccountMismatchState: React.FC<AccountMismatchStateProps> = ({
  currentEmail,
  onSwitchAccount,
  t,
}) => {
  const mismatchDescription = t.screen05MismatchDesc.replace('{email}', currentEmail);

  return (
    <div
      data-testid="account-mismatch-state"
      role="region"
      aria-label={t.screen05MismatchTitle}
      className="bg-white rounded-2xl border border-amber-200/90 p-6 sm:p-8 shadow-xs max-w-xl mx-auto"
    >
      <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-amber-100">
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
          <UserX className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
            {t.screen05MismatchTitle}
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
            Identity Protection Active
          </span>
        </div>
      </div>

      <div className="space-y-4 mb-6 text-sm text-slate-600 leading-relaxed">
        <p className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-100 text-amber-900 font-medium text-xs sm:text-sm">
          {mismatchDescription}
        </p>

        <p className="text-xs text-slate-500 leading-relaxed">
          To maintain confidentiality and prevent unauthorized access, medical records can only be viewed by the exact email address specified by the patient.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onSwitchAccount}
          className="flex-1 py-3 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 min-h-[46px]"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.screen05SwitchAccountBtn}</span>
        </button>

        <Link
          to="/patient/dashboard"
          className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors focus:outline-hidden focus:ring-2 focus:ring-slate-400 min-h-[46px]"
        >
          <LayoutDashboard className="w-4 h-4 text-slate-500" />
          <span>{t.screen05ReturnDashboardBtn}</span>
        </Link>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400">
        <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>MediVault AI cryptographic identity binding prevents cross-account document access.</span>
      </div>
    </div>
  );
};
