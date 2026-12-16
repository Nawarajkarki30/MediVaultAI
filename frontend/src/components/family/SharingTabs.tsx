// frontend/src/components/family/SharingTabs.tsx
// MediVault AI — Screen 03: Accessible Four-Tab Segmented Switcher
// Supports WCAG 2.2 keyboard navigation (arrow keys, home, end) and responsive mobile scrolling.

import React, { useRef } from 'react';
import { Users, Send, UserCheck, Clock } from 'lucide-react';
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
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const tabs: Array<{
    id: FamilySharingTabId;
    label: string;
    mobileLabel: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'shared',
      label: `${t.tabSharedWith} (${sharedCount})`,
      mobileLabel: language === 'ne' ? `साझेदारी (${sharedCount})` : `Shared (${sharedCount})`,
      count: sharedCount,
      icon: Users,
    },
    {
      id: 'pending',
      label: `${t.tabPendingInvitations} (${pendingCount})`,
      mobileLabel: language === 'ne' ? `पर्खाइमा (${pendingCount})` : `Pending (${pendingCount})`,
      count: pendingCount,
      icon: Send,
    },
    {
      id: 'requests',
      label: `${t.tabAccessRequests} (${requestsCount})`,
      mobileLabel: language === 'ne' ? `अनुरोध (${requestsCount})` : `Requests (${requestsCount})`,
      count: requestsCount,
      icon: UserCheck,
    },
    {
      id: 'history',
      label: t.tabSharingHistory,
      mobileLabel: language === 'ne' ? 'इतिहास' : 'History',
      icon: Clock,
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
    <div
      role="tablist"
      aria-label="Family Sharing Sections"
      className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar select-none"
    >
      {tabs.map((tab, idx) => {
        const Icon = tab.icon;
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
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelectTab(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl text-xs font-semibold transition-all shrink-0 min-h-[44px] focus:outline-hidden focus:ring-2 focus:ring-brand-500 ${
              isActive
                ? 'bg-[#2563EB] text-white shadow-xs font-bold'
                : 'bg-white border border-slate-200/80 text-slate-600 hover:text-navy-950 hover:bg-slate-50'
            }`}
          >
            <Icon
              className={`w-4 h-4 transition-colors ${isActive ? 'text-white' : 'text-slate-400'}`}
            />
            {/* Desktop label */}
            <span className="hidden sm:inline">{tab.label}</span>
            {/* Mobile label */}
            <span className="sm:hidden">{tab.mobileLabel}</span>
          </button>
        );
      })}
    </div>
  );
};
