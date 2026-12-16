// frontend/src/components/family/invite/Step4ReviewConfirm.tsx
// MediVault AI — Screen 04: Step 4 Review & Confirm Component
// Displays complete summary manifest with inline edit shortcuts and mandatory patient consent.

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

  // Helper formatting for bytes
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  // Compute calculated expiration date
  const calculatedExpirationDate = React.useMemo(() => {
    const targetDate = new Date(Date.now() + grantDurationDays * 24 * 60 * 60 * 1000);
    return targetDate.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [grantDurationDays, language]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
          {t.wizardStep4Heading}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
          {t.wizardStep4Desc}
        </p>
      </div>

      {/* Manifest Cards Grid */}
      <div className="space-y-4">
        {/* 1. Recipient Summary Card */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t.wizardReviewRecipientTitle}
              </span>
              <p className="text-sm font-bold text-navy-950 mt-0.5 break-all">
                {recipientEmail || 'None'}
              </p>
              {relationship && (
                <div className="mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                    {relationship}
                  </span>
                </div>
              )}
              {invitationNote && (
                <p className="text-xs text-slate-600 mt-2 p-2 rounded-lg bg-white border border-slate-200/60 italic">
                  &ldquo;{invitationNote}&rdquo;
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToStep(2)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#2563EB] hover:bg-blue-50 self-end sm:self-start transition-colors min-h-[32px]"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>{t.wizardReviewEdit}</span>
          </button>
        </div>

        {/* 2. Documents Manifest Card */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-navy-950">
                {t.wizardReviewDocumentsTitle.replace('{count}', String(selectedDocuments.length))}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToStep(1)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#2563EB] hover:bg-blue-50 transition-colors min-h-[32px]"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{t.wizardReviewEdit}</span>
            </button>
          </div>

          <div className="space-y-2 mt-1">
            {selectedDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/70 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <span className="font-semibold text-navy-950 block truncate">{doc.title}</span>
                  <span className="text-[11px] text-slate-400">
                    {doc.category.replace('_', ' ')} • {formatBytes(doc.fileSize)}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-slate-400 uppercase">
                  PDF
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Permission & Expiration Summary Card */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t.wizardReviewPermissionsTitle}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    permissionLevel === 'VIEW_ONLY'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  }`}
                >
                  {permissionLevel === 'VIEW_ONLY' ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <Download className="w-3 h-3" />
                  )}
                  {permissionLevel === 'VIEW_ONLY' ? t.permViewOnly : t.permViewAndDownload}
                </span>

                <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {grantDurationDays} days (Expires {calculatedExpirationDate})
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToStep(3)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#2563EB] hover:bg-blue-50 self-end sm:self-center transition-colors min-h-[32px]"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>{t.wizardReviewEdit}</span>
          </button>
        </div>
      </div>

      {/* Mandatory Patient Consent Checkbox */}
      <div className="space-y-3 pt-2">
        <label
          htmlFor="wizard-patient-consent"
          className="flex items-start gap-3 p-4 rounded-2xl border border-[#2563EB]/40 bg-blue-50/40 cursor-pointer select-none"
        >
          <div className="flex items-center justify-center w-5 h-5 shrink-0 mt-0.5">
            <input
              id="wizard-patient-consent"
              type="checkbox"
              checked={patientConsent}
              onChange={(e) => onPatientConsentChange(e.target.checked)}
              className="w-4 h-4 text-[#2563EB] rounded border-slate-300 focus:ring-[#2563EB] cursor-pointer"
            />
          </div>
          <span className="text-xs text-navy-950 font-medium leading-relaxed">
            {t.wizardConsentCheckbox.replace('{email}', recipientEmail || 'the recipient')}
          </span>
        </label>

        {/* Security / Pending Access Notice */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2.5 leading-relaxed">
          <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{t.wizardConsentNotice}</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

