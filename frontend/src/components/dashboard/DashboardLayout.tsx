import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardHeader } from './DashboardHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { DemoReportModal } from './DemoReportModal';
import { DemoUploadModal } from './DemoUploadModal';
import { InviteFamilyModal } from './InviteFamilyModal';
import { ComingSoonModal } from './ComingSoonModal';
import { UseDashboardDataReturn } from '../../hooks/useDashboardData';

interface DashboardLayoutProps {
  dashboard: UseDashboardDataReturn;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ dashboard, children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    language,
    setLanguage,
    t,
    activeNavTab,
    setActiveNavTab,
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
  } = dashboard;

  // Sync activeNavTab with current route
  useEffect(() => {
    if (location.pathname.includes('/explanations') || location.pathname.includes('/explanation')) {
      if (activeNavTab !== 'ai') {
        setActiveNavTab('ai');
      }
    } else if (
      location.pathname.includes('/family-sharing') ||
      location.pathname.includes('/family')
    ) {
      if (activeNavTab !== 'family') {
        setActiveNavTab('family');
      }
    } else if (location.pathname.startsWith('/patient/vault')) {
      if (activeNavTab !== 'vault') {
        setActiveNavTab('vault');
      }
    } else if (location.pathname === '/patient/dashboard') {
      if (activeNavTab !== 'dashboard') {
        setActiveNavTab('dashboard');
      }
    }
  }, [location.pathname, activeNavTab, setActiveNavTab]);

  const handleNavSelect = (tab: typeof activeNavTab) => {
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
      if (!location.pathname.startsWith('/patient/explanations')) {
        navigate('/patient/explanations');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'family') {
      if (!location.pathname.startsWith('/patient/family-sharing')) {
        navigate('/patient/family-sharing');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (tab === 'caregivers') {
      setComingSoonFeature(t.navCaregivers);
    } else if (tab === 'settings') {
      setComingSoonFeature(t.navSettings);
    } else if (tab === 'notifications') {
      // Handled via header
    }
  };

  const computedActiveTab = location.pathname.startsWith('/patient/vault')
    ? 'vault'
    : location.pathname.startsWith('/patient/explanations')
      ? 'ai'
      : activeNavTab;

  return (
    <div className="min-h-screen bg-[#FAFBF8] flex text-[#252D31] antialiased selection:bg-[#078353]/15 selection:text-[#075D30]">
      {/* Desktop Sidebar (Fixed on desktop >= lg) */}
      <DashboardSidebar
        activeTab={computedActiveTab}
        onSelectTab={handleNavSelect}
        language={language}
        unreadCount={unreadNotificationsCount}
        className="hidden lg:flex w-60 xl:w-64 shrink-0 sticky top-0 h-screen"
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <DashboardHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          language={language}
          onLanguageChange={setLanguage}
          notifications={notifications}
          unreadCount={unreadNotificationsCount}
          onMarkNotificationsAsRead={markNotificationsAsRead}
          onOpenSettings={() => setComingSoonFeature(t.navSettings)}
        />

        {/* Scrollable Page Body (pb-28 on mobile to prevent MobileBottomNav overlap) */}
        <main className="flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9 pb-28 lg:pb-14 max-w-[1260px] w-full mx-auto space-y-7 sm:space-y-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation (< lg) */}
        <MobileBottomNav
          activeTab={computedActiveTab}
          onSelectTab={handleNavSelect}
          language={language}
          onLanguageChange={setLanguage}
          unreadCount={unreadNotificationsCount}
        />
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
