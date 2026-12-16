import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FileSearch,
  Users,
  HeartHandshake,
  Settings,
  LogOut,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { DashboardNavTab, DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardSidebarProps {
  activeTab: DashboardNavTab;
  onSelectTab: (tab: DashboardNavTab) => void;
  language: DashboardLanguage;
  unreadCount?: number;
  className?: string;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeTab,
  onSelectTab,
  language,
  className = '',
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const t = TRANSLATIONS[language];

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/auth/login', { replace: true });
    }
  };

  const coreNavItems: Array<{
    id: DashboardNavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'vault', label: t.navVault, icon: FileText },
    { id: 'ai', label: t.navAI, icon: FileSearch },
    { id: 'family', label: t.navFamily, icon: Users },
  ];

  const isExplanationRoute =
    location.pathname.includes('/explanations') ||
    location.pathname.includes('/explanation');
  const isFamilyRoute =
    !isExplanationRoute &&
    (location.pathname.includes('/family-sharing') ||
      location.pathname.includes('/family'));
  const isVaultRoute =
    !isExplanationRoute &&
    !isFamilyRoute &&
    (location.pathname.includes('/vault') || location.pathname.includes('/intelligence'));
  const isDashboardRoute =
    !isExplanationRoute &&
    !isFamilyRoute &&
    !isVaultRoute &&
    location.pathname === '/patient/dashboard';

  const getIsActive = (id: DashboardNavTab) => {
    if (isExplanationRoute) return id === 'ai';
    if (isFamilyRoute) return id === 'family';
    if (isVaultRoute) return id === 'vault';
    if (isDashboardRoute) return id === 'dashboard';
    return activeTab === id;
  };

  return (
    <aside
      className={`bg-[#FEFDFB] border-r border-[#E8EEE9] flex flex-col justify-between min-h-screen select-none ${className}`}
      aria-label="Main Navigation"
    >
      {/* Top Section: Brand Header Aligned with 64px Topbar + Core Navigation */}
      <div className="flex flex-col">
        <div className="h-16 px-5 flex items-center border-b border-[#EEF3EF]">
          <Logo variant="emerald" size="md" />
        </div>

        <div className="px-3.5 pt-5 space-y-6">
          <nav className="space-y-1" aria-label="Dashboard Menu">
            {coreNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = getIsActive(item.id);
              const isVaultOpen =
                item.id === 'vault' &&
                (location.pathname.includes('/vault') || location.pathname.includes('/intelligence'));
              const isIntelligenceActive = location.pathname.includes('/intelligence');

              return (
                <div key={item.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50 ${
                      isActive
                        ? 'bg-[#EAF5EC] text-[#075D30] font-semibold'
                        : 'text-[#4A5960] hover:text-[#252D31] hover:bg-[#F3F8F5] font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                        isActive ? 'text-[#076839]' : 'text-[#6A7B82]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>

                  {/* Vault Submenu */}
                  {isVaultOpen && (
                    <div className="pl-7 pr-1.5 py-1 space-y-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => navigate('/patient/vault')}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                          !isIntelligenceActive && location.pathname.startsWith('/patient/vault')
                            ? 'text-[#075D30] font-semibold bg-[#EAF5EC]'
                            : 'text-[#53616A] hover:text-[#1E272B] hover:bg-[#F2F7F4]'
                        }`}
                        data-testid="sidebar-my-documents"
                      >
                        <span>My Documents</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/patient/vault/doc-01/intelligence')}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                          isIntelligenceActive
                            ? 'text-[#075D30] font-semibold bg-[#EAF5EC]'
                            : 'text-[#53616A] hover:text-[#1E272B] hover:bg-[#F2F7F4]'
                        }`}
                        data-testid="sidebar-doc-intelligence"
                      >
                        <span className="truncate">{t.intelligenceTitle}</span>
                        <span className="text-[10px] font-semibold text-[#076839]">
                          {t.betaBadge}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Quiet Upcoming Scope Group (Consistent Single-Line Item Height) */}
          <div className="pt-4 border-t border-[#EEF3EF] space-y-1.5">
            <span className="block px-3.5 text-[11px] font-medium text-[#7A8A91]">
              {language === 'en' ? 'Upcoming' : 'आगामी सेवा'}
            </span>
            <button
              type="button"
              onClick={() => onSelectTab('caregivers')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50 ${
                getIsActive('caregivers')
                  ? 'bg-[#EAF5EC] text-[#075D30] font-semibold'
                  : 'text-[#4A5960] hover:text-[#252D31] hover:bg-[#F3F8F5] font-medium'
              }`}
            >
              <HeartHandshake
                className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                  getIsActive('caregivers') ? 'text-[#076839]' : 'text-[#6A7B82]'
                }`}
              />
              <span className="truncate">{t.navCaregivers}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer: Profile & Settings + Log Out */}
      <div className="px-3.5 py-3.5 border-t border-[#EEF3EF] space-y-1">
        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50 ${
            getIsActive('settings')
              ? 'bg-[#EAF5EC] text-[#075D30] font-semibold'
              : 'text-[#4A5960] hover:text-[#252D31] hover:bg-[#F3F8F5] font-medium'
          }`}
        >
          <Settings
            className={`w-[17px] h-[17px] shrink-0 transition-colors ${
              getIsActive('settings') ? 'text-[#076839]' : 'text-[#6A7B82]'
            }`}
          />
          <span className="truncate">{t.navSettings}</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium text-[#53616A] hover:text-rose-700 hover:bg-rose-50/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 min-h-[40px]"
        >
          <LogOut className="w-[17px] h-[17px] shrink-0 text-[#74848B]" />
          <span>{t.navLogout}</span>
        </button>
      </div>
    </aside>
  );
};
