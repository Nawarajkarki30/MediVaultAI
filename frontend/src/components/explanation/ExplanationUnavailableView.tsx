// frontend/src/components/explanation/ExplanationUnavailableView.tsx
// MediVault AI — Screen 02: Calm Stationery Safety Gates (Review Required, Prescription Shield, Error)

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
  // 1. STATE: Review Required (Strict Input Safety Gate)
  if (state === 'review-required') {
    return (
      <div
        className={`max-w-2xl mx-auto space-y-5 ${className}`}
        data-testid="explanation-review-required-state"
      >
        {/* Tactile Double-Bezel Hero Stationery Card */}
        <div className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
          <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-8 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF6E8] border border-[#F0D9B0] flex items-center justify-center mx-auto text-[#C9851A]">
              <ShieldAlert className="w-7 h-7" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FEF3DF] text-[#9A600E] text-[11px] font-semibold">
                {language === 'en' ? 'Review Required Before Explanation' : 'समीक्षा आवश्यक'}
              </span>
              <h3 className="text-lg sm:text-xl font-semibold text-[#1E2629] tracking-tight">
                {language === 'en'
                  ? 'AI Explanation Blocked Pending Your Review'
                  : 'तपाईंको समीक्षा बिना AI व्याख्या रोकिएको छ'}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#526066] leading-relaxed">
                {language === 'en'
                  ? 'To protect your health and avoid scanning mistakes, MediVault AI only explains numbers after you confirm they match your paper report.'
                  : 'स्क्यान त्रुटिहरूबाट बच्न MediVault AI ले तपाईंले कागजातका मानहरू रुजु गरेपछि मात्र सरल व्याख्या देखाउँछ।'}
              </p>
            </div>

            <div className="pt-1">
              <Link
                to={`/patient/vault/${data.documentId}/intelligence`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs sm:text-sm font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/40"
                data-testid="cta-review-document"
              >
                <FileCheck2 className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'en'
                    ? 'Review and Confirm Extracted Report Data'
                    : 'रिपोर्ट डेटा रुजु र प्रमाणित गर्नुहोस्'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>

        {/* Educational Safe Mode Card */}
        <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#ECEFE9]">
            <h4 className="text-xs font-semibold text-[#1E2629]">
              {language === 'en'
                ? 'Educational Safe Mode: Learn About This Test Generally'
                : 'शैक्षिक सुरक्षित मोड: यस परीक्षणबारे सामान्य जानकारी'}
            </h4>
            <span className="text-[11px] font-medium text-[#64737A] bg-[#FAF9F5] px-2.5 py-0.5 rounded-full border border-[#E5E9E4]">
              {language === 'en' ? 'General info only' : 'सामान्य जानकारी'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs sm:text-[13px] text-[#526066] leading-relaxed">
            <h5 className="font-semibold text-[#1E2629]">
              {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
            </h5>
            <p>{language === 'en' ? data.aboutTextEn : data.aboutTextNe}</p>
          </div>

          <div className="pt-2.5 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64737A]">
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
                className="inline-flex items-center gap-1 font-semibold text-[#075D30] hover:text-[#054A26] hover:underline"
              >
                <span>{language === 'en' ? 'MedlinePlus Guide' : 'MedlinePlus गाइड'}</span>
                <ExternalLink className="w-3 h-3" />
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
        className={`max-w-xl mx-auto p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] ${className}`}
        data-testid="explanation-prescription-shield-state"
      >
        <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#FDF2F2] border border-[#F2D2D2] flex items-center justify-center mx-auto text-[#B83A3A]">
            <Pill className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-block px-3 py-1 rounded-full bg-[#FDF2F2] text-[#9E2E2E] text-[11px] font-semibold">
              {language === 'en' ? 'Prescription Shield Active' : 'औषधि सुरक्षा कवच सक्रिय'}
            </span>
            <h3 className="text-lg sm:text-xl font-semibold text-[#1E2629] tracking-tight">
              {language === 'en' ? data.aboutTitleEn : data.aboutTitleNe}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#526066] leading-relaxed">
              {language === 'en' ? data.aboutTextEn : data.aboutTextNe}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] text-xs text-[#4B5B62] max-w-md mx-auto text-left space-y-1">
            <p className="font-semibold text-[#1E2629]">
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

          <div className="pt-1">
            <Link
              to="/patient/vault"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{language === 'en' ? 'Return to Health Vault' : 'हेल्थ भल्टमा फर्कनुहोस्'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. STATE: API Error / Load Failure
  if (state === 'api-error') {
    return (
      <div
        className={`max-w-xl mx-auto p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] ${className}`}
        data-testid="explanation-error-state"
      >
        <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F2] border border-[#F2D2D2] flex items-center justify-center mx-auto text-[#B83A3A]">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#1E2629]">
              {language === 'en' ? 'Unable to Load Explanation' : 'व्याख्या लोड गर्न सकिएन'}
            </h3>
            <p className="text-xs text-[#64737A] leading-relaxed">
              {language === 'en'
                ? 'An unexpected error occurred while loading this report explanation. Please try again.'
                : 'कागजातको व्याख्या लोड गर्दा समस्या आयो। कृपया पुनः प्रयास गर्नुहोस्।'}
            </p>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Retry' : 'पुनः प्रयास'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // 4. Default Empty / Unavailable
  return (
    <div
      className={`max-w-xl mx-auto p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] ${className}`}
      data-testid="explanation-empty-state"
    >
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-7 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-center justify-center mx-auto text-[#64737A]">
          <FileCheck2 className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[#1E2629]">
            {language === 'en' ? 'Explanation Unavailable' : 'व्याख्या उपलब्ध छैन'}
          </h3>
          <p className="text-xs text-[#64737A]">
            {language === 'en'
              ? 'No confirmed clinical parameters were found for this report.'
              : 'यस रिपोर्टका लागि कुनै पनि प्रमाणित क्लिनिकल मानहरू फेला परेनन्।'}
          </p>
        </div>
      </div>
    </div>
  );
};
