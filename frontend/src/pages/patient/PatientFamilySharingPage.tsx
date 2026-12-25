// frontend/src/pages/patient/PatientFamilySharingPage.tsx
// MediVault AI — Screen 03: Patient Family Sharing Hub
// Wired to live PostgreSQL Sharing APIs when authenticated, with clean preview fallback on /demo routes.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
import { familySharingApi } from '../../services/familySharing.api';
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

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'FM'
  );
}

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

  // Automatically open in Live PostgreSQL mode when signed into a live session on /patient/family-sharing.
  // Defaults to sample preview on /demo/* or when no live backend session cookie is active.
  const initialSampleState = useMemo(() => {
    if (location.pathname.startsWith('/demo') || searchParams.get('demo') === 'true') {
      return true;
    }
    if (typeof window !== 'undefined' && window.localStorage.getItem('medivault_live_session') === 'true') {
      return false;
    }
    return location.pathname.includes('/family-sharing');
  }, [location.pathname, searchParams]);

  const [isSampleMode, setIsSampleMode] = useState<boolean>(initialSampleState);

  // Sample mode state
  const [sampleMembers, setSampleMembers] = useState<SharedMember[]>(() => [...DEMO_SHARED_MEMBERS]);
  const [samplePending, setSamplePending] = useState<PendingInvitation[]>(() => [
    ...DEMO_PENDING_INVITATIONS,
  ]);
  const [sampleActivities, setSampleActivities] = useState<SharingActivityItem[]>(() => [
    ...DEMO_RECENT_ACTIVITY,
  ]);

  const isLiveAuthenticated =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !location.pathname.startsWith('/demo') &&
    searchParams.get('demo') !== 'true';

  // Live PostgreSQL state
  const [liveMembers, setLiveMembers] = useState<SharedMember[]>([]);
  const [livePending, setLivePending] = useState<PendingInvitation[]>([]);
  const [liveActivities, setLiveActivities] = useState<SharingActivityItem[]>([]);
  const [liveLoadError, setLiveLoadError] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const loadLiveSharingData = useCallback(async () => {
    if (isSampleMode) return;
    setLiveLoadError(false);
    try {
      const [grantsRes, invRes, histRes] = await Promise.all([
        familySharingApi.getPatientGrants(),
        familySharingApi.getPatientInvitations(),
        familySharingApi.getPatientHistory(),
      ]);

      const mappedMembers: SharedMember[] = grantsRes.grants
        .filter((g) => g.effectiveStatus === 'ACTIVE')
        .map((g) => ({
          id: g.id,
          name: g.recipientName || g.recipientEmail,
          email: g.recipientEmail,
          relationship: g.relationship || 'Family',
          initials: getInitials(g.recipientName || g.recipientEmail),
          avatarBg: 'bg-[#E6F2EB] text-[#075D30]',
          sharedDocumentsCount: g.documentCount,
          permissions:
            g.permissionLevel === 'VIEW_AND_DOWNLOAD' ? 'view_and_download' : 'view_only',
          status: 'active',
          joinedDate: formatShortDate(g.createdAt),
        }));

      const mappedPending: PendingInvitation[] = invRes.invitations
        .filter((inv) => inv.status === 'PENDING')
        .map((inv) => ({
          id: inv.id,
          name: inv.relationship || inv.recipientEmail.split('@')[0],
          email: inv.recipientEmail,
          relationship: inv.relationship || 'Family',
          sharedDocumentsCount: inv.documentCount ?? 0,
          permissions:
            inv.permissionLevel === 'VIEW_AND_DOWNLOAD' ? 'view_and_download' : 'view_only',
          invitedAt: formatShortDate(inv.createdAt),
          expiresIn: formatShortDate(inv.tokenExpiresAt),
          status: 'pending',
        }));

      const mappedHistory: SharingActivityItem[] = histRes.events.map((ev) => {
        const lowerAction = ev.action.toLowerCase();
        const actionType: SharingActivityItem['actionType'] = lowerAction.includes('revok') ||
          lowerAction.includes('cancel')
          ? 'revoked'
          : lowerAction.includes('download')
            ? 'downloaded'
            : lowerAction.includes('access')
              ? 'viewed'
              : 'granted';

        return {
          id: ev.id,
          actorName: ev.recipientName || ev.recipientEmail || ev.actorName || 'Family member',
          actionType,
          targetDocument: ev.documentTitle || ev.action.replace(/_/g, ' ').toLowerCase(),
          timestamp: ev.timestamp,
          dateFormatted: formatShortDate(ev.timestamp),
        };
      });

      setLiveMembers(mappedMembers);
      setLivePending(mappedPending);
      setLiveActivities(mappedHistory);
    } catch {
      setLiveMembers([]);
      setLivePending([]);
      setLiveActivities([]);
      setLiveLoadError(true);
    }
  }, [isSampleMode]);

  useEffect(() => {
    if (!isSampleMode) {
      void loadLiveSharingData();
    }
  }, [isSampleMode, loadLiveSharingData]);

  const initialTab = useMemo<FamilySharingTabId>(() => {
    const tabParam = searchParams.get('tab') as FamilySharingTabId;
    if (tabParam && ['shared', 'pending', 'requests', 'history'].includes(tabParam)) {
      return tabParam;
    }
    return 'shared';
  }, [searchParams]);

  const [activeTab, setActiveTab] = useState<FamilySharingTabId>(initialTab);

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

  const handleUpdatePermission = async (memberId: string, permission: SharingPermission) => {
    const permText = permission === 'view_and_download' ? t.permViewAndDownload : t.permViewOnly;

    if (!isSampleMode) {
      const target = liveMembers.find((m) => m.id === memberId);
      try {
        await familySharingApi.updatePatientGrant(memberId, {
          permissionLevel:
            permission === 'view_and_download' ? 'VIEW_AND_DOWNLOAD' : 'VIEW_ONLY',
          confirmExpansion: permission === 'view_and_download',
        });
        await loadLiveSharingData();
        setStatusNotice(
          language === 'ne'
            ? `${target?.name || 'सदस्य'} को अनुमति "${permText}" मा अद्यावधिक गरियो।`
            : `Updated ${target?.name || 'member'}'s permission to ${permText}.`
        );
      } catch (err) {
        setStatusNotice((err as Error).message);
      }
      return;
    }

    const target = sampleMembers.find((m) => m.id === memberId);
    setSampleMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, permissions: permission } : m))
    );
    if (target) {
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

  const handleRevokeAccess = async (member: SharedMember) => {
    if (!isSampleMode) {
      try {
        if (member.status === 'pending') {
          await familySharingApi.cancelPatientInvitation(member.id);
        } else {
          await familySharingApi.revokePatientGrant(member.id);
        }
        await loadLiveSharingData();
        setStatusNotice(
          member.status === 'pending'
            ? language === 'ne'
              ? `${member.name} लाई पठाइएको आमन्त्रण रद्द गरियो।`
              : `Cancelled pending invitation for ${member.name}.`
            : language === 'ne'
              ? `${member.name} को पहुँच तुरुन्तै बन्द गरियो।`
              : `Removed access for ${member.name}.`
        );
      } catch (err) {
        setStatusNotice((err as Error).message);
      }
      return;
    }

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

  const handleResendInvitation = async (invitation: PendingInvitation) => {
    if (!isSampleMode) {
      try {
        await familySharingApi.resendPatientInvitation(invitation.id);
        await loadLiveSharingData();
        setStatusNotice(
          language === 'ne'
            ? `${invitation.name} (${invitation.email}) लाई पुनः आमन्त्रण पठाइयो।`
            : `Reminder sent to ${invitation.name} (${invitation.email}).`
        );
      } catch (err) {
        setStatusNotice((err as Error).message);
      }
      return;
    }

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

  const sharedMembers = isSampleMode ? sampleMembers : liveMembers;
  const pendingInvitations = isSampleMode ? samplePending : livePending;
  const accessRequests = isSampleMode ? DEMO_ACCESS_REQUESTS : [];
  const recentActivities = isSampleMode ? sampleActivities : liveActivities;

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
        <FamilySharingHeader language={language} onShareClick={handleOpenInviteWizard} />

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

        <SharingTabs
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          sharedCount={sharedMembers.length}
          pendingCount={pendingInvitations.length}
          requestsCount={accessRequests.length}
          language={language}
        />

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

        {!isSampleMode && liveLoadError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#FDF4F4] border border-[#EED3D3] text-xs text-[#8E2A2A]"
          >
            <span>
              {language === 'ne'
                ? 'पारिवारिक साझेदारी विवरण लोड गर्न सर्भरसँग जडान हुन सकेन।'
                : "Couldn't load your family sharing records. Please check your connection."}
            </span>
            <button
              type="button"
              onClick={() => {
                void loadLiveSharingData();
              }}
              className="px-3 py-1 rounded-full bg-white border border-[#E6C5C5] font-semibold text-[#8E2A2A] hover:bg-[#FCECEC] transition-colors shrink-0"
            >
              {language === 'ne' ? 'पुनः प्रयास' : 'Try Again'}
            </button>
          </div>
        )}

        <SharingPrivacyStrip language={language} />

        {/* Preview switcher shown only on /demo/* or unauthenticated preview renders, never on live accounts */}
        {!isLiveAuthenticated && (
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
                  ? `तपाईंको व्यक्तिगत भल्ट (${liveMembers.length} सक्रिय साझेदारी)।`
                  : `Personal vault state (${liveMembers.length} active grants).`}
            </span>
            <button
              type="button"
              onClick={() => setIsSampleMode((prev) => !prev)}
              className="font-medium text-[#075D30] hover:underline cursor-pointer"
            >
              {isSampleMode ? t.toggleLiveStateBtn : t.toggleDemoStateBtn}
            </button>
          </div>
        )}
      </div>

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
