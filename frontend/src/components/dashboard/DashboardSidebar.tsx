import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FileSearch,
  Users,
  HeartHandshake,
  Settings,
  LogOut,
  Search,
  Bell,
  X,
  Check,
  ChevronsUpDown,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { DashboardNavTab, DashboardLanguage, NotificationItem } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardSidebarProps {
  activeTab: DashboardNavTab;
  onSelectTab: (tab: DashboardNavTab) => void;
  language: DashboardLanguage;
  onLanguageChange: (lang: DashboardLanguage) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkNotificationsAsRead: () => void;
  onOpenSettings: () => void;
  className?: string;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeTab,
  onSelectTab,
  language,
  onLanguageChange,
  searchQuery,
  onSearchChange,
  notifications,
  unreadCount,
  onMarkNotificationsAsRead,
  onOpenSettings,
  className = '',
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const t = TRANSLATIONS[language];

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setIsNotifOpen(false);
        setIsLangOpen(false);
        setIsProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setIsLangOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/auth/login', { replace: true });
    }
  };

  const displayName = user?.fullName || 'Nawaraj Karki';
  const displayEmail = user?.email || '';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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

  const isCompanionsRoute = location.pathname.includes('/companions');
  const isExplanationRoute =
    !isCompanionsRoute &&
    (location.pathname.includes('/explanations') ||
      location.pathname.includes('/explanation'));
  const isFamilyRoute =
    !isCompanionsRoute &&
    !isExplanationRoute &&
    (location.pathname.includes('/family-sharing') ||
      location.pathname.includes('/family'));
  const isVaultRoute =
    !isCompanionsRoute &&
    !isExplanationRoute &&
    !isFamilyRoute &&
    (location.pathname.includes('/vault') || location.pathname.includes('/intelligence'));
  const isDashboardRoute =
    !isCompanionsRoute &&
    !isExplanationRoute &&
    !isFamilyRoute &&
    !isVaultRoute &&
    location.pathname === '/patient/dashboard';

  const getIsActive = (id: DashboardNavTab) => {
    if (isCompanionsRoute) return id === 'caregivers';
    if (isExplanationRoute) return id === 'ai';
    if (isFamilyRoute) return id === 'family';
    if (isVaultRoute) return id === 'vault';
    if (isDashboardRoute) return id === 'dashboard';
    return activeTab === id;
  };

  return (
    <aside
      className={`bg-[#F3F5F2] border-r border-[#E4EAE5] flex flex-col justify-between min-h-screen select-none ${className}`}
      aria-label="Main Navigation"
    >
      {/* Top Section: Brand + Utility Icons + Global Search + Core Navigation */}
      <div className="flex flex-col">
        {/* Compact Brand + Notifications + Language Row (Replaces 64px Empty Desktop Top Bar) */}
        <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
          <Logo variant="emerald" size="sm" />

          <div className="flex items-center gap-1 shrink-0">
            {/* Compact Language Switcher */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsLangOpen((prev) => !prev);
                  setIsNotifOpen(false);
                  setIsProfileOpen(false);
                }}
                aria-expanded={isLangOpen}
                aria-label="Select language"
                title={language === 'en' ? 'Language: English' : 'भाषा: नेपाली'}
                className="h-7 px-2 rounded-lg text-[11px] font-semibold bg-[#E8ECE7] hover:bg-white text-[#25322B] hover:text-[#075D30] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/30 flex items-center justify-center whitespace-nowrap"
              >
                {language === 'en' ? 'EN · ने' : 'ने · EN'}
              </button>

              {isLangOpen && (
                <div className="absolute left-0 mt-1.5 w-36 bg-white rounded-xl shadow-lg border border-[#DCE5DF] py-1 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      onLanguageChange('en');
                      setIsLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs transition-colors ${
                      language === 'en'
                        ? 'text-[#075D30] bg-[#EAF5EC] font-semibold'
                        : 'text-[#252D31] hover:bg-[#F5F8F6] font-medium'
                    }`}
                  >
                    <span>English</span>
                    {language === 'en' && <Check className="w-3.5 h-3.5 text-[#076839]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLanguageChange('ne');
                      setIsLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs transition-colors ${
                      language === 'ne'
                        ? 'text-[#075D30] bg-[#EAF5EC] font-semibold'
                        : 'text-[#252D31] hover:bg-[#F5F8F6] font-medium'
                    }`}
                  >
                    <span>नेपाली (Nepali)</span>
                    {language === 'ne' && <Check className="w-3.5 h-3.5 text-[#076839]" />}
                  </button>
                </div>
              )}
            </div>

            {/* Compact Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotifOpen((prev) => !prev);
                  setIsLangOpen(false);
                  setIsProfileOpen(false);
                }}
                aria-expanded={isNotifOpen}
                aria-label={`${t.notificationsTitle} (${unreadCount} unread)`}
                className="relative w-7 h-7 rounded-lg text-[#46555C] hover:text-[#1D2427] hover:bg-white/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/30 flex items-center justify-center"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#076839] ring-2 ring-[#F3F5F2]" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute left-0 mt-1.5 w-80 bg-white rounded-2xl shadow-xl border border-[#DCE5DF] overflow-hidden z-50">
                  <div className="px-4 py-3 bg-[#FAFBFA] border-b border-[#E7EFEA] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1D2427]">
                      {t.notificationsTitle}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkNotificationsAsRead}
                        className="text-[11px] font-semibold text-[#075D30] hover:underline"
                      >
                        {t.markAllAsRead}
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF3F0]">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[#6B7A82] text-center py-6">{t.noNotifications}</p>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`px-4 py-3 text-xs transition-colors ${
                            item.read ? 'bg-white text-[#53616A]' : 'bg-[#F5FAF7] text-[#1D2427]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2 mb-1">
                            <span className="font-semibold text-[#1D2427] flex items-center gap-1.5">
                              {!item.read && (
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full bg-[#077A45] shrink-0"
                                />
                              )}
                              <span>{language === 'en' ? item.titleEn : item.titleNe}</span>
                            </span>
                            <span className="text-[10.5px] text-[#7A8A91] shrink-0 tabular-nums">
                              {language === 'en' ? item.timeAgoEn : item.timeAgoNe}
                            </span>
                          </div>
                          <p className="text-[11.5px] leading-relaxed text-[#53616A]">
                            {language === 'en' ? item.messageEn : item.messageNe}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Integrated Compact Quick Search (Single Global Search on Desktop) */}
        <div className="px-3.5 pb-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-[#7E8D94]">
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={language === 'en' ? 'Quick search...' : 'छिटो खोज्नुहोस्...'}
              aria-label={t.searchAriaLabel}
              className="w-full h-9 pl-8 pr-12 rounded-lg bg-white border border-[#DFE6E0] text-xs text-[#1D2427] placeholder-[#86949B] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all shadow-[0_1px_2px_rgba(14,38,24,0.02)]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  searchInputRef.current?.focus();
                }}
                aria-label={language === 'en' ? 'Clear search' : 'खोजी हटाउनुहोस्'}
                className="absolute inset-y-0 right-1.5 my-auto h-6 w-6 rounded-md text-[#687880] hover:text-[#1D2427] hover:bg-[#EFF2EE] flex items-center justify-center transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute inset-y-0 right-2 my-auto h-5 px-1.5 rounded bg-[#F3F5F2] border border-[#E2E8E3] text-[10px] font-medium text-[#7A8990] font-mono inline-flex items-center">
                {t.searchShortcut}
              </kbd>
            )}
          </div>
        </div>

        {/* Core Navigation */}
        <div className="px-3 space-y-5">
          <nav className="space-y-0.5" aria-label="Dashboard Menu">
            {coreNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = getIsActive(item.id);
              const isVaultOpen =
                item.id === 'vault' &&
                (location.pathname.includes('/vault') ||
                  location.pathname.includes('/intelligence'));
              const isIntelligenceActive = location.pathname.includes('/intelligence');

              // Avoid double stacked active pills when Vault's child item is active
              const highlightParent = isActive && !isVaultOpen;

              return (
                <div key={item.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-all min-h-[36px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/35 ${
                      highlightParent
                        ? 'bg-white text-[#075D30] font-semibold shadow-[0_1px_2px_rgba(14,38,24,0.06)]'
                        : isVaultOpen
                          ? 'text-[#1D2427] font-semibold hover:bg-white/60'
                          : 'text-[#4B5A61] hover:text-[#1D2427] hover:bg-white/60 font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#075D30]' : 'text-[#74848B]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>

                  {/* Clean Hairline-Indented Vault Submenu (Only Active Child Gets White Pill) */}
                  {isVaultOpen && (
                    <div className="ml-5 pl-3 border-l border-[#D8E1DB] py-0.5 space-y-0.5 text-[12.5px]">
                      <button
                        type="button"
                        onClick={() => navigate('/patient/vault')}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-all ${
                          !isIntelligenceActive && location.pathname.startsWith('/patient/vault')
                            ? 'bg-white text-[#075D30] font-semibold shadow-[0_1px_2px_rgba(14,38,24,0.06)]'
                            : 'text-[#5A6970] hover:text-[#1D2427] hover:bg-white/60 font-medium'
                        }`}
                        data-testid="sidebar-my-documents"
                      >
                        <span>{language === 'en' ? 'My Documents' : 'मेरा कागजातहरू'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            typeof window !== 'undefined' &&
                              window.localStorage.getItem('medivault_live_session') === 'true'
                              ? '/patient/intelligence'
                              : '/patient/vault/doc-01/intelligence'
                          )
                        }
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-all ${
                          isIntelligenceActive
                            ? 'bg-white text-[#075D30] font-semibold shadow-[0_1px_2px_rgba(14,38,24,0.06)]'
                            : 'text-[#5A6970] hover:text-[#1D2427] hover:bg-white/60 font-medium'
                        }`}
                        data-testid="sidebar-doc-intelligence"
                      >
                        <span className="truncate">{t.intelligenceTitle}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Support Services */}
          <div className="pt-4 border-t border-[#E4EAE5] space-y-1">
            <span className="block px-3 text-[11px] font-medium text-[#819097]">
              {language === 'en' ? 'Support' : 'सहयोग सेवा'}
            </span>
            <button
              type="button"
              onClick={() => onSelectTab('caregivers')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-all min-h-[36px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/35 ${
                getIsActive('caregivers')
                  ? 'bg-white text-[#075D30] font-semibold shadow-[0_1px_2px_rgba(14,38,24,0.06)]'
                  : 'text-[#5A6970] hover:text-[#1D2427] hover:bg-white/60 font-medium'
              }`}
            >
              <HeartHandshake
                className={`w-4 h-4 shrink-0 transition-colors ${
                  getIsActive('caregivers') ? 'text-[#075D30]' : 'text-[#74848B]'
                }`}
              />
              <span className="truncate">{t.navCaregivers}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Unified Account Row (Replaces Duplicate Top Avatar + Stray Logout) */}
      <div ref={profileRef} className="relative p-3 border-t border-[#E4EAE5]">
        {isProfileOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 bg-white rounded-xl shadow-xl border border-[#DCE5DF] py-1.5 z-50">
            <div className="px-3 py-2 border-b border-[#EEF3F0]">
              <p className="text-xs font-semibold text-[#1D2427] truncate">{displayName}</p>
              {displayEmail && (
                <p className="text-[11px] text-[#73828A] truncate mt-0.5">{displayEmail}</p>
              )}
            </div>
            <div className="p-1 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  onOpenSettings();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#2A3438] hover:bg-[#F3F7F4] transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-[#64737B]" />
                <span>{t.navSettings}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span>{t.navLogout}</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setIsProfileOpen((prev) => !prev);
            setIsNotifOpen(false);
            setIsLangOpen(false);
          }}
          aria-expanded={isProfileOpen}
          aria-label="User profile menu"
          className="w-full flex items-center justify-between gap-2.5 px-2 py-1.5 rounded-xl hover:bg-white/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/35"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#075D30] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              {initials}
            </span>
            <div className="min-w-0 text-left">
              <p className="text-[12.5px] font-semibold text-[#1D2427] truncate leading-tight">
                {displayName}
              </p>
              <p className="text-[11px] text-[#73828A] truncate leading-tight">
                {t.patientAccount}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[#7A8990] shrink-0" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};
