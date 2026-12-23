import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../services/auth.api';
import { PolicyModal } from '../../components/auth/PolicyModal';
import {
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Send,
  ExternalLink,
} from 'lucide-react';

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const RegisterPage: React.FC = () => {
  const { user, isAuthenticated, isLoading: isAuthLoading, register } = useAuth();

  // Form State
  const [accountType, setAccountType] = useState<'patient' | 'companion'>('patient');
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  // Status State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verificationLink, setVerificationLink] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  // Policy Modal State
  const [modalType, setModalType] = useState<'terms' | 'privacy' | null>(null);

  if (!isAuthLoading && isAuthenticated && user?.emailVerified && step === 1) {
    const defaultRedirect =
      user.role === 'FAMILY_MEMBER'
        ? '/family/shared-with-me'
        : user.role === 'COMPANION'
          ? '/companion/dashboard'
          : user.role === 'ADMIN'
            ? '/admin/dashboard'
            : '/patient/dashboard';
    return <Navigate to={defaultRedirect} replace />;
  }

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (pass.length >= 12 || (/[A-Z]/.test(pass) && /[a-z]/.test(pass))) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const strength = calculatePasswordStrength(password);
  const strengthLabels = ['Too short', 'Acceptable', 'Good', 'Strong', 'Very strong'];
  const strengthColors = [
    'bg-[#E6EEE9]',
    'bg-[#B9DCC6]',
    'bg-[#5CB080]',
    'bg-[#17824D]',
    'bg-[#075D30]',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (trimmedName.length < 2) {
      setErrorMessage('Full name must be at least 2 characters.');
      return;
    }
    if (trimmedName.length > 100) {
      setErrorMessage('Full name must not exceed 100 characters.');
      return;
    }
    if (!normalizedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!EMAIL_FORMAT_REGEX.test(normalizedEmail)) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (password.length > 128) {
      setErrorMessage('Password must not exceed 128 characters.');
      return;
    }
    if (password.trim().length === 0) {
      setErrorMessage('Password cannot consist only of spaces.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!agreeToTerms) {
      setErrorMessage('You must agree to the Terms of Service and Privacy Policy to register.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await register({
        fullName: trimmedName,
        email: normalizedEmail,
        password,
        confirmPassword,
        agreeToTerms,
      });

      if (result.verificationLink) {
        setVerificationLink(result.verificationLink);
      }
      setStep(2);
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        try {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch {
          // Ignore in non-scrolling test environments
        }
      }
    } catch (err) {
      setErrorMessage((err as Error).message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      const res = await authApi.resendVerification(email);
      setResendStatus(res.message || 'Verification link sent!');
      if (res.data?.verificationLink) {
        setVerificationLink(res.data.verificationLink);
      }
      setResendCooldown(60);
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setResendStatus((err as Error).message || 'Failed to resend email.');
    }
  };

  const inputClasses =
    'w-full px-3.5 h-11 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] shadow-[0_1px_2px_rgba(16,36,24,0.03)] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all';

  return (
    <AuthLayout
      footer={
        step === 1 ? (
          <>
            Already have an account?{' '}
            <Link
              to="/auth/login"
              className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
            >
              Log in
            </Link>
          </>
        ) : (
          <Link
            to="/auth/login"
            className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline"
          >
            Back to log in
          </Link>
        )
      }
    >
      {/* Heading */}
      {step === 1 && (
        <div className="mb-4">
          <h1 className="text-[21px] sm:text-[23px] font-bold text-[#1C2427] tracking-tight">
            {accountType === 'companion' ? 'Hospital Companion' : 'Create your account'}
          </h1>
          <p className="text-[13px] text-[#5C6A71] mt-1">
            {accountType === 'companion'
              ? 'Patient Support Assistant onboarding.'
              : 'Organize your medical reports privately in one vault.'}
          </p>
        </div>
      )}

      {/* Recessed Segmented Account Switcher (Strictly Single-Line Across All Mobile Widths) */}
      {step === 1 && (
        <div
          role="tablist"
          aria-label="Account registration type"
          className="grid grid-cols-2 gap-1 p-1 mb-4 rounded-[11px] bg-[#F1F3EF] border border-[#E4E9E3]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'patient'}
            onClick={() => setAccountType('patient')}
            className={`py-1.5 px-2 rounded-[8px] text-[11.5px] sm:text-[12.5px] whitespace-nowrap transition-all min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 ${
              accountType === 'patient'
                ? 'bg-white text-[#1C2427] font-semibold shadow-[0_1px_2px_rgba(14,38,24,0.06)]'
                : 'text-[#627077] font-medium hover:text-[#1C2427]'
            }`}
          >
            Personal / Patient
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'companion'}
            onClick={() => setAccountType('companion')}
            className={`py-1.5 px-2 rounded-[8px] text-[11.5px] sm:text-[12.5px] whitespace-nowrap transition-all min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 ${
              accountType === 'companion'
                ? 'bg-white text-[#1C2427] font-semibold shadow-[0_1px_2px_rgba(14,38,24,0.06)]'
                : 'text-[#627077] font-medium hover:text-[#1C2427]'
            }`}
          >
            Hospital Companion
          </button>
        </div>
      )}

      {/* Step 1: Companion Onboarding Info */}
      {step === 1 && accountType === 'companion' ? (
        <div className="space-y-4 text-left">
          <div className="p-4 rounded-xl bg-[#F6FAF7] border border-[#E1ECE4] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[#1C2427] font-semibold text-[13.5px]">
                Patient Support Assistant Registration
              </p>
              <span className="text-[11px] font-medium text-[#075D30] bg-[#E8F4EC] px-2 py-0.5 rounded-md shrink-0">
                Open Now
              </span>
            </div>
            <p className="text-[13px] text-[#53616A] leading-relaxed">
              Hospital Companions are verified non-medical assistants who help elderly or
              unaccompanied patients with hospital check-in, OPD registration, waiting queues, and
              lab report pickup.
            </p>
          </div>

          <div className="space-y-2.5 text-[13px] text-[#53616A] leading-relaxed px-0.5">
            <p>
              <strong className="text-[#1C2427] font-semibold">Credential review:</strong>{' '}
              Applicants submit national identification and service hospitals for review before
              account activation.
            </p>
            <p>
              <strong className="text-[#1C2427] font-semibold">Strict privacy:</strong> Approved
              companions sign in through the main Log in page with zero automatic access to private
              medical vaults.
            </p>
          </div>

          <div className="pt-1 space-y-2">
            <Link
              to="/companion/apply"
              className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]"
            >
              Apply as Hospital Companion
            </Link>
            <button
              type="button"
              onClick={() => setAccountType('patient')}
              className="w-full h-10 px-4 rounded-[11px] bg-white border border-[#D4DDD7] hover:bg-[#F5F7F4] text-[#1C2427] font-medium text-xs transition-all"
            >
              Create Personal / Patient Account Instead
            </button>
          </div>
        </div>
      ) : step === 1 ? (
        <>
          {/* Error Message Alert */}
          {errorMessage && (
            <div
              className="mb-4 p-3.5 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-[13px] flex items-start gap-2.5"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <p className="font-medium leading-snug">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            {/* Full Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-fullname"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Full name
              </label>
              <input
                id="register-fullname"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className={inputClasses}
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-email"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className={inputClasses}
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-password"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className={`${inputClasses} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7E8D94] hover:text-[#1E2629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 rounded-r-[11px] min-w-[42px] justify-center"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {password.length === 0 ? (
                <p className="text-[11.5px] text-[#78868E]">At least 8 characters.</p>
              ) : (
                <div className="pt-1 flex items-center justify-between gap-3">
                  <div className="flex gap-1 h-1 flex-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`flex-1 rounded-full transition-colors ${
                          strength >= level ? strengthColors[strength] : 'bg-[#EAEFEA]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-[#5B6971] shrink-0">
                    {strengthLabels[strength]}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-confirm-password"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className={`${inputClasses} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7E8D94] hover:text-[#1E2629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 rounded-r-[11px] min-w-[42px] justify-center"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Terms and Privacy Checkbox */}
            <div className="pt-1 flex items-start gap-2.5">
              <input
                id="agree-terms"
                type="checkbox"
                required
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-[#075D30] border-[#C5D4CB] focus:ring-[#075D30] focus:ring-2 cursor-pointer"
              />
              <label htmlFor="agree-terms" className="text-xs text-[#5B6971] leading-relaxed">
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => setModalType('terms')}
                  className="text-[#075D30] hover:underline font-semibold"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => setModalType('privacy')}
                  className="text-[#075D30] hover:underline font-semibold"
                >
                  Privacy Policy
                </button>
                , and understand MediVault AI is informational only.
              </label>
            </div>

            {/* Submit CTA */}
            <div className="pt-1.5">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </form>
        </>
      ) : (
        /* Step 2: Email Verification Notice */
        <div className="space-y-5 text-center py-2">
          <div className="w-12 h-12 rounded-full bg-[#EAF5EC] text-[#075D30] flex items-center justify-center mx-auto">
            <Mail className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#1C2427]">Check your email</h1>
            <p className="text-[13.5px] text-[#5B6971] leading-relaxed">
              We sent a verification link to{' '}
              <strong className="text-[#1C2427] font-semibold">{email}</strong>.
            </p>
            <p className="text-xs text-[#78868E] leading-relaxed">
              Open the link in that email to activate your MediVault AI health vault.
            </p>
          </div>

          {verificationLink && (
            <div className="p-3.5 rounded-xl bg-[#F4FAF6] border border-[#DCEBE1] text-left text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#075D30]">
                <ExternalLink className="w-3.5 h-3.5 text-[#077A45]" />
                <span>Development Preview Link</span>
              </div>
              <p className="text-[#53616A] break-all bg-white p-2 rounded-lg border border-[#E2ECE5] font-mono text-[11px]">
                {verificationLink}
              </p>
              <a
                href={verificationLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#075D30] text-white font-semibold text-xs hover:bg-[#054A26] transition-colors"
              >
                Verify Email Now
              </a>
            </div>
          )}

          <div className="space-y-3 pt-1">
            {resendStatus && (
              <div className="p-3 rounded-xl bg-[#F3FAF5] border border-[#CFE3D6] text-xs text-[#075D30] flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#077A45] shrink-0" />
                <span>{resendStatus}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
              className="w-full h-11 px-4 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] text-[#1C2427] text-sm font-semibold hover:bg-[#F3F6F4] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 text-[#075D30]" />
              <span>
                {resendCooldown > 0
                  ? `Resend available in ${resendCooldown}s`
                  : 'Resend verification email'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Policy Modal */}
      {modalType && (
        <PolicyModal isOpen={true} type={modalType} onClose={() => setModalType(null)} />
      )}
    </AuthLayout>
  );
};
