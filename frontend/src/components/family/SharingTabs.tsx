// frontend/src/components/family/SharingTabs.tsx
// MediVault AI — Recessed Segmented Tabs for Family Sharing (WCAG 2.2 AA)

import React, { useRef } from 'react';
import { FamilySharingTabId } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SharingTabsProps {
  activeTab: FamilySharingTabId;
  onSelectTab: (tabId: FamilySharingTabId) => void;
  sharedCount: number;
  pendingCount: number;
  requestsCount: number;
  language: DashboardLanguage;
}

export const SharingTabs: React.FC<SharingTabsProps> = ({
  activeTab,
  onSelectTab,
  sharedCount,
  pendingCount,
  requestsCount,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs: Array<{
    id: FamilySharingTabId;
    ariaLabel: string;
    desktopLabel: string;
    mobileLabel: string;
    count?: number;
  }> = [
    {
      id: 'shared',
      ariaLabel: `${t.tabSharedWith} (${sharedCount})`,
      desktopLabel: t.tabSharedWith,
      mobileLabel: language === 'ne' ? 'साझेदारी' : 'Shared',
      count: sharedCount,
    },
    {
      id: 'pending',
      ariaLabel: `${t.tabPendingInvitations} (${pendingCount})`,
      desktopLabel: t.tabPendingInvitations,
      mobileLabel: language === 'ne' ? 'पर्खाइमा' : 'Pending',
      count: pendingCount,
    },
    {
      id: 'requests',
      ariaLabel: `${t.tabAccessRequests} (${requestsCount})`,
      desktopLabel: t.tabAccessRequests,
      mobileLabel: language === 'ne' ? 'अनुरोध' : 'Requests',
      count: requestsCount,
    },
    {
      id: 'history',
      ariaLabel: t.tabSharingHistory,
      desktopLabel: t.tabSharingHistory,
      mobileLabel: language === 'ne' ? 'इतिहास' : 'History',
    },
  ];

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let targetIndex = -1;
    if (e.key === 'ArrowRight') {
      targetIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      targetIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = tabs.length - 1;
    }

    if (targetIndex >= 0) {
      e.preventDefault();
      const nextTab = tabs[targetIndex];
      onSelectTab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <div
        role="tablist"
        aria-label="Family Sharing Sections"
        className="flex sm:inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-2xl bg-[#EFEFE9] border border-[#E0E5DF] w-full sm:w-auto select-none"
      >
        {tabs.map((tab, idx) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`family-tab-${tab.id}`}
              aria-controls={`family-tabpanel-${tab.id}`}
              aria-selected={isActive}
              aria-label={tab.ariaLabel}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs transition-all whitespace-nowrap min-h-[38px] sm:min-h-[40px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 ${
                isActive
                  ? 'bg-white text-[#075D30] font-semibold shadow-2xs border border-[#E5E9E4]/80'
                  : 'text-[#64737A] hover:text-[#1E2629] font-medium border border-transparent'
              }`}
            >
              <span className="hidden sm:inline">{tab.desktopLabel}</span>
              <span className="sm:hidden">{tab.mobileLabel}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`inline-flex items-center justify-center min-w-[16px] sm:min-w-[18px] h-[16px] sm:h-[18px] px-1 rounded-full text-[10px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-[#EEF5F0] text-[#075D30]'
                      : 'bg-[#E5E7E1] text-[#5B6970]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
