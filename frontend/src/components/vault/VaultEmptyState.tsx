import React from 'react';
import { Inbox, RotateCcw, Upload, WifiOff } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface VaultEmptyStateProps {
  language: DashboardLanguage;
  onResetFilters: () => void;
  onResetAllDocs?: () => void;
  onUploadClick?: () => void;
  onRetry?: () => void;
  isAllCleared?: boolean;
  isLiveSession?: boolean;
  loadError?: string | null;
}

export const VaultEmptyState: React.FC<VaultEmptyStateProps> = ({
  language,
  onResetFilters,
  onResetAllDocs,
  onUploadClick,
  onRetry,
  isAllCleared = false,
  isLiveSession = false,
  loadError = null,
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  if (loadError) {
    return (
      <div className="bg-white rounded-2xl border border-[#E8D6D6] p-10 sm:p-12 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#FDF3F3] text-[#A83232] flex items-center justify-center border border-[#F2DCDC]">
          <WifiOff className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-semibold text-[#1E2629]">
            {isEn ? "Couldn't load your Health Vault" : 'हेल्थ भल्ट लोड गर्न सकिएन'}
          </h3>
          <p className="text-xs text-[#64737B] max-w-sm mx-auto leading-relaxed">
            {isEn
              ? 'We could not connect to the MediVault server right now. Check your connection and try again.'
              : 'अहिले मेडिभल्ट सर्भरसँग जडान हुन सकेन। इन्टरनेट जाँच गरेर पुनः प्रयास गर्नुहोस्।'}
          </p>
        </div>
        {onRetry && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? 'Try Again' : 'पुनः प्रयास गर्नुहोस्'}</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  if (isLiveSession && isAllCleared) {
    return (
      <div className="bg-white rounded-2xl border border-[#E4ECE7] p-10 sm:p-12 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#F3F7F4] text-[#076839] flex items-center justify-center border border-[#E0EAE3]">
          <Upload className="w-5 h-5" aria-hidden="true" />
        </div>

        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-semibold text-[#1E2629]">
            {isEn ? 'Your Health Vault is empty' : 'तपाईंको हेल्थ भल्ट खाली छ'}
          </h3>
          <p className="text-xs text-[#64737B] max-w-sm mx-auto leading-relaxed">
            {isEn
              ? 'Upload your first lab report, prescription, or scan. Files are encrypted with AES-256-GCM and stay private by default.'
              : 'आफ्नो पहिलो ल्याब रिपोर्ट, प्रेस्क्रिप्सन वा एक्सरे अपलोड गर्नुहोस्। तपाईंका फाइलहरू AES-256-GCM द्वारा सुरक्षित रहन्छन्।'}
          </p>
        </div>

        {onUploadClick && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onUploadClick}
              className="inline-flex items-center gap-1.5 px-5 h-10 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.uploadDocumentBtn}</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E4ECE7] p-10 sm:p-12 text-center space-y-4">
      <div className="w-12 h-12 mx-auto rounded-full bg-[#F3F7F4] text-[#076839] flex items-center justify-center border border-[#E0EAE3]">
        <Inbox className="w-5 h-5" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm sm:text-base font-semibold text-[#1E2629]">{t.noVaultDocsFound}</h3>
        <p className="text-xs text-[#64737B] max-w-sm mx-auto leading-relaxed">
          {t.noVaultDocsDesc}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-xs font-semibold text-[#075D30] bg-[#EAF5EC] hover:bg-[#DCF0E0] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.resetVaultFilters}</span>
        </button>

        {!isLiveSession && isAllCleared && onResetAllDocs && (
          <button
            type="button"
            onClick={onResetAllDocs}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
          >
            <span>Restore Records</span>
          </button>
        )}
      </div>
    </div>
  );
};
