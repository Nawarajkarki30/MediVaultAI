// frontend/src/components/family/invite/SharingWizardStepper.tsx
// MediVault AI — Compact Emerald 4-Step Progress Stepper

import React from 'react';
import { Check } from 'lucide-react';
import { SharingWizardStep } from '../../../types/familySharingInvite';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface SharingWizardStepperProps {
  currentStep: SharingWizardStep;
  onStepClick?: (step: SharingWizardStep) => void;
  language: DashboardLanguage;
}

export const SharingWizardStepper: React.FC<SharingWizardStepperProps> = ({
  currentStep,
  onStepClick,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const steps: { number: SharingWizardStep; label: string }[] = [
    { number: 1, label: t.wizardStep1Label },
    { number: 2, label: t.wizardStep2Label },
    { number: 3, label: t.wizardStep3Label },
    { number: 4, label: t.wizardStep4Label },
  ];

  return (
    <nav aria-label="Sharing Wizard Progress" className="w-full">
      {/* Desktop Horizontal Stepper */}
      <ol className="hidden sm:flex items-center justify-between bg-white rounded-2xl border border-[#E5E9E4] px-5 py-3.5">
        {steps.map((step, idx) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const isClickable = isCompleted && Boolean(onStepClick);

          return (
            <li
              key={step.number}
              className={`flex items-center ${idx !== steps.length - 1 ? 'flex-1 pr-3' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div
                className={`flex items-center gap-2.5 ${
                  isClickable ? 'cursor-pointer group' : ''
                }`}
                onClick={() => {
                  if (isClickable && onStepClick) onStepClick(step.number);
                }}
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                onKeyDown={(e) => {
                  if (isClickable && onStepClick && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onStepClick(step.number);
                  }
                }}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-colors shrink-0 tabular-nums ${
                    isCompleted
                      ? 'bg-[#EEF5F0] text-[#075D30] border border-[#CFE2D5] group-hover:bg-[#E1EFE6]'
                      : isCurrent
                        ? 'bg-[#075D30] text-white'
                        : 'bg-[#F3F4F0] text-[#7B8990] border border-[#E5E9E4]'
                  }`}
                  aria-hidden="true"
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step.number}
                </div>

                <span
                  className={`text-xs tracking-tight whitespace-nowrap transition-colors ${
                    isCurrent
                      ? 'text-[#1E2629] font-bold'
                      : isCompleted
                        ? 'text-[#4C5A61] font-medium group-hover:text-[#075D30]'
                        : 'text-[#8A979E] font-medium'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {idx !== steps.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mx-3 rounded-full transition-colors ${
                    isCompleted ? 'bg-[#075D30]' : 'bg-[#E5E9E4]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile Slim Segmented Bar (Directly under compact header — saves vertical height) */}
      <div className="sm:hidden space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#1E2629]">
            {language === 'ne'
              ? `चरण ${currentStep} / ४ · ${steps[currentStep - 1].label}`
              : `Step ${currentStep} of 4 · ${steps[currentStep - 1].label}`}
          </span>
          <span className="text-[#64737A] font-medium tabular-nums">
            {Math.round((currentStep / 4) * 100)}%
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`h-1.5 rounded-full transition-colors ${
                step.number <= currentStep ? 'bg-[#075D30]' : 'bg-[#E3E7E1]'
              }`}
            />
          ))}
        </div>
      </div>
    </nav>
  );
};
