import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  ScanLine,
  ClipboardList,
  Stethoscope,
  MoreHorizontal,
  ChevronRight,
  Eye,
  Download,
  Share2,
  Inbox,
  RotateCcw,
} from 'lucide-react';
import { DashboardReport, ReportCategory, DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface RecentReportsProps {
  reports: DashboardReport[];
  selectedCategory: ReportCategory;
  onSelectCategory: (category: ReportCategory) => void;
  language: DashboardLanguage;
  onViewReport: (report: DashboardReport) => void;
  onDownloadReport?: (report: DashboardReport) => void;
  onShareReport?: (report: DashboardReport) => void;
  onViewAllClick: () => void;
  onResetFilters: () => void;
  onUploadClick?: () => void;
  isFiltered: boolean;
}

const NE_REPORT_TITLES: Record<string, string> = {
  'Blood Test Report': 'रगत परीक्षण रिपोर्ट',
  'Chest X-Ray': 'छातीको एक्स-रे',
  Prescription: 'औषधि पुर्जा',
  'General Health Checkup': 'सामान्य स्वास्थ्य जाँच',
};

export const RecentReports: React.FC<RecentReportsProps> = ({
  reports,
  selectedCategory,
  onSelectCategory,
  language,
  onViewReport,
  onDownloadReport,
  onShareReport,
  onViewAllClick,
  onResetFilters,
  onUploadClick,
  isFiltered,
}) => {
  const t = TRANSLATIONS[language];
  const [activeMenuReportId, setActiveMenuReportId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenuReportId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenuReportId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const filterButtons = [
    { id: 'all' as ReportCategory, label: t.filterAll },
    { id: 'blood-test' as ReportCategory, label: t.filterBloodTests },
    { id: 'x-ray' as ReportCategory, label: t.filterXRay },
    { id: 'prescription' as ReportCategory, label: t.filterPrescription },
    {
      id: 'checkup' as ReportCategory,
      label: language === 'en' ? 'Checkups' : t.filterCheckup,
    },
  ];

  const getCategoryIcon = (category: ReportCategory) => {
    switch (category) {
      case 'x-ray':
        return ScanLine;
      case 'prescription':
        return ClipboardList;
      case 'checkup':
        return Stethoscope;
      default:
        return FileText;
    }
  };

  return (
    <section
      aria-label="Recent Medical Reports"
      className="rounded-[22px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5 text-left"
    >
      {/* Signature Double-Bezel Header (Reserved Exclusively for Primary Records List) */}
      <div className="px-3.5 py-2 flex items-center justify-between gap-3">
        <h2 className="text-[14px] sm:text-[15px] font-semibold text-[#1E2629] tracking-tight">
          {t.recentReportsTitle}
        </h2>

        <button
          type="button"
          onClick={onViewAllClick}
          className="text-xs font-medium text-[#075D30] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 rounded px-1 py-0.5 shrink-0"
        >
          {t.viewAllLink}
        </button>
      </div>

      {/* Crisp Inner White Stationery Sheet */}
      <div className="bg-white rounded-[17px] border border-[#E6ECE7] overflow-hidden shadow-[0_1px_2px_rgba(14,38,24,0.03)]">
        {/* Clean Unclipped Filter Strip */}
        <div className="px-2.5 sm:px-4 py-2 border-b border-[#EEF1ED] flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto max-w-full no-scrollbar">
            {filterButtons.map((btn) => {
              const isActive = selectedCategory === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onSelectCategory(btn.id)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs transition-colors shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 ${
                    isActive
                      ? 'bg-[#EBF4EE] text-[#075D30] font-semibold'
                      : 'text-[#5C6B72] hover:text-[#1E2629] hover:bg-[#F5F7F4] font-medium'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[11px] text-[#075D30] hover:underline font-medium shrink-0 py-0.5"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.resetFiltersBtn}</span>
            </button>
          )}
        </div>

        {/* Empty State */}
        {reports.length === 0 ? (
          isFiltered ? (
            <div className="py-10 px-5 text-center space-y-2.5">
              <div className="w-10 h-10 mx-auto rounded-xl bg-[#F4F6F3] text-[#5C6B72] flex items-center justify-center border border-[#E4E7E2]">
                <Inbox className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1E2629]">{t.emptyReportsTitle}</p>
                <p className="text-xs text-[#64736A] max-w-xs mx-auto">{t.emptyReportsDesc}</p>
              </div>
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#075D30] bg-[#EBF4EE] hover:bg-[#DFEDE4] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetFiltersBtn}</span>
              </button>
            </div>
          ) : (
            <div className="py-9 px-5 text-center space-y-3">
              <div className="w-10 h-10 mx-auto rounded-xl bg-[#EBF4EE] text-[#075D30] flex items-center justify-center border border-[#D4E6DA]">
                <FileText className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1E2629]">
                  {language === 'en'
                    ? 'Your encrypted vault is ready'
                    : 'तपाईंको सुरक्षित हेल्थ भल्ट तयार छ'}
                </p>
                <p className="text-xs text-[#64736A] max-w-xs mx-auto leading-relaxed">
                  {language === 'en'
                    ? 'Upload your first lab report or prescription to read clear explanations in English or नेपाली.'
                    : 'आफ्नो पहिलो ल्याब रिपोर्ट वा प्रेस्क्रिप्सन अपलोड गरी सरल भाषामा व्याख्या पढ्नुहोस्।'}
                </p>
              </div>
              {onUploadClick && (
                <button
                  type="button"
                  onClick={onUploadClick}
                  className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors shadow-xs"
                >
                  <span>{t.uploadReportBtn}</span>
                </button>
              )}
            </div>
          )
        ) : (
          /* Native Tappable Document Rows */
          <div className="divide-y divide-[#F0F2EE]" ref={menuRef}>
            {reports.map((report) => {
              const isMenuOpen = activeMenuReportId === report.id;
              const categoryLabel =
                language === 'en' ? report.categoryLabelEn : report.categoryLabelNe;
              const displayTitle =
                language === 'en' ? report.name : NE_REPORT_TITLES[report.name] || report.name;
              const RowIcon = getCategoryIcon(report.category);
              const shortDate = report.dateUploaded.replace(/,\s*\d{4}$/, '');

              return (
                <div
                  key={report.id}
                  className="px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2 hover:bg-[#FAFBF9] transition-colors group"
                >
                  {/* Tappable Main Row Body */}
                  <div
                    onClick={() => onViewReport(report)}
                    className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                  >
                    <div
                      aria-hidden="true"
                      className="w-9 h-9 rounded-xl bg-[#F5F7F4] border border-[#E6EAE4] flex items-center justify-center text-[#075D30] shrink-0"
                    >
                      <RowIcon className="w-4 h-4 stroke-[1.75]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13.5px] font-semibold text-[#1E2629] leading-snug truncate group-hover:text-[#075D30] transition-colors">
                        {displayTitle}
                      </h3>
                      <p className="text-[11.5px] text-[#64737A] mt-0.5 truncate tabular-nums">
                        <span>{report.facility}</span>
                        <span aria-hidden="true" className="mx-1 text-[#BCC7C0]">
                          ·
                        </span>
                        <span className="sm:hidden">{shortDate}</span>
                        <span className="hidden sm:inline">{report.dateUploaded}</span>
                      </p>
                    </div>
                  </div>

                  {/* Right: Options Menu Inside · Navigation Chevron Cleanly on Far Edge */}
                  <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 relative">
                    <span className="hidden md:inline-block text-[11px] font-medium text-[#6B7971] mr-2">
                      {categoryLabel}
                    </span>

                    <button
                      type="button"
                      onClick={() => onViewReport(report)}
                      aria-label={t.actionView}
                      className="hidden sm:inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#075D30] hover:bg-[#EBF4EE] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30"
                    >
                      <span>{t.actionView}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveMenuReportId((prev) => (prev === report.id ? null : report.id))
                      }
                      aria-expanded={isMenuOpen}
                      aria-label={`Options for ${report.name}`}
                      className="w-7 h-7 rounded-lg text-[#95A29B] hover:text-[#1E2629] hover:bg-[#F1F4F0] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 flex items-center justify-center"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewReport(report)}
                      aria-label={`Open ${report.name}`}
                      className="sm:hidden w-6 h-7 rounded-lg text-[#95A29B] hover:text-[#075D30] flex items-center justify-center"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    {isMenuOpen && (
                      <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-[#E2E6E1] p-1 z-40 text-left space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenuReportId(null);
                            onViewReport(report);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#1E2629] hover:bg-[#F4F6F4] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#5A6760]" />
                          <span>{t.actionView}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenuReportId(null);
                            onDownloadReport?.(report);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#1E2629] hover:bg-[#F4F6F4] transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-[#5A6760]" />
                          <span>{t.actionDownload}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenuReportId(null);
                            onShareReport?.(report);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#1E2629] hover:bg-[#F4F6F4] transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5 text-[#5A6760]" />
                          <span>{t.actionShare}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
