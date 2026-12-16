// frontend/src/components/family/invitation/InvitationNavbar.tsx
// MediVault AI — Compact Header for Screen 05 (Family Invitation)

import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Globe, ChevronDown, Check, Moon } from 'lucide-react';
import { DashboardLanguage } from '../../../types/dashboard';

interface InvitationNavbarProps {
  language: DashboardLanguage;
  onLanguageChange: (lang: DashboardLanguage) => void;
}

export const InvitationNavbar: React.FC<InvitationNavbarProps> = ({
  language,
  onLanguageChange,
}) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 focus:outline-hidden focus:ring-2 focus:ring-brand-500 rounded-lg group"
          aria-label="MediVault AI Home"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-xs group-hover:bg-brand-600 transition-colors">
            <span className="text-xl font-bold leading-none">+</span>
          </div>
          <span className="text-lg font-bold text-navy-950 tracking-tight flex items-center gap-1.5">
            MediVault <span className="text-brand-500 font-extrabold">AI</span>
          </span>
        </Link>

        {/* Right Controls: Language & Theme */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Selector */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-label="Select language"
              aria-expanded={isLangOpen}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-navy-950 hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[38px]"
            >
              <Globe className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="font-medium">{language === 'en' ? 'English' : 'नेपाली'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {isLangOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50 animate-in fade-in duration-150"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onLanguageChange('en');
                    setIsLangOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'text-brand-600 bg-brand-50 font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>English</span>
                  {language === 'en' && <Check className="w-3.5 h-3.5 text-brand-600" />}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onLanguageChange('ne');
                    setIsLangOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors ${
                    language === 'ne'
                      ? 'text-brand-600 bg-brand-50 font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>नेपाली (Nepali)</span>
                  {language === 'ne' && <Check className="w-3.5 h-3.5 text-brand-600" />}
                </button>
              </div>
            )}
          </div>

          {/* Theme Indicator Icon (Cosmetic/Accessible) */}
          <button
            type="button"
            aria-label="Theme mode"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500"
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
