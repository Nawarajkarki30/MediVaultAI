import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  ScanLine,
  ClipboardList,
  Stethoscope,
  MoreVertical,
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
  isFiltered: boolean;
}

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
    { id: 'checkup' as ReportCategory, label: t.filterCheckup },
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
      className="bg-white rounded-[20px] border border-[#E7EDE9] shadow-landing-card overflow-hidden text-left"
    >
      {/* Header Row */}
      <div className="px-5 pt-5 pb-3.5 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-[15.5px] sm:text-[17px] font-bold text-[#252D31] leading-snug">
            {t.recentReportsTitle}
          </h2>
          <span className="hidden sm:inline text-[11px] font-medium text-[#7B8B92] shrink-0">
            {language === 'en' ? 'Sample' : 'नमुना'}
          </span>
        </div>

        <button
          type="button"
          onClick={onViewAllClick}
          className="text-xs font-semibold text-[#075D30] hover:bg-[#EFF7F1] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 rounded-full px-3 py-1.5 shrink-0"
        >
          {t.viewAllLink}
        </button>
      </div>

      {/* Soft Pill Filter Strip */}
      <div className="px-5 sm:px-6 pb-4 border-b border-[#EDF2EE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full no-scrollbar">
          {filterButtons.map((btn) => {
            const isActive = selectedCategory === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onSelectCategory(btn.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs transition-colors shrink-0 border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 ${
                  isActive
                    ? 'bg-[#EAF5EC] border-[#C9E2D1] text-[#075D30] font-semibold'
                    : 'bg-transparent border-transparent text-[#53616A] hover:bg-[#F3F8F5] hover:text-[#252D31] font-medium'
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
            className="inline-flex items-center gap-1.5 text-xs text-[#075D30] hover:underline font-medium shrink-0 py-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetFiltersBtn}</span>
          </button>
        )}
      </div>

      {/* Empty State */}
      {reports.length === 0 ? (
        <div className="py-12 px-5 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-[#EFF7F1] text-[#077A45] flex items-center justify-center border border-[#DFEFE3]">
            <Inbox className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#252D31]">{t.emptyReportsTitle}</p>
            <p className="text-xs text-[#64737B] max-w-xs mx-auto">{t.emptyReportsDesc}</p>
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#075D30] bg-[#EAF5EC] hover:bg-[#DFF0E3] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetFiltersBtn}</span>
          </button>
        </div>
      ) : (
        /* Clean, Inviting Document List (Zero Spreadsheet Headers / Zero Repeated Processed Dots) */
        <div className="divide-y divide-[#EEF3EF]" ref={menuRef}>
          {reports.map((report) => {
            const isMenuOpen = activeMenuReportId === report.id;
            const categoryLabel =
              language === 'en' ? report.categoryLabelEn : report.categoryLabelNe;
            const RowIcon = getCategoryIcon(report.category);

            return (
              <div
                key={report.id}
                className="px-5 py-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[#FAFDFB] transition-colors group"
              >
                {/* Left: Soft Sage Document Tile + Title + Clinic & Date */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-[13px] bg-[#EFF7F1] border border-[#E0EFE4] flex items-center justify-center text-[#077A45] shrink-0"
                  >
                    <RowIcon className="w-[18px] h-[18px] stroke-[1.9]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[13.5px] sm:text-[14px] font-bold text-[#252D31] leading-snug group-hover:text-[#075D30] transition-colors">
                      {report.name}
                    </h3>
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#64737B] mt-0.5">
                      <span>{report.facility}</span>
                      <span aria-hidden="true" className="text-[#C2CFC7]">
                        &middot;
                      </span>
                      <span className="tabular-nums">{report.dateUploaded}</span>
                    </p>
                  </div>
                </div>

                {/* Right: Quiet Category Tag + Pill View Button + Options Menu */}
                <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 relative">
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F4F7F5] text-[#53616A]">
                    {categoryLabel}
                  </span>

                  <button
                    type="button"
                    onClick={() => onViewReport(report)}
                    className="px-3.5 py-1.5 rounded-full bg-[#EFF7F1] hover:bg-[#E1F1E5] text-[#075D30] font-semibold text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 min-h-[32px]"
                  >
                    {t.actionView}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveMenuReportId((prev) => (prev === report.id ? null : report.id))
                    }
                    aria-expanded={isMenuOpen}
                    aria-label={`Options for ${report.name}`}
                    className="w-8 h-8 rounded-full text-[#75858D] hover:text-[#252D31] hover:bg-[#EFF5F1] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 flex items-center justify-center"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {isMenuOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-2xl shadow-lg border border-[#DCE5DF] p-1.5 z-40 text-left space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenuReportId(null);
                          onViewReport(report);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#252D31] hover:bg-[#F3F8F5] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#076839]" />
                        <span>{t.actionView}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenuReportId(null);
                          onDownloadReport?.(report);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#252D31] hover:bg-[#F3F8F5] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[#076839]" />
                        <span>{t.actionDownload}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenuReportId(null);
                          onShareReport?.(report);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#252D31] hover:bg-[#F3F8F5] transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#076839]" />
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
    </section>
  );
};
