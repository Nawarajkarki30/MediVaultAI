import React, { useState, useEffect } from 'react';
import {
  Home,
  FileText,
  FileSearch,
  Users,
  MoreHorizontal,
  HeartHandshake,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { DashboardNavTab, DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface MobileBottomNavProps {
  activeTab: DashboardNavTab;
  onSelectTab: (tab: DashboardNavTab) => void;
  language: DashboardLanguage;
  onLanguageChange: (lang: DashboardLanguage) => void;
  unreadCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  language,
  onLanguageChange,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const t = TRANSLATIONS[language];
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  useEffect(() => {
    if (!isMoreOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMoreOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMoreOpen]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/auth/login', { replace: true });
    }
  };

  const mainTabs = [
    { id: 'dashboard' as DashboardNavTab, label: t.tabHome, icon: Home },
    { id: 'vault' as DashboardNavTab, label: t.tabVault, icon: FileText },
    { id: 'ai' as DashboardNavTab, label: t.tabAI, icon: FileSearch },
    { id: 'family' as DashboardNavTab, label: t.tabFamily, icon: Users },
  ];

  return (
    <>
      {/* Mobile Slide-Up "More" Sheet */}
      {isMoreOpen && (
        <div
          className="fixed inset-0 !mt-0 z-[70] bg-[#16201B]/45 backdrop-blur-sm flex flex-col justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="More options menu"
        >
          <div className="fixed inset-0" onClick={() => setIsMoreOpen(false)} aria-hidden="true" />

          <div className="relative bg-white rounded-t-2xl border-t border-[#E5E9E4] px-5 pt-2.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 z-10 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-center" aria-hidden="true">
              <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
            </div>
            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b border-[#E9F0EB] pb-3">
              <div>
                <span className="text-sm font-semibold text-[#1E272B]">{user?.fullName}</span>
                <span className="text-[11px] text-[#64737B] block">{t.patientAccount}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                aria-label={t.closeModal}
                className="p-2 rounded-xl text-[#687880] hover:text-[#1E272B] hover:bg-[#EFF5F1] min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu Options */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectTab('caregivers');
                  setIsMoreOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#2D3A40] hover:bg-[#F3F8F5] min-h-[44px]"
              >
                <span className="flex items-center gap-3">
                  <HeartHandshake className="w-4 h-4 text-[#076839]" />
                  <span>{t.navCaregivers}</span>
                </span>
                <span className="text-[11px] text-[#7A8A91]">
                  {language === 'en' ? 'Upcoming' : 'आगामी'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectTab('settings');
                  setIsMoreOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#2D3A40] hover:bg-[#F3F8F5] min-h-[44px]"
              >
                <Settings className="w-4 h-4 text-[#076839]" />
                <span>{t.navSettings}</span>
              </button>

              {/* Language Switcher inside More */}
              <div className="pt-3 pb-1 border-t border-[#E9F0EB]">
                <span className="text-[11px] font-medium text-[#64737B] px-3 block mb-2">
                  Language / भाषा
                </span>
                <div className="grid grid-cols-2 gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      onLanguageChange('en');
                      setIsMoreOpen(false);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      language === 'en'
                        ? 'bg-[#EAF5EC] border-[#078353] text-[#075D30]'
                        : 'bg-white border-[#DCE5DF] text-[#44545B]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLanguageChange('ne');
                      setIsMoreOpen(false);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      language === 'ne'
                        ? 'bg-[#EAF5EC] border-[#078353] text-[#075D30]'
                        : 'bg-white border-[#DCE5DF] text-[#44545B]'
                    }`}
                  >
                    नेपाली
                  </button>
                </div>
              </div>

              {/* Logout Button */}
              <div className="pt-2 border-t border-[#E9F0EB]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-50 min-h-[44px]"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>{t.navLogout}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Bar on Mobile */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-t border-[#E5EAE5] px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] flex items-center justify-around lg:hidden shadow-[0_-2px_10px_rgba(14,38,24,0.04)]"
      >
        {mainTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onSelectTab(tab.id);
                setIsMoreOpen(false);
              }}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors min-h-[44px] min-w-[56px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 ${
                isActive ? 'text-[#075D30] font-semibold' : 'text-[#6B7A82] hover:text-[#1E272B]'
              }`}
            >
              <Icon className="w-[19px] h-[19px] mb-0.5" />
              <span className="text-[10.5px] leading-none">{tab.label}</span>
              {isActive && <span className="w-4 h-0.5 rounded-full bg-[#075D30] mt-1" />}
            </button>
          );
        })}

        {/* More Tab Button */}
        <button
          type="button"
          onClick={() => setIsMoreOpen((prev) => !prev)}
          aria-expanded={isMoreOpen}
          aria-label="Open more menu"
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors min-h-[44px] min-w-[56px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 ${
            isMoreOpen ? 'text-[#075D30] font-semibold' : 'text-[#6B7A82] hover:text-[#1E272B]'
          }`}
        >
          <MoreHorizontal className="w-[19px] h-[19px] mb-0.5" />
          <span className="text-[10.5px] leading-none">{t.tabMore}</span>
          {isMoreOpen && <span className="w-4 h-0.5 rounded-full bg-[#075D30] mt-1" />}
        </button>
      </nav>
    </>
  );
};
