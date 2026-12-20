// frontend/src/components/family/invitation/InvitationNavbar.tsx
// MediVault AI — Calm Emerald Brand Header for Family Invitation Gateway (Zero Dead Moon Icon)

import React, { useState, useRef, useEffect } from 'react';
import { Check } from 'lucide-react';
import { Logo } from '../../common/Logo';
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsLangOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E5E9E4] px-4 sm:px-6 lg:px-8 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        <Logo variant="emerald" size="sm" />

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
      </div>
    </header>
  );
};
