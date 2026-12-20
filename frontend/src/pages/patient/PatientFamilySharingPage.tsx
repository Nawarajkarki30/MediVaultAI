// frontend/src/pages/patient/PatientFamilySharingPage.tsx
// MediVault AI — Screen 03: Patient Family Sharing Hub
// Calm, mobile-first Apple Health-inspired family access management in MediVault Emerald & Parchment.

import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import {
  FamilySharingTabId,
  SharedMember,
  PendingInvitation,
  SharingPermission,
  SharingActivityItem,
} from '../../types/family';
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
import { MemberActionModal } from '../../components/family/MemberActionModal';
import { TRANSLATIONS } from '../../lib/translations';

export const PatientFamilySharingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const dashboard = useDashboardData();
  const { language, activeNavTab, setActiveNavTab } = dashboard;
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (activeNavTab !== 'family') {
      setActiveNavTab('family');
    }
  }, [activeNavTab, setActiveNavTab]);

  // Sample/Live vault state (defaults to populated records on preview routes; switchable discreetly in footer)
  const initialSampleState = useMemo(() => {
    return (
      location.pathname.startsWith('/demo') ||
      searchParams.get('demo') === 'true' ||
      location.pathname.includes('/family-sharing')
    );
  }, [location.pathname, searchParams]);

  const [isSampleMode, setIsSampleMode] = useState<boolean>(initialSampleState);

  // Interactive local state so managing permissions / revoking / resending feels real
  const [sampleMembers, setSampleMembers] = useState<SharedMember[]>(() => [...DEMO_SHARED_MEMBERS]);
  const [samplePending, setSamplePending] = useState<PendingInvitation[]>(() => [
    ...DEMO_PENDING_INVITATIONS,
  ]);
  const [sampleActivities, setSampleActivities] = useState<SharingActivityItem[]>(() => [
    ...DEMO_RECENT_ACTIVITY,
  ]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const initialTab = useMemo<FamilySharingTabId>(() => {
    const tabParam = searchParams.get('tab') as FamilySharingTabId;
    if (tabParam && ['shared', 'pending', 'requests', 'history'].includes(tabParam)) {
      return tabParam;
    }
    return 'shared';
  }, [searchParams]);

  const [activeTab, setActiveTab] = useState<FamilySharingTabId>(initialTab);

  // Modal state
  const [isMemberActionModalOpen, setIsMemberActionModalOpen] = useState(false);
  const [selectedMemberAction, setSelectedMemberAction] = useState<{
    member: SharedMember;
    action: 'view' | 'manage' | 'revoke';
  } | null>(null);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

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

  const handleMemberAction = (member: SharedMember, action: 'view' | 'manage' | 'revoke') => {
    setSelectedMemberAction({ member, action });
    setIsMemberActionModalOpen(true);
  };

  const handleUpdatePermission = (memberId: string, permission: SharingPermission) => {
    const target = sampleMembers.find((m) => m.id === memberId);
    setSampleMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, permissions: permission } : m))
    );
    if (target) {
      const permText = permission === 'view_and_download' ? t.permViewAndDownload : t.permViewOnly;
      setSampleActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          actorName: target.name,
          actionType: 'granted',
          targetDocument: permText,
          timestamp: new Date().toISOString(),
          dateFormatted: language === 'ne' ? 'भर्खरै' : 'Just now',
        },
        ...prev,
      ]);
      setStatusNotice(
        language === 'ne'
          ? `${target.name} को अनुमति "${permText}" मा अद्यावधिक गरियो।`
          : `Updated ${target.name}'s permission to ${permText}.`
      );
    }
  };

  const handleRevokeAccess = (member: SharedMember) => {
    if (member.status === 'pending') {
      setSamplePending((prev) => prev.filter((inv) => inv.id !== member.id));
      setStatusNotice(
        language === 'ne'
          ? `${member.name} लाई पठाइएको आमन्त्रण रद्द गरियो।`
          : `Cancelled pending invitation for ${member.name}.`
      );
      return;
    }

    setSampleMembers((prev) => prev.filter((m) => m.id !== member.id));
    setSampleActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        actorName: member.name,
        actionType: 'revoked',
        targetDocument: `${member.sharedDocumentsCount} ${t.documentsCountLabel}`,
        timestamp: new Date().toISOString(),
        dateFormatted: language === 'ne' ? 'भर्खरै' : 'Just now',
      },
      ...prev,
    ]);
    setStatusNotice(
      language === 'ne'
        ? `${member.name} को पहुँच तुरुन्तै बन्द गरियो।`
        : `Removed access for ${member.name}.`
    );
  };

  const handleResendInvitation = (invitation: PendingInvitation) => {
    setStatusNotice(
      language === 'ne'
        ? `${invitation.name} (${invitation.email}) लाई पुनः आमन्त्रण पठाइयो।`
        : `Reminder sent to ${invitation.name} (${invitation.email}).`
    );
  };

  const handleCancelInvitation = (invitation: PendingInvitation) => {
    setSelectedMemberAction({
      member: {
        id: invitation.id,
        name: invitation.name,
        email: invitation.email,
        relationship: invitation.relationship,
        initials: invitation.name.slice(0, 2).toUpperCase(),
        avatarBg: '',
        sharedDocumentsCount: invitation.sharedDocumentsCount,
        permissions: invitation.permissions,
        status: 'pending',
        joinedDate: invitation.invitedAt,
      },
      action: 'revoke',
    });
    setIsMemberActionModalOpen(true);
  };

  const sharedMembers = isSampleMode ? sampleMembers : [];
  const pendingInvitations = isSampleMode ? samplePending : [];
  const accessRequests = isSampleMode ? DEMO_ACCESS_REQUESTS : [];
  const recentActivities = isSampleMode ? sampleActivities : [];

  const handleOpenInviteWizard = () => {
    if (location.pathname.startsWith('/demo')) {
      navigate('/demo/family-sharing/invite');
    } else {
      navigate('/patient/family-sharing/invite');
    }
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-4 sm:space-y-4.5 animate-in fade-in-50 duration-200 max-w-5xl mx-auto pb-6">
        {/* 1. Compact Native Header */}
        <FamilySharingHeader language={language} onShareClick={handleOpenInviteWizard} />

        {/* Live Action Feedback Toast */}
        {statusNotice && (
          <div
            role="status"
            className="px-4 py-3 rounded-2xl bg-[#EEF5F0] border border-[#CFE2D5] text-xs font-medium text-[#075D30] flex items-center justify-between gap-3 animate-in fade-in duration-150"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#075D30] shrink-0" aria-hidden="true" />
              <span className="truncate">{statusNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              aria-label={t.closeModal}
              className="p-1 rounded-lg hover:bg-[#DFECE4] text-[#075D30] shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 2. Recessed Segmented Tabs */}
        <SharingTabs
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          sharedCount={sharedMembers.length}
          pendingCount={pendingInvitations.length}
          requestsCount={accessRequests.length}
          language={language}
        />

        {/* 3. Primary Double-Bezel Tab Panel (Immediately Above the Fold) */}
        <div
          role="tabpanel"
          id={`family-tabpanel-${activeTab}`}
          aria-labelledby={`family-tab-${activeTab}`}
          className="space-y-4 sm:space-y-4.5"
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
                  <div className="hidden sm:block">
                    <SharedMemberTable
                      members={sharedMembers}
                      onMemberAction={handleMemberAction}
                      language={language}
                    />
                  </div>

                  <div className="sm:hidden">
                    <SharedMemberMobileList
                      members={sharedMembers}
                      onMemberAction={handleMemberAction}
                      language={language}
                    />
                  </div>
                </>
              )}

              {/* Bottom Two-Column Secondary Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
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

        {/* 4. Calm Hairline Privacy Reassurance Strip (Below Primary Content) */}
        <SharingPrivacyStrip language={language} />

        {/* 5. Discreet Footer Vault State Switch (Zero Top Banner Clutter) */}
        <div
          data-testid={isSampleMode ? 'sample-mode-footer' : 'live-mode-footer'}
          className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7B8990]"
        >
          <span>
            {isSampleMode
              ? language === 'ne'
                ? 'नमूना पारिवारिक रेकर्डहरू देखाइँदैछ।'
                : 'Showing sample family sharing records.'
              : language === 'ne'
                ? 'तपाईंको व्यक्तिगत भल्ट (० सक्रिय साझेदारी)।'
                : 'Personal vault state (0 active grants).'}
          </span>
          <button
            type="button"
            onClick={() => setIsSampleMode((prev) => !prev)}
            className="font-medium text-[#075D30] hover:underline cursor-pointer"
          >
            {isSampleMode ? t.toggleLiveStateBtn : t.toggleDemoStateBtn}
          </button>
        </div>
      </div>

      {/* Interactive Access Management Sheet */}
      <MemberActionModal
        isOpen={isMemberActionModalOpen}
        onClose={() => setIsMemberActionModalOpen(false)}
        member={selectedMemberAction?.member || null}
        actionType={selectedMemberAction?.action || null}
        onUpdatePermission={handleUpdatePermission}
        onRevokeAccess={handleRevokeAccess}
        language={language}
      />
    </DashboardLayout>
  );
};

export default PatientFamilySharingPage;
