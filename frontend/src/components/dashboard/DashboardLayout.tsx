import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardHeader } from './DashboardHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { DemoReportModal } from './DemoReportModal';
import { DemoUploadModal } from './DemoUploadModal';
import { InviteFamilyModal } from './InviteFamilyModal';
import { ComingSoonModal } from './ComingSoonModal';
import { UseDashboardDataReturn } from '../../hooks/useDashboardData';
import { DashboardNavTab } from '../../types/dashboard';

interface DashboardLayoutProps {
  dashboard: UseDashboardDataReturn;
  children: React.ReactNode;
}

function useIsDesktop(breakpointPx = 1024): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= breakpointPx;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= breakpointPx);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpointPx]);

  return isDesktop;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ dashboard, children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop(1024);

  const {
    language,
    setLanguage,
    searchQuery,
    setSearchQuery,
    notifications,
    unreadNotificationsCount,
    markNotificationsAsRead,
    selectedReport,
    setSelectedReport,
    isUploadModalOpen,
    setIsUploadModalOpen,
    isInviteModalOpen,
    setIsInviteModalOpen,
    comingSoonFeature,
    setComingSoonFeature,
    activeNavTab,
    setActiveNavTab,
  } = dashboard;

  const handleNavSelect = (tab: DashboardNavTab) => {
    setActiveNavTab(tab);

    if (tab === 'dashboard') {
      if (location.pathname !== '/patient/dashboard') {
        navigate('/patient/dashboard');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'vault') {
      if (location.pathname !== '/patient/vault') {
        navigate('/patient/vault');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'ai') {
      if (!location.pathname.includes('/explanations')) {
        navigate('/patient/explanations/doc-lft-01');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'family') {
      if (
        !location.pathname.includes('/family-sharing') &&
        !location.pathname.includes('/family')
      ) {
        navigate('/patient/family-sharing');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'caregivers') {
      if (location.pathname !== '/patient/companions') {
        navigate('/patient/companions');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'settings') {
      if (location.pathname !== '/patient/settings') {
        navigate('/patient/settings');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const computedActiveTab: DashboardNavTab =
    location.pathname.includes('/companions')
      ? 'caregivers'
      : location.pathname.includes('/settings')
        ? 'settings'
        : location.pathname.includes('/explanations') || location.pathname.includes('/explanation')
          ? 'ai'
          : location.pathname.includes('/family-sharing') || location.pathname.includes('/family')
            ? 'family'
            : location.pathname.includes('/vault') || location.pathname.includes('/intelligence')
              ? 'vault'
              : location.pathname === '/patient/dashboard'
                ? 'dashboard'
                : activeNavTab;

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex text-[#1E2629] antialiased selection:bg-[#078353]/15 selection:text-[#075D30]">
      {/* Desktop 2027 Sidebar-Only Workspace (>= 1024px — Zero Empty 64px Top Bar) */}
      {isDesktop && (
        <DashboardSidebar
          activeTab={computedActiveTab}
          onSelectTab={handleNavSelect}
          language={language}
          onLanguageChange={setLanguage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          unreadCount={unreadNotificationsCount}
          onMarkNotificationsAsRead={markNotificationsAsRead}
          onOpenSettings={() => navigate('/patient/settings')}
          className="flex w-[244px] xl:w-[256px] shrink-0 sticky top-0 h-screen"
        />
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile/Tablet Header (< 1024px — Preserved Intact) */}
        {!isDesktop && (
          <DashboardHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            language={language}
            onLanguageChange={setLanguage}
            notifications={notifications}
            unreadCount={unreadNotificationsCount}
            onMarkNotificationsAsRead={markNotificationsAsRead}
            onOpenSettings={() => navigate('/patient/settings')}
          />
        )}

        {/* Breathable Main Canvas */}
        <main className="flex-1 px-4 pt-4 pb-24 sm:px-7 sm:py-7 lg:px-10 lg:py-8 lg:pb-12 max-w-[1160px] w-full mx-auto space-y-4 sm:space-y-6">
          {children}
        </main>

        {/* Mobile Bottom Navigation (< 1024px) */}
        {!isDesktop && (
          <MobileBottomNav
            activeTab={computedActiveTab}
            onSelectTab={handleNavSelect}
            language={language}
            onLanguageChange={setLanguage}
            unreadCount={unreadNotificationsCount}
          />
        )}
      </div>

      {/* Modals & Dialogs */}
      <DemoReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        language={language}
      />

      <DemoUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        language={language}
      />

      <InviteFamilyModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        language={language}
      />

      <ComingSoonModal
        featureName={comingSoonFeature}
        onClose={() => setComingSoonFeature(null)}
        language={language}
      />
    </div>
  );
};
