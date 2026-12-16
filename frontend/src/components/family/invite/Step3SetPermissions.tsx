// frontend/src/components/family/invite/Step3SetPermissions.tsx
// MediVault AI — Screen 04: Step 3 Set Permissions Component
// Configures permission boundary (View Only vs View & Download) and access duration.

import React from 'react';
import { Eye, Download, Calendar, ShieldAlert, Check } from 'lucide-react';
import {
  SharingPermissionLevel,
  SharingDurationOption,
} from '../../../types/familySharingInvite';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface Step3SetPermissionsProps {
  permissionLevel: SharingPermissionLevel;
  onPermissionLevelChange: (perm: SharingPermissionLevel) => void;
  grantDurationDays: number;
  onGrantDurationDaysChange: (days: number) => void;
  customDurationDate?: string;
  onCustomDurationDateChange: (dateStr: string) => void;
  language: DashboardLanguage;
}

export const Step3SetPermissions: React.FC<Step3SetPermissionsProps> = ({
  permissionLevel,
  onPermissionLevelChange,
  grantDurationDays,
  onGrantDurationDaysChange,
  customDurationDate,
  onCustomDurationDateChange,
  language,
}) => {
  const t = TRANSLATIONS[language];

  // Duration presets
  const durationPresets: { days: SharingDurationOption; label: string }[] = [
    { days: 7, label: t.wizardDuration7Days },
    { days: 30, label: t.wizardDuration30Days },
    { days: 90, label: t.wizardDuration90Days },
    { days: 365, label: t.wizardDuration1Year },
    { days: 'custom', label: t.wizardDurationCustom },
  ];

  const isCustom = !([7, 30, 90, 365].includes(grantDurationDays));

  // Compute calculated expiration date
  const calculatedExpirationDate = React.useMemo(() => {
    const targetDate = new Date(Date.now() + grantDurationDays * 24 * 60 * 60 * 1000);
    return targetDate.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [grantDurationDays, language]);

  // Handle custom date change
  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onCustomDurationDateChange(val);
    if (val) {
      const selected = new Date(val).getTime();
      const now = Date.now();
      const diffDays = Math.max(1, Math.min(365, Math.ceil((selected - now) / (1000 * 60 * 60 * 24))));
      onGrantDurationDaysChange(diffDays);
    }
  };

  // Min and max date strings for input
  const minDateStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const maxDateStr = new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
          {t.wizardStep3Heading}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
          {t.wizardStep3Desc}
        </p>
      </div>

      {/* Permission Options */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-700 tracking-tight">
          Access Permission Level
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Option A: View Only */}
          <div
            onClick={() => onPermissionLevelChange('VIEW_ONLY')}
            role="radio"
            aria-checked={permissionLevel === 'VIEW_ONLY'}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPermissionLevelChange('VIEW_ONLY');
              }
            }}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
              permissionLevel === 'VIEW_ONLY'
                ? 'bg-blue-50/50 border-[#2563EB] shadow-2xs ring-1 ring-[#2563EB]'
                : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#2563EB] flex items-center justify-center">
                  <Eye className="w-4 h-4" />
                </div>
                {permissionLevel === 'VIEW_ONLY' && (
                  <div className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-3" />
                  </div>
                )}
              </div>
              <h3 className="text-sm font-bold text-navy-950 tracking-tight">
                {t.wizardPermViewOnlyTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t.wizardPermViewOnlyDesc}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600 leading-normal">
              {t.wizardPermViewOnlyNotice}
            </div>
          </div>

          {/* Option B: View & Download */}
          <div
            onClick={() => onPermissionLevelChange('VIEW_AND_DOWNLOAD')}
            role="radio"
            aria-checked={permissionLevel === 'VIEW_AND_DOWNLOAD'}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPermissionLevelChange('VIEW_AND_DOWNLOAD');
              }
            }}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
              permissionLevel === 'VIEW_AND_DOWNLOAD'
                ? 'bg-blue-50/50 border-[#2563EB] shadow-2xs ring-1 ring-[#2563EB]'
                : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100/80 text-indigo-600 flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                {permissionLevel === 'VIEW_AND_DOWNLOAD' && (
                  <div className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-3" />
                  </div>
                )}
              </div>
              <h3 className="text-sm font-bold text-navy-950 tracking-tight">
                {t.wizardPermViewDownloadTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t.wizardPermViewDownloadDesc}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-amber-800 leading-normal">
              {t.wizardPermViewDownloadNotice}
            </div>
          </div>
        </div>
      </div>

      {/* Access Duration Presets */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-700 tracking-tight">
          {t.wizardAccessDurationLabel}
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {durationPresets.map((preset) => {
            const isSelected =
              preset.days === 'custom' ? isCustom : grantDurationDays === preset.days && !isCustom;

            return (
              <button
                key={String(preset.days)}
                type="button"
                onClick={() => {
                  if (preset.days === 'custom') {
                    if (!isCustom) onGrantDurationDaysChange(14);
                  } else {
                    onGrantDurationDaysChange(preset.days);
                  }
                }}
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-center min-h-[40px] flex items-center justify-center ${
                  isSelected
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Custom date picker input when custom is chosen */}
        {isCustom && (
          <div className="pt-2">
            <label
              htmlFor="wizard-custom-date"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Choose Expiration Date (Between 1 and 365 days):
            </label>
            <div className="relative max-w-xs">
              <Calendar
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="wizard-custom-date"
                type="date"
                min={minDateStr}
                max={maxDateStr}
                value={customDurationDate || ''}
                onChange={handleDateInput}
                className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-navy-950 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>
        )}

        {/* Expiration date summary */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
          <span>{t.wizardDurationExpiresNotice.replace('{date}', calculatedExpirationDate)}</span>
        </div>
      </div>

      {/* Security Safeguards Box */}
      <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-navy-950">
          <ShieldAlert className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          <span>{t.wizardSafeguardsTitle}</span>
        </div>
        <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc pl-5">
          <li>{t.wizardSafeguardNoEdit}</li>
          <li>{t.wizardSafeguardNoOnward}</li>
          <li>{t.wizardSafeguardRevocation}</li>
        </ul>
      </div>
    </div>
  );
};

