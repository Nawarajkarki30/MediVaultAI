// frontend/src/components/family/sharedWithMe/SharedWithMeHeader.tsx
// MediVault AI — Screen 06: Recipient Workspace Header
// Renders clean modern 2026 navigation with brand, language switcher, dark mode toggle, and recipient profile menu.

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, ChevronDown, Check, Moon, LogOut, User, ShieldCheck } from 'lucide-react';
import { DashboardLanguage } from '../../../types/dashboard';
import { useAuth } from '../../../contexts/AuthContext';

interface SharedWithMeHeaderProps {
  language: DashboardLanguage;
  onLanguageChange: (lang: DashboardLanguage) => void;
  recipientName?: string;
  recipientEmail?: string;
}

export const SharedWithMeHeader: React.FC<SharedWithMeHeaderProps> = ({
  language,
  onLanguageChange,
  recipientName = 'Rita Poudel',
  recipientEmail,
}) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (langRef.current && !langRef.current.contains(target)) {
        setIsLangOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth/login');
    } catch {
      navigate('/auth/login');
    }
  };

  // Get recipient initials (e.g. "Rita Poudel" -> "RP")
  const initials = recipientName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'RP';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 focus:outline-hidden focus:ring-2 focus:ring-brand-500 rounded-lg group shrink-0"
          aria-label="MediVault AI Home"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-xs group-hover:bg-brand-600 transition-colors">
            <span className="text-xl font-bold leading-none">+</span>
          </div>
          <span className="text-lg font-bold text-navy-950 tracking-tight flex items-center gap-1.5">
            MediVault <span className="text-brand-500 font-extrabold">AI</span>
          </span>
        </Link>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Selector */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-label="Select language"
              aria-expanded={isLangOpen}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-navy-950 hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[38px]"
            >
              <Globe className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="hidden sm:inline font-medium">
                {language === 'en' ? 'English' : 'नेपाली'}
              </span>
              <span className="sm:hidden font-medium">
                {language === 'en' ? 'EN' : 'ने'}
              </span>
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

          {/* Dark Mode Icon Button (Decorative/Future Toggle) */}
          <button
            type="button"
            aria-label="Toggle theme"
            className="p-2 rounded-xl text-slate-500 hover:text-navy-950 hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[38px] min-w-[38px] flex items-center justify-center"
          >
            <Moon className="w-4 h-4 text-slate-600" />
          </button>

          {/* Recipient Profile Menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              aria-label="Recipient user profile menu"
              aria-expanded={isProfileOpen}
              className="flex items-center gap-2 pl-1.5 pr-2.5 sm:px-2.5 py-1 rounded-xl hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[38px]"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                {initials}
              </div>
              <span className="text-xs font-semibold text-slate-800 max-w-[120px] truncate hidden md:inline">
                {recipientName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {isProfileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in duration-150"
              >
                <div className="px-3.5 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">{recipientName}</p>
                  {recipientEmail && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{recipientEmail}</p>
                  )}
                  <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-brand-700">
                    <ShieldCheck className="w-3 h-3 text-brand-600" />
                    Family Recipient
                  </span>
                </div>

                <Link
                  to="/patient/dashboard"
                  role="menuitem"
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Personal Vault</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

