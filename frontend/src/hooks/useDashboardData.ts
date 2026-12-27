import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  DashboardReport,
  FamilyMember,
  DashboardStats,
  NotificationItem,
  ReportCategory,
  DashboardLanguage,
  DashboardNavTab,
} from '../types/dashboard';
import {
  DEMO_STATS,
  DEMO_REPORTS,
  DEMO_FAMILY_MEMBERS,
  DEMO_NOTIFICATIONS,
} from '../data/demoDashboard';
import { TRANSLATIONS } from '../lib/translations';
import { vaultApi, ApiDocument } from '../services/vault.api';
import { familySharingApi } from '../services/familySharing.api';

export interface UseDashboardDataReturn {
  // State
  language: DashboardLanguage;
  setLanguage: (lang: DashboardLanguage) => void;
  t: (typeof TRANSLATIONS)['en'];
  activeNavTab: DashboardNavTab;
  setActiveNavTab: (tab: DashboardNavTab) => void;

  // Search & Filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: ReportCategory;
  setSelectedCategory: (cat: ReportCategory) => void;
  filteredReports: DashboardReport[];
  totalReportsCount: number;

  // Data
  stats: DashboardStats;
  familyMembers: FamilyMember[];
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationsAsRead: () => void;

  // Live session & refresh
  isLiveSession: boolean;
  connectionError: boolean;
  refreshDashboard: () => Promise<void>;

  // Modals & Active Selections
  selectedReport: DashboardReport | null;
  setSelectedReport: (report: DashboardReport | null) => void;
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  isInviteModalOpen: boolean;
  setIsInviteModalOpen: (open: boolean) => void;

  // AI Explanation language toggle inside the preview card
  aiExplanationLanguage: DashboardLanguage;
  setAiExplanationLanguage: (lang: DashboardLanguage) => void;

  // Helpers
  getTimeGreetingKey: () => 'greetingMorning' | 'greetingAfternoon' | 'greetingEvening';
}

const DASHBOARD_LANG_KEY = 'medivault_dashboard_lang';

const readStoredLanguage = (): DashboardLanguage => {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(DASHBOARD_LANG_KEY);
    return stored === 'ne' ? 'ne' : 'en';
  } catch {
    return 'en';
  }
};

const DASHBOARD_CATEGORY_LABELS: Record<string, { en: string; ne: string }> = {
  LABORATORY_REPORT: { en: 'Laboratory Report', ne: 'प्रयोगशाला रिपोर्ट' },
  IMAGING_REPORT: { en: 'Imaging Report', ne: 'इमेजिङ रिपोर्ट' },
  PRESCRIPTION: { en: 'Prescription', ne: 'प्रेस्क्रिप्सन' },
  DISCHARGE_SUMMARY: { en: 'Discharge Summary', ne: 'डिस्चार्ज सारांश' },
  CONSULTATION_NOTE: { en: 'Consultation Note', ne: 'परामर्श नोट' },
  OTHER: { en: 'Other Document', ne: 'अन्य कागजात' },
};

function computePersonInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const useDashboardData = (): UseDashboardDataReturn => {
  const [language, setLanguageState] = useState<DashboardLanguage>(readStoredLanguage);
  const [aiExplanationLanguage, setAiExplanationLanguage] =
    useState<DashboardLanguage>(readStoredLanguage);
  const [activeNavTab, setActiveNavTab] = useState<DashboardNavTab>('dashboard');

  const setLanguage = useCallback((lang: DashboardLanguage) => {
    setLanguageState(lang);
    setAiExplanationLanguage(lang);
    try {
      window.localStorage.setItem(DASHBOARD_LANG_KEY, lang);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory>('all');

  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true';

  const [reports, setReports] = useState<DashboardReport[]>(isLiveSession ? [] : DEMO_REPORTS);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(
    isLiveSession ? [] : DEMO_FAMILY_MEMBERS
  );
  const [stats, setStats] = useState<DashboardStats>(
    isLiveSession
      ? {
          totalReports: 0,
          familyMembersCount: 0,
          aiExplanationsCount: 0,
          reportsDelta: 0,
          explanationsDelta: 0,
        }
      : DEMO_STATS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    isLiveSession ? [] : DEMO_NOTIFICATIONS
  );
  const [connectionError, setConnectionError] = useState<boolean>(false);

  const mapApiDocToDashboardReport = useCallback((doc: ApiDocument): DashboardReport => {
    const cat: ReportCategory =
      doc.category === 'LABORATORY_REPORT'
        ? 'blood-test'
        : doc.category === 'IMAGING_REPORT'
          ? 'x-ray'
          : doc.category === 'PRESCRIPTION'
            ? 'prescription'
            : 'checkup';

    const dateObj = doc.documentDate ? new Date(doc.documentDate) : new Date(doc.createdAt);
    const dateStr = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const sizeStr =
      doc.fileSize >= 1024 * 1024
        ? `${(doc.fileSize / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(doc.fileSize / 1024))} KB`;

    const catLabels = DASHBOARD_CATEGORY_LABELS[doc.category] || {
      en: doc.category.replace(/_/g, ' '),
      ne: doc.category.replace(/_/g, ' '),
    };

    return {
      id: doc.id,
      name: doc.title,
      category: cat,
      categoryLabelEn: catLabels.en,
      categoryLabelNe: catLabels.ne,
      dateUploaded: dateStr,
      status: 'processed',
      fileSize: sizeStr,
      facility: 'Personal Health Vault',
      sampleSummaryEn:
        doc.notes || 'Encrypted medical report stored securely in your Personal Health Vault.',
      sampleSummaryNe:
        doc.notes || 'तपाईंको व्यक्तिगत हेल्थ भल्टमा सुरक्षित रूपमा राखिएको मेडिकल रिपोर्ट।',
      keyFindingsEn: [],
      keyFindingsNe: [],
    };
  }, []);

  const refreshDashboard = useCallback(async () => {
    if (!isLiveSession) return;
    setConnectionError(false);

    const [docsResult, grantsResult] = await Promise.allSettled([
      vaultApi.listDocuments(),
      familySharingApi.getPatientGrants(),
    ]);

    if (docsResult.status === 'rejected' && grantsResult.status === 'rejected') {
      setConnectionError(true);
      return;
    }

    let liveDocCount: number | null = null;
    let liveAiCount: number | null = null;
    let liveSharedCount: number | null = null;

    if (docsResult.status === 'fulfilled') {
      const mapped = docsResult.value.documents.map(mapApiDocToDashboardReport);
      setReports(mapped);
      liveDocCount = docsResult.value.documents.length;
      liveAiCount = docsResult.value.documents.filter(
        (d) => d.category !== 'PRESCRIPTION'
      ).length;
    }

    if (grantsResult.status === 'fulfilled') {
      const activeGrants = grantsResult.value.grants.filter(
        (g) => g.effectiveStatus === 'ACTIVE'
      );
      setFamilyMembers(
        activeGrants.map((g) => ({
          id: g.id,
          name: g.recipientName || g.recipientEmail,
          relationshipEn: g.relationship || 'Family',
          relationshipNe: g.relationship || 'परिवार',
          initials: computePersonInitials(g.recipientName || g.recipientEmail),
          avatarColor: 'bg-[#E6F2EB] text-[#075D30]',
          permissionStatus: 'can_view',
          sharedReportsCount: g.documentCount,
        }))
      );
      liveSharedCount = activeGrants.length;
    }

    if (liveDocCount !== null || liveSharedCount !== null || liveAiCount !== null) {
      setStats((prev) => ({
        ...prev,
        ...(liveDocCount !== null ? { totalReports: liveDocCount } : {}),
        ...(liveSharedCount !== null ? { familyMembersCount: liveSharedCount } : {}),
        ...(liveAiCount !== null ? { aiExplanationsCount: liveAiCount } : {}),
      }));
    }
  }, [isLiveSession, mapApiDocToDashboardReport]);

  // Hydrate real reports & family access counts from PostgreSQL when a live session is active
  useEffect(() => {
    if (!isLiveSession) return;
    void refreshDashboard();
  }, [isLiveSession, refreshDashboard]);

  const [selectedReport, setSelectedReport] = useState<DashboardReport | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Active translation dictionary
  const t = useMemo(() => TRANSLATIONS[language], [language]);

  // Compute time of day greeting
  const getTimeGreetingKey = useCallback(():
    'greetingMorning' | 'greetingAfternoon' | 'greetingEvening' => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'greetingMorning';
    if (hour >= 12 && hour < 17) return 'greetingAfternoon';
    return 'greetingEvening';
  }, []);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesCategory = selectedCategory === 'all' || report.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        report.name.toLowerCase().includes(q) ||
        report.facility.toLowerCase().includes(q) ||
        report.categoryLabelEn.toLowerCase().includes(q) ||
        report.categoryLabelNe.toLowerCase().includes(q) ||
        (report.doctorName && report.doctorName.toLowerCase().includes(q))
      );
    });
  }, [reports, selectedCategory, searchQuery]);

  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const markNotificationsAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  return {
    language,
    setLanguage,
    t,
    activeNavTab,
    setActiveNavTab,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filteredReports,
    totalReportsCount: reports.length,
    stats,
    familyMembers,
    notifications,
    unreadNotificationsCount,
    markNotificationsAsRead,
    isLiveSession,
    connectionError,
    refreshDashboard,
    selectedReport,
    setSelectedReport,
    isUploadModalOpen,
    setIsUploadModalOpen,
    isInviteModalOpen,
    setIsInviteModalOpen,
    aiExplanationLanguage,
    setAiExplanationLanguage,
    getTimeGreetingKey,
  };
};
