// frontend/src/components/family/sharedWithMe/SharedWithMeHeader.tsx
// MediVault AI — Calm Emerald Recipient Workspace Header (Zero Dead Moon Icon)

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Check, LogOut, User, ShieldCheck } from 'lucide-react';
import { Logo } from '../../common/Logo';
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
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLangOpen(false);
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth/login');
    } catch {
      navigate('/auth/login');
    }
  };

  const initials =
    recipientName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'RP';

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E5E9E4] px-4 sm:px-6 lg:px-8 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <Logo variant="emerald" size="sm" />

        <div className="flex items-center gap-2">
          {/* Crisp EN · ने Language Pill */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-label="Select language"
              aria-expanded={isLangOpen}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#EFEFE9] hover:bg-white text-[#1E2629] hover:text-[#075D30] border border-[#E0E5DF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[38px] cursor-pointer"
            >
              {language === 'en' ? 'EN · ने' : 'ने · EN'}
            </button>

            {isLangOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl shadow-lg border border-[#E0E5DF] py-1 z-50 animate-in fade-in duration-150"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onLanguageChange('en');
                    setIsLangOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'text-[#075D30] bg-[#EEF5F0] font-semibold'
                      : 'text-[#1E2629] hover:bg-[#FAF9F5] font-medium'
                  }`}
                >
                  <span>English</span>
                  {language === 'en' && <Check className="w-3.5 h-3.5 text-[#075D30]" />}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onLanguageChange('ne');
                    setIsLangOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                    language === 'ne'
                      ? 'text-[#075D30] bg-[#EEF5F0] font-semibold'
                      : 'text-[#1E2629] hover:bg-[#FAF9F5] font-medium'
                  }`}
                >
                  <span>नेपाली (Nepali)</span>
                  {language === 'ne' && <Check className="w-3.5 h-3.5 text-[#075D30]" />}
                </button>
              </div>
            )}
          </div>

          {/* Recipient Profile Menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              aria-label="Recipient user profile menu"
              aria-expanded={isProfileOpen}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl bg-white hover:bg-[#F3F5F1] border border-[#E0E5DF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[38px] cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#075D30] text-white font-semibold text-[11px] flex items-center justify-center">
                {initials}
              </div>
              <span className="text-xs font-semibold text-[#1E2629] max-w-[120px] truncate hidden md:inline">
                {recipientName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#64737A] shrink-0" />
            </button>

            {isProfileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-56 bg-white rounded-2xl shadow-lg border border-[#E0E5DF] py-1.5 z-50 animate-in fade-in duration-150"
              >
                <div className="px-3.5 py-2.5 border-b border-[#EEF1EC]">
                  <p className="text-xs font-bold text-[#1E2629] truncate">{recipientName}</p>
                  {recipientEmail && (
                    <p className="text-[11px] text-[#64737A] truncate mt-0.5">{recipientEmail}</p>
                  )}
                  <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF5F0] text-[#075D30]">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    Family Recipient
                  </span>
                </div>

                <Link
                  to="/patient/dashboard"
                  role="menuitem"
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#1E2629] hover:bg-[#FAF9F5] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#64737A]" aria-hidden="true" />
                  <span>Personal Vault</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#C23B3B] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
