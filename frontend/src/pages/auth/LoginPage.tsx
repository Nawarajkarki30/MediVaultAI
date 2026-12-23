import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../services/auth.api';
import { Eye, EyeOff, AlertCircle, Loader2, CheckCircle2, ExternalLink } from 'lucide-react';

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginPage: React.FC = () => {
  const { user, isAuthenticated, isLoading: isAuthLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUnverified, setIsUnverified] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [devVerificationLink, setDevVerificationLink] = useState<string | null>(null);

  if (!isAuthLoading && isAuthenticated && user?.emailVerified) {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsUnverified(false);
    setResendStatus(null);
    setDevVerificationLink(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setErrorMessage('Please provide both your email address and password.');
      return;
    }

    if (!EMAIL_FORMAT_REGEX.test(normalizedEmail)) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    setIsLoading(true);
    try {
      const authenticatedUser = await login(normalizedEmail, password);
      const fallbackPath =
        authenticatedUser.role === 'FAMILY_MEMBER'
          ? '/family/shared-with-me'
          : authenticatedUser.role === 'COMPANION'
            ? '/companion/dashboard'
            : authenticatedUser.role === 'ADMIN'
              ? '/admin/dashboard'
              : '/patient/dashboard';
      const destination =
        (location.state as { from?: { pathname: string } })?.from?.pathname || fallbackPath;
      navigate(destination, { replace: true });
    } catch (err) {
      const error = err as Error & { code?: string; status?: number };
      if (error.code === 'EMAIL_NOT_VERIFIED' || error.status === 403) {
        setIsUnverified(true);
      }
      setErrorMessage(error.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setDevVerificationLink(null);
    try {
      const res = await authApi.resendVerification(email.trim().toLowerCase());
      setResendStatus(res.message || 'Verification email resent successfully.');
      if (res.data?.verificationLink) {
        setDevVerificationLink(res.data.verificationLink);
      }
    } catch (err) {
      setResendStatus((err as Error).message || 'Failed to resend verification email.');
    }
  };

  const inputClasses =
    'w-full px-3.5 h-11 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] shadow-[0_1px_2px_rgba(16,36,24,0.03)] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all';

  return (
    <AuthLayout
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/auth/register"
            className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
          >
            Create account
          </Link>
        </>
      }
    >
      {/* Single Clear Heading */}
      <div className="mb-6">
        <h1 className="text-[22px] sm:text-[23px] font-bold text-[#1C2427] tracking-tight">
          Welcome back
        </h1>
        <p className="text-[13.5px] text-[#5C6A71] mt-1">
          Enter your credentials to open your health vault.
        </p>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div
          className="mb-5 p-3.5 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-[13px] flex items-start gap-2.5"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <div className="space-y-1">
            <p className="font-medium leading-snug">{errorMessage}</p>
            {isUnverified && (
              <button
                type="button"
                onClick={handleResendVerification}
                className="text-xs font-semibold underline text-rose-800 hover:text-rose-950 block"
              >
                Resend verification email
              </button>
            )}
          </div>
        </div>
      )}

      {resendStatus && (
        <div className="mb-5 space-y-2.5">
          <div className="p-3 rounded-xl bg-[#F3FAF5] border border-[#CFE3D6] text-[#075D30] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#077A45] shrink-0" />
            <span>{resendStatus}</span>
          </div>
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
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Email Field */}
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-[13px] font-medium text-[#2A3438]">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className={inputClasses}
          />
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-[13px] font-medium text-[#2A3438]"
            >
              Password
            </label>
            <Link
              to="/auth/forgot-password"
              className="text-[12.5px] font-medium text-[#075D30] hover:text-[#044422] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
        </div>

        {/* Tactile Deep-Emerald Primary CTA */}
        <div className="pt-1.5">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Log in</span>
            )}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};
