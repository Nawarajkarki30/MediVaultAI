import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { useDashboardData } from '../../hooks/useDashboardData';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { WelcomeHero } from '../../components/dashboard/WelcomeHero';
import { SummaryCards } from '../../components/dashboard/SummaryCards';
import { RecentReports } from '../../components/dashboard/RecentReports';
import { AIExplanationPreview } from '../../components/dashboard/AIExplanationPreview';
import { FamilySharingCard } from '../../components/dashboard/FamilySharingCard';

export const PatientDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const dashboard = useDashboardData();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const {
    language,
    getTimeGreetingKey,
    setIsUploadModalOpen,
    setSelectedReport,
    setIsInviteModalOpen,
    stats,
    filteredReports,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    familyMembers,
    aiExplanationLanguage,
    setAiExplanationLanguage,
    t,
  } = dashboard;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      {/* 1. Spacious Personal Greeting + Single Signature Pill CTA */}
      <WelcomeHero
        language={language}
        greetingKey={getTimeGreetingKey()}
        onUploadClick={() => setIsUploadModalOpen(true)}
      />

      {/* 2. Clean 3-Card Stat Strip Matching Homepage Feature Cards */}
      <SummaryCards
        stats={stats}
        language={language}
        onReportsCardClick={() => navigate('/patient/vault')}
        onFamilyCardClick={() => scrollToSection('family-sharing-section')}
        onAICardClick={() => scrollToSection('ai-preview-section')}
      />

      {/* 3. Calm, Uncluttered 2-Column Workspace (Zero Bottom Bento Clutter) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* Left Main Column: Friendly Scannable Medical Reports */}
        <div id="recent-reports-section" className="lg:col-span-7 xl:col-span-8 scroll-mt-24">
          <RecentReports
            reports={filteredReports}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            language={language}
            onViewReport={(report) => setSelectedReport(report)}
            onDownloadReport={(report) =>
              setToastMessage(
                language === 'en'
                  ? `Sample PDF download queued for "${report.name}".`
                  : `"${report.name}" को नमुना PDF डाउनलोड तयार भयो।`
              )
            }
            onShareReport={() => setIsInviteModalOpen(true)}
            onViewAllClick={() => navigate('/patient/vault')}
            onResetFilters={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            isFiltered={selectedCategory !== 'all' || searchQuery.trim() !== ''}
          />
        </div>

        {/* Right Quiet Column: AI Reading Sample + Family Sharing */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          <div id="ai-preview-section" className="scroll-mt-24">
            <AIExplanationPreview
              language={language}
              aiLanguage={aiExplanationLanguage}
              onToggleAiLanguage={setAiExplanationLanguage}
              onExploreAIClick={() => {
                if (filteredReports.length > 0) {
                  setSelectedReport(filteredReports[0]);
                } else {
                  navigate('/patient/explanations');
                }
              }}
            />
          </div>

          <div id="family-sharing-section" className="scroll-mt-24">
            <FamilySharingCard
              familyMembers={familyMembers}
              language={language}
              onInviteClick={() => setIsInviteModalOpen(true)}
              onManageClick={() => navigate('/patient/family-sharing')}
            />
          </div>
        </div>
      </div>

      {/* Non-Intrusive Inline Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-[#252D31] text-white text-xs font-medium px-4 py-3 rounded-full shadow-lg border border-white/10 flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
          <span className="leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label={t.closeModal}
            className="ml-1 p-1 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientDashboardPage;
