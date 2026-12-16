import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { authApi } from '../../services/auth.api';
import { AuthResponse, SafeUser } from '../../types/auth';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  ArrowLeft,
  Send,
  ExternalLink,
} from 'lucide-react';

// Deduplicates concurrent in-flight verification requests for the same token
// (e.g., React 19 StrictMode development double-invocation) while allowing the
// active remounted effect to await the shared promise cleanly and never get stuck loading.
const inFlightVerificationRequests = new Map<string, Promise<AuthResponse<{ user: SafeUser }>>>();

function verifyEmailOnceInFlight(token: string): Promise<AuthResponse<{ user: SafeUser }>> {
  const existing = inFlightVerificationRequests.get(token);
  if (existing) {
    return existing;
  }

  const requestPromise = authApi.verifyEmail(token).finally(() => {
    inFlightVerificationRequests.delete(token);
  });
  inFlightVerificationRequests.set(token, requestPromise);
  return requestPromise;
}

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Manual Resend State
  const [email, setEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [devVerificationLink, setDevVerificationLink] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    setIsLoading(true);
    setIsSuccess(false);
    setErrorMessage(null);

    verifyEmailOnceInFlight(token)
      .then(() => {
        if (!cancelled) {
          setIsSuccess(true);
          setErrorMessage(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setIsSuccess(false);
          setErrorMessage(
            (err as Error).message ||
              'This verification link is invalid or has expired. Please request a new link below.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleManualResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsResending(true);
    setResendMessage(null);
    setDevVerificationLink(null);
    try {
      const res = await authApi.resendVerification(email.trim());
      setResendMessage(res.message || 'Verification link sent!');
      if (res.data?.verificationLink) {
        setDevVerificationLink(res.data.verificationLink);
      }
    } catch (err) {
      setResendMessage((err as Error).message || 'Failed to resend verification email.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout
      footer={
        !isLoading && !isSuccess ? (
          <Link
            to="/auth/login"
            className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline inline-flex items-center gap-1.5 rounded"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to log in</span>
          </Link>
        ) : undefined
      }
    >
      {/* State 1: Verifying Token with Spinner */}
      {isLoading && (
        <div className="py-8 space-y-3 text-center">
          <Loader2 className="w-9 h-9 text-[#075D30] animate-spin mx-auto" />
          <h1 className="text-xl font-bold text-[#1C2427]">Verifying your email...</h1>
          <p className="text-[13.5px] text-[#5B6971]">
            Confirming your verification link, one moment.
          </p>
        </div>
      )}

      {/* State 2: Verification Successful */}
      {!isLoading && isSuccess && (
        <div className="py-2 space-y-5 text-center">
          <div className="w-12 h-12 rounded-full bg-[#EAF5EC] text-[#075D30] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#1C2427] tracking-tight">
              Email Verified Successfully!
            </h1>
            <p className="text-[13.5px] text-[#5B6971] leading-relaxed">
              Your MediVault AI account is active. You can now sign in to your health vault.
            </p>
          </div>

          <Link
            to="/auth/login"
            className="inline-flex items-center justify-center w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all"
          >
            Continue to Log In
          </Link>
        </div>
      )}

      {/* State 3: Expired / Invalid Token or Manual Request */}
      {!isLoading && !isSuccess && (
        <div className="space-y-4 text-left">
          {errorMessage ? (
            <>
              <div className="space-y-1">
                <h1 className="text-xl font-bold text-[#1C2427] tracking-tight">
                  Verification link expired
                </h1>
                <p className="text-[13.5px] text-[#5B6971]">
                  Request a fresh verification link below.
                </p>
              </div>
              <div
                className="p-3.5 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-[13px] flex items-start gap-2.5"
                role="alert"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <p className="font-medium leading-snug">{errorMessage}</p>
              </div>
            </>
          ) : (
            <div className="space-y-1 text-center">
              <div className="w-12 h-12 rounded-full bg-[#EAF5EC] text-[#075D30] flex items-center justify-center mx-auto mb-2.5">
                <Mail className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-[#1C2427] tracking-tight">
                Request verification link
              </h1>
              <p className="text-[13.5px] text-[#5B6971]">
                Enter your email address to receive a new link.
              </p>
            </div>
          )}

          {resendMessage && (
            <div className="p-3 rounded-xl bg-[#F3FAF5] border border-[#CFE3D6] text-xs text-[#075D30] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#077A45] shrink-0" />
              <span>{resendMessage}</span>
            </div>
          )}

          {devVerificationLink && (
            <div className="p-3.5 rounded-xl bg-[#F4FAF6] border border-[#DCEBE1] text-left text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#075D30]">
                <ExternalLink className="w-3.5 h-3.5 text-[#077A45]" />
                <span>Development Preview Link</span>
              </div>
              <p className="text-[#53616A] break-all bg-white p-2 rounded-lg border border-[#E2ECE5] font-mono text-[11px]">
                {devVerificationLink}
              </p>
              <a
                href={devVerificationLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#075D30] text-white font-semibold text-xs hover:bg-[#054A26] transition-colors"
              >
                Verify Email Now
              </a>
            </div>
          )}

          <form onSubmit={handleManualResend} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="verify-email-input"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Email address
              </label>
              <input
                id="verify-email-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-3.5 h-11 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] shadow-[0_1px_2px_rgba(16,36,24,0.03)] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isResending}
              className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isResending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Verification Link</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </AuthLayout>
  );
};
