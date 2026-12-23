// frontend/src/pages/NotFoundPage.tsx
// MediVault AI — Calm Emerald Stationery 404 Page (Matches /auth/login & /family/invitation)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../contexts/AuthContext';

export const NotFoundPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [language, setLanguage] = useState<'en' | 'ne'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('medivault_dashboard_lang');
      if (saved === 'ne' || saved === 'en') return saved;
    }
    return 'en';
  });

  const handleToggleLanguage = () => {
    const next = language === 'en' ? 'ne' : 'en';
    setLanguage(next);
    try {
      window.localStorage.setItem('medivault_dashboard_lang', next);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1E2629] flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-8 antialiased">
      {/* Minimal Top Bar */}
      <header className="max-w-5xl mx-auto w-full flex items-center justify-between gap-3">
        <Link
          to={isAuthenticated ? '/patient/dashboard' : '/'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526066] hover:text-[#075D30] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>
            {isAuthenticated
              ? language === 'en'
                ? 'Back to dashboard'
                : 'ड्यासबोर्डमा फर्कनुहोस्'
              : language === 'en'
                ? 'Back to home'
                : 'गृहपृष्ठमा फर्कनुहोस्'}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleToggleLanguage}
          className="h-8 px-3 rounded-full bg-white border border-[#E0E5DF] hover:border-[#075D30]/40 text-xs font-semibold text-[#35444A] hover:text-[#075D30] transition-colors"
          aria-label="Toggle language"
        >
          {language === 'en' ? 'EN · ने' : 'ने · EN'}
        </button>
      </header>

      {/* Centered Tactile Double-Bezel Stationery Card */}
      <main className="w-full max-w-[424px] mx-auto my-10 space-y-6">
        <div className="flex justify-center">
          <Logo variant="emerald" size="md" />
        </div>

        <div className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] shadow-[0_12px_32px_-16px_rgba(14,38,24,0.12)]">
          <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-7 sm:p-8 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#F3F8F5] border border-[#D4E6DC] text-[#075D30] mx-auto flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#075D30]">
                {language === 'en' ? 'Error 404' : 'त्रुटि ४०४'}
              </p>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#1E2629] tracking-tight">
                {language === 'en' ? 'Page not found' : 'पृष्ठ फेला परेन'}
              </h1>
              <p className="text-xs sm:text-[13px] text-[#526066] leading-relaxed">
                {language === 'en'
                  ? 'The link you opened may have expired or moved. Your health vault and saved reports are safe.'
                  : 'तपाईंले खोल्नुभएको लिङ्क हटेको वा सरेको हुन सक्छ। तपाईंको हेल्थ भल्ट र सबै मेडिकल रिपोर्टहरू सुरक्षित छन्।'}
              </p>
            </div>

            <div className="pt-1">
              {isAuthenticated ? (
                <Link
                  to="/patient/dashboard"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>
                    {language === 'en' ? 'Open Health Dashboard' : 'हेल्थ ड्यासबोर्ड खोल्नुहोस्'}
                  </span>
                </Link>
              ) : (
                <Link
                  to="/"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{language === 'en' ? 'Return to Homepage' : 'गृहपृष्ठमा फर्कनुहोस्'}</span>
                </Link>
              )}
            </div>
          </div>

          {/* Recessed Quiet Footer Tray (Matches /auth/login) */}
          <div className="py-3 text-center text-xs text-[#526066]">
            {isAuthenticated ? (
              <>
                {language === 'en' ? 'Looking for a saved document? ' : 'रिपोर्ट खोज्दै हुनुहुन्छ? '}
                <Link
                  to="/patient/vault"
                  className="font-semibold text-[#075D30] hover:underline"
                >
                  {language === 'en' ? 'Open Health Vault' : 'हेल्थ भल्ट खोल्नुहोस्'}
                </Link>
              </>
            ) : (
              <>
                {language === 'en' ? 'Already have an account? ' : 'पहिले नै खाता छ? '}
                <Link to="/auth/login" className="font-semibold text-[#075D30] hover:underline">
                  {language === 'en' ? 'Log in' : 'लग इन गर्नुहोस्'}
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="text-center text-[11px] text-[#7D8C92] py-2">
        &copy; {new Date().getFullYear()} MediVault AI
      </footer>
    </div>
  );
};
