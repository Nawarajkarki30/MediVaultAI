// frontend/src/pages/family/SharedWithMePage.tsx
// MediVault AI — Screen 06: Recipient Shared Documents Workspace
// Route: /family/shared-with-me (with /family/shared alias redirect)
// Implements 2026 modern blue-and-white workspace, server-authoritative multi-grant resolution, and WCAG 2.2 AA accessibility.

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, RefreshCw, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { familySharingApi } from '../../services/familySharing.api';
import {
  SharedDocumentItem,
  SharedDocumentsResponse,
  SharedDocumentsFilterState,
  DetailAuthorizationLossReason,
} from '../../types/sharedWithMe';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { DEMO_SHARED_DOCUMENTS_RESPONSE, DEMO_SHARED_DOCUMENTS } from '../../data/demoSharedWithMe';

import { SharedWithMeHeader } from '../../components/family/sharedWithMe/SharedWithMeHeader';
import { SharedWithMeHero } from '../../components/family/sharedWithMe/SharedWithMeHero';
import { SharedWithMeMetrics } from '../../components/family/sharedWithMe/SharedWithMeMetrics';
import { SharedWithMeFilterSidebar } from '../../components/family/sharedWithMe/SharedWithMeFilterSidebar';
import { SharedWithMeFilterDrawer } from '../../components/family/sharedWithMe/SharedWithMeFilterDrawer';
import { SharedWithMeToolbar } from '../../components/family/sharedWithMe/SharedWithMeToolbar';
import { SharedDocumentCard } from '../../components/family/sharedWithMe/SharedDocumentCard';
import { SharedWithMeEmptyState } from '../../components/family/sharedWithMe/SharedWithMeEmptyState';
import {
  SharedDocumentDetailModal,
  DemoDetailModalPreset,
} from '../../components/family/sharedWithMe/SharedDocumentDetailModal';
import { EmailUnverifiedState } from '../../components/family/invitation/EmailUnverifiedState';

interface SharedWithMePageProps {
  isDemo?: boolean;
}

const DEFAULT_FILTERS: SharedDocumentsFilterState = {
  search: '',
  sharingMemberId: undefined,
  permission: undefined,
  status: 'ACTIVE',
  category: 'ALL',
  sortBy: 'newest',
  sortOrder: 'desc',
  page: 1,
  limit: 20,
};

export const SharedWithMePage: React.FC<SharedWithMePageProps> = ({ isDemo = false }) => {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Localization state (persisted across app views)
  const [language, setLanguage] = useState<DashboardLanguage>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('medivault_dashboard_lang');
      if (stored === 'en' || stored === 'ne') return stored;
    }
    return 'en';
  });
  const handleLanguageChange = useCallback((lang: DashboardLanguage) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('medivault_dashboard_lang', lang);
    }
  }, []);
  const t = useMemo(() => TRANSLATIONS[language], [language]);

  // Workspace data state
  const [data, setData] = useState<SharedDocumentsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isEmailUnverified, setIsEmailUnverified] = useState(false);

  // Filter & Search state
  const [filters, setFilters] = useState<SharedDocumentsFilterState>(DEFAULT_FILTERS);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Selected document for Document Details & Authorized Download modal (Checkpoint 4)
  const [selectedDocForModal, setSelectedDocForModal] = useState<SharedDocumentItem | null>(null);
  const [demoModalPreset, setDemoModalPreset] = useState<DemoDetailModalPreset>('default');

  // Support demo query presets for Visual QA & interactive inspection
  useEffect(() => {
    if (!isDemo) return;
    const modalParam = searchParams.get('demoModal');
    if (!modalParam) return;

    const viewOnlyDoc = DEMO_SHARED_DOCUMENTS[0]; // CBC Lab Report (VIEW_ONLY)
    const downloadDoc = DEMO_SHARED_DOCUMENTS[1]; // Chest X-Ray (VIEW_AND_DOWNLOAD)

    if (modalParam === 'view-only') {
      setDemoModalPreset('default');
      setSelectedDocForModal(viewOnlyDoc);
    } else if (modalParam === 'view-and-download') {
      setDemoModalPreset('default');
      setSelectedDocForModal(downloadDoc);
    } else if (modalParam === 'downloading') {
      setDemoModalPreset('downloading');
      setSelectedDocForModal(downloadDoc);
    } else if (modalParam === 'permission-denied') {
      setDemoModalPreset('permission-denied');
      setSelectedDocForModal(viewOnlyDoc);
    } else if (modalParam === 'revoked') {
      setDemoModalPreset('revoked');
      setSelectedDocForModal(viewOnlyDoc);
    } else if (modalParam === 'expired') {
      setDemoModalPreset('expired');
      setSelectedDocForModal(viewOnlyDoc);
    } else if (modalParam === 'long-title') {
      setDemoModalPreset('default');
      setSelectedDocForModal({
        ...downloadDoc,
        title:
          'Comprehensive Multi-Departmental Cardiopulmonary & High-Resolution Diagnostic Thoracic Evaluation Report (2026 Annual Follow-Up)',
        originalFileName:
          'Comprehensive_Multi_Departmental_Cardiopulmonary_Diagnostic_Thoracic_Evaluation_Report_2026_Annual_Follow_Up_Verified.pdf',
      });
    }
  }, [isDemo, searchParams]);

  // Handle live authorization loss discovered inside the detail modal
  const handleAuthorizationLost = useCallback(
    (documentId: string, reason: DetailAuthorizationLossReason) => {
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          documents: prev.documents.map((d) => {
            if (d.documentId !== documentId) return d;
            if (reason === 'revoked') {
              return { ...d, effectiveStatus: 'REVOKED', canDownload: false };
            }
            if (reason === 'expired') {
              return { ...d, effectiveStatus: 'EXPIRED', canDownload: false };
            }
            if (reason === 'unavailable') {
              return {
                ...d,
                effectiveStatus: 'EXPIRED',
                canDownload: false,
                isUnavailable: true,
              };
            }
            return d;
          }),
        };
      });
    },
    []
  );

  // Handle live permission downgrade discovered inside the detail modal (e.g. download window expired while view-only continues)
  const handlePermissionDowngraded = useCallback((documentId: string) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        documents: prev.documents.map((d) =>
          d.documentId === documentId
            ? {
                ...d,
                effectivePermission: 'VIEW_ONLY',
                canDownload: false,
                downloadExpiresAt: null,
                nextPermissionTransition: null,
              }
            : d
        ),
      };
    });
  }, []);
  // Count active non-default filters for badge
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.sharingMemberId) count++;
    if (filters.permission) count++;
    if (filters.status !== 'ACTIVE') count++;
    if (filters.category !== 'ALL') count++;
    if (filters.search.trim()) count++;
    return count;
  }, [filters]);

  // Load documents
  const loadSharedDocuments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setIsEmailUnverified(false);

    // Demonstration / Mock Mode fallback
    if (isDemo || (!isAuthenticated && !isAuthLoading)) {
      // Apply filters locally on synthetic data for responsive interactive prototype
      let filtered = [...DEMO_SHARED_DOCUMENTS_RESPONSE.documents];

      if (filters.sharingMemberId) {
        filtered = filtered.filter((d) => d.patientId === filters.sharingMemberId);
      }
      if (filters.permission) {
        filtered = filtered.filter((d) => d.effectivePermission === filters.permission);
      }
      if (filters.status !== 'ALL') {
        filtered = filtered.filter((d) => d.effectiveStatus === filters.status);
      }
      if (filters.category !== 'ALL') {
        filtered = filtered.filter((d) => d.category === filters.category);
      }
      if (filters.search.trim()) {
        const q = filters.search.toLowerCase().trim();
        filtered = filtered.filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.patientName.toLowerCase().includes(q) ||
            d.originalFileName.toLowerCase().includes(q)
        );
      }

      // Sorting
      if (filters.sortBy === 'title') {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
      } else if (filters.sortBy === 'oldest') {
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      } else if (filters.sortBy === 'expiry') {
        filtered.sort(
          (a, b) => new Date(a.metadataExpiresAt).getTime() - new Date(b.metadataExpiresAt).getTime()
        );
      } else {
        // newest
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }

      // Bounded pagination
      const total = filtered.length;
      const totalPages = Math.ceil(total / filters.limit) || 1;
      const startIdx = (filters.page - 1) * filters.limit;
      const paginatedDocs = filtered.slice(startIdx, startIdx + filters.limit);

      setData({
        ...DEMO_SHARED_DOCUMENTS_RESPONSE,
        documents: paginatedDocs,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          totalPages,
        },
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await familySharingApi.getSharedDocuments(filters);
      setData(response);
    } catch (err: unknown) {
      const apiErr = err as { code?: string; message?: string; status?: number };
      if (apiErr.code === 'AUTH_EMAIL_UNVERIFIED' || apiErr.status === 403) {
        setIsEmailUnverified(true);
      } else {
        setErrorMessage(
          apiErr.message || 'Failed to load shared health documents. Please check your connection.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [filters, isDemo, isAuthenticated, isAuthLoading]);

  // Fetch when filters change
  useEffect(() => {
    loadSharedDocuments();
  }, [loadSharedDocuments]);

  // Clear all filters back to default
  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Recipient profile name & email
  const recipientName = user?.fullName || 'Rita Poudel';
  const recipientEmail = user?.email || 'rita.poudel@medivault.ai';

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1E2629] flex flex-col font-sans selection:bg-[#075D30]/15 selection:text-[#075D30] antialiased overflow-x-hidden">
      {/* 1. Header */}
      <SharedWithMeHeader
        language={language}
        onLanguageChange={handleLanguageChange}
        recipientName={recipientName}
        recipientEmail={recipientEmail}
      />

      {/* 2. Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
        {/* Email Unverified Gate */}
        {isEmailUnverified ? (
          <div className="py-6">
            <EmailUnverifiedState
              email={recipientEmail}
              onSwitchAccount={() => navigate('/auth/login')}
              t={t}
            />
          </div>
        ) : (
          <>
            {/* Compact Left-Aligned Header */}
            <SharedWithMeHero t={t} />

            {/* Error Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-[#FDF2F2] border border-[#F3D4D4] rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-[#8E2828] animate-in fade-in"
              >
                <AlertCircle className="w-5 h-5 text-[#C23B3B] shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold">{t.screen06ErrorTitle}</h3>
                  <p className="mt-0.5 text-[#7A2A2A]">{errorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={loadSharedDocuments}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#F3D4D4] text-[#C23B3B] hover:bg-[#FCE8E8] font-semibold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.screen06RetryBtn}</span>
                </button>
              </div>
            )}

            {/* Unified 4-Cell Summary Strip */}
            {data?.summary && <SharedWithMeMetrics summary={data.summary} t={t} />}

            {/* Workspace Two-Column Layout */}
            <div className="flex items-start gap-5 pt-0.5">
              {/* Desktop Filter Sidebar */}
              {data && (
                <div className="hidden lg:block shrink-0">
                  <SharedWithMeFilterSidebar
                    filters={filters}
                    onFilterChange={setFilters}
                    onClearFilters={handleClearFilters}
                    sharingMembers={data.sharingMembers ?? []}
                    categories={data.categories ?? []}
                    summary={data.summary}
                    t={t}
                  />
                </div>
              )}

              {/* Main Documents Workspace */}
              <div className="flex-1 min-w-0">
                <SharedWithMeToolbar
                  totalCount={data?.pagination?.total ?? data?.documents?.length ?? 0}
                  filters={filters}
                  onFilterChange={setFilters}
                  onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
                  activeFiltersCount={activeFiltersCount}
                  t={t}
                />

                {isLoading ? (
                  <div
                    role="status"
                    aria-label={t.screen06Loading}
                    className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2"
                  >
                    <div className="bg-white rounded-[20px] border border-[#E5E9E4] divide-y divide-[#EEF1EC] p-4 space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="pt-3 first:pt-0 animate-pulse flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-[#EFEFE9] shrink-0" />
                          <div className="flex-1 space-y-2">
                            <div className="h-3.5 bg-[#EFEFE9] rounded-md w-1/3" />
                            <div className="h-3 bg-[#F4F5F0] rounded-md w-1/2" />
                          </div>
                        </div>
                      ))}
                      <div className="flex items-center justify-center gap-2 text-xs text-[#64737A] pt-2">
                        <Loader2 className="w-4 h-4 text-[#075D30] animate-spin" />
                        <span>{t.screen06Loading}</span>
                      </div>
                    </div>
                  </div>
                ) : data && data.documents.length > 0 ? (
                  <>
                    {/* Signature #EFEFE9 Double-Bezel Shared Reports Sheet */}
                    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
                      <div
                        className="bg-white rounded-[20px] border border-[#E5E9E4] divide-y divide-[#EEF1EC] overflow-hidden"
                        role="feed"
                        aria-label="Shared documents list"
                      >
                        {data.documents.map((doc) => (
                          <SharedDocumentCard
                            key={doc.documentId}
                            document={doc}
                            onViewDetails={(d) => setSelectedDocForModal(d)}
                            t={t}
                            language={language}
                          />
                        ))}
                      </div>
                    </section>

                    {/* Pagination */}
                    {(data.pagination?.totalPages ?? 1) > 1 && (
                      <div className="flex items-center justify-between pt-4 px-1 text-xs text-[#64737A]">
                        <span>
                          {t.screen06PaginationShowing
                            .replace(
                              '{start}',
                              String((data.pagination.page - 1) * data.pagination.limit + 1)
                            )
                            .replace(
                              '{end}',
                              String(
                                Math.min(
                                  data.pagination.page * data.pagination.limit,
                                  data.pagination.total
                                )
                              )
                            )
                            .replace('{total}', String(data.pagination.total))}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={data.pagination.page <= 1}
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                page: Math.max(1, prev.page - 1),
                              }))
                            }
                            className="p-2 rounded-xl border border-[#DCE2DC] bg-white hover:bg-[#FAF9F5] disabled:opacity-40 disabled:cursor-not-allowed text-[#1E2629] min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                            aria-label={t.screen06PrevPage}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="font-semibold text-[#1E2629] px-2 tabular-nums">
                            {data.pagination.page} / {data.pagination.totalPages}
                          </span>
                          <button
                            type="button"
                            disabled={data.pagination.page >= data.pagination.totalPages}
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                page: Math.min(data.pagination.totalPages, prev.page + 1),
                              }))
                            }
                            className="p-2 rounded-xl border border-[#DCE2DC] bg-white hover:bg-[#FAF9F5] disabled:opacity-40 disabled:cursor-not-allowed text-[#1E2629] min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                            aria-label={t.screen06NextPage}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <SharedWithMeEmptyState
                    isFilterMismatch={activeFiltersCount > 0}
                    onClearFilters={handleClearFilters}
                    t={t}
                  />
                )}
              </div>
            </div>

            {/* Mobile Filter Drawer */}
            {data && (
              <SharedWithMeFilterDrawer
                isOpen={isMobileFiltersOpen}
                onClose={() => setIsMobileFiltersOpen(false)}
                filters={filters}
                onFilterChange={setFilters}
                onClearFilters={handleClearFilters}
                sharingMembers={data.sharingMembers}
                categories={data.categories}
                summary={data.summary}
                t={t}
              />
            )}

            {/* Document Details & Authorized Download Modal (Checkpoint 4) */}
            <SharedDocumentDetailModal
              document={selectedDocForModal}
              onClose={() => {
                setSelectedDocForModal(null);
                setDemoModalPreset('default');
              }}
              onAuthorizationLost={handleAuthorizationLost}
              onPermissionDowngraded={handlePermissionDowngraded}
              onSignInRedirect={() => navigate('/auth/login')}
              isDemo={isDemo || (!isAuthenticated && !isAuthLoading)}
              demoPreset={demoModalPreset}
              t={t}
            />
          </>
        )}
      </main>
    </div>
  );
};
export default SharedWithMePage;
