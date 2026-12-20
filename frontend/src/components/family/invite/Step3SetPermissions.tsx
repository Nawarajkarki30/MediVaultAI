// frontend/src/components/family/invite/Step3SetPermissions.tsx
// MediVault AI — Step 3: Set Permissions Inside Double-Bezel Sheet

import React from 'react';
import { Eye, Download, Calendar, ShieldCheck, Check } from 'lucide-react';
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

  const durationPresets: { days: SharingDurationOption; label: string }[] = [
    { days: 7, label: t.wizardDuration7Days },
    { days: 30, label: t.wizardDuration30Days },
    { days: 90, label: t.wizardDuration90Days },
    { days: 365, label: t.wizardDuration1Year },
    { days: 'custom', label: t.wizardDurationCustom },
  ];

  const isCustom = ![7, 30, 90, 365].includes(grantDurationDays);

  const calculatedExpirationDate = React.useMemo(() => {
    const targetDate = new Date(Date.now() + grantDurationDays * 24 * 60 * 60 * 1000);
    return targetDate.toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [grantDurationDays, language]);

  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onCustomDurationDateChange(val);
    if (val) {
      const selected = new Date(val).getTime();
      const now = Date.now();
      const diffDays = Math.max(
        1,
        Math.min(365, Math.ceil((selected - now) / (1000 * 60 * 60 * 24)))
      );
      onGrantDurationDaysChange(diffDays);
    }
  };

  const minDateStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const maxDateStr = new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0];

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-4 sm:p-6 space-y-5">
        <div>
          <h2 className="text-[16px] sm:text-lg font-bold text-[#1E2629] tracking-tight">
            {t.wizardStep3Heading}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#64737A] mt-0.5 leading-snug">
            {t.wizardStep3Desc}
          </p>
        </div>

        {/* Permission Level Radio Cards */}
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold text-[#1E2629]">
            {language === 'ne' ? 'पहुँच अनुमति स्तर' : 'Access Permission Level'}
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup">
            {/* View Only (Default Least-Privilege) */}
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
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                permissionLevel === 'VIEW_ONLY'
                  ? 'bg-[#F5FAF7] border-[#075D30] ring-1 ring-[#075D30]/20'
                  : 'bg-white border-[#E5E9E4] hover:border-[#CFD6D0] hover:bg-[#FAF9F5]/70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center">
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  </div>
                  {permissionLevel === 'VIEW_ONLY' && (
                    <div className="w-5 h-5 rounded-full bg-[#075D30] text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-bold text-[#1E2629] tracking-tight">
                  {t.wizardPermViewOnlyTitle}
                </h3>
                <p className="text-xs text-[#64737A] mt-1 leading-relaxed">
                  {t.wizardPermViewOnlyDesc}
                </p>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#E8ECE7] text-[11px] text-[#5B6970] leading-normal">
                {t.wizardPermViewOnlyNotice}
              </div>
            </div>

            {/* View & Download */}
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
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                permissionLevel === 'VIEW_AND_DOWNLOAD'
                  ? 'bg-[#F5FAF7] border-[#075D30] ring-1 ring-[#075D30]/20'
                  : 'bg-white border-[#E5E9E4] hover:border-[#CFD6D0] hover:bg-[#FAF9F5]/70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#F4F5F0] text-[#1E2629] flex items-center justify-center">
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </div>
                  {permissionLevel === 'VIEW_AND_DOWNLOAD' && (
                    <div className="w-5 h-5 rounded-full bg-[#075D30] text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-bold text-[#1E2629] tracking-tight">
                  {t.wizardPermViewDownloadTitle}
                </h3>
                <p className="text-xs text-[#64737A] mt-1 leading-relaxed">
                  {t.wizardPermViewDownloadDesc}
                </p>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#E8ECE7] text-[11px] text-[#9A630F] leading-normal">
                {t.wizardPermViewDownloadNotice}
              </div>
            </div>
          </div>
        </div>

        {/* Access Duration */}
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold text-[#1E2629]">
            {t.wizardAccessDurationLabel}
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {durationPresets.map((preset) => {
              const isSelected =
                preset.days === 'custom'
                  ? isCustom
                  : grantDurationDays === preset.days && !isCustom;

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
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors text-center min-h-[40px] flex items-center justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-[#075D30] text-white border-[#075D30]'
                      : 'bg-[#FAF9F5] text-[#4C5A61] border-[#DCE2DC] hover:bg-[#F0F2EC]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {isCustom && (
            <div className="pt-1.5">
              <label
                htmlFor="wizard-custom-date"
                className="block text-xs font-medium text-[#4C5A61] mb-1"
              >
                {language === 'ne'
                  ? 'म्याद सकिने मिति छान्नुहोस् (१ देखि ३६५ दिन):'
                  : 'Choose expiration date (1 to 365 days):'}
              </label>
              <div className="relative max-w-xs">
                <Calendar
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B8990]"
                  aria-hidden="true"
                />
                <input
                  id="wizard-custom-date"
                  type="date"
                  min={minDateStr}
                  max={maxDateStr}
                  value={customDurationDate || ''}
                  onChange={handleDateInput}
                  className="w-full pl-10 pr-3 py-2 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] text-xs text-[#1E2629] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30]"
                />
              </div>
            </div>
          )}

          <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-xs text-[#4C5A61] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#075D30] shrink-0" aria-hidden="true" />
            <span>{t.wizardDurationExpiresNotice.replace('{date}', calculatedExpirationDate)}</span>
          </div>
        </div>

        {/* Calm Safeguards Summary */}
        <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1E2629]">
            <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0" aria-hidden="true" />
            <span>{t.wizardSafeguardsTitle}</span>
          </div>
          <ul className="text-[11px] text-[#5B6970] space-y-1 list-disc pl-5 leading-relaxed">
            <li>{t.wizardSafeguardNoEdit}</li>
            <li>{t.wizardSafeguardNoOnward}</li>
            <li>{t.wizardSafeguardRevocation}</li>
          </ul>
        </div>
      </div>
    </section>
  );
};
