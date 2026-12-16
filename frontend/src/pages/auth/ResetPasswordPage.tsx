import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { authApi } from '../../services/auth.api';
import { Eye, EyeOff, ArrowLeft, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!token) {
      setErrorMessage('Missing password reset token. Please request a new link.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resetPassword({
        token,
        password,
        confirmPassword,
      });
      setIsSuccess(true);
    } catch (err) {
      setErrorMessage(
        (err as Error).message ||
          'Failed to reset password. The link may have expired or already been used.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputClasses =
    'w-full pl-3.5 pr-11 h-11 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] shadow-[0_1px_2px_rgba(16,36,24,0.03)] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all';

  return (
    <AuthLayout
      footer={
        !isSuccess ? (
          <Link
            to="/auth/login"
            className="font-semibold text-[#075D30] hover:text-[#044422] hover:underline inline-flex items-center gap-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to log in</span>
          </Link>
        ) : undefined
      }
    >
      {isSuccess ? (
        <div className="space-y-5 text-center py-2">
          <div className="w-12 h-12 rounded-full bg-[#EAF5EC] text-[#075D30] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#1C2427] tracking-tight">
              Password Updated Successfully!
            </h1>
            <p className="text-[13.5px] text-[#5B6971] leading-relaxed">
              Your password has been changed and prior sessions have been signed out.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center"
          >
            Continue to Log In
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h1 className="text-[22px] sm:text-[23px] font-bold text-[#1C2427] tracking-tight">
              Set a new password
            </h1>
            <p className="text-[13.5px] text-[#5C6A71] mt-1">
              Choose a strong password of at least 8 characters.
            </p>
          </div>

          {errorMessage && (
            <div
              className="mb-4 p-3.5 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-[13px] flex items-start gap-2.5"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <p className="font-medium leading-snug">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="reset-pass" className="block text-[13px] font-medium text-[#2A3438]">
                New password
              </label>
              <div className="relative">
                <input
                  id="reset-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClasses}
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

            <div className="space-y-1.5">
              <label
                htmlFor="reset-confirm"
                className="block text-[13px] font-medium text-[#2A3438]"
              >
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className={inputClasses}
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

            <div className="pt-1.5">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] active:scale-[0.995] text-white font-semibold text-sm shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating password...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </div>
          </form>
        </>
      )}
    </AuthLayout>
  );
};
