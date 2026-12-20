// frontend/src/components/family/invitation/AccountMismatchState.tsx
// MediVault AI — Safe Zero-PHI Account Mismatch Double-Bezel Card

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
    <div className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 max-w-xl mx-auto">
      <div
        data-testid="account-mismatch-state"
        role="region"
        aria-label={t.screen05MismatchTitle}
        className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-7"
      >
        <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-[#EEF1EC]">
          <div className="w-10 h-10 rounded-xl bg-[#FDF6EA] border border-[#F2DFBA] flex items-center justify-center text-[#C9851A] shrink-0">
            <UserX className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1E2629] tracking-tight">
              {t.screen05MismatchTitle}
            </h2>
            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FDF6EA] text-[#9A630F] mt-0.5">
              Identity Protection Active
            </span>
          </div>
        </div>

        <div className="space-y-3.5 mb-6 text-xs sm:text-[13px] text-[#5B6970] leading-relaxed">
          <p className="bg-[#FDF6EA]/70 p-3.5 rounded-xl border border-[#F2DFBA] text-[#7D500C] font-medium">
            {mismatchDescription}
          </p>

          <p className="text-xs text-[#64737A] leading-relaxed">
            To protect patient confidentiality, shared medical reports can only be opened by the
            exact email address that received the invitation.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onSwitchAccount}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors min-h-[44px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.screen05SwitchAccountBtn}</span>
          </button>

          <Link
            to="/patient/dashboard"
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#DCE2DC] hover:bg-[#FAF9F5] text-[#1E2629] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors min-h-[44px]"
          >
            <LayoutDashboard className="w-4 h-4 text-[#64737A]" aria-hidden="true" />
            <span>{t.screen05ReturnDashboardBtn}</span>
          </Link>
        </div>

        <div className="mt-5 pt-4 border-t border-[#EEF1EC] flex items-center gap-2 text-[11px] text-[#7B8990]">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Identity binding prevents cross-account document access.</span>
        </div>
      </div>
    </div>
  );
};
