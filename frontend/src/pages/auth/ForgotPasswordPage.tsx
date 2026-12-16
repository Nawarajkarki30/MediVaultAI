import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { authApi } from '../../services/auth.api';
import { ArrowLeft, Loader2, CheckCircle2, ExternalLink } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setIsSubmitted(true);
      if (res.data?.resetLink) {
        setResetLink(res.data.resetLink);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      footer={
        <Link
          to="/auth/login"
          className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline inline-flex items-center gap-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to log in</span>
        </Link>
      }
    >
      {isSubmitted ? (
        <div className="space-y-5 text-center py-2">
          <div className="w-12 h-12 rounded-full bg-[#EAF5EC] text-[#075D30] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#1C2427] tracking-tight">Instructions Sent</h1>
            <p className="text-[13.5px] text-[#5B6971] leading-relaxed">
              If an account exists for{' '}
              <strong className="text-[#1C2427] font-semibold">{email}</strong>, we sent a one-time
              password recovery link.
            </p>
            <p className="text-xs text-[#78868E]">
              Check your inbox or spam folder. Recovery links expire after 60 minutes.
            </p>
          </div>

          {resetLink && (
            <div className="p-3.5 rounded-xl bg-[#F4FAF6] border border-[#DCEBE1] text-left text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#075D30]">
                <ExternalLink className="w-3.5 h-3.5 text-[#077A45]" />
                <span>Development Preview Link</span>
              </div>
              <p className="text-[#53616A] break-all bg-white p-2 rounded-lg border border-[#E2ECE5] font-mono text-[11px]">
                {resetLink}
              </p>
              <a
                href={resetLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#075D30] text-white font-semibold text-xs hover:bg-[#054A26] transition-colors"
              >
                Open Reset Password Screen
              </a>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h1 className="text-[22px] sm:text-[23px] font-bold text-[#1C2427] tracking-tight">
              Reset your password
            </h1>
            <p className="text-[13.5px] text-[#5C6A71] mt-1 leading-relaxed">
              Enter your email address and we&apos;ll send you a 60-minute recovery link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Email address
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-3.5 h-11 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] shadow-[0_1px_2px_rgba(16,36,24,0.03)] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all"
              />
            </div>

            <div className="pt-1.5">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending link...</span>
                  </>
                ) : (
                  <span>Send Reset Instructions</span>
                )}
              </button>
            </div>
          </form>
        </>
      )}
    </AuthLayout>
  );
};
