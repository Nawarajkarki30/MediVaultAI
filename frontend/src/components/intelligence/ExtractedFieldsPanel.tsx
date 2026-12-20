// frontend/src/components/intelligence/ExtractedFieldsPanel.tsx
// MediVault AI — Plain-Language, Strictly Aligned Health Breakdown Sheet

import React, { useMemo, useState } from 'react';
import { Copy, Check, Code2, Pencil } from 'lucide-react';
import {
  DocumentIntelligenceData,
  ExtractedFieldItem,
  ExtractedLabResult,
  ExtractedMedication,
  IntelligenceTab,
} from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { MedicationWarningAlert } from './UncertaintyNotice';
import { SourceReference } from './SourceReference';
import { FieldSectionCard } from './FieldReviewCard';
import { FieldToEdit } from './FieldCorrectionDialog';
import { evaluateLabRange, getPlainLabMeta } from '../../lib/labPlainLanguage';

interface ExtractedFieldsPanelProps {
  data: DocumentIntelligenceData;
  language: DashboardLanguage;
  activeTab: IntelligenceTab;
  onTabChange: (tab: IntelligenceTab) => void;
  onEditField: (field: FieldToEdit) => void;
  onNavigateToPage: (page: number) => void;
  onSaveCorrectionsDemo: () => void;
  onCancelCorrections: () => void;
  className?: string;
}

export const ExtractedFieldsPanel: React.FC<ExtractedFieldsPanelProps> = ({
  data,
  language,
  activeTab,
  onTabChange,
  onEditField,
  onNavigateToPage,
  onSaveCorrectionsDemo,
  onCancelCorrections,
  className = '',
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';
  const [copiedJson, setCopiedJson] = useState(false);

  const handleEditLabField = (lab: ExtractedLabResult) => {
    onEditField({
      id: lab.id,
      testName: lab.testName,
      originalValue: lab.extractedValue,
      currentValue: lab.userCorrection ? lab.userCorrection.correctedValue : lab.extractedValue,
      unit: lab.unit,
      referenceRange: lab.referenceRange,
      source: lab.source,
      confidence: lab.confidence,
    });
  };

  const handleEditMedication = (med: ExtractedMedication) => {
    onEditField({
      id: med.id,
      testName: med.medicationName,
      originalValue: `${med.strength} - ${med.instructions}`,
      currentValue: med.userCorrection
        ? med.userCorrection.correctedValue
        : `${med.strength} - ${med.instructions}`,
      unit: med.frequency,
      source: med.source,
      confidence: med.confidence,
    });
  };

  const handleEditPatientField = (field: ExtractedFieldItem) => {
    onEditField({
      id: field.id,
      testName: language === 'ne' ? field.labelNe : field.labelEn,
      originalValue: String(field.value),
      currentValue: field.userCorrection
        ? field.userCorrection.correctedValue
        : String(field.value),
      source: field.source,
      confidence: field.confidence,
    });
  };

  const handleCopyJson = () => {
    navigator.clipboard?.writeText(JSON.stringify(data.rawJsonExport || data, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const patientFieldsArray = [
    data.patientInfo.fullName,
    data.patientInfo.dateOfBirth,
    data.patientInfo.patientId,
  ];

  const reportFieldsArray = [
    data.reportInfo.reportDate,
    data.reportInfo.facility,
    data.reportInfo.department,
    data.reportInfo.documentType,
  ];

  const primaryTabs: Array<{ id: IntelligenceTab; label: string; count?: number }> = [
    { id: 'summary', label: isEn ? 'All' : t.tabSummary },
    { id: 'labs', label: isEn ? 'Blood Tests' : t.tabLabResults, count: data.labResults.length },
    { id: 'meds', label: isEn ? 'Medicine' : t.tabMedications, count: data.medications.length },
    { id: 'facility', label: isEn ? 'Details' : t.tabFacility },
  ];

  // Group lab results into familiar doctor-style sections (Blood Count, Cholesterol, etc.)
  const groupedLabs = useMemo(() => {
    const groups: Array<{ title: string; items: ExtractedLabResult[] }> = [];
    const indexByTitle = new Map<string, number>();

    data.labResults.forEach((lab) => {
      const meta = getPlainLabMeta(lab.testName);
      const groupTitle = isEn ? meta.groupEn : meta.groupNe;
      const existingIdx = indexByTitle.get(groupTitle);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(lab);
      } else {
        indexByTitle.set(groupTitle, groups.length);
        groups.push({ title: groupTitle, items: [lab] });
      }
    });

    return groups;
  }, [data.labResults, isEn]);

  const renderAlignedLabRow = (r: ExtractedLabResult) => {
    const displayVal = r.userCorrection ? r.userCorrection.correctedValue : r.extractedValue;
    const evaluation = evaluateLabRange(displayVal, r.referenceRange, language);
    const meta = getPlainLabMeta(r.testName);
    const meaning = isEn ? meta.meaningEn : meta.meaningNe;

    return (
      <div
        key={r.id}
        className="px-4 py-3.5 hover:bg-[#FAFBF9] transition-colors"
        data-testid={`lab-row-${r.id}`}
      >
        {/* Top Row: Left (Name + Plain-Language Meaning) · Right (Strictly Right-Aligned Result + Normal Status + Quiet Pencil) */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-[#1E2629] leading-snug">{r.testName}</p>
            <p className="text-[12px] text-[#66746D] leading-snug mt-0.5">{meaning}</p>
          </div>

          <div className="flex items-start gap-2 shrink-0">
            <div className="text-right tabular-nums">
              {r.userCorrection ? (
                <div className="flex items-baseline justify-end gap-1.5">
                  <span className="line-through text-[#94A199] text-[11px]">
                    {r.userCorrection.originalValue}
                  </span>
                  <span className="text-[15px] font-bold text-[#075D30] leading-tight">
                    {r.userCorrection.correctedValue}
                  </span>
                  {r.unit && <span className="text-[11.5px] text-[#6A7972]">{r.unit}</span>}
                </div>
              ) : (
                <div className="flex items-baseline justify-end gap-1">
                  <span className="text-[15px] font-bold text-[#1E2629] leading-tight">
                    {r.extractedValue}
                  </span>
                  {r.unit && <span className="text-[11.5px] text-[#6A7972]">{r.unit}</span>}
                </div>
              )}

              <div className="flex items-center justify-end gap-1.5 mt-0.5">
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    evaluation.outOfRange ? 'bg-[#C9851A]' : 'bg-[#075D30]'
                  }`}
                />
                <span
                  className={`text-[11px] font-medium ${
                    evaluation.outOfRange ? 'text-[#9A600C]' : 'text-[#075D30]'
                  }`}
                >
                  {evaluation.label}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleEditLabField(r)}
              aria-label={`Edit ${r.testName}`}
              title={`Edit ${r.testName}`}
              className="mt-0.5 text-[#9AA69F] hover:text-[#075D30] hover:bg-[#EBF4EE] p-1.5 rounded-lg transition-colors shrink-0"
              data-testid={`edit-lab-${r.id}`}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Uniform Full-Width Visual Reference Range Bar (Aligned to Exact Same Start/End Coordinates on Every Row!) */}
        {r.referenceRange && (
          <div className="mt-2.5 flex items-center gap-3">
            <div className="relative flex-1 h-1.5 rounded-full bg-[#ECEFE9]">
              <div className="absolute inset-y-0 left-[22%] right-[22%] rounded-full bg-[#CFE7D8]" />
              <span
                aria-hidden="true"
                className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                  evaluation.outOfRange ? 'bg-[#C9851A]' : 'bg-[#075D30]'
                }`}
                style={{ left: `${evaluation.percent}%` }}
              />
            </div>

            <span className="min-w-[116px] text-right shrink-0 text-[11px] text-[#728079] tabular-nums">
              {isEn ? 'Normal:' : 'सामान्य:'} {r.referenceRange}
            </span>
          </div>
        )}

        {/* Quiet Optional Scan Confirmation Link (Only Shown When OCR Needs Quick Paper Check — Zero Scary Badges!) */}
        {r.confidence !== 'high' ? (
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#78857F]">
            <span>
              {isEn
                ? 'Scan note: double-check this printed line on original paper'
                : 'मूल कागजातमा यो लाइन एकपटक रुजु गर्नुहोस्'}
            </span>
            <SourceReference
              source={r.source}
              language={language}
              onNavigateToPage={onNavigateToPage}
            />
          </div>
        ) : (
          <div className="sr-only">
            <SourceReference
              source={r.source}
              language={language}
              onNavigateToPage={onNavigateToPage}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    /* Signature Double-Bezel Stationery Frame for Primary Report Breakdown Sheet */
    <div
      className={`rounded-[22px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5 ${className}`}
      data-testid="extracted-fields-panel"
    >
      {/* Desktop-Only Bezel Header + Quick Filter Pills (Hidden on Mobile — Zero Redundant Title!) */}
      <div className="hidden lg:flex px-3.5 py-2 items-center justify-between gap-2">
        <h2 className="text-[13.5px] font-semibold text-[#1E2629] tracking-tight whitespace-nowrap">
          {isEn ? 'Report Breakdown' : t.extractedInformation}
        </h2>

        <div className="flex items-center gap-0.5">
          {primaryTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] transition-colors flex items-center gap-1 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#1E2629] font-semibold shadow-sm'
                    : 'text-[#5C6B72] hover:text-[#1E2629] font-medium'
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span className="text-[10.5px] text-[#7A888E] tabular-nums">{tab.count}</span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onTabChange('raw')}
            aria-label={t.tabRawJson}
            title={t.tabRawJson}
            className={`ml-0.5 px-1.5 py-1 rounded-lg text-[10.5px] font-mono transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'raw'
                ? 'bg-white text-[#1E2629] font-semibold shadow-sm'
                : 'text-[#7A888E] hover:text-[#1E2629]'
            }`}
            data-testid="tab-raw"
          >
            <Code2 className="w-3 h-3" aria-hidden="true" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Crisp Inner White Stationery Sheet */}
      <div className="bg-white rounded-[17px] border border-[#E6ECE7] overflow-hidden shadow-[0_1px_2px_rgba(14,38,24,0.03)]">
        {/* TAB 1: FULL PLAIN-LANGUAGE BREAKDOWN */}
        {activeTab === 'summary' && (
          <div className="divide-y divide-[#EEF1ED]">
            {/* 1. Grouped Blood Tests */}
            <section data-testid="section-lab-results">
              {data.labResults.length > 0 ? (
                <div className="divide-y divide-[#EEF1ED]" data-testid="lab-results-table">
                  {groupedLabs.map((group) => (
                    <div key={group.title}>
                      <div className="px-4 py-2 bg-[#FAFBF9] border-b border-[#EEF1ED] flex items-center justify-between">
                        <h3 className="text-[11.5px] font-semibold text-[#4E5D55]">
                          {group.title}{' '}
                          <span className="font-normal text-[#7E8C84] tabular-nums">
                            ({group.items.length})
                          </span>
                        </h3>
                      </div>
                      <div className="divide-y divide-[#F2F4F0]">
                        {group.items.map(renderAlignedLabRow)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4" data-testid="lab-results-table">
                  <p className="text-xs text-[#64737A]">
                    No laboratory metrics were extracted from this document.
                  </p>
                </div>
              )}
            </section>

            {/* 2. Prescribed Medicine (Full-Width Clean Layout — Zero Cramped Columns or Scary Red Badges!) */}
            <section data-testid="section-medications">
              <div className="px-4 py-2 bg-[#FAFBF9] border-b border-[#EEF1ED]">
                <h3 className="text-[11.5px] font-semibold text-[#4E5D55]">
                  {isEn ? 'Prescribed Medicine' : t.medicationsSection}{' '}
                  <span className="font-normal text-[#7E8C84] tabular-nums">
                    ({data.medications.length})
                  </span>
                </h3>
              </div>

              <div className="px-4 py-3.5 space-y-2.5">
                {data.medications.length > 0 ? (
                  <>
                    <div className="divide-y divide-[#F2F4F0]">
                      {data.medications.map((m) => (
                        <div key={m.id} className="py-1 first:pt-0 last:pb-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[14.5px] font-semibold text-[#1E2629]">
                                {m.medicationName}
                              </span>
                              <span className="text-[11.5px] font-semibold text-[#075D30] bg-[#EBF4EE] px-2 py-0.5 rounded-md">
                                {m.strength}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleEditMedication(m)}
                              aria-label={`Edit ${m.medicationName}`}
                              title={`Edit ${m.medicationName}`}
                              className="text-[#9AA69F] hover:text-[#075D30] hover:bg-[#EBF4EE] p-1.5 rounded-lg transition-colors shrink-0"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-[13px] text-[#354349] leading-relaxed">
                            {m.instructions}
                          </p>

                          <div className="pt-1.5 flex items-center justify-between gap-2 border-t border-[#F4F6F3]">
                            <MedicationWarningAlert language={language} />
                            <SourceReference
                              source={m.source}
                              language={language}
                              onNavigateToPage={onNavigateToPage}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#64737A]">
                    No active prescription medications found in this report.
                  </p>
                )}
              </div>
            </section>

            {/* 3. Patient & Hospital Details (Clean Compact Rows Below Health Findings) */}
            <div className="p-4 space-y-4">
              <FieldSectionCard
                title={t.patientInfoSection}
                fields={patientFieldsArray}
                language={language}
                onEditField={handleEditPatientField}
                onNavigateToPage={onNavigateToPage}
                testId="card-patient-info"
              />
              <FieldSectionCard
                title={t.reportInfoSection}
                fields={reportFieldsArray}
                language={language}
                onEditField={handleEditPatientField}
                onNavigateToPage={onNavigateToPage}
                testId="card-report-info"
              />
            </div>

            {/* 4. Confirm & Save Footer */}
            <div className="px-4 py-3.5 bg-[#FAFBF9] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancelCorrections}
                className="px-3.5 py-2 text-xs font-medium text-[#5C6B72] hover:text-[#1E2629] hover:bg-[#ECEFE9] rounded-xl transition-colors"
                data-testid="cancel-all-corrections-btn"
              >
                {t.cancelCorrectionBtn}
              </button>
              <button
                type="button"
                onClick={onSaveCorrectionsDemo}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] active:bg-[#043C1F] rounded-xl transition-colors"
                data-testid="save-all-corrections-demo-btn"
              >
                {isEn ? 'Confirm & Save' : t.saveCorrectionsBtn}
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: BLOOD TESTS ONLY */}
        {activeTab === 'labs' && (
          <div data-testid="tab-content-labs">
            {data.labResults.length > 0 ? (
              <div className="divide-y divide-[#F2F4F0]">
                {data.labResults.map(renderAlignedLabRow)}
              </div>
            ) : (
              <p className="text-xs text-[#64737A] p-4">
                No laboratory metrics were extracted from this document.
              </p>
            )}
          </div>
        )}

        {/* TAB 3: MEDICINE ONLY */}
        {activeTab === 'meds' && (
          <div className="p-4 space-y-3" data-testid="tab-content-meds">
            <div className="divide-y divide-[#F2F4F0]">
              {data.medications.map((m) => (
                <div key={m.id} className="py-2 first:pt-0 space-y-1.5">
                  <div className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="font-semibold text-[#1E2629] text-sm">{m.medicationName}</h5>
                      <span className="text-xs font-semibold text-[#075D30] bg-[#EBF4EE] px-2 py-0.5 rounded-md">
                        {m.strength}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleEditMedication(m)}
                      className="text-xs font-medium text-[#075D30] hover:underline"
                    >
                      {t.editBtn}
                    </button>
                  </div>
                  <p className="text-[13px] text-[#354349]">{m.instructions}</p>
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#F4F6F3]">
                    <MedicationWarningAlert language={language} />
                    <SourceReference
                      source={m.source}
                      language={language}
                      onNavigateToPage={onNavigateToPage}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PATIENT & HOSPITAL DETAILS */}
        {activeTab === 'facility' && (
          <div className="p-4 space-y-5" data-testid="tab-content-facility">
            <FieldSectionCard
              title={t.patientInfoSection}
              fields={patientFieldsArray}
              language={language}
              onEditField={handleEditPatientField}
              onNavigateToPage={onNavigateToPage}
            />
            <FieldSectionCard
              title={t.reportInfoSection}
              fields={reportFieldsArray}
              language={language}
              onEditField={handleEditPatientField}
              onNavigateToPage={onNavigateToPage}
            />
          </div>
        )}

        {/* TAB 5: TECHNICAL JSON INSPECT */}
        {activeTab === 'raw' && (
          <div className="p-4 space-y-3" data-testid="tab-content-raw">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-[#1E2629]">{t.tabRawJson}</span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#075D30] hover:underline"
              >
                {copiedJson ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJson ? 'Copied' : 'Copy to Clipboard'}</span>
              </button>
            </div>
            <pre className="bg-[#16201B] text-[#DCEAE1] p-4 rounded-xl text-[11px] font-mono overflow-auto max-h-[460px]">
              {JSON.stringify(data.rawJsonExport || data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
