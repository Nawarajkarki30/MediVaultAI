import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Shield,
  Settings,
  LogOut,
  Check,
  X,
} from 'lucide-react';
import { DashboardLanguage, NotificationItem } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  language: DashboardLanguage;
  onLanguageChange: (lang: DashboardLanguage) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkNotificationsAsRead: () => void;
  onOpenSettings: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  searchQuery,
  onSearchChange,
  language,
  onLanguageChange,
  notifications,
  unreadCount,
  onMarkNotificationsAsRead,
  onOpenSettings,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const t = TRANSLATIONS[language];

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Global Ctrl+K / Cmd+K focus shortcut and Escape dismissal for header popovers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setIsNotifOpen(false);
        setIsProfileOpen(false);
        setIsLangOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setIsLangOpen(false);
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

  const displayName = user?.fullName || 'Suman Poudel';
  const initial = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-[#FEFDFB]/95 backdrop-blur-md border-b border-[#E8EEE9] px-4 sm:px-7 lg:px-10 h-16 flex items-center justify-between gap-4">
      {/* Soft Pill Search Input Bar */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#75858D]">
            <Search className="w-4 h-4" />
          </div>
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchAriaLabel}
            className="w-full h-10 pl-10 pr-16 rounded-full bg-[#F3F7F4] border border-[#E0EAE3] text-xs sm:text-[13.5px] text-[#252D31] placeholder-[#7C8B92] focus:outline-none focus:ring-2 focus:ring-[#078353]/20 focus:border-[#078353] focus:bg-white transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                searchInputRef.current?.focus();
              }}
              aria-label={language === 'en' ? 'Clear search' : 'खोजी हटाउनुहोस्'}
              className="absolute inset-y-0 right-2 my-auto h-7 w-7 rounded-full text-[#687880] hover:text-[#1E272B] hover:bg-[#E8F0EB] flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-0 pr-3.5 items-center pointer-events-none hidden sm:flex">
              <kbd className="px-2 py-0.5 rounded-full bg-white border border-[#DCE5DF] text-[10px] font-medium text-[#6B7A82] font-mono">
                {t.searchShortcut}
              </kbd>
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Uniform Small Circular Trio (Notifications, EN/ने, Profile) */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Notifications Circle Button */}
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
            className="relative w-9 h-9 rounded-full bg-white text-[#4C5C63] hover:text-[#1E272B] hover:bg-[#EFF5F1] border border-[#DCE5DF] hover:border-[#C2D4C9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 flex items-center justify-center"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#075D30] text-white text-[9.5px] font-semibold flex items-center justify-center ring-2 ring-[#FEFDFB] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-[360px] bg-white rounded-2xl shadow-lg border border-[#DCE5DF] overflow-hidden z-50">
              <div className="px-4 py-3 bg-[#FAFDFB] border-b border-[#E7EFEA] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1E272B]">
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

              <div className="max-h-80 overflow-y-auto divide-y divide-[#EEF3F0]">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#6B7A82] text-center py-6">{t.noNotifications}</p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 text-xs transition-colors ${
                        item.read ? 'bg-white text-[#53616A]' : 'bg-[#F5FAF7] text-[#1E272B]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="font-semibold text-[#1E272B] flex items-center gap-1.5">
                          {!item.read && (
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[#078353] shrink-0"
                            />
                          )}
                          <span>{language === 'en' ? item.titleEn : item.titleNe}</span>
                        </span>
                        <span className="text-[11px] text-[#7A8A91] shrink-0 tabular-nums">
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

        {/* Small Circular Language Button (EN / ने) */}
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
            className="w-9 h-9 rounded-full text-[11px] font-bold tracking-tight text-[#075D30] bg-white hover:bg-[#EFF5F1] border border-[#DCE5DF] hover:border-[#C2D4C9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 flex items-center justify-center"
          >
            <span>{language === 'en' ? 'EN' : 'ने'}</span>
          </button>

          {isLangOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-[#DCE5DF] py-1 z-50">
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('en');
                  setIsLangOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors ${
                  language === 'en'
                    ? 'text-[#075D30] bg-[#EAF5EC] font-semibold'
                    : 'text-[#252D31] hover:bg-[#F5F9F6]'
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
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors ${
                  language === 'ne'
                    ? 'text-[#075D30] bg-[#EAF5EC] font-semibold'
                    : 'text-[#252D31] hover:bg-[#F5F9F6]'
                }`}
              >
                <span>नेपाली (Nepali)</span>
                {language === 'ne' && <Check className="w-3.5 h-3.5 text-[#076839]" />}
              </button>
            </div>
          )}
        </div>

        {/* Single Circular User Profile Avatar */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotifOpen(false);
              setIsLangOpen(false);
            }}
            aria-expanded={isProfileOpen}
            aria-label="Open patient profile menu"
            title={displayName}
            className="w-9 h-9 rounded-full bg-[#075D30] hover:bg-[#054B26] text-white font-semibold text-xs flex items-center justify-center shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#078353]/50"
          >
            {initial}
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-lg border border-[#DCE5DF] p-2 z-50 space-y-1">
              <div className="px-2.5 py-2 border-b border-[#EEF3F0]">
                <p className="text-xs font-semibold text-[#1E272B] truncate">{displayName}</p>
                <p className="text-[11px] text-[#64737B] truncate">
                  {user?.email || 'patient@medivault.dev'}
                </p>
                <p className="text-[10.5px] font-medium text-[#076839] mt-0.5">
                  {t.patientAccount}
                </p>
              </div>

              <div className="py-0.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenSettings();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#2D3A40] hover:bg-[#F3F8F5] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#687880]" />
                  <span>{t.accountSettings}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenSettings();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#2D3A40] hover:bg-[#F3F8F5] transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-[#687880]" />
                  <span>{t.securityPrivacy}</span>
                </button>
              </div>

              <div className="pt-1 border-t border-[#EEF3F0]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>{t.navLogout}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
