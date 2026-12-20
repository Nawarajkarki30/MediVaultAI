// frontend/src/components/intelligence/OriginalDocumentPanel.tsx
// MediVault AI — Double-Bezel Paper-Desk Original Document Viewer

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Maximize2,
  Download,
  FileText,
} from 'lucide-react';
import { DocumentIntelligenceData } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface OriginalDocumentPanelProps {
  data: DocumentIntelligenceData;
  language: DashboardLanguage;
  activePage: number;
  onPageChange: (page: number) => void;
  onDownloadOriginal?: () => void;
  className?: string;
}

export const OriginalDocumentPanel: React.FC<OriginalDocumentPanelProps> = ({
  data,
  language,
  activePage,
  onPageChange,
  onDownloadOriginal,
  className = '',
}) => {
  const t = TRANSLATIONS[language];
  const [zoom, setZoom] = useState<number>(100);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 10, 60));
  const handleZoomReset = () => setZoom(100);

  const totalPages = data.totalPages || 3;
  const patientName = String(data.patientInfo.fullName.value || 'Nawaraj Karki');
  const reportDate = String(data.reportInfo.reportDate.value || 'Oct 28, 2026');

  return (
    /* Clean Recessed Paper Desk (Leaves Signature Double-Bezel Exclusively to Extracted Data Sheet) */
    <div
      className={`flex flex-col bg-[#EFF2EE] border border-[#DFE5DF] rounded-2xl overflow-hidden ${className}`}
      data-testid="original-document-panel"
    >
      <div className="flex flex-col">
        {/* Compact Single Toolbar */}
        <div className="px-3.5 py-2 bg-[#FAFBF9] border-b border-[#E5EAE5] flex items-center justify-between gap-2">
          {/* Page Nav */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(activePage - 1, 1))}
              disabled={activePage <= 1}
              className="p-1 rounded-md text-[#4C5C53] hover:bg-[#EAEFEA] hover:text-[#1E2629] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Previous Page"
              aria-label="Previous Page"
              data-testid="prev-page-btn"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span
              className="font-medium text-[#2F3E36] px-1 tabular-nums text-[11px]"
              data-testid="page-indicator"
            >
              {activePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(activePage + 1, totalPages))}
              disabled={activePage >= totalPages}
              className="p-1 rounded-md text-[#4C5C53] hover:bg-[#EAEFEA] hover:text-[#1E2629] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Next Page"
              aria-label="Next Page"
              data-testid="next-page-btn"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom Stepper */}
          <div className="flex items-center gap-0.5 bg-white px-1 py-0.5 rounded-lg border border-[#DCE3DE]">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 60}
              className="p-1 rounded text-[#4C5C53] hover:bg-[#EFF2EE] hover:text-[#1E2629] disabled:opacity-30 transition-colors"
              title={t.zoomOut}
              aria-label={t.zoomOut}
              data-testid="zoom-out-btn"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-9 text-center font-mono text-[11px] font-medium text-[#1E2629] tabular-nums">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 150}
              className="p-1 rounded text-[#4C5C53] hover:bg-[#EFF2EE] hover:text-[#1E2629] disabled:opacity-30 transition-colors"
              title={t.zoomIn}
              aria-label={t.zoomIn}
              data-testid="zoom-in-btn"
            >
              <Plus className="w-3 h-3" />
            </button>
            {zoom !== 100 && (
              <button
                type="button"
                onClick={handleZoomReset}
                className="p-1 rounded text-[#64736A] hover:bg-[#EFF2EE] hover:text-[#1E2629] transition-colors"
                title={t.fitWidth}
                aria-label={t.fitWidth}
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Download Action */}
          <button
            type="button"
            onClick={onDownloadOriginal}
            className="p-1 rounded-md text-[#4C5C53] hover:text-[#075D30] hover:bg-[#EBF4EE] transition-colors"
            title={t.downloadOriginal}
            aria-label={t.downloadOriginal}
            data-testid="download-original-btn"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Warm Stone Paper-Desk Viewer Canvas */}
        <div
          className="flex-1 p-3.5 sm:p-5 overflow-auto flex justify-center items-start min-h-[380px] sm:min-h-[450px] lg:max-h-[650px]"
          data-testid="document-canvas-container"
        >
          {data.isPreviewAvailable ? (
            <div
              className="bg-[#FFFFFF] text-[#1E2629] shadow-[0_12px_30px_-12px_rgba(20,38,26,0.12),0_1px_3px_rgba(20,38,26,0.05)] rounded-lg border border-[#DCE3DD] transition-transform origin-top w-full max-w-[480px] p-4 sm:p-5 text-[10.5px] leading-relaxed select-text"
              style={{ transform: `scale(${zoom / 100})` }}
              data-testid={`document-page-canvas-${activePage}`}
            >
              {/* Clinical Report Letterhead */}
              <div className="border-b-2 border-[#075D30] pb-2.5 mb-3.5 text-center">
                <div className="flex items-center justify-center gap-1.5 mb-0.5">
                  <span className="w-4 h-4 rounded bg-[#075D30] text-white flex items-center justify-center text-[10px] font-bold">
                    +
                  </span>
                  <span className="font-bold text-xs tracking-wide text-[#1E2629]">
                    CITY MEDICAL CENTER
                  </span>
                </div>
                <p className="font-semibold uppercase tracking-wider text-[#5A6760] text-[10px]">
                  {activePage === 1
                    ? 'Laboratory Report'
                    : activePage === 2
                      ? 'Outpatient Prescription Sheet'
                      : 'Pathologist Electronic Sign-Off & Notes'}
                </p>
              </div>

              {/* Page 1 Content: CBC & Lipid Profile */}
              {activePage === 1 && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 bg-[#FAFBF9] p-2.5 rounded border border-[#E6EAE6] text-[10px]">
                    <div className="truncate">
                      <span className="text-[#64736A]">Patient: </span>
                      <strong className="text-[#1E2629]">{patientName}</strong>
                    </div>
                    <div className="truncate">
                      <span className="text-[#64736A]">Date: </span>
                      <strong className="text-[#1E2629]">{reportDate}</strong>
                    </div>
                    <div>
                      <span className="text-[#64736A]">DOB: </span>
                      <strong className="text-[#1E2629]">15 Jan 1995</strong>
                    </div>
                    <div className="truncate">
                      <span className="text-[#64736A]">Doctor: </span>
                      <strong className="text-[#1E2629]">Dr. Aarav Sharma</strong>
                    </div>
                    <div>
                      <span className="text-[#64736A]">ID: </span>
                      <strong className="text-[#1E2629] font-mono">MC123456</strong>
                    </div>
                    <div>
                      <span className="text-[#64736A]">Dept: </span>
                      <strong className="text-[#1E2629]">Pathology</strong>
                    </div>
                  </div>

                  {/* Section 1: Complete Blood Count */}
                  <div>
                    <h5 className="font-semibold text-[#1E2629] text-[10.5px] mb-1 border-b border-[#E6EAE6] pb-0.5">
                      Complete Blood Count (CBC)
                    </h5>
                    <table className="w-full text-left border-collapse tabular-nums">
                      <thead>
                        <tr className="border-b border-[#DCE3DD] text-[#64736A] text-[9px] uppercase">
                          <th className="py-1 pr-2 font-semibold">Test</th>
                          <th className="py-1 px-1.5 font-semibold text-right">Result</th>
                          <th className="py-1 px-1.5 font-semibold text-right">Ref. Range</th>
                          <th className="py-1 pl-1.5 font-semibold text-right">Unit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F2F0] text-[10px]">
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">Hemoglobin</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            14.2
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760] whitespace-nowrap">
                            13.0 - 17.0
                          </td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">g/dL</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">Hematocrit</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            42.1
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760] whitespace-nowrap">
                            38.0 - 50.0
                          </td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">%</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">WBC</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            6.8
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760] whitespace-nowrap">
                            4.0 - 11.0
                          </td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">x10³/µL</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">Platelets</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            250
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760] whitespace-nowrap">
                            150 - 400
                          </td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">x10³/µL</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Section 2: Lipid Profile */}
                  <div>
                    <h5 className="font-semibold text-[#1E2629] text-[10.5px] mb-1 border-b border-[#E6EAE6] pb-0.5">
                      Lipid Profile
                    </h5>
                    <table className="w-full text-left border-collapse tabular-nums">
                      <thead>
                        <tr className="border-b border-[#DCE3DD] text-[#64736A] text-[9px] uppercase">
                          <th className="py-1 pr-2 font-semibold">Test</th>
                          <th className="py-1 px-1.5 font-semibold text-right">Result</th>
                          <th className="py-1 px-1.5 font-semibold text-right">Ref. Range</th>
                          <th className="py-1 pl-1.5 font-semibold text-right">Unit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F2F0] text-[10px]">
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">
                            Total Cholesterol
                          </td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            180
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760]">&lt; 200</td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">mg/dL</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">HDL</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            55
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760]">&gt; 40</td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">mg/dL</td>
                        </tr>
                        <tr className="bg-[#FDFBF5]">
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">LDL</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            110
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#8A5A12]">&lt; 130</td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">mg/dL</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2 font-medium text-[#2F3E36]">Triglycerides</td>
                          <td className="py-1 px-1.5 text-right font-semibold text-[#1E2629]">
                            120
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#5A6760]">&lt; 150</td>
                          <td className="py-1 pl-1.5 text-right text-[#64736A]">mg/dL</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Page 2 Content: Prescriptions */}
              {activePage === 2 && (
                <div className="space-y-4">
                  <div className="bg-[#FDFBF5] p-3 rounded border border-[#EAE0CA] text-[10px]">
                    <p className="font-semibold text-[#7A5012] mb-1">Rx Order Sheet</p>
                    <p className="font-semibold text-[#1E2629] text-xs">1. Amoxicillin 500 mg</p>
                    <p className="text-[#2F3E36] mt-0.5">
                      Oral Capsules · Take 1 capsule 3 times daily with water for 7 days.
                    </p>
                    <p className="text-[#64736A] mt-1">Dispense: #21 capsules · Refills: 0</p>
                  </div>
                  <div className="border-t border-[#E6EAE6] pt-3 text-[10px] text-[#5A6760]">
                    <p className="italic">
                      Note: Complete the full course of antibiotics as prescribed.
                    </p>
                  </div>
                </div>
              )}

              {/* Page 3 Content: Doctor Notes */}
              {activePage === 3 && (
                <div className="space-y-4 text-[10px]">
                  <div className="bg-[#FAFBF9] p-3 rounded border border-[#E6EAE6] space-y-2">
                    <p className="font-semibold text-[#1E2629]">Pathology Clinical Notes</p>
                    <p className="text-[#2F3E36]">
                      Specimen verified for hemolysis. Indices within normal physiological limits.
                    </p>
                    <div className="pt-4 border-t border-[#E6EAE6] flex justify-between items-end">
                      <div>
                        <p className="font-semibold text-[#1E2629]">Dr. Aarav Sharma, MD</p>
                        <p className="text-[#5A6760]">Senior Clinical Pathologist</p>
                        <p className="text-[#7A8880] text-[9px] font-mono">License: 48921-NMC</p>
                      </div>
                      <span className="font-serif italic text-[#075D30] font-semibold border-b border-[#075D30] px-2">
                        A. Sharma
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Canvas Footer */}
              <div className="mt-5 pt-2.5 border-t border-[#E6EAE6] flex justify-between text-[9px] text-[#7A8880] tabular-nums">
                <span>Report #DOC-01</span>
                <span>
                  Page {activePage} of {totalPages}
                </span>
              </div>
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center p-7 text-center bg-[#FFFFFF] rounded-xl border border-dashed border-[#D3DCD5] max-w-xs my-auto"
              data-testid="preview-unavailable-card"
            >
              <div className="w-10 h-10 rounded-full bg-[#F3F6F4] text-[#64736A] flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-semibold text-[#1E2629]">{t.previewUnavailable}</h4>
              <p className="text-xs text-[#64736A] mt-1 leading-relaxed">
                {t.previewUnavailableDesc}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Page Selector Strip */}
        <div className="px-3 py-2 border-t border-[#E5EAE5] bg-[#FAFBF9]">
          <div className="flex items-center justify-center gap-1.5">
            {[1, 2, 3].slice(0, totalPages).map((p) => {
              const isActive = activePage === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FFFFFF] text-[#075D30] font-semibold shadow-sm border border-[#D4E2D8]'
                      : 'text-[#64736A] hover:text-[#1E2629] hover:bg-[#EEF2EE]'
                  }`}
                  data-testid={`page-thumbnail-${p}`}
                  aria-label={`Go to page ${p}`}
                >
                  {t.pageLabel} {p}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
