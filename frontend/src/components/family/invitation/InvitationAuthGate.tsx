// frontend/src/components/family/invitation/InvitationAuthGate.tsx
// MediVault AI — Screen A: Conditional Authentication Gate Component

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

export const InvitationAuthGate: React.FC<InvitationAuthGateProps> = ({
  t,
  onAuthSuccess,
  initialEmail = '',
}) => {
  const { login, register } = useAuth();

  // Mode: 'signin' | 'register'
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');

  // Shared / Sign In Fields
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register Fields
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registrationSuccessEmail, setRegistrationSuccessEmail] = useState<string | null>(null);

  // Calculate password strength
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
  const strengthColors = ['bg-slate-200', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  // Handle Sign In Submit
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
      setErrorMessage(error.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Register Submit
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
      setErrorMessage(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
      {/* Card Header */}
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight mb-2">
          {t.screen05CardTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {t.screen05CardSubtitle}
        </p>
      </div>

      {/* Segmented Auth Choice Selector */}
      <div
        role="radiogroup"
        aria-label={t.screen05CardTitle}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6"
      >
        {/* Option 1: Sign In */}
        <button
          type="button"
          role="radio"
          aria-checked={authMode === 'signin'}
          onClick={() => {
            setAuthMode('signin');
            setErrorMessage(null);
          }}
          className={`text-left p-3.5 sm:p-4 rounded-xl border-2 transition-all flex items-start gap-3 focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[56px] ${
            authMode === 'signin'
              ? 'border-brand-500 bg-blue-50/50 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
              authMode === 'signin'
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {authMode === 'signin' && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
          <div>
            <div className="text-sm font-bold text-navy-950">
              {t.screen05TabSignIn}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {t.screen05TabSignInDesc}
            </div>
          </div>
        </button>

        {/* Option 2: Create New Account */}
        <button
          type="button"
          role="radio"
          aria-checked={authMode === 'register'}
          onClick={() => {
            setAuthMode('register');
            setErrorMessage(null);
          }}
          className={`text-left p-3.5 sm:p-4 rounded-xl border-2 transition-all flex items-start gap-3 focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[56px] ${
            authMode === 'register'
              ? 'border-brand-500 bg-blue-50/50 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
              authMode === 'register'
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {authMode === 'register' && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
          <div>
            <div className="text-sm font-bold text-navy-950">
              {t.screen05TabRegister}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {t.screen05TabRegisterDesc}
            </div>
          </div>
        </button>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{errorMessage}</div>
        </div>
      )}

      {/* Registration Success Prompt */}
      {registrationSuccessEmail && (
        <div
          role="status"
          className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm animate-in fade-in duration-200"
        >
          <div className="flex items-center gap-2 font-bold mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Account created successfully!</span>
          </div>
          <p className="text-emerald-800 leading-relaxed mb-3">
            A verification link has been sent to <strong className="font-semibold">{registrationSuccessEmail}</strong>. Please check your inbox and verify your email to view this invitation.
          </p>
          <button
            type="button"
            onClick={() => {
              setRegistrationSuccessEmail(null);
              setAuthMode('signin');
            }}
            className="text-xs font-semibold text-emerald-700 underline hover:text-emerald-900 focus:outline-hidden"
          >
            Sign in with your verified credentials
          </button>
        </div>
      )}

      {/* Form Content */}
      {authMode === 'signin' ? (
        /* Sign In Form */
        <form onSubmit={handleSignIn} className="space-y-4" noValidate>
          {/* Email Address */}
          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
            >
              {t.screen05EmailLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.screen05EmailPlaceholder}
                autoComplete="email"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs sm:text-sm font-semibold text-slate-800"
              >
                {t.screen05PasswordLabel}
              </label>
              <Link
                to="/auth/forgot-password"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 focus:outline-hidden focus:underline"
              >
                {t.screen05ForgotPassword}
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.screen05PasswordPlaceholder}
                autoComplete="current-password"
                required
                className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Primary Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-5 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs hover:shadow-md transition-all focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>{t.screen05SignInBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* Create Account Form */
        <form onSubmit={handleRegister} className="space-y-4" noValidate>
          {/* Full Name */}
          <div>
            <label
              htmlFor="reg-fullname"
              className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
            >
              {t.screen05FullNameLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <UserIcon className="w-4 h-4" />
              </div>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.screen05FullNamePlaceholder}
                autoComplete="name"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
            >
              {t.screen05EmailLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.screen05EmailPlaceholder}
                autoComplete="email"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
            >
              {t.screen05PasswordLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.screen05PasswordPlaceholder}
                autoComplete="new-password"
                required
                className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password strength indicator */}
            {password.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1 h-1.5">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <div
                      key={index}
                      className={`h-full flex-1 rounded-full transition-colors ${
                        index < strength ? strengthColors[strength] : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-500">
                  <span>Strength</span>
                  <span className="font-medium text-slate-700">
                    {strengthLabels[strength]}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="reg-confirmpassword"
              className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
            >
              {t.screen05ConfirmPasswordLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="reg-confirmpassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t.screen05ConfirmPasswordPlaceholder}
                autoComplete="new-password"
                required
                className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Terms Agreement Checkbox */}
          <div className="flex items-start gap-2.5 pt-1">
            <input
              id="reg-terms"
              type="checkbox"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
              className="mt-1 w-4 h-4 rounded text-brand-500 border-slate-300 focus:ring-brand-500"
            />
            <label htmlFor="reg-terms" className="text-xs text-slate-600 leading-snug cursor-pointer">
              {t.screen05TermsAgreement}
            </label>
          </div>

          {/* Primary Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-5 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs hover:shadow-md transition-all focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>{t.screen05RegisterBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
