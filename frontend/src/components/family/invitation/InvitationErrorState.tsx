// frontend/src/components/family/invitation/InvitationErrorState.tsx
// MediVault AI — Calm Double-Bezel Error / Unavailable State (Human-Friendly Copy)

import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, LayoutDashboard } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationErrorStateProps {
  t: TranslationDictionary;
  customMessage?: string;
  isAuthenticated?: boolean;
}

export const InvitationErrorState: React.FC<InvitationErrorStateProps> = ({
  t,
  customMessage,
  isAuthenticated = false,
}) => {
  const safeMessage =
    customMessage && /failed to fetch|networkerror|load failed/i.test(customMessage)
      ? 'We could not verify this invitation link right now. Please check your connection and try again.'
      : customMessage || t.screen05InvalidDesc;

  return (
    <div className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 max-w-lg mx-auto">
      <div
        data-testid="invitation-error-state"
        role="region"
        aria-label={t.screen05InvalidTitle}
        className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-8 text-center"
      >
        <div className="w-11 h-11 rounded-2xl bg-[#FDF6EA] border border-[#F2DFBA] flex items-center justify-center text-[#C9851A] mx-auto mb-4">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight mb-2">
          {t.screen05InvalidTitle}
        </h2>

        <p className="text-xs sm:text-sm text-[#64737A] leading-relaxed max-w-md mx-auto mb-6">
          {safeMessage}
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5 justify-center max-w-sm mx-auto">
          <Link
            to="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors min-h-[44px]"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t.screen05BackToHomeBtn}</span>
          </Link>

          {isAuthenticated && (
            <Link
              to="/patient/dashboard"
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#DCE2DC] hover:bg-[#FAF9F5] text-[#1E2629] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors min-h-[44px]"
            >
              <LayoutDashboard className="w-4 h-4 text-[#64737A]" aria-hidden="true" />
              <span>{t.screen05ReturnDashboardBtn}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
