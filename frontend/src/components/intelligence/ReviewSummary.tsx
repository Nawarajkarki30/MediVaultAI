// frontend/src/components/intelligence/ReviewSummary.tsx
// MediVault AI — Human "At a Glance" Takeaway & Verification Checklist

import React from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Download,
  FolderOpen,
  Share2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  AttentionItem,
  DocumentIntelligenceData,
  ReviewChecklistItem,
} from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { evaluateLabRange } from '../../lib/labPlainLanguage';

interface ReviewSummaryProps {
  data: DocumentIntelligenceData;
  language: DashboardLanguage;
  checklist: ReviewChecklistItem[];
  onToggleChecklistItem: (itemId: string) => void;
  onSelectAttentionItem?: (item: AttentionItem) => void;
  onDownloadOriginal: () => void;
  onViewInVault: () => void;
  onShareDocument?: () => void;
  onExplainSimply?: () => void;
  part?: 'triage' | 'checklist' | 'all';
  includeTestIds?: boolean;
  className?: string;
}

export const ReviewSummary: React.FC<ReviewSummaryProps> = ({
  data,
  language,
  checklist,
  onToggleChecklistItem,
  onSelectAttentionItem,
  onDownloadOriginal,
  onViewInVault,
  onShareDocument,
  onExplainSimply,
  part = 'all',
  includeTestIds = true,
  className = '',
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const totalFields = data.totalFieldsCount || 7;
  const reviewedFields = data.reviewedFieldsCount || 3;
  const progressPercent =
    totalFields > 0 ? Math.min(Math.round((reviewedFields / totalFields) * 100), 100) : 0;

  const showTriage = part === 'triage' || part === 'all';
  const showChecklist = part === 'checklist' || part === 'all';

  // Compute plain-language lab takeaway dynamically
  const totalLabs = data.labResults.length;
  const outOfRangeCount = data.labResults.filter((r) => {
    const val = r.userCorrection ? r.userCorrection.correctedValue : r.extractedValue;
    return evaluateLabRange(val, r.referenceRange, language).outOfRange;
  }).length;
  const normalLabsCount = totalLabs - outOfRangeCount;
  const isCriticalState =
    data.status === 'qualified-review-required' || data.status === 'unable-to-read';

  const headline = (() => {
    if (data.status === 'unable-to-read') {
      return isEn
        ? 'Handwriting could not be read clearly'
        : 'हस्तलिखित पुर्जा स्पष्ट रूपमा पढ्न सकिएन';
    }
    if (data.status === 'qualified-review-required') {
      return isEn
        ? 'Please confirm this prescription with your doctor'
        : 'कृपया यो औषधि पुर्जा चिकित्सकसँग रुजु गर्नुहोस्';
    }
    if (totalLabs === 0) {
      return isEn ? 'Ready to scan this report' : 'यो रिपोर्ट स्क्यान गर्न तयार छ';
    }
    if (outOfRangeCount === 0) {
      return isEn
        ? `All ${totalLabs} blood tests are in normal range`
        : `सबै ${totalLabs} रक्त परीक्षण सामान्य दायरामा छन्`;
    }
    return isEn
      ? `${normalLabsCount} of ${totalLabs} tests normal · ${outOfRangeCount} outside range`
      : `${totalLabs} मध्ये ${normalLabsCount} परीक्षण सामान्य · ${outOfRangeCount} दायरा बाहिर`;
  })();

  const firstMed = data.medications[0];
  const subline = (() => {
    if (firstMed) {
      return isEn
        ? `${data.medications.length} prescribed medicine included — confirm dosage on Page ${firstMed.source.page}.`
        : `${data.medications.length} औषधि समावेश छ — पृष्ठ ${firstMed.source.page} मा मात्रा रुजु गर्नुहोस्।`;
    }
    if (totalLabs > 0) {
      return isEn
        ? 'Tap any test below if a number differs from your paper copy.'
        : 'मूल रिपोर्टसँग फरक परेमा तलको कुनै पनि विवरण सच्याउन सक्नुहुन्छ।';
    }
    return isEn
      ? 'Compare extracted values against your original hospital document.'
      : 'मूल अस्पतालको कागजातसँग विवरण रुजु गर्नुहोस्।';
  })();

  return (
    <div
      className={`space-y-4 text-xs ${className}`}
      data-testid={
        includeTestIds && (part === 'checklist' || part === 'all')
          ? 'review-summary-panel'
          : undefined
      }
    >
      {/* 1. Human "At a Glance" Summary Card (Immediate 3-Second Understanding!) */}
      {showTriage && (
        <div className="bg-white rounded-2xl border border-[#E5E9E4] overflow-hidden">
          <div className="px-4 py-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              {isCriticalState || outOfRangeCount > 0 ? (
                <AlertCircle
                  className={`w-[18px] h-[18px] shrink-0 mt-0.5 ${
                    isCriticalState ? 'text-[#C23B3B]' : 'text-[#C9851A]'
                  }`}
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="w-[18px] h-[18px] text-[#075D30] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}

              <div className="min-w-0 flex-1">
                <h2 className="text-[14px] font-semibold text-[#1E2629] leading-snug">
                  {headline}
                </h2>
                <p className="text-[12px] text-[#63716A] mt-0.5 leading-snug">{subline}</p>
              </div>
            </div>

            {/* Clean Action Row: Plain-Language AI Guide + Quiet Scan Notes Disclosure */}
            <div className="pt-2 border-t border-[#F1F3EF] flex items-center justify-between gap-2 flex-wrap">
              {onExplainSimply ? (
                <button
                  type="button"
                  onClick={onExplainSimply}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#075D30] hover:text-[#054A26] transition-colors"
                >
                  <span>{isEn ? 'Explain in Simple Words' : 'सरल भाषामा बुझ्नुहोस्'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <span />
              )}

              <span
                className="text-[11px] text-[#7A8882] tabular-nums"
                data-testid={includeTestIds ? 'review-progress-card' : undefined}
              >
                <span className="sr-only">{t.reviewProgress} </span>
                {reviewedFields}/{totalFields} {isEn ? 'verified' : 'जाँचियो'} ({progressPercent}%)
              </span>
            </div>
          </div>

          {/* Discreet Collapsible Scan Notes (Only Expands When Tapped or High-Risk) */}
          {data.attentionItems.length > 0 && (
            <details
              open={isCriticalState}
              className="group border-t border-[#F1F3EF] bg-[#FAFBF9]"
            >
              <summary className="list-none px-4 py-2 flex items-center justify-between gap-2 cursor-pointer select-none hover:bg-[#F3F6F2] transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isCriticalState ? 'bg-[#C23B3B]' : 'bg-[#C9851A]'
                    }`}
                  />
                  <span className="text-[11.5px] font-medium text-[#4A5952] truncate">
                    {isEn
                      ? `${data.attentionItems.length} scan details to confirm on paper`
                      : `कागजातसँग रुजु गर्नुपर्ने ${data.attentionItems.length} विवरण`}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#7A8882] shrink-0 transition-transform group-open:rotate-180" />
              </summary>

              <div
                className="px-4 pb-2.5 pt-0.5 divide-y divide-[#ECEFE9]"
                data-testid={includeTestIds ? 'attention-items-section' : undefined}
              >
                {data.attentionItems.map((item) => {
                  const isHigh = item.severity === 'high';
                  const title = language === 'ne' ? item.titleNe : item.titleEn;
                  const desc = language === 'ne' ? item.descriptionNe : item.descriptionEn;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectAttentionItem && onSelectAttentionItem(item)}
                      className="w-full text-left py-2 hover:bg-white/80 rounded-lg px-1 -mx-1 transition-colors flex items-center justify-between gap-2"
                      data-testid={includeTestIds ? `attention-item-${item.id}` : undefined}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isHigh ? 'bg-[#C23B3B]' : 'bg-[#C9851A]'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[12px] text-[#1E2629] leading-snug">
                            {title}
                          </p>
                          <p className="text-[11px] text-[#6B7973] leading-snug">{desc}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#9AA69E] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </details>
          )}

          {data.attentionItems.length === 0 && (
            <div
              className="sr-only"
              data-testid={includeTestIds ? 'attention-items-section' : undefined}
            />
          )}
        </div>
      )}

      {/* 2. Verification Checklist & Helpful Family/Download Actions */}
      {showChecklist && (
        <div className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 space-y-4">
          {checklist.length > 0 && (
            <div
              className="space-y-2.5"
              data-testid={includeTestIds ? 'review-checklist-section' : undefined}
            >
              <h4 className="text-[13px] font-semibold text-[#1E2629]">{t.reviewChecklist}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-1">
                {checklist.map((item) => {
                  const label = language === 'ne' ? item.labelNe : item.labelEn;
                  return (
                    <label
                      key={item.id}
                      className="flex items-start gap-2.5 cursor-pointer text-xs select-none"
                      data-testid={includeTestIds ? `checklist-item-${item.id}` : undefined}
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => onToggleChecklistItem(item.id)}
                        className="w-4 h-4 mt-0.5 rounded border-[#C5D1C8] accent-[#075D30] focus:ring-[#075D30]"
                      />
                      <span
                        className={`leading-snug ${
                          item.completed
                            ? 'line-through text-[#8A9790]'
                            : 'text-[#283338] font-medium'
                        }`}
                      >
                        {label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Helpful Actions */}
          <div
            className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EEF1EC]"
            data-testid={includeTestIds ? 'document-actions-section' : undefined}
          >
            <button
              type="button"
              onClick={onShareDocument}
              className="inline-flex items-center gap-1.5 py-2 px-3 bg-[#FAF9F5] hover:bg-[#EBF4EE] border border-[#E2E6E1] hover:border-[#CBE0D2] text-[#1E2629] hover:text-[#075D30] font-medium rounded-xl text-xs transition-colors"
              data-testid={includeTestIds ? 'action-share-document' : undefined}
            >
              <Share2 className="w-3.5 h-3.5 text-[#075D30]" />
              <span>{isEn ? 'Ask Family to Review' : t.shareFuture}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadOriginal}
              className="inline-flex items-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F4F6F3] border border-[#E2E6E1] text-[#1E2629] font-medium rounded-xl text-xs transition-colors"
              data-testid={includeTestIds ? 'action-download-original' : undefined}
            >
              <Download className="w-3.5 h-3.5 text-[#5C6B72]" />
              <span>{t.downloadOriginal}</span>
            </button>

            <button
              type="button"
              onClick={onViewInVault}
              className="inline-flex items-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F4F6F3] border border-[#E2E6E1] text-[#1E2629] font-medium rounded-xl text-xs transition-colors"
              data-testid={includeTestIds ? 'action-view-in-vault' : undefined}
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#5C6B72]" />
              <span>{t.viewInVault}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
