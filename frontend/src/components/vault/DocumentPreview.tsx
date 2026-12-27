import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Printer,
  AlertCircle,
  Lock,
  Download,
  FileSearch,
  FileText,
} from 'lucide-react';
import { VaultDocument } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface DocumentPreviewProps {
  document: VaultDocument;
  language: DashboardLanguage;
  onDownload?: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  language,
  onDownload,
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';
  const [zoomLevel, setZoomLevel] = useState(100);
  const isRealEncryptedDoc = UUID_REGEX.test(document.id);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 15, 150));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 15, 70));

  if (isRealEncryptedDoc) {
    return (
      <div className="rounded-[22px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5">
        <div className="bg-white rounded-[17px] border border-[#DFE5DF] overflow-hidden">
          <div className="bg-[#FAFBF9] border-b border-[#E5EAE5] px-4 py-2.5 flex items-center justify-between text-xs text-[#4C5B61]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#075D30]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? 'AES-256-GCM Encrypted File' : 'AES-256-GCM सुरक्षित फाइल'}</span>
            </span>
            <span className="text-[11px] font-mono text-[#6E7D84] tabular-nums">
              {document.fileType} · {document.fileSize} · #{document.id.slice(0, 8).toUpperCase()}
            </span>
          </div>

          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EAF4EE] text-[#075D30] flex items-center justify-center">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>

            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-sm sm:text-base font-semibold text-[#1E2629]">
                {document.title}
              </h3>
              <p className="text-xs text-[#64737A] leading-relaxed">
                {isEn
                  ? 'Your original file is stored encrypted with a per-document key and verified before release. Download the original file or run local Document Intelligence to inspect extracted values.'
                  : 'तपाईंको मूल कागजात छुट्टै इन्क्रिप्सन साँचोद्वारा सुरक्षित छ। मूल फाइल डाउनलोड गर्नुहोस् वा विवरण निकाल्न कागजात जाँच चलाउनुहोस्।'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {onDownload && (
                <button
                  type="button"
                  onClick={onDownload}
                  className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isEn
                      ? `Download Original (${document.fileType})`
                      : `मूल फाइल डाउनलोड (${document.fileType})`}
                  </span>
                </button>
              )}

              <Link
                to={`/patient/vault/${document.id}/intelligence`}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#FAF9F5] border border-[#DCE2DC] hover:bg-[#EFEFE9] text-[#1E2629] text-xs font-semibold transition-colors"
              >
                <FileSearch className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                <span>{isEn ? 'Extract & Review Fields' : 'विवरण निकाल्नुहोस् र जाँच्नुहोस्'}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    /* Signature Double-Bezel Frame Wrapping the Warm Paper-Desk Viewer (Tailored Tightly Around Sheet) */
    <div className="rounded-[22px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5">
      <div className="bg-[#EFF2EE] rounded-[17px] border border-[#DFE5DF] overflow-hidden flex flex-col">
        {/* Minimal Studio Toolbar (Balanced 2-Item Mobile Row · 3-Item Desktop Row) */}
        <div className="bg-[#FAFBF9] border-b border-[#E5EAE5] px-3.5 sm:px-4 py-2 flex items-center justify-between text-[#4C5B61] text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#5C6B72] tabular-nums">
              {isEn ? 'Page 1 of 1' : 'पृष्ठ १ / १'}
            </span>
            <span className="text-[#C8D2CC]" aria-hidden="true">
              ·
            </span>
            <span className="text-[11px] font-mono text-[#6E7D84]">{document.fileType}</span>
          </div>

          {/* Right: Clean Zoom Control Stepper + Desktop Print */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5 bg-white px-1 py-0.5 rounded-lg border border-[#DCE3DE]">
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out"
                className="p-1 rounded-md hover:bg-[#EFF2EE] text-[#53616A] hover:text-[#1E2629] transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono px-1.5 min-w-[40px] text-center text-[#1E2629] tabular-nums">
                {zoomLevel}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in"
                className="p-1 rounded-md hover:bg-[#EFF2EE] text-[#53616A] hover:text-[#1E2629] transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {zoomLevel !== 100 && (
              <button
                type="button"
                onClick={() => setZoomLevel(100)}
                aria-label="Reset zoom"
                className="p-1.5 rounded-lg hover:bg-[#ECEFE9] text-[#53616A] hover:text-[#1E2629] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print document"
              className="p-1.5 rounded-lg hover:bg-[#ECEFE9] text-[#53616A] hover:text-[#1E2629] transition-colors hidden sm:inline-flex"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Warm Light Paper-Desk Canvas (Zero Dead Bottom Void) */}
        <div className="p-3.5 sm:p-6 flex items-start justify-center overflow-auto bg-[#EFF2EE]">
          <div
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            className="transition-transform duration-150 ease-out w-full flex justify-center"
          >
            {/* 1. Laboratory Report Physical Paper Sheet (Clean Mobile Column Spacing) */}
            {document.previewType === 'table' && (
              <div className="w-full max-w-[520px] bg-white text-[#1E2629] rounded-lg p-4 sm:p-7 shadow-[0_12px_30px_-12px_rgba(20,38,26,0.12),0_1px_3px_rgba(20,38,26,0.05)] border border-[#E2E8E3] text-xs space-y-4 sm:space-y-5">
                <div className="flex items-start justify-between border-b-2 border-[#075D30] pb-3 gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#075D30] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      +
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-[#1E2629] text-[11px] sm:text-xs uppercase tracking-wider truncate">
                        {document.facility}
                      </h4>
                      <p className="text-[10px] sm:text-[10.5px] text-[#6E7D84] truncate">
                        Department of Clinical Pathology
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-[10px] sm:text-[10.5px] text-[#6E7D84] shrink-0 tabular-nums">
                    <p>{document.documentDateDisplay}</p>
                    <p className="font-mono">#{document.id.toUpperCase()}</p>
                  </div>
                </div>

                {/* Uncramped Mobile-Friendly Clinical Table (Zero Header Collision!) */}
                <table className="w-full text-left text-[11px] sm:text-[11.5px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAE6] text-[10px] font-semibold text-[#6E7D84] uppercase tracking-wide whitespace-nowrap">
                      <th className="pb-2 pr-2">Test</th>
                      <th className="pb-2 px-1.5 sm:px-2 text-right">Result</th>
                      <th className="pb-2 px-1.5 sm:px-2 text-right">Range</th>
                      <th className="pb-2 pl-1.5 sm:pl-2 text-right">Unit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF3F0] tabular-nums">
                    <tr>
                      <td className="py-2.5 pr-2 font-medium text-[#1E2629] whitespace-nowrap">
                        Fasting Blood Sugar
                      </td>
                      <td className="py-2.5 px-1.5 sm:px-2 text-right font-bold text-[#075D30]">
                        92
                      </td>
                      <td className="py-2.5 px-1.5 sm:px-2 text-right text-[#5B6971] whitespace-nowrap">
                        70 – 99
                      </td>
                      <td className="py-2.5 pl-1.5 sm:pl-2 text-right text-[#7A8990]">mg/dL</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-2 font-medium text-[#1E2629]">Total Cholesterol</td>
                      <td className="py-2.5 px-2 text-right font-bold text-[#075D30]">178</td>
                      <td className="py-2.5 px-2 text-right text-[#5B6971] whitespace-nowrap">
                        &lt; 200
                      </td>
                      <td className="py-2.5 pl-2 text-right text-[#7A8990]">mg/dL</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-2 font-medium text-[#1E2629]">Hemoglobin</td>
                      <td className="py-2.5 px-2 text-right font-bold text-[#075D30]">13.8</td>
                      <td className="py-2.5 px-2 text-right text-[#5B6971] whitespace-nowrap">
                        12.0 – 15.5
                      </td>
                      <td className="py-2.5 pl-2 text-right text-[#7A8990]">g/dL</td>
                    </tr>
                    <tr className="bg-[#FDFBF5]">
                      <td className="py-2.5 pr-2 font-medium text-[#1E2629]">Vitamin D (25-OH)</td>
                      <td className="py-2.5 px-2 text-right font-bold text-[#9A5B13]">22</td>
                      <td className="py-2.5 px-2 text-right text-[#5B6971] whitespace-nowrap">
                        30 – 100
                      </td>
                      <td className="py-2.5 pl-2 text-right text-[#7A8990]">ng/mL</td>
                    </tr>
                  </tbody>
                </table>

                <div className="pt-3 border-t border-[#EFF3F0] flex items-center justify-between gap-3 text-[10px] sm:text-[10.5px] text-[#6E7D84]">
                  <span>Verified electronic laboratory report</span>
                  <span className="font-semibold text-[#2A3438] text-right">
                    {document.doctorName}
                  </span>
                </div>
              </div>
            )}

            {/* 2. Diagnostic Imaging Sheet */}
            {document.previewType === 'imaging' && (
              <div className="w-full max-w-[460px] bg-white rounded-lg p-4 shadow-[0_12px_30px_-12px_rgba(20,38,26,0.12)] border border-[#E2E8E3] space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#5B6971] px-0.5">
                  <span className="font-semibold text-[#1E2629]">{document.facility}</span>
                  <span className="tabular-nums">{document.documentDateDisplay}</span>
                </div>
                <div className="w-full h-64 bg-[#182023] rounded-md border border-[#D4DDD7] flex items-center justify-center overflow-hidden relative">
                  {document.id === 'doc-02' ? (
                    <svg
                      viewBox="0 0 300 240"
                      className="w-full h-full opacity-90"
                      aria-hidden="true"
                    >
                      <rect width="300" height="240" fill="#182023" />
                      <path
                        d="M150 20 V 220"
                        stroke="#536369"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M90 40 Q 150 48 210 40"
                        stroke="#76878E"
                        strokeWidth="5"
                        fill="none"
                      />
                      <path
                        d="M100 65 Q 150 55 200 65 M90 90 Q 150 78 210 90 M85 115 Q 150 102 215 115 M80 140 Q 150 126 220 140 M85 165 Q 150 150 215 165"
                        stroke="#5D6D73"
                        strokeWidth="3"
                        fill="none"
                        strokeDasharray="3 3"
                      />
                      <path
                        d="M100 70 C 80 120, 80 170, 115 185 C 135 185, 145 150, 145 70 Z"
                        fill="#1F2A2E"
                        opacity="0.85"
                      />
                      <path
                        d="M200 70 C 220 120, 220 170, 185 185 C 165 185, 155 150, 155 70 Z"
                        fill="#1F2A2E"
                        opacity="0.85"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 300 240"
                      className="w-full h-full opacity-90"
                      aria-hidden="true"
                    >
                      <rect width="300" height="240" fill="#182023" />
                      <circle
                        cx="150"
                        cy="120"
                        r="72"
                        stroke="#4D5F66"
                        strokeWidth="2.5"
                        fill="#1E282C"
                      />
                      <path
                        d="M110 120 C 110 82, 190 82, 190 120 C 190 158, 110 158, 110 120 Z"
                        stroke="#89BCA0"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        fill="none"
                      />
                      <path
                        d="M150 68 V 172"
                        stroke="#B4D9C4"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                    </svg>
                  )}
                </div>
                <p className="text-[11.5px] text-[#637178] text-center">
                  Diagnostic Imaging Sheet
                </p>
              </div>
            )}

            {/* 3. Prescription Paper Slip */}
            {document.previewType === 'prescription' && (
              <div className="w-full max-w-[460px] bg-white text-[#1E2629] rounded-lg p-5 sm:p-6 shadow-[0_12px_30px_-12px_rgba(20,38,26,0.12)] border border-[#E2E8E3] text-xs space-y-4">
                <div className="flex items-center justify-between border-b-2 pb-3 border-[#075D30]">
                  <div>
                    <h4 className="font-bold text-[#1E2629] text-xs uppercase">
                      {document.facility}
                    </h4>
                    <p className="text-[10.5px] text-[#6E7D84]">{document.doctorName}</p>
                  </div>
                  <span className="text-2xl font-serif font-extrabold text-[#075D30]">Rx</span>
                </div>

                <div className="p-3 bg-[#F6FAF7] rounded-lg border border-[#E1ECE4] space-y-1">
                  <p className="font-semibold text-[#1E2629]">
                    1. Cholecalciferol (Vitamin D3) 60,000 IU
                  </p>
                  <p className="text-[11px] text-[#4A5960]">
                    Sig: 1 capsule orally once weekly on Sundays after breakfast (8 weeks duration).
                  </p>
                </div>

                <div className="p-3 bg-[#FAFBF9] rounded-lg border border-[#E6ECE8] space-y-1">
                  <p className="font-semibold text-[#1E2629]">
                    2. Cetirizine Hydrochloride 10 mg
                  </p>
                  <p className="text-[11px] text-[#4A5960]">
                    Sig: 1 tablet orally once daily at bedtime as needed for allergic rhinitis.
                  </p>
                </div>

                <div className="text-[10.5px] text-[#6E7D84] pt-2 border-t border-[#EFF3F0] flex justify-between">
                  <span>Date: {document.documentDateDisplay}</span>
                  <span>Signature Verified</span>
                </div>
              </div>
            )}

            {/* 4. Clinical Consultation / Discharge Paper Sheet */}
            {document.previewType === 'notes' && (
              <div className="w-full max-w-[480px] bg-white text-[#1E2629] rounded-lg p-5 sm:p-6 shadow-[0_12px_30px_-12px_rgba(20,38,26,0.12)] border border-[#E2E8E3] text-xs space-y-3">
                <div className="border-b border-[#E6ECE8] pb-2.5">
                  <h4 className="font-bold text-[#1E2629] text-xs">{document.facility}</h4>
                  <p className="text-[10.5px] text-[#6E7D84]">
                    Clinical Evaluation Summary · {document.documentDateDisplay}
                  </p>
                </div>
                <div className="space-y-2 text-[11.5px] text-[#4A5960] leading-relaxed">
                  <p className="font-semibold text-[#1E2629]">Clinical Notes:</p>
                  <p className="p-3 bg-[#FAFBF9] rounded-lg border border-[#E6ECE8]">
                    {document.notes ||
                      'Patient presented for routine scheduled evaluation. Clinical vitals stable. Comprehensive physical examination unremarkable.'}
                  </p>
                </div>
                <div className="pt-2 text-[10.5px] text-[#6E7D84] flex justify-between border-t border-[#EFF3F0]">
                  <span>Physician: {document.doctorName}</span>
                  <span>Electronic Record</span>
                </div>
              </div>
            )}

            {/* 5. Calm Light Unavailable State */}
            {document.previewType === 'unavailable' && (
              <div className="w-full max-w-[380px] bg-white text-[#1E2629] rounded-xl p-7 text-center space-y-2.5 border border-[#E2E8E3]">
                <div className="w-10 h-10 mx-auto rounded-full bg-[#F2F4F1] text-[#637178] flex items-center justify-center">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-[#1E2629]">{t.previewUnavailable}</h4>
                <p className="text-xs text-[#637178] leading-relaxed">
                  {t.previewUnavailableDesc}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
