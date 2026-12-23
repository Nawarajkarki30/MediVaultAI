// frontend/src/components/admin/AdminLayout.tsx
// MediVault AI — Dedicated Zero-PHI Trust & Safety Admin Shell (Role.ADMIN)

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  ShieldAlert,
  ScrollText,
  LogOut,
  Lock,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { useAuth } from '../../contexts/AuthContext';
import { Logo } from '../common/Logo';

export type AdminPortalTab = 'verification' | 'incidents' | 'audit';

interface AdminLayoutProps {
  activeTab: AdminPortalTab;
  onSelectTab: (tab: AdminPortalTab) => void;
  language: DashboardLanguage;
  onLanguageChange: (lang: DashboardLanguage) => void;
  adminName: string;
  pendingCount: number;
  openIncidentsCount: number;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeTab,
  onSelectTab,
  language,
  onLanguageChange,
  adminName,
  pendingCount,
  openIncidentsCount,
  children,
}) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const isEn = language === 'en';

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // proceed cleanly
    }
    navigate('/auth/login');
  };

  const navItems: Array<{
    id: AdminPortalTab;
    labelEn: string;
    labelNe: string;
    shortEn: string;
    shortNe: string;
    icon: React.ElementType;
    badge?: number;
    urgent?: boolean;
  }> = [
    {
      id: 'verification',
      labelEn: 'Verification Queue',
      labelNe: 'प्रमाणीकरण सूची',
      shortEn: 'Verify',
      shortNe: 'रुजु',
      icon: UserCheck,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      id: 'incidents',
      labelEn: 'Safety Incidents',
      labelNe: 'सुरक्षा उजुरी',
      shortEn: 'Safety',
      shortNe: 'सुरक्षा',
      icon: ShieldAlert,
      badge: openIncidentsCount > 0 ? openIncidentsCount : undefined,
      urgent: openIncidentsCount > 0,
    },
    {
      id: 'audit',
      labelEn: 'Audit & Health',
      labelNe: 'अडिट र अवस्था',
      shortEn: 'Audit',
      shortNe: 'अडिट',
      icon: ScrollText,
    },
  ];

  const initials = adminName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'AD';

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex text-[#1E2629] antialiased selection:bg-[#078353]/15 selection:text-[#075D30]">
      {/* Desktop Sidebar (>= 1024px) — Zero Patient Vault Links */}
      <aside className="hidden lg:flex flex-col w-[248px] xl:w-[260px] shrink-0 sticky top-0 h-screen bg-[#FAF9F5] border-r border-[#E6EAE4] px-4 py-6 justify-between">
        <div className="space-y-6">
          <div className="px-2">
            <div className="flex items-center gap-2.5">
              <Logo variant="emerald" size="xs" iconOnly showLink={false} />
              <div className="min-w-0">
                <p className="text-[14.5px] font-bold tracking-tight text-[#1E2629] leading-none">
                  MediVault <span className="text-[#075D30]">AI</span>
                </p>
                <p className="text-[11px] font-medium text-[#64737A] mt-0.5 truncate">
                  {isEn ? 'Trust & Safety Admin' : 'सुरक्षा र प्रमाणीकरण एडमिन'}
                </p>
              </div>
            </div>
          </div>

          <nav aria-label="Admin portal navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-colors ${
                    isActive
                      ? 'bg-[#EBF4EE] text-[#075D30] font-semibold'
                      : 'text-[#526066] hover:bg-[#F1F3EE] hover:text-[#1E2629] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{isEn ? item.labelEn : item.labelNe}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
                        item.urgent
                          ? 'bg-[#A83232] text-white'
                          : 'bg-[#075D30] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Single Quiet Zero-PHI Boundary Notice */}
          <div className="mx-1 p-3 rounded-xl bg-white border border-[#E5E9E4] space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#075D30]">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isEn ? 'Zero-PHI Admin Plane' : 'शून्य मेडिकल फाइल पहुँच'}</span>
            </div>
            <p className="text-[11px] text-[#64737A] leading-relaxed">
              {isEn
                ? 'Identity vetting & safety triage only. Patient medical vaults are air-gapped (403).'
                : 'पहिचान रुजु र सुरक्षा समीक्षा मात्र। बिरामीको हेल्थ भल्टमा पहुँच निषेधित छ।'}
            </p>
          </div>
        </div>

        {/* Bottom Language + Identity + Sign Out */}
        <div className="space-y-3 pt-4 border-t border-[#E6EAE4]">
          <div className="flex items-center justify-between px-2">
            <span className="text-[11px] font-medium text-[#64737A]">
              {isEn ? 'Language' : 'भाषा'}
            </span>
            <div
              role="group"
              aria-label="Language toggle"
              className="inline-flex rounded-md bg-[#EFEFE9] p-[2px] border border-[#E2E6DF]"
            >
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold leading-none transition-colors ${
                  isEn ? 'bg-white text-[#075D30] shadow-2xs' : 'text-[#64737A] hover:text-[#1E2629]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('ne')}
                className={`px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold leading-none transition-colors ${
                  !isEn ? 'bg-white text-[#075D30] shadow-2xs' : 'text-[#64737A] hover:text-[#1E2629]'
                }`}
              >
                ने
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-[#1E2629] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#1E2629] truncate">{adminName}</p>
              <p className="text-[11px] text-[#64737A] truncate">
                {isEn ? 'Trust & Safety Officer' : 'सुरक्षा अधिकृत'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              void handleSignOut();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#5C6B72] hover:text-[#A83232] hover:bg-[#FDF2F2] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isEn ? 'Sign out' : 'लग आउट'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Header (< 1024px) */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E6EAE4] px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Logo variant="emerald" size="xs" iconOnly showLink={false} />
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold tracking-tight text-[#1E2629] leading-snug truncate">
                {isEn ? 'Admin Console' : 'एडमिन कन्सोल'}
              </p>
              <p className="text-[10.5px] text-[#64737A] leading-tight truncate">
                {isEn ? 'Trust & Safety · Zero PHI' : 'सुरक्षा · शून्य मेडिकल पहुँच'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onLanguageChange(isEn ? 'ne' : 'en')}
              aria-label="Toggle language"
              className="h-7 px-2 rounded-lg text-[11px] font-semibold tracking-tight text-[#25322B] bg-[#EFEFE9] hover:bg-[#E4E7E0] hover:text-[#075D30] transition-colors flex items-center justify-center whitespace-nowrap"
            >
              {isEn ? 'EN · ने' : 'ने · EN'}
            </button>
            <button
              type="button"
              onClick={() => {
                void handleSignOut();
              }}
              aria-label={isEn ? 'Sign out' : 'लग आउट'}
              className="w-7 h-7 rounded-lg text-[#5C6B72] hover:text-[#A83232] hover:bg-[#EFEFE9] flex items-center justify-center transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 pb-24 sm:px-7 sm:py-7 lg:px-10 lg:py-8 lg:pb-12 max-w-[1120px] w-full mx-auto space-y-5">
          {children}
        </main>

        {/* Mobile Bottom Tab Navigation */}
        <nav
          aria-label="Mobile admin navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E5E9E4] px-2 pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-3 h-16 max-w-md mx-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                    isActive ? 'text-[#075D30] font-semibold' : 'text-[#64737A] font-medium'
                  }`}
                >
                  <span className="relative">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    {item.badge !== undefined && (
                      <span
                        className={`absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center tabular-nums ${
                          item.urgent ? 'bg-[#A83232]' : 'bg-[#075D30]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span>{isEn ? item.shortEn : item.shortNe}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
