import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  FileText,
  Calendar,
  Building2,
  UserCheck,
  Download,
  Share2,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { DashboardReport, DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { vaultApi } from '../../services/vault.api';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface DemoReportModalProps {
  report: DashboardReport | null;
  onClose: () => void;
  language: DashboardLanguage;
}

export const DemoReportModal: React.FC<DemoReportModalProps> = ({ report, onClose, language }) => {
  const navigate = useNavigate();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (report) {
      setActionNotice(null);
      closeButtonRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [report, onClose]);

  if (!report) return null;

  const isEn = language === 'en';
  const isRealDocument = UUID_REGEX.test(report.id);
  const categoryLabel = isEn ? report.categoryLabelEn : report.categoryLabelNe;
  const summaryText = isEn ? report.sampleSummaryEn : report.sampleSummaryNe;
  const keyFindings = isEn ? report.keyFindingsEn : report.keyFindingsNe;

  const handleDownload = async () => {
    if (isRealDocument) {
      try {
        await vaultApi.downloadDocument(report.id, `${report.name.replace(/\s+/g, '_')}.pdf`);
        setActionNotice(
          isEn
            ? `Downloaded encrypted file "${report.name}".`
            : `"${report.name}" सुरक्षित रूपमा डाउनलोड भयो।`
        );
        return;
      } catch {
        setActionNotice(
          isEn
            ? 'Unable to download right now. Open this report in your Vault to retry.'
            : 'अहिले डाउनलोड गर्न सकिएन। भल्टमा खोलेर पुनः प्रयास गर्नुहोस्।'
        );
        return;
      }
    }

    setActionNotice(
      isEn
        ? `Sample PDF prepared for "${report.name}".`
        : `"${report.name}" को नमुना PDF तयार भयो।`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      {/* Backdrop click to dismiss */}
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal Dialog Window */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col max-h-[90vh] text-left">
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E7EFEA] bg-[#FAFDFB]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-medium px-2 py-0.5 rounded-md bg-[#F2F6F3] text-[#44545B] border border-[#E2EAE5]">
                {categoryLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#076839]">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#078353]" />
                {t.statusProcessed}
              </span>
            </div>
            <h3 id="report-modal-title" className="text-lg font-bold text-[#1E272B] mt-1">
              {report.name}
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-[#687880] hover:text-[#1E272B] hover:bg-[#EFF5F1] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Calm Encryption & Informational Notice */}
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F8F5] border border-[#DCE8E0] text-xs text-[#44545B]">
            <p className="font-semibold text-[#075D30]">
              {isRealDocument
                ? isEn
                  ? 'Encrypted Personal Health Record'
                  : 'सुरक्षित व्यक्तिगत मेडिकल अभिलेख'
                : t.demoReportModalTitle}
            </p>
            <p className="mt-0.5 leading-relaxed">
              {isRealDocument
                ? isEn
                  ? 'Stored with AES-256-GCM encryption in your private vault. Summaries are informational only and never replace medical advice.'
                  : 'यो कागजात तपाईंको निजी भल्टमा AES-256-GCM इन्क्रिप्सनसहित सुरक्षित छ। यो केवल जानकारीका लागि हो।'
                : t.demoReportNotice}
            </p>
          </div>

          {/* Metadata Ledger Grid */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-[#E9F0EB] py-4 text-xs">
            <div>
              <dt className="text-[11px] text-[#64737B] flex items-center gap-1">
                <Building2 className="w-3 h-3 text-[#076839]" />
                Facility
              </dt>
              <dd className="font-semibold text-[#1E272B] mt-1 truncate">{report.facility}</dd>
            </div>

            <div>
              <dt className="text-[11px] text-[#64737B] flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#076839]" />
                {t.thDateUploaded}
              </dt>
              <dd className="font-semibold text-[#1E272B] mt-1 tabular-nums">
                {report.dateUploaded}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] text-[#64737B] flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-[#076839]" />
                {t.doctorInCharge}
              </dt>
              <dd className="font-semibold text-[#1E272B] mt-1 truncate">
                {report.doctorName || 'Attending Physician'}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] text-[#64737B] flex items-center gap-1">
                <FileText className="w-3 h-3 text-[#076839]" />
                {t.fileDetails}
              </dt>
              <dd className="font-semibold text-[#1E272B] mt-1 tabular-nums">{report.fileSize}</dd>
            </div>
          </dl>

          {/* Plain-Language Summary */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h4 className="text-xs font-semibold text-[#076839]">{t.aiPreviewTitle}</h4>
              <span className="text-[11px] text-[#64737B]">{isEn ? 'English' : 'नेपाली'}</span>
            </div>
            <p className="text-[13.5px] text-[#252D31] leading-[1.68] bg-[#F7FAF8] border border-[#E3ECE6] rounded-xl p-4">
              {summaryText}
            </p>
          </div>

          {/* Key Simplified Findings */}
          {keyFindings.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[#44545B]">{t.keyFindingsHeader}</h4>
              <ul className="divide-y divide-[#ECF1EE] border-t border-[#ECF1EE] text-xs text-[#252D31]">
                {keyFindings.map((finding, idx) => (
                  <li key={idx} className="py-2.5 flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#078353] shrink-0 mt-1.5"
                    />
                    <span className="leading-relaxed">{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Inline Action Confirmation (Replaces window.alert) */}
          {actionNotice && (
            <div
              role="status"
              className="px-3.5 py-2.5 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-xs text-[#075D30] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionNotice}</span>
            </div>
          )}

          {/* Quiet Plain-Text Medical Disclaimer */}
          <p className="pt-3 border-t border-[#E9F0EB] text-[11px] text-[#64737B] leading-relaxed">
            {t.medicalDisclaimer}
          </p>
        </div>

        {/* Modal Action Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#E7EFEA] bg-[#FAFDFB]">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                void handleDownload();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl text-xs font-semibold text-[#1E272B] bg-white border border-[#D4DFD7] hover:bg-[#F2F7F4] transition-colors w-full sm:w-auto"
            >
              <Download className="w-3.5 h-3.5 text-[#076839]" />
              <span>{t.actionDownload}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/patient/family-sharing/invite');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl text-xs font-semibold text-[#1E272B] bg-white border border-[#D4DFD7] hover:bg-[#F2F7F4] transition-colors w-full sm:w-auto"
            >
              <Share2 className="w-3.5 h-3.5 text-[#076839]" />
              <span>{t.actionShare}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(`/patient/vault/${report.id}`);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors shadow-sm"
            >
              <span>{isEn ? 'Open in Vault' : 'भल्टमा खोल्नुहोस्'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 h-10 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#EFF5F1] transition-colors"
            >
              {t.closeModal}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
