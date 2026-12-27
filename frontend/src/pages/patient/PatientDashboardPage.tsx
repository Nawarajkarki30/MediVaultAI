import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, X, ChevronRight, FileSearch, ArrowRight, Upload, HeartHandshake, Users } from 'lucide-react';
import { useDashboardData } from '../../hooks/useDashboardData';
import { vaultApi } from '../../services/vault.api';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { WelcomeHero } from '../../components/dashboard/WelcomeHero';
import { SummaryCards } from '../../components/dashboard/SummaryCards';
import { RecentReports } from '../../components/dashboard/RecentReports';
import { AIExplanationPreview } from '../../components/dashboard/AIExplanationPreview';
import { FamilySharingCard } from '../../components/dashboard/FamilySharingCard';

interface BiomarkerHighlight {
  id: string;
  labelEn: string;
  labelNe: string;
  meaningEn: string;
  meaningNe: string;
  value: string;
  unit: string;
  range: string;
  status: 'low' | 'normal';
  markerPercent: number;
}

// Sorted by clinical priority: out-of-range flagged value FIRST ("First 5 Seconds" rule)
const LATEST_BIOMARKERS: BiomarkerHighlight[] = [
  {
    id: 'vitd',
    labelEn: 'Vitamin D (25-OH)',
    labelNe: 'भिटामिन डी (25-OH)',
    meaningEn: 'Supports bone strength and immunity',
    meaningNe: 'हाड बलियो बनाउन र रोग प्रतिरोधमा मद्दत गर्छ',
    value: '22',
    unit: 'ng/mL',
    range: '30–100',
    status: 'low',
    markerPercent: 18,
  },
  {
    id: 'glucose',
    labelEn: 'Fasting Blood Sugar',
    labelNe: 'फास्टिङ ब्लड सुगर',
    meaningEn: 'Blood sugar level before eating',
    meaningNe: 'खाना खानुअघिको रगतमा चिनीको मात्रा',
    value: '92',
    unit: 'mg/dL',
    range: '70–99',
    status: 'normal',
    markerPercent: 64,
  },
  {
    id: 'hemoglobin',
    labelEn: 'Hemoglobin',
    labelNe: 'हेमोग्लोबिन',
    meaningEn: 'Carries oxygen through your blood',
    meaningNe: 'रगतमा अक्सिजन पुर्‍याउने प्रोटिन',
    value: '13.8',
    unit: 'g/dL',
    range: '12.0–15.5',
    status: 'normal',
    markerPercent: 52,
  },
];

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
    isLiveSession,
    connectionError,
    refreshDashboard,
    getTimeGreetingKey,
    setIsUploadModalOpen,
    setSelectedReport,
    setIsInviteModalOpen,
    stats,
    filteredReports,
    totalReportsCount,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    familyMembers,
    aiExplanationLanguage,
    setAiExplanationLanguage,
    t,
  } = dashboard;

  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const handleDownloadReport = async (report: { id: string; name: string }) => {
    if (UUID_REGEX.test(report.id)) {
      try {
        await vaultApi.downloadDocument(report.id, `${report.name.replace(/\s+/g, '_')}.pdf`);
        setToastMessage(
          language === 'en'
            ? `Downloaded "${report.name}" from your encrypted vault.`
            : `"${report.name}" तपाईंको सुरक्षित भल्टबाट डाउनलोड भयो।`
        );
        return;
      } catch {
        setToastMessage(
          language === 'en'
            ? `Unable to download "${report.name}". Open it in your Vault to retry.`
            : `"${report.name}" डाउनलोड गर्न सकिएन। भल्टमा खोलेर प्रयास गर्नुहोस्।`
        );
        return;
      }
    }
    setToastMessage(
      language === 'en'
        ? `Preparing PDF download for "${report.name}".`
        : `"${report.name}" को PDF डाउनलोड तयार हुँदैछ।`
    );
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  // Derive latest blood report dynamically so new empty accounts never see fake lab data
  const latestLabReport = filteredReports.find((r) => r.category === 'blood-test');
  const hasRealReports = totalReportsCount > 0;

  return (
    <DashboardLayout dashboard={dashboard}>
      {/* 1. Relaxed Greeting + Refined Upload CTA */}
      <WelcomeHero
        language={language}
        greetingKey={getTimeGreetingKey()}
        onUploadClick={() => setIsUploadModalOpen(true)}
      />

      {isLiveSession && connectionError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#FDF4F4] border border-[#EED3D3] text-xs text-[#8E2A2A]"
        >
          <span>
            {language === 'en'
              ? "Couldn't reach the MediVault server to load your latest records."
              : 'तपाईंका पछिल्ला रेकर्ड लोड गर्न मेडिभल्ट सर्भरसँग जडान हुन सकेन।'}
          </span>
          <button
            type="button"
            onClick={() => {
              void refreshDashboard();
            }}
            className="px-3 py-1 rounded-full bg-white border border-[#E6C5C5] font-semibold text-[#8E2A2A] hover:bg-[#FCECEC] transition-colors shrink-0"
          >
            {language === 'en' ? 'Try Again' : 'पुनः प्रयास'}
          </button>
        </div>
      )}

      {/* 2. Quiet Hairline Overview Strip */}
      <SummaryCards
        stats={stats}
        language={language}
        onReportsCardClick={() => navigate('/patient/vault')}
        onFamilyCardClick={() => scrollToSection('family-sharing-section')}
        onAICardClick={() => scrollToSection('ai-preview-section')}
      />

      {/* 3. Clear Hierarchy 2-Column Workspace (Only Recent Reports Uses Signature Double-Bezel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* Primary Hero Section: Signature Double-Bezel Recent Reports */}
          <div id="recent-reports-section" className="scroll-mt-24">
            <RecentReports
              reports={filteredReports}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              language={language}
              onViewReport={(report) => setSelectedReport(report)}
              onDownloadReport={(report) => {
                void handleDownloadReport(report);
              }}
              onShareReport={() => setIsInviteModalOpen(true)}
              onViewAllClick={() => navigate('/patient/vault')}
              onUploadClick={() => setIsUploadModalOpen(true)}
              onResetFilters={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              isFiltered={selectedCategory !== 'all' || searchQuery.trim() !== ''}
            />
          </div>

          {/* State-Aware Secondary Section: Live Latest Report Actions vs Sample Lab Highlights vs Onboarding */}
          {hasRealReports && isLiveSession ? (
            <section
              aria-label="Latest Report Next Steps"
              className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 space-y-3.5 text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[14px] sm:text-[14.5px] font-semibold text-[#1E2629] tracking-tight">
                    {language === 'en' ? 'Latest Vault Document' : 'पछिल्लो भल्ट कागजात'}
                  </h2>
                  <p className="text-xs text-[#64737A] mt-0.5 truncate">
                    {filteredReports[0]?.name || latestLabReport?.name}
                    {filteredReports[0]?.dateUploaded ? ` · ${filteredReports[0].dateUploaded}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/patient/vault/${filteredReports[0]?.id || latestLabReport?.id || ''}`)
                  }
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-[#075D30] hover:underline shrink-0"
                >
                  <span>{language === 'en' ? 'Open report' : 'रिपोर्ट हेर्नुहोस्'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-[#5C6B72] leading-relaxed">
                {language === 'en'
                  ? 'Review extracted values or open a plain-language explanation for your most recent uploaded record.'
                  : 'आफ्नो पछिल्लो अपलोड गरिएको रिपोर्टको विवरण जाँच्नुहोस् वा सरल भाषामा व्याख्या पढ्नुहोस्।'}
              </p>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/patient/vault/${filteredReports[0]?.id || latestLabReport?.id}/intelligence`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 h-9 rounded-xl text-xs font-semibold text-[#075D30] bg-[#EBF4EE] hover:bg-[#DCECE1] transition-colors whitespace-nowrap"
                >
                  <FileSearch className="w-3.5 h-3.5 shrink-0" />
                  <span>{language === 'en' ? 'Review Fields' : 'विवरण जाँच'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/patient/explanations/${filteredReports[0]?.id || latestLabReport?.id}`)
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 h-9 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors whitespace-nowrap"
                >
                  <span>{language === 'en' ? 'Explain Simply' : 'सरल व्याख्या'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </section>
          ) : hasRealReports ? (
            <section
              aria-label="Latest Key Biomarkers"
              className="bg-white rounded-2xl border border-[#E5E9E4] overflow-hidden text-left"
            >
              <div className="px-4 py-3 border-b border-[#EEF1EC] flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h2 className="text-[14px] sm:text-[14.5px] font-semibold text-[#1E2629] tracking-tight shrink-0">
                    {language === 'en' ? 'Latest Lab Highlights' : 'पछिल्लो ल्याब सूचकहरू'}
                  </h2>
                  <span className="text-[11px] text-[#728086] truncate">
                    {latestLabReport
                      ? `· ${latestLabReport.dateUploaded.replace(/,\s*\d{4}$/, '')}`
                      : language === 'en'
                        ? '· Oct 28'
                        : '· अक्टोबर २८'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/patient/vault/${latestLabReport?.id || 'doc-01'}`)}
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-[#075D30] hover:underline shrink-0"
                >
                  <span>{language === 'en' ? 'Open report' : 'रिपोर्ट हेर्नुहोस्'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-[#F0F2EE]">
                {LATEST_BIOMARKERS.map((m) => {
                  const isLow = m.status === 'low';
                  return (
                    <div
                      key={m.id}
                      className={`px-4 py-3 sm:py-3.5 ${isLow ? 'bg-[#FDFBF5]' : ''}`}
                    >
                      {/* Top Aligned Row: Name + Plain-Language Meaning Left · Result + Status Right */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[13.5px] font-semibold text-[#1E2629] leading-snug truncate">
                            {language === 'en' ? m.labelEn : m.labelNe}
                          </p>
                          <p className="text-[11.5px] text-[#66746D] leading-snug mt-0.5 truncate">
                            {language === 'en' ? m.meaningEn : m.meaningNe}
                          </p>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <p className="text-[14px] font-bold text-[#1E2629] leading-tight">
                            {m.value}{' '}
                            <span className="text-[11px] font-normal text-[#68777E]">{m.unit}</span>
                          </p>
                          <p
                            className={`inline-flex items-center justify-end gap-1.5 text-[11px] font-medium mt-0.5 ${
                              isLow ? 'text-[#9A600C]' : 'text-[#075D30]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isLow ? 'bg-[#C9851A]' : 'bg-[#075D30]'
                              }`}
                            />
                            <span>
                              {isLow
                                ? language === 'en'
                                  ? 'Mildly low'
                                  : 'केही कम'
                                : language === 'en'
                                  ? 'Normal'
                                  : 'सामान्य'}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Uniform Strictly Aligned JMIR Visual Reference Range Bar */}
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="relative flex-1 h-1.5 rounded-full bg-[#ECEFE9]">
                          <div className="absolute inset-y-0 left-[22%] right-[22%] rounded-full bg-[#CFE7D8]" />
                          <span
                            aria-hidden="true"
                            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                              isLow ? 'bg-[#C9851A]' : 'bg-[#075D30]'
                            }`}
                            style={{ left: `${m.markerPercent}%` }}
                          />
                        </div>
                        <span className="min-w-[100px] text-right text-[11px] text-[#728079] tabular-nums shrink-0 whitespace-nowrap">
                          {language === 'en' ? 'Range' : 'दायरा'} {m.range}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : isLiveSession ? (
            <section
              aria-label="Get Started Checklist"
              className="bg-white rounded-2xl border border-[#E5E9E4] overflow-hidden text-left"
            >
              <div className="px-4 sm:px-5 py-3.5 border-b border-[#EEF1EC] flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-[#1E2629] tracking-tight">
                    {language === 'en' ? 'Get started with MediVault' : 'MediVault सुरु गर्ने ३ चरण'}
                  </h2>
                  <p className="text-[11.5px] text-[#64737A] mt-0.5">
                    {language === 'en'
                      ? 'Set up your encrypted vault and family safety details in under two minutes.'
                      : 'दुई मिनेटमै आफ्नो सुरक्षित भल्ट र पारिवारिक सुरक्षा विवरण तयार गर्नुहोस्।'}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#F0F2EE]">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF9F5] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#EAF4EE] text-[#075D30] flex items-center justify-center shrink-0">
                      <Upload className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#1E2629]">
                        {language === 'en'
                          ? '1. Upload your first lab report or prescription'
                          : '१. आफ्नो पहिलो ल्याब रिपोर्ट वा प्रेस्क्रिप्सन अपलोड गर्नुहोस्'}
                      </p>
                      <p className="text-[11.5px] text-[#64737A] truncate">
                        {language === 'en'
                          ? 'AES-256-GCM encrypted with plain-language English & Nepali explanations'
                          : 'AES-256-GCM सुरक्षित र नेपाली/अंग्रेजी सरल व्याख्यासहित'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#88969C] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/patient/settings')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF9F5] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-[#075D30] flex items-center justify-center shrink-0">
                      <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#1E2629]">
                        {language === 'en'
                          ? '2. Add your blood group & emergency contact'
                          : '२. रक्त समूह र आपतकालीन सम्पर्क व्यक्ति थप्नुहोस्'}
                      </p>
                      <p className="text-[11.5px] text-[#64737A] truncate">
                        {language === 'en'
                          ? 'Ready for hospital companion visits and 1-tap emergency alerts'
                          : 'अस्पताल भ्रमण र आपतकालीन सहायताका लागि उपयोगी'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#88969C] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/patient/family-sharing/invite')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF9F5] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-[#075D30] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#1E2629]">
                        {language === 'en'
                          ? '3. Share selected records with trusted family'
                          : '३. विश्वसनीय परिवारसँग छानिएका रिपोर्ट साझा गर्नुहोस्'}
                      </p>
                      <p className="text-[11.5px] text-[#64737A] truncate">
                        {language === 'en'
                          ? 'View-only or download permissions with expiry and instant revoke'
                          : 'समय सीमा र जुनसुकै बेला फिर्ता लिन मिल्ने पहुँच'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#88969C] shrink-0" />
                </button>
              </div>
            </section>
          ) : null}
        </div>

        {/* Right Quiet Column: Hairline Cards (Zero Frame Fatigue) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          <div id="ai-preview-section" className="scroll-mt-24">
            <AIExplanationPreview
              language={language}
              aiLanguage={aiExplanationLanguage}
              onToggleAiLanguage={setAiExplanationLanguage}
              isLiveSession={isLiveSession}
              hasReports={hasRealReports}
              latestReportTitle={
                latestLabReport?.name || filteredReports[0]?.name
              }
              latestReportSummary={
                aiExplanationLanguage === 'en'
                  ? latestLabReport?.sampleSummaryEn || filteredReports[0]?.sampleSummaryEn
                  : latestLabReport?.sampleSummaryNe || filteredReports[0]?.sampleSummaryNe
              }
              onUploadClick={() => setIsUploadModalOpen(true)}
              onExploreAIClick={() => {
                const targetId = latestLabReport?.id || filteredReports[0]?.id;
                if (targetId && UUID_REGEX.test(targetId)) {
                  navigate(`/patient/explanations/${targetId}`);
                } else if (isLiveSession) {
                  navigate('/patient/explanations');
                } else {
                  navigate('/patient/explanations/doc-lft-01');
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
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-[#16201B] text-[#FAF9F5] text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg border border-[#2C3A33] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4EC47F] shrink-0" aria-hidden="true" />
          <span className="leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label={t.closeModal}
            className="ml-1 p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientDashboardPage;
