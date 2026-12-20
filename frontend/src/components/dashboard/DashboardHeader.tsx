import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Shield, Settings, LogOut, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardLanguage, NotificationItem } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { useAuth } from '../../contexts/AuthContext';
import { Logo } from '../common/Logo';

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

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (e.key === 'Escape') {
        setIsNotifOpen(false);
        setIsProfileOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setIsNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node))
        setIsProfileOpen(false);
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
  const initial = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const iconBtn =
    'w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30';

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#ECEEE8]">
      <div className="px-4 sm:px-6 h-13 py-2.5 flex items-center justify-between gap-2">
        {/* Left: Compact Emerald Brand Mark + Wordmark */}
        <Link
          to="/patient/dashboard"
          aria-label="MediVault AI Dashboard"
          className="inline-flex items-center rounded-lg focus-visible:outline-[#075D30]"
        >
          <Logo size="xs" variant="emerald" showLink={false} />
        </Link>

        {/* Right: Search · 1-Tap EN/ने · Notifications · Crisp Emerald Avatar */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((prev) => !prev);
              setIsNotifOpen(false);
              setIsProfileOpen(false);
            }}
            aria-expanded={isSearchOpen}
            aria-label={t.searchAriaLabel}
            className={`${iconBtn} ${
              isSearchOpen || searchQuery
                ? 'bg-[#EBF4EE] text-[#075D30]'
                : 'text-[#4C5B53] hover:text-[#16201B] hover:bg-[#EFEFE9]'
            }`}
          >
            <Search className="w-[17px] h-[17px]" />
          </button>

          {/* 1-Tap Language Switcher (EN ↔ ने) */}
          <button
            type="button"
            onClick={() => onLanguageChange(language === 'en' ? 'ne' : 'en')}
            aria-label="Switch language between English and Nepali"
            title={language === 'en' ? 'Switch to नेपाली' : 'Switch to English'}
            className="h-7 px-2 rounded-lg text-[11px] font-semibold tracking-tight text-[#25322B] bg-[#EFEFE9] hover:bg-[#E4E7E0] hover:text-[#075D30] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 flex items-center justify-center"
          >
            {language === 'en' ? 'EN · ने' : 'ने · EN'}
          </button>

          {/* Notifications (Calm Emerald Unread Dot) */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((prev) => !prev);
                setIsProfileOpen(false);
              }}
              aria-expanded={isNotifOpen}
              aria-label={`${t.notificationsTitle} (${unreadCount} unread)`}
              className={`relative ${iconBtn} text-[#4C5B53] hover:text-[#16201B] hover:bg-[#EFEFE9]`}
            >
              <Bell className="w-[17px] h-[17px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#075D30] ring-2 ring-[#FAF9F5]" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-[300px] sm:w-[340px] bg-white rounded-2xl shadow-lg border border-[#E2E6E1] overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[#EEF1ED] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#16201B]">
                    {t.notificationsTitle}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkNotificationsAsRead}
                      className="text-[11px] font-medium text-[#075D30] hover:underline"
                    >
                      {t.markAllAsRead}
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF1ED]">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#64736A] text-center py-6">{t.noNotifications}</p>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`px-4 py-3 text-xs ${item.read ? '' : 'bg-[#F6FAF7]'}`}
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-0.5">
                          <span className="font-semibold text-[#16201B]">
                            {language === 'en' ? item.titleEn : item.titleNe}
                          </span>
                          <span className="text-[11px] text-[#7A8880] shrink-0 tabular-nums">
                            {language === 'en' ? item.timeAgoEn : item.timeAgoNe}
                          </span>
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-[#5A6760]">
                          {language === 'en' ? item.messageEn : item.messageNe}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Crisp Deep-Emerald Profile Avatar */}
          <div ref={profileRef} className="relative ml-0.5">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen((prev) => !prev);
                setIsNotifOpen(false);
              }}
              aria-expanded={isProfileOpen}
              aria-label="Open patient profile menu"
              title={displayName}
              className="w-8 h-8 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-[11px] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#075D30]/40"
            >
              {initial}
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-lg border border-[#E2E6E1] p-2 z-50">
                <div className="px-2.5 py-2 border-b border-[#EEF1ED]">
                  <p className="text-[13px] font-semibold text-[#16201B] truncate">{displayName}</p>
                  <p className="text-[11px] text-[#64736A] truncate">
                    {user?.email || 'patient@medivault.dev'}
                  </p>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#2F3E36] hover:bg-[#F4F6F4]"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#64736A]" />
                    <span>{t.accountSettings}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#2F3E36] hover:bg-[#F4F6F4]"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#64736A]" />
                    <span>{t.securityPrivacy}</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-[#EEF1ED]">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#9E2B2B] hover:bg-[#FDF4F4]"
                  >
                    <LogOut className="w-3.5 h-3.5 text-[#C23B3B]" />
                    <span>{t.navLogout}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable search */}
      {(isSearchOpen || searchQuery) && (
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#76847B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={language === 'en' ? 'Search reports...' : 'रिपोर्ट खोज्नुहोस्...'}
              aria-label={t.searchAriaLabel}
              className="w-full h-10 pl-10 pr-10 rounded-xl bg-white border border-[#E2E6E1] text-sm text-[#16201B] placeholder-[#7A8880] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30]"
            />
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setIsSearchOpen(false);
              }}
              aria-label={language === 'en' ? 'Clear search' : 'खोजी हटाउनुहोस्'}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-[#64736A] hover:bg-[#E7ECE8] flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
