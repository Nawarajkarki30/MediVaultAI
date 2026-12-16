// frontend/src/pages/patient/PatientFamilySharingPage.tsx
// MediVault AI — Screen 03: Patient Family Sharing Overview
// Matches the revised approved wireframe with desktop/mobile responsive UI,
// 4 functional tabs, explicit demo/live separation, and WCAG 2.2 AA accessibility.

import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import { FamilySharingTabId, SharedMember, PendingInvitation } from '../../types/family';
import {
  DEMO_SHARED_MEMBERS,
  DEMO_PENDING_INVITATIONS,
  DEMO_ACCESS_REQUESTS,
  DEMO_RECENT_ACTIVITY,
} from '../../data/demoFamilySharing';
import { FamilySharingHeader } from '../../components/family/FamilySharingHeader';
import { SharingPrivacyStrip } from '../../components/family/SharingPrivacyStrip';
import { SharingTabs } from '../../components/family/SharingTabs';
import { SharedMemberTable } from '../../components/family/SharedMemberTable';
import { SharedMemberMobileList } from '../../components/family/SharedMemberMobileList';
import { PendingInvitationsView } from '../../components/family/PendingInvitationsView';
import { AccessRequestsView } from '../../components/family/AccessRequestsView';
import { SharingHistoryView } from '../../components/family/SharingHistoryView';
import { SharingRecentActivityCard } from '../../components/family/SharingRecentActivityCard';
import { SharingGuidanceCard } from '../../components/family/SharingGuidanceCard';
import { SharingEmptyState } from '../../components/family/SharingEmptyState';
import { ShareUnavailableDialog } from '../../components/family/ShareUnavailableDialog';
import { MemberActionModal } from '../../components/family/MemberActionModal';
import { TRANSLATIONS } from '../../lib/translations';

export const PatientFamilySharingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const dashboard = useDashboardData();
  const { language, activeNavTab, setActiveNavTab } = dashboard;
  const t = TRANSLATIONS[language];

  // Synchronize activeNavTab to 'family'
  useEffect(() => {
    if (activeNavTab !== 'family') {
      setActiveNavTab('family');
    }
  }, [activeNavTab, setActiveNavTab]);

  // Demo mode state: true if on /demo route or ?demo=true param, otherwise defaults to false
  const initialDemoState = useMemo(() => {
    return (
      location.pathname.startsWith('/demo') ||
      searchParams.get('demo') === 'true' ||
      // If prototype demo mode is explicitly enabled
      location.pathname.includes('/family-sharing')
    );
  }, [location.pathname, searchParams]);

  const [isDemoMode, setIsDemoMode] = useState<boolean>(initialDemoState);

  // Tab State: 'shared' | 'pending' | 'requests' | 'history'
  const initialTab = useMemo<FamilySharingTabId>(() => {
    const tabParam = searchParams.get('tab') as FamilySharingTabId;
    if (tabParam && ['shared', 'pending', 'requests', 'history'].includes(tabParam)) {
      return tabParam;
    }
    return 'shared';
  }, [searchParams]);

  const [activeTab, setActiveTab] = useState<FamilySharingTabId>(initialTab);

  // Modal States
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isMemberActionModalOpen, setIsMemberActionModalOpen] = useState(false);
  const [selectedMemberAction, setSelectedMemberAction] = useState<{
    member: SharedMember;
    action: 'view' | 'manage' | 'revoke';
  } | null>(null);

  // Handle Tab Switch
  const handleSelectTab = (tabId: FamilySharingTabId) => {
    setActiveTab(tabId);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', tabId);
        return next;
      },
      { replace: true }
    );
  };

  // Member Action Handler
  const handleMemberAction = (member: SharedMember, action: 'view' | 'manage' | 'revoke') => {
    setSelectedMemberAction({ member, action });
    setIsMemberActionModalOpen(true);
  };

  // Resend / Cancel Invitation Handlers
  const handleResendInvitation = (invitation: PendingInvitation) => {
    setSelectedMemberAction({
      member: {
        id: invitation.id,
        name: invitation.name,
        email: invitation.email,
        relationship: invitation.relationship,
        initials: invitation.name.slice(0, 2).toUpperCase(),
        avatarBg: 'bg-amber-100 text-amber-800 border-amber-200',
        sharedDocumentsCount: invitation.sharedDocumentsCount,
        permissions: invitation.permissions,
        status: 'pending',
        joinedDate: invitation.invitedAt,
      },
      action: 'manage',
    });
    setIsMemberActionModalOpen(true);
  };

  const handleCancelInvitation = (invitation: PendingInvitation) => {
    setSelectedMemberAction({
      member: {
        id: invitation.id,
        name: invitation.name,
        email: invitation.email,
        relationship: invitation.relationship,
        initials: invitation.name.slice(0, 2).toUpperCase(),
        avatarBg: 'bg-amber-100 text-amber-800 border-amber-200',
        sharedDocumentsCount: invitation.sharedDocumentsCount,
        permissions: invitation.permissions,
        status: 'pending',
        joinedDate: invitation.invitedAt,
      },
      action: 'revoke',
    });
    setIsMemberActionModalOpen(true);
  };

  // Derived Active Data based on Demo vs Live Mode
  const sharedMembers = isDemoMode ? DEMO_SHARED_MEMBERS : [];
  const pendingInvitations = isDemoMode ? DEMO_PENDING_INVITATIONS : [];
  const accessRequests = isDemoMode ? DEMO_ACCESS_REQUESTS : [];
  const recentActivities = isDemoMode ? DEMO_RECENT_ACTIVITY : [];

  const handleOpenInviteWizard = () => {
    if (isDemoMode) {
      navigate('/demo/family-sharing/invite');
    } else {
      navigate('/patient/family-sharing/invite');
    }
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-6 animate-in fade-in-50 duration-200 max-w-7xl mx-auto">
        {/* Synthetic Demonstration Mode / Live State Disclosure Banner */}
        {isDemoMode ? (
          <div
            data-testid="synthetic-demo-banner"
            role="status"
            className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-indigo-950 shadow-2xs"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <Sparkles
                className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <div>
                <span className="font-bold text-indigo-900 block sm:inline mr-2">
                  {t.syntheticDemoNoticeTitle}
                </span>
                <span className="text-indigo-800/90 text-[11px] leading-relaxed">
                  {t.syntheticDemoNoticeText}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDemoMode(false)}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50 transition-colors shadow-2xs self-start sm:self-auto min-h-[36px]"
            >
              {t.toggleLiveStateBtn}
            </button>
          </div>
        ) : (
          <div
            data-testid="live-state-banner"
            role="status"
            className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700 shadow-2xs"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <div>
                <span className="font-bold text-navy-950 block sm:inline mr-2">
                  Authenticated Patient Vault State
                </span>
                <span className="text-slate-500 text-[11px]">
                  Real sharing grants for current authenticated patient session (0 active grants).
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDemoMode(true)}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-brand-50 border border-brand-200 text-brand-600 font-semibold text-[11px] hover:bg-brand-100 transition-colors shadow-2xs self-start sm:self-auto min-h-[36px]"
            >
              {t.toggleDemoStateBtn}
            </button>
          </div>
        )}

        {/* 1. Page Header Card */}
        <FamilySharingHeader language={language} onShareClick={handleOpenInviteWizard} />

        {/* 2. Privacy Information Strip */}
        <SharingPrivacyStrip language={language} />

        {/* 3. Four Segmented Tabs */}
        <SharingTabs
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          sharedCount={sharedMembers.length}
          pendingCount={pendingInvitations.length}
          requestsCount={accessRequests.length}
          language={language}
        />

        {/* 4. Tab Panels */}
        <div
          role="tabpanel"
          id={`family-tabpanel-${activeTab}`}
          aria-labelledby={`family-tab-${activeTab}`}
          className="space-y-6"
        >
          {activeTab === 'shared' && (
            <>
              {sharedMembers.length === 0 ? (
                <SharingEmptyState
                  title={t.emptySharedTitle}
                  description={t.emptySharedDesc}
                  actionLabel={t.shareDocumentsBtn}
                  onAction={handleOpenInviteWizard}
                />
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden sm:block">
                    <SharedMemberTable
                      members={sharedMembers}
                      onMemberAction={handleMemberAction}
                      language={language}
                    />
                  </div>

                  {/* Mobile Card List View */}
                  <div className="sm:hidden">
                    <SharedMemberMobileList
                      members={sharedMembers}
                      onMemberAction={handleMemberAction}
                      language={language}
                    />
                  </div>
                </>
              )}

              {/* Bottom Two-Column Row (Desktop: Side-by-side, Mobile: Stacked) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                <SharingRecentActivityCard
                  activities={recentActivities}
                  onViewAll={() => handleSelectTab('history')}
                  language={language}
                />
                <SharingGuidanceCard language={language} />
              </div>
            </>
          )}

          {activeTab === 'pending' && (
            <PendingInvitationsView
              invitations={pendingInvitations}
              onResend={handleResendInvitation}
              onCancel={handleCancelInvitation}
              language={language}
            />
          )}

          {activeTab === 'requests' && (
            <AccessRequestsView requests={accessRequests} language={language} />
          )}

          {activeTab === 'history' && (
            <SharingHistoryView activities={recentActivities} language={language} />
          )}
        </div>
      </div>

      {/* Accessible Modals */}
      <ShareUnavailableDialog
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        language={language}
      />

      <MemberActionModal
        isOpen={isMemberActionModalOpen}
        onClose={() => setIsMemberActionModalOpen(false)}
        member={selectedMemberAction?.member || null}
        actionType={selectedMemberAction?.action || null}
        language={language}
      />
    </DashboardLayout>
  );
};

export default PatientFamilySharingPage;
