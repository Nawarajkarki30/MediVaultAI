// frontend/src/components/family/invitation/InvitationAuthGate.tsx
// MediVault AI — Screen A: Zero-PHI Recipient Sign-In / Register Double-Bezel Gate

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { TranslationDictionary } from '../../../lib/translations';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User as UserIcon,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface InvitationAuthGateProps {
  t: TranslationDictionary;
  onAuthSuccess: () => void;
  initialEmail?: string;
}

const stripTrailingArrow = (label: string) => label.replace(/\s*(?:->|→|➔|➜)\s*$/, '');

export const InvitationAuthGate: React.FC<InvitationAuthGateProps> = ({
  t,
  onAuthSuccess,
  initialEmail = '',
}) => {
  const { login, register } = useAuth();

  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registrationSuccessEmail, setRegistrationSuccessEmail] = useState<string | null>(null);

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };
  const strength = calculatePasswordStrength(password);
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const strengthColors = [
    'bg-[#E5E9E4]',
    'bg-[#C23B3B]',
    'bg-[#C9851A]',
    'bg-[#078353]',
    'bg-[#075D30]',
  ];

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage(t.screen05EmailPlaceholder);
      return;
    }
    if (!password) {
      setErrorMessage(t.screen05PasswordPlaceholder);
      return;
    }

    setIsLoading(true);
    try {
      await login(trimmedEmail, password);
      onAuthSuccess();
    } catch (err) {
      const error = err as Error & { code?: string; status?: number };
      const rawMsg = error.message || '';
      setErrorMessage(
        /failed to fetch|network/i.test(rawMsg)
          ? 'Unable to reach MediVault AI right now. Please check your connection and try again.'
          : rawMsg || 'Invalid email or password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setErrorMessage('Full name is required.');
      return;
    }
    if (!trimmedEmail) {
      setErrorMessage('Email address is required.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!agreeToTerms) {
      setErrorMessage('Please accept the Terms of Service to create an account.');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        confirmPassword,
        agreeToTerms,
      });
      setRegistrationSuccessEmail(trimmedEmail);
    } catch (err) {
      const error = err as Error & { code?: string; status?: number };
      const rawMsg = error.message || '';
      setErrorMessage(
        /failed to fetch|network/i.test(rawMsg)
          ? 'Unable to reach MediVault AI right now. Please check your connection and try again.'
          : rawMsg || 'Registration failed. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-7">
        {/* Card Header */}
        <div className="mb-5">
          <h2 className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight mb-1">
            {t.screen05CardTitle}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#64737A] leading-relaxed">
            {t.screen05CardSubtitle}
          </p>
        </div>

        {/* Segmented Auth Choice Radio Cards */}
        <div
          role="radiogroup"
          aria-label={t.screen05CardTitle}
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={authMode === 'signin'}
            onClick={() => {
              setAuthMode('signin');
              setErrorMessage(null);
            }}
            className={`text-left p-3.5 rounded-2xl border transition-all flex items-start gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[54px] cursor-pointer ${
              authMode === 'signin'
                ? 'border-[#075D30] bg-[#F5FAF7] ring-1 ring-[#075D30]/15'
                : 'border-[#E5E9E4] hover:border-[#CFD6D0] bg-[#FAF9F5]/60'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                authMode === 'signin'
                  ? 'border-[#075D30] bg-[#075D30]'
                  : 'border-[#C2CCC6] bg-white'
              }`}
            >
              {authMode === 'signin' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-[13px] font-bold text-[#1E2629] leading-snug">
                {t.screen05TabSignIn}
              </div>
              <div className="text-[11px] text-[#64737A] mt-0.5 leading-snug">
                {t.screen05TabSignInDesc}
              </div>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={authMode === 'register'}
            onClick={() => {
              setAuthMode('register');
              setErrorMessage(null);
            }}
            className={`text-left p-3.5 rounded-2xl border transition-all flex items-start gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[54px] cursor-pointer ${
              authMode === 'register'
                ? 'border-[#075D30] bg-[#F5FAF7] ring-1 ring-[#075D30]/15'
                : 'border-[#E5E9E4] hover:border-[#CFD6D0] bg-[#FAF9F5]/60'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                authMode === 'register'
                  ? 'border-[#075D30] bg-[#075D30]'
                  : 'border-[#C2CCC6] bg-white'
              }`}
            >
              {authMode === 'register' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-[13px] font-bold text-[#1E2629] leading-snug">
                {t.screen05TabRegister}
              </div>
              <div className="text-[11px] text-[#64737A] mt-0.5 leading-snug">
                {t.screen05TabRegisterDesc}
              </div>
            </div>
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F3D4D4] text-[#C23B3B] text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
          </div>
        )}

        {/* Registration Success Prompt */}
        {registrationSuccessEmail && (
          <div
            role="status"
            className="mb-5 p-4 rounded-xl bg-[#EEF5F0] border border-[#CFE2D5] text-[#1E2629] text-xs"
          >
            <div className="flex items-center gap-2 font-bold text-[#075D30] mb-1">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Account created successfully!</span>
            </div>
            <p className="text-[#4C5A61] leading-relaxed mb-2.5">
              A verification link has been sent to{' '}
              <strong className="font-semibold text-[#1E2629]">{registrationSuccessEmail}</strong>.
              Please check your inbox and verify your email to view this invitation.
            </p>
            <button
              type="button"
              onClick={() => {
                setRegistrationSuccessEmail(null);
                setAuthMode('signin');
              }}
              className="text-xs font-semibold text-[#075D30] underline hover:text-[#054A26] cursor-pointer"
            >
              Sign in with your verified credentials
            </button>
          </div>
        )}

        {/* Form Content */}
        {authMode === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#1E2629] mb-1.5"
              >
                {t.screen05EmailLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8990]">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.screen05EmailPlaceholder}
                  autoComplete="email"
                  required
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#1E2629]"
                >
                  {t.screen05PasswordLabel}
                </label>
                <Link
                  to="/auth/forgot-password"
                  className="text-xs font-semibold text-[#075D30] hover:text-[#054A26] hover:underline"
                >
                  {t.screen05ForgotPassword}
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8990]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.screen05PasswordPlaceholder}
                  autoComplete="current-password"
                  required
                  className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#7B8990] hover:text-[#1E2629] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-1.5">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-xl bg-[#075D30] hover:bg-[#054A26] active:bg-[#043D1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>{stripTrailingArrow(t.screen05SignInBtn)}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-semibold text-[#1E2629] mb-1.5"
              >
                {t.screen05FullNameLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8990]">
                  <UserIcon className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.screen05FullNamePlaceholder}
                  autoComplete="name"
                  required
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[#1E2629] mb-1.5"
              >
                {t.screen05EmailLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8990]">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.screen05EmailPlaceholder}
                  autoComplete="email"
                  required
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold text-[#1E2629] mb-1.5"
              >
                {t.screen05PasswordLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8990]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.screen05PasswordPlaceholder}
                  autoComplete="new-password"
                  required
                  className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#7B8990] hover:text-[#1E2629] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1 h-1.5">
                    {[0, 1, 2, 3, 4].map((index) => (
                      <div
                        key={index}
                        className={`h-full flex-1 rounded-full transition-colors ${
                          index < strength ? strengthColors[strength] : 'bg-[#E5E9E4]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-[#64737A]">
                    <span>Strength</span>
                    <span className="font-semibold text-[#1E2629]">
                      {strengthLabels[strength]}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirmpassword"
                className="block text-xs font-semibold text-[#1E2629] mb-1.5"
              >
                {t.screen05ConfirmPasswordLabel}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7B8990]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="reg-confirmpassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.screen05ConfirmPasswordPlaceholder}
                  autoComplete="new-password"
                  required
                  className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#7B8990] hover:text-[#1E2629] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-0.5">
              <input
                id="reg-terms"
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-[#075D30] border-[#C8D0CA] focus:ring-[#075D30] cursor-pointer"
              />
              <label htmlFor="reg-terms" className="text-xs text-[#5B6970] leading-snug cursor-pointer">
                {t.screen05TermsAgreement}
              </label>
            </div>

            <div className="pt-1.5">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-xl bg-[#075D30] hover:bg-[#054A26] active:bg-[#043D1F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>{stripTrailingArrow(t.screen05RegisterBtn)}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
