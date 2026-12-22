// frontend/src/components/family/invitation/InvitationAuthGate.tsx
// MediVault AI — Screen A: Zero-PHI Recipient Auth Gate (Matches /auth/login Double-Bezel Aesthetic)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { TranslationDictionary } from '../../../lib/translations';
import { DashboardLanguage } from '../../../types/dashboard';
import {
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface InvitationAuthGateProps {
  t: TranslationDictionary;
  language?: DashboardLanguage;
  onAuthSuccess: () => void;
  initialEmail?: string;
}

const stripTrailingArrow = (label: string) => label.replace(/\s*(?:->|→|➔|➜)\s*$/, '');

export const InvitationAuthGate: React.FC<InvitationAuthGateProps> = ({
  t,
  language = 'en',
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
  const strengthLabels = ['Too short', 'Acceptable', 'Good', 'Strong', 'Very strong'];
  const strengthColors = [
    'bg-[#E6EEE9]',
    'bg-[#B9DCC6]',
    'bg-[#5CB080]',
    'bg-[#17824D]',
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

  const inputClasses =
    'w-full px-3.5 h-11 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] shadow-[0_1px_2px_rgba(16,36,24,0.03)] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all';

  const cardHeading =
    authMode === 'signin'
      ? language === 'ne'
        ? 'आमन्त्रण हेर्न साइन इन गर्नुहोस्'
        : 'Sign in to view invitation'
      : language === 'ne'
        ? 'नयाँ खाता सिर्जना गर्नुहोस्'
        : 'Create your account';

  return (
    <div data-testid="invitation-auth-gate" className="w-full flex flex-col items-center">
      {/* Tactile Double-Bezel Stationery Frame — Matching /auth/login */}
      <div className="w-full max-w-[424px] rounded-[24px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5 shadow-[0_20px_48px_-20px_rgba(14,38,24,0.10),0_2px_8px_rgba(14,38,24,0.03)]">
        {/* Crisp Inner White Card */}
        <div className="bg-white rounded-[19px] border border-[#E6ECE7] px-6 py-6 sm:px-8 sm:py-7 text-left shadow-[0_1px_2px_rgba(14,38,24,0.03)]">
          <div className="mb-5">
            <h1 className="text-[21px] sm:text-[22px] font-bold text-[#1C2427] tracking-tight leading-snug">
              {cardHeading}
            </h1>
            <p className="text-[13px] text-[#5C6A71] mt-1 leading-relaxed">
              {t.screen05HeroSubtitle}
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-[11px] bg-[#FDF2F2] border border-[#F3D4D4] text-[#C23B3B] text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {registrationSuccessEmail && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-[11px] bg-[#EEF5F0] border border-[#CFE2D5] text-[#1E2629] text-xs"
            >
              <div className="flex items-center gap-1.5 font-bold text-[#075D30] mb-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Account created successfully!</span>
              </div>
              <p className="text-[#4C5A61] leading-relaxed mb-2">
                A verification link has been sent to{' '}
                <strong className="font-semibold text-[#1E2629]">{registrationSuccessEmail}</strong>.
                Please verify your email to open this invitation.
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

          {authMode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-[13px] font-medium text-[#2A3439] mb-1.5"
                >
                  {t.screen05EmailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.screen05EmailPlaceholder}
                  autoComplete="email"
                  required
                  className={inputClasses}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-[13px] font-medium text-[#2A3439]"
                  >
                    {t.screen05PasswordLabel}
                  </label>
                  <Link
                    to="/auth/forgot-password"
                    className="text-[12.5px] font-medium text-[#075D30] hover:text-[#044422] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
                  >
                    {t.screen05ForgotPassword}
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.screen05PasswordPlaceholder}
                    autoComplete="current-password"
                    required
                    className={`${inputClasses} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7E8D94] hover:text-[#1E2629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 rounded-r-[11px] min-w-[42px] justify-center cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30] cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>{stripTrailingArrow(t.screen05SignInBtn)}</span>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-[13px] font-medium text-[#2A3439] mb-1.5"
                >
                  {t.screen05FullNameLabel}
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.screen05FullNamePlaceholder}
                  autoComplete="name"
                  required
                  className={inputClasses}
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-[13px] font-medium text-[#2A3439] mb-1.5"
                >
                  {t.screen05EmailLabel}
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.screen05EmailPlaceholder}
                  autoComplete="email"
                  required
                  className={inputClasses}
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-[13px] font-medium text-[#2A3439] mb-1.5"
                >
                  {t.screen05PasswordLabel}
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.screen05PasswordPlaceholder}
                    autoComplete="new-password"
                    required
                    className={`${inputClasses} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7E8D94] hover:text-[#1E2629] min-w-[42px] justify-center cursor-pointer"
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
                            index < strength ? strengthColors[strength] : 'bg-[#E6EEE9]'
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
                  className="block text-[13px] font-medium text-[#2A3439] mb-1.5"
                >
                  {t.screen05ConfirmPasswordLabel}
                </label>
                <div className="relative">
                  <input
                    id="reg-confirmpassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.screen05ConfirmPasswordPlaceholder}
                    autoComplete="new-password"
                    required
                    className={`${inputClasses} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7E8D94] hover:text-[#1E2629] min-w-[42px] justify-center cursor-pointer"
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
                <label
                  htmlFor="reg-terms"
                  className="text-xs text-[#5C6A71] leading-snug cursor-pointer"
                >
                  {t.screen05TermsAgreement}
                </label>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30] cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <span>{stripTrailingArrow(t.screen05RegisterBtn)}</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Recessed Matte Footer Tray — Identical to /auth/login */}
        <div className="px-4 py-3 text-center text-[13px] text-[#53616A]">
          {authMode === 'signin' ? (
            <>
              {language === 'ne' ? 'खाता छैन? ' : "Don't have an account? "}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 cursor-pointer"
              >
                {language === 'ne' ? 'खाता बनाउनुहोस्' : 'Create account'}
              </button>
            </>
          ) : (
            <>
              {language === 'ne' ? 'पहिले नै खाता छ? ' : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30 cursor-pointer"
              >
                {language === 'ne' ? 'साइन इन गर्नुहोस्' : 'Sign in'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Quiet Privacy & Time-Limited Reassurance Footnote — Matching /auth/login */}
      <div className="mt-6 max-w-[390px] text-center space-y-1 px-2">
        <p className="inline-flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-[#5C6B72]">
          <Lock className="w-3 h-3 text-[#076839] shrink-0" aria-hidden="true" />
          <span>
            {t.screen05Pillar1Title} · {t.screen05Pillar2Title} · {t.screen05Pillar3Title}
          </span>
        </p>
        <p className="text-[11px] text-[#7D8B92] leading-relaxed">{t.screen05AdvisoryNotice}</p>
      </div>
    </div>
  );
};
