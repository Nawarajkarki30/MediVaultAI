// frontend/src/components/family/invitation/EmailUnverifiedState.tsx
// MediVault AI — Email Unverified Guard State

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
      setStatusMessage(res.message || 'Verification link sent successfully. Please check your inbox.');
      setIsError(false);
    } catch (err) {
      setStatusMessage((err as Error).message || 'Failed to resend verification link. Please try again.');
      setIsError(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      data-testid="email-unverified-state"
      role="region"
      aria-label={t.screen05UnverifiedTitle}
      className="bg-white rounded-2xl border border-blue-200/90 p-6 sm:p-8 shadow-xs max-w-xl mx-auto"
    >
      <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-blue-100">
        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-brand-600 shrink-0">
          <MailCheck className="w-5 h-5 text-brand-600" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
            {t.screen05UnverifiedTitle}
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-100 text-brand-800">
            Email Verification Mandatory
          </span>
        </div>
      </div>

      <div className="space-y-4 mb-6 text-sm text-slate-600 leading-relaxed">
        <p className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-100 text-brand-900 font-medium text-xs sm:text-sm">
          {t.screen05UnverifiedDesc}
        </p>

        <p className="text-xs text-slate-500 leading-relaxed">
          Logged in as <strong className="font-semibold text-slate-800">{email}</strong>. For clinical security, MediVault AI requires all invitation recipients to verify ownership of their email address before any document manifest or medical data can be accessed.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`mb-5 p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-200 ${
            isError
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {isError ? (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <span className="font-medium">{statusMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={handleResend}
          disabled={isSending}
          className="flex-1 py-3 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60 min-h-[46px]"
        >
          {isSending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>{t.screen05ResendVerificationBtn}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onSwitchAccount}
          className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors focus:outline-hidden focus:ring-2 focus:ring-slate-400 min-h-[46px]"
        >
          <LogOut className="w-4 h-4 text-slate-500" />
          <span>{t.screen05SwitchAccountBtn}</span>
        </button>
      </div>
    </div>
  );
};
