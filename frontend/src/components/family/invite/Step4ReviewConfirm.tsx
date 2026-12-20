// frontend/src/components/family/invite/Step4ReviewConfirm.tsx
// MediVault AI — Step 4: Review & Confirm Inside Double-Bezel Sheet

import React from 'react';
import {
  Mail,
  FileText,
  Shield,
  Edit2,
  AlertCircle,
  Eye,
  Download,
  Calendar,
  Lock,
} from 'lucide-react';
import {
  SharableDocument,
  SharingPermissionLevel,
  SharingWizardStep,
} from '../../../types/familySharingInvite';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface Step4ReviewConfirmProps {
  recipientEmail: string;
  relationship: string;
  invitationNote: string;
  selectedDocuments: SharableDocument[];
  permissionLevel: SharingPermissionLevel;
  grantDurationDays: number;
  patientConsent: boolean;
  onPatientConsentChange: (consent: boolean) => void;
  onNavigateToStep: (step: SharingWizardStep) => void;
  error?: string | null;
  language: DashboardLanguage;
}

export const Step4ReviewConfirm: React.FC<Step4ReviewConfirmProps> = ({
  recipientEmail,
  relationship,
  invitationNote,
  selectedDocuments,
  permissionLevel,
  grantDurationDays,
  patientConsent,
  onPatientConsentChange,
  onNavigateToStep,
  error = null,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  const getCategoryLabel = (category: string): string => {
    switch (category) {
      case 'LAB_REPORT':
        return t.wizardFilterLab;
      case 'IMAGING':
        return t.wizardFilterImaging;
      case 'PRESCRIPTION':
        return t.wizardFilterPrescription;
      default:
        return t.wizardFilterOther;
    }
  };

  const calculatedExpirationDate = React.useMemo(() => {
    const targetDate = new Date(Date.now() + grantDurationDays * 24 * 60 * 60 * 1000);
    return targetDate.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [grantDurationDays, language]);

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-4 sm:p-6 space-y-5">
        <div>
          <h2 className="text-[16px] sm:text-lg font-bold text-[#1E2629] tracking-tight">
            {t.wizardStep4Heading}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#64737A] mt-0.5 leading-snug">
            {t.wizardStep4Desc}
          </p>
        </div>

        {/* Summary Manifest */}
        <div className="space-y-3">
          {/* 1. Recipient */}
          <div className="p-4 rounded-2xl border border-[#E5E9E4] bg-[#FAF9F5] flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0 mt-0.5">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#64737A] block">
                  {t.wizardReviewRecipientTitle}
                </span>
                <p className="text-sm font-bold text-[#1E2629] mt-0.5 break-all">
                  {recipientEmail || 'None'}
                </p>
                {relationship && (
                  <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white text-[#4C5A61] border border-[#DCE2DC]">
                    {relationship}
                  </span>
                )}
                {invitationNote && (
                  <p className="text-xs text-[#4C5A61] mt-2 px-2.5 py-2 rounded-xl bg-white border border-[#E5E9E4] italic">
                    &ldquo;{invitationNote}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToStep(2)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[#075D30] hover:bg-[#EEF5F0] shrink-0 transition-colors min-h-[32px] cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.wizardReviewEdit}</span>
            </button>
          </div>

          {/* 2. Documents */}
          <div className="p-4 rounded-2xl border border-[#E5E9E4] bg-[#FAF9F5] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold text-[#1E2629]">
                  {t.wizardReviewDocumentsTitle.replace('{count}', String(selectedDocuments.length))}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToStep(1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#075D30] hover:bg-[#EEF5F0] transition-colors min-h-[32px] cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.wizardReviewEdit}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {selectedDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-[#E5E9E4] text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-semibold text-[#1E2629] block truncate">{doc.title}</span>
                    <span className="text-[11px] text-[#64737A]">
                      {getCategoryLabel(doc.category)} · {formatBytes(doc.fileSize)}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold text-[#7B8990] uppercase">
                    PDF
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Permissions & Expiry */}
          <div className="p-4 rounded-2xl border border-[#E5E9E4] bg-[#FAF9F5] flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0 mt-0.5">
                <Shield className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#64737A] block">
                  {t.wizardReviewPermissionsTitle}
                </span>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EEF5F0] text-[#075D30]">
                    {permissionLevel === 'VIEW_ONLY' ? (
                      <Eye className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Download className="w-3 h-3" aria-hidden="true" />
                    )}
                    {permissionLevel === 'VIEW_ONLY' ? t.permViewOnly : t.permViewAndDownload}
                  </span>

                  <span className="text-xs text-[#4C5A61] inline-flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[#7B8990]" aria-hidden="true" />
                    {grantDurationDays} days (Expires {calculatedExpirationDate})
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToStep(3)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[#075D30] hover:bg-[#EEF5F0] shrink-0 transition-colors min-h-[32px] cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.wizardReviewEdit}</span>
            </button>
          </div>
        </div>

        {/* Mandatory Patient Consent */}
        <div className="space-y-3 pt-1">
          <label
            htmlFor="wizard-patient-consent"
            className={`flex items-start gap-3 p-4 rounded-2xl border transition-colors cursor-pointer select-none ${
              patientConsent
                ? 'bg-[#F5FAF7] border-[#075D30]'
                : 'bg-[#FAF9F5] border-[#DCE2DC] hover:border-[#BFC9C2]'
            }`}
          >
            <div className="flex items-center justify-center w-5 h-5 shrink-0 mt-0.5">
              <input
                id="wizard-patient-consent"
                type="checkbox"
                checked={patientConsent}
                onChange={(e) => onPatientConsentChange(e.target.checked)}
                className="w-4 h-4 accent-[#075D30] rounded border-[#C8D0CA] focus:ring-[#075D30] cursor-pointer"
              />
            </div>
            <span className="text-xs text-[#1E2629] font-medium leading-relaxed">
              {t.wizardConsentCheckbox.replace('{email}', recipientEmail || 'the recipient')}
            </span>
          </label>

          <div className="px-3.5 py-3 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-[11px] text-[#5B6970] flex items-start gap-2 leading-relaxed">
            <Lock className="w-3.5 h-3.5 text-[#075D30] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{t.wizardConsentNotice}</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#F3D4D4] text-[#C23B3B] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
