// frontend/src/components/family/invitation/EmailUnverifiedState.tsx
// MediVault AI — Calm Emerald Email Verification Guard Double-Bezel Card

import React, { useState } from 'react';
import { MailCheck, Send, CheckCircle2, AlertCircle, LogOut, Loader2 } from 'lucide-react';
import { authApi } from '../../../services/auth.api';
import { TranslationDictionary } from '../../../lib/translations';

interface EmailUnverifiedStateProps {
  email: string;
  onSwitchAccount: () => void;
  t: TranslationDictionary;
}

export const EmailUnverifiedState: React.FC<EmailUnverifiedStateProps> = ({
  email,
  onSwitchAccount,
  t,
}) => {
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleResend = async () => {
    setIsSending(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const res = await authApi.resendVerification(email);
      setStatusMessage(
        res.message || 'Verification link sent successfully. Please check your inbox.'
      );
      setIsError(false);
    } catch (err) {
      setStatusMessage(
        (err as Error).message || 'Failed to resend verification link. Please try again.'
      );
      setIsError(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 max-w-xl mx-auto">
      <div
        data-testid="email-unverified-state"
        role="region"
        aria-label={t.screen05UnverifiedTitle}
        className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-7"
      >
        <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-[#EEF1EC]">
          <div className="w-10 h-10 rounded-xl bg-[#EEF5F0] border border-[#CFE2D5] flex items-center justify-center text-[#075D30] shrink-0">
            <MailCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1E2629] tracking-tight">
              {t.screen05UnverifiedTitle}
            </h2>
            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EEF5F0] text-[#075D30] mt-0.5">
              Email Verification Mandatory
            </span>
          </div>
        </div>

        <div className="space-y-3.5 mb-5 text-xs sm:text-[13px] text-[#5B6970] leading-relaxed">
          <p className="bg-[#F5FAF7] p-3.5 rounded-xl border border-[#DCEAE0] text-[#1E2629] font-medium">
            {t.screen05UnverifiedDesc}
          </p>

          <p className="text-xs text-[#64737A] leading-relaxed">
            Signed in as <strong className="font-semibold text-[#1E2629]">{email}</strong>. Please
            verify your email address before viewing shared medical documents.
          </p>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`mb-5 p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              isError
                ? 'bg-[#FDF2F2] border-[#F3D4D4] text-[#C23B3B]'
                : 'bg-[#EEF5F0] border-[#CFE2D5] text-[#075D30]'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span className="font-medium">{statusMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={isSending}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 min-h-[44px] cursor-pointer"
          >
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{t.screen05ResendVerificationBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSwitchAccount}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#DCE2DC] hover:bg-[#FAF9F5] text-[#1E2629] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors min-h-[44px] cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#64737A]" aria-hidden="true" />
            <span>{t.screen05SwitchAccountBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
