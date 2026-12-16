// frontend/src/components/explanation/NormalExplanationView.tsx
// MediVault AI — Screen 02: Normal Explanation Mode (List View)
// Accessible, clear, single-column educational report view consistent with MediVault AI guidelines.

import React from 'react';
import {
  FileText,
  Layers,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { ReportExplanationData } from '../../types/explanation';
import { ORGAN_METADATA_MAP } from '../../data/demoExplanation';

interface NormalExplanationViewProps {
  data: ReportExplanationData;
  language: 'en' | 'ne';
  className?: string;
}

export const NormalExplanationView: React.FC<NormalExplanationViewProps> = ({
  data,
  language,
  className = '',
}) => {
  const organ = ORGAN_METADATA_MAP[data.primaryOrgan];

  return (
    <div
      className={`space-y-6 max-w-4xl mx-auto ${className}`}
      data-testid="normal-explanation-view"
    >
      {/* 1. Document Revision & Review Provenance Badge */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-900">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {language === 'en'
              ? 'Authorized Source: Document Revision #1 • Transcription Reviewed by Patient'
              : 'अधिकृत स्रोत: कागजात संस्करण १ • बिरामीद्वारा रुजु गरिएको ट्रान्सक्रिप्सन'}
          </span>
        </div>
        <span className="text-[11px] text-emerald-700/90 font-semibold self-start sm:self-auto px-2 py-0.5 rounded-lg bg-emerald-100/60 border border-emerald-200">
          {language === 'en' ? 'Patient-Confirmed Source Text' : 'बिरामीद्वारा प्रमाणित स्रोत पाठ'}
        </span>
      </div>

      {/* 2. Executive Summary & Plain Language Overview */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'en' ? organ.nameEn : organ.nameNe}</span>
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {language === 'en' ? data.aboutTextEn : data.aboutTextNe}
        </p>

        {/* In Simple Terms Card */}
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/70 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
            <FileText className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wide">
              {language === 'en' ? 'In Simple Terms' : 'सरल भाषामा'}
            </h4>
            <p className="text-xs text-blue-800 leading-relaxed">
              {language === 'en' ? data.simpleTermsEn : data.simpleTermsNe}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Clinical Safety Notice on Reference Ranges */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-950">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-amber-900 font-bold">
            {language === 'en'
              ? 'Clinical Safety Notice (Clinical Verification Not Performed): '
              : 'चिकित्सा सुरक्षा सूचना (चिकित्सकीय प्रमाणीकरण नगरिएको): '}
          </strong>
          {language === 'en'
            ? 'This is educational information only. A numerical reference range comparison is an educational reference, NOT a diagnosis of illness or an overall assessment of organ health. Only a licensed physician can interpret laboratory results in clinical context.'
            : 'यो केवल शैक्षिक जानकारी हो। संख्यात्मक मानक दायराको तुलना एक शैक्षिक सन्दर्भ मात्र हो, यो कुनै रोगको निदान वा समग्र अङ्गको स्वास्थ्य मूल्याङ्कन होइन। केवल इजाजतपत्र प्राप्त चिकित्सकले मात्र प्रयोगशाला परिणामको मूल्याङ्कन गर्न सक्दछन्।'}
        </p>
      </div>

      {/* 4. Reviewed Clinical Field Results (Exact original values, units, printed ranges) */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {language === 'en'
                ? `Reviewed Test Parameters (${data.analytes.length})`
                : `रुजु गरिएका परीक्षण मानहरू (${data.analytes.length})`}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Exact values extracted from physical report and confirmed by you.'
                : 'तपाईंको भौतिक रिपोर्टबाट निकालिएका र तपाईंले प्रमाणित गर्नुभएका मानहरू।'}
            </p>
          </div>
          <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1 self-start sm:self-auto">
            <Check className="w-3.5 h-3.5" />
            <span>
              {language === 'en'
                ? 'Patient-Confirmed Transcription'
                : 'रुजु गरिएको ट्रान्सक्रिप्सन'}
            </span>
          </span>
        </div>

        <div className="space-y-3">
          {data.analytes.map((analyte) => {
            const isWithin = analyte.status === 'within-range';
            const hasSource = analyte.sourcePage !== undefined && analyte.sourceRow !== undefined;

            return (
              <div
                key={analyte.id}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-3"
              >
                {/* Header row: Test Name, Extracted Value, Status Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isWithin ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {language === 'en' ? analyte.testName : analyte.testNameNe}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {language === 'en' ? 'Printed Reference Range:' : 'मानक दायरा:'}{' '}
                        <span className="font-semibold text-slate-700">
                          {analyte.referenceRange}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
                    <span className="text-sm font-extrabold text-slate-900 bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-2xs">
                      {analyte.extractedValue} {analyte.unit}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${
                        isWithin
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {language === 'en' ? analyte.statusLabelEn : analyte.statusLabelNe}
                    </span>
                  </div>
                </div>

                {/* Educational Significance */}
                <div className="text-xs text-slate-700 leading-relaxed">
                  <p className="font-semibold text-slate-800 mb-0.5">
                    {language === 'en' ? 'What this measures:' : 'यसले के मापन गर्छ:'}
                  </p>
                  <p>
                    {language === 'en'
                      ? analyte.educationalMeaningEn
                      : analyte.educationalMeaningNe}
                  </p>
                </div>

                {/* Doctor Talking Points */}
                <div className="p-3 rounded-xl bg-white border border-slate-200/70 space-y-1 text-xs">
                  <p className="font-bold text-brand-800 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-brand-600" />
                    {language === 'en'
                      ? 'Suggested Questions for Your Doctor:'
                      : 'डाक्टरसँग सोध्न सकिने प्रश्नहरू:'}
                  </p>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-600 pl-1">
                    {(language === 'en'
                      ? analyte.doctorQuestionsEn
                      : analyte.doctorQuestionsNe
                    ).map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>

                {/* Citation & Grounding */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                  <span>
                    {hasSource ? (
                      language === 'en' ? (
                        `Source Grounding: Page ${analyte.sourcePage}, Row ${analyte.sourceRow}`
                      ) : (
                        `स्रोत प्रमाण: पृष्ठ ${analyte.sourcePage}, पङ्क्ति ${analyte.sourceRow}`
                      )
                    ) : (
                      <span className="text-amber-700 italic">
                        {language === 'en'
                          ? 'Source coordinate unanchored in document scan'
                          : 'स्क्यान कागजातमा स्रोत स्थान नखुलेको'}
                      </span>
                    )}
                  </span>
                  <span className="text-slate-400">{analyte.citationSource}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Statutory Safety Disclaimer & MedlinePlus Citations */}
      <section className="p-5 sm:p-6 rounded-3xl bg-amber-50/90 border border-amber-200/90 space-y-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-amber-900 leading-relaxed">
            <h4 className="font-bold text-sm">
              {language === 'en'
                ? 'Non-Diagnostic Clinical Disclaimer'
                : 'गैर-निदानात्मक चिकित्सा सूचना'}
            </h4>
            <p>{language === 'en' ? data.disclaimerEn : data.disclaimerNe}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-800">
          <span>{language === 'en' ? data.sourceNoticeEn : data.sourceNoticeNe}</span>
          {data.medlinePlusTopicUrl && (
            <a
              href={data.medlinePlusTopicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
            >
              <span>{language === 'en' ? 'MedlinePlus Guide' : 'MedlinePlus गाइड'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </section>
    </div>
  );
};
