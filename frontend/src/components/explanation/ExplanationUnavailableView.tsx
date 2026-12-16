// frontend/src/components/explanation/ExplanationUnavailableView.tsx
// MediVault AI — Screen 02: Unreviewed, Shielded, and Unavailable Explanation States
// Strictly implements the Clinical Input Safety Gate (Screen C) & Medication Shield.

import React from 'react';
import {
  ShieldAlert,
  FileCheck2,
  AlertTriangle,
  Pill,
  ArrowRight,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExplanationReviewState, ReportExplanationData } from '../../types/explanation';

interface ExplanationUnavailableViewProps {
  state: ExplanationReviewState;
  data: ReportExplanationData;
  language: 'en' | 'ne';
  onRetry?: () => void;
  className?: string;
}

export const ExplanationUnavailableView: React.FC<ExplanationUnavailableViewProps> = ({
  state,
  data,
  language,
  onRetry,
  className = '',
}) => {
  // 1. STATE: Review Required (Strict Input Safety Gate - Screen C)
  if (state === 'review-required') {
    return (
      <div
        className={`max-w-3xl mx-auto space-y-6 ${className}`}
        data-testid="explanation-review-required-state"
      >
        <div className="bg-white rounded-3xl border border-amber-200/90 p-6 sm:p-8 shadow-xs text-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600 shadow-xs">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
              {language === 'en' ? 'Review Required Before Explanation' : 'समीक्षा आवश्यक'}
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              {language === 'en'
                ? 'AI Explanation Blocked Pending Your Review'
                : 'तपाईंको समीक्षा बिना AI व्याख्या रोकिएको छ'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {language === 'en'
                ? 'To protect your health and avoid optical character errors, MediVault AI does not generate patient summaries from unreviewed extractions. Please confirm the numbers against your original report first.'
                : 'गलत अर्थ वा स्क्यान त्रुटिहरूबाट बच्न MediVault AI ले अप्रमाणित कम्प्युटर डेटाबाट व्यक्तिगत व्याख्या तयार गर्दैन। कृपया पहिले आफ्ना मानहरू रुजु गर्नुहोस्।'}
            </p>
          </div>

          <div className="pt-2">
            <Link
              to={`/patient/vault/${data.documentId}/intelligence`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all focus:ring-2 focus:ring-brand-500"
              data-testid="cta-review-document"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>
                {language === 'en'
                  ? 'Review and Confirm Extracted Report Data'
                  : 'रिपोर्ट डेटा रुजु र प्रमाणित गर्नुहोस्'}
              </span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>

        {/* Educational Safe Mode: Learn about test generally without referencing patient values */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wide">
              {language === 'en'
                ? 'Educational Safe Mode: Learn About This Test Generally'
                : 'शैक्षिक सुरक्षित मोड: यस परीक्षणबारे सामान्य जानकारी'}
            </h4>
            <span className="text-[11px] text-slate-400">
              {language === 'en' ? 'Non-personalized' : 'सामान्य जानकारी'}
            </span>
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h5 className="font-bold text-slate-900">
              {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
            </h5>
            <p>{language === 'en' ? data.aboutTextEn : data.aboutTextNe}</p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              {language === 'en'
                ? 'Source: U.S. National Library of Medicine (MedlinePlus)'
                : 'स्रोत: अमेरिकी राष्ट्रिय चिकित्सा पुस्तकालय (MedlinePlus)'}
            </span>
            {data.medlinePlusTopicUrl && (
              <a
                href={data.medlinePlusTopicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
              >
                <span>{language === 'en' ? 'MedlinePlus Guide' : 'MedlinePlus गाइड'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. STATE: Prescription Shielded (Unsupported Category)
  if (state === 'unsupported-category') {
    return (
      <div
        className={`max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs text-center space-y-5 ${className}`}
        data-testid="explanation-prescription-shield-state"
      >
        <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600 shadow-xs">
          <Pill className="w-8 h-8" />
        </div>

        <div className="space-y-2 max-w-md mx-auto">
          <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-900 text-xs font-bold uppercase tracking-wider">
            {language === 'en' ? 'Prescription Shield Active' : 'औषधि सुरक्षा कवच'}
          </span>
          <h3 className="text-lg font-bold text-slate-900">
            {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {language === 'en' ? data.aboutTextEn : data.aboutTextNe}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-w-md mx-auto text-left space-y-1.5">
          <p className="font-bold text-slate-900">
            {language === 'en'
              ? 'Why are prescriptions shielded?'
              : 'किन प्रेस्क्रिप्सन व्याख्या हुँदैन?'}
          </p>
          <p className="leading-relaxed">
            {language === 'en'
              ? 'Medication dosing, contraindications, and schedules carry high clinical risk. Automated software must never replace the direct instructions of your physician or pharmacist.'
              : 'औषधिको मात्रा, असर र सेवन समय निकै संवेदनशील हुन्छ। कुनै पनि सफ्टवेयरले डाक्टर वा फार्मासिस्टको प्रत्यक्ष सल्लाहलाई प्रतिस्थापन गर्न सक्दैन।'}
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/patient/vault"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            <span>{language === 'en' ? 'Return to Health Vault' : 'भल्टमा फर्कनुहोस्'}</span>
          </Link>
        </div>
      </div>
    );
  }

  // 3. STATE: API Error / Load Failure
  if (state === 'api-error') {
    return (
      <div
        className={`max-w-xl mx-auto bg-white rounded-3xl border border-rose-200 p-8 shadow-xs text-center space-y-4 ${className}`}
        data-testid="explanation-error-state"
      >
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">
            {language === 'en' ? 'Unable to Load Explanation' : 'व्याख्या लोड गर्न सकिएन'}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            {language === 'en'
              ? 'An unexpected error occurred while loading this document explanation. Please try again.'
              : 'कागजातको व्याख्या लोड गर्दा समस्या आयो। कृपया पुनः प्रयास गर्नुहोस्।'}
          </p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Retry' : 'पुनः प्रयास'}</span>
          </button>
        )}
      </div>
    );
  }

  // 4. Default Empty / Unavailable
  return (
    <div
      className={`max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 shadow-xs text-center space-y-4 ${className}`}
      data-testid="explanation-empty-state"
    >
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-500">
        <FileCheck2 className="w-7 h-7" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-slate-900">
          {language === 'en' ? 'Explanation Unavailable' : 'व्याख्या उपलब्ध छैन'}
        </h3>
        <p className="text-xs text-slate-500">
          {language === 'en'
            ? 'No confirmed clinical parameters were found for this report.'
            : 'यस रिपोर्टका लागि कुनै पनि प्रमाणित क्लिनिकल मानहरू फेला परेनन्।'}
        </p>
      </div>
    </div>
  );
};
