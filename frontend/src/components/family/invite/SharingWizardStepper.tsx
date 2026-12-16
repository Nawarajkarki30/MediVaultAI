// frontend/src/components/family/invite/SharingWizardStepper.tsx
// MediVault AI — Screen 04: Four-Step Progress Stepper Component
// Matches approved wireframe with desktop expanded flow and mobile compact progress.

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
    <nav
      aria-label="Sharing Wizard Progress"
      className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
    >
      {/* Desktop & Tablet Stepper (Horizontal) */}
      <ol className="hidden sm:flex items-center justify-between relative">
        {steps.map((step, idx) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          const isClickable = isCompleted && onStepClick;

          return (
            <li
              key={step.number}
              className={`flex-1 flex items-center ${
                idx !== steps.length - 1 ? 'pr-4' : ''
              }`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div
                className={`flex items-center gap-3 ${
                  isClickable ? 'cursor-pointer group' : ''
                }`}
                onClick={() => {
                  if (isClickable) onStepClick(step.number);
                }}
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                onKeyDown={(e) => {
                  if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onStepClick(step.number);
                  }
                }}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all shrink-0 ${
                    isCompleted
                      ? 'bg-blue-50 text-[#2563EB] border border-blue-200 group-hover:bg-blue-100'
                      : isCurrent
                      ? 'bg-[#2563EB] text-white shadow-xs ring-4 ring-blue-50'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                  aria-hidden="true"
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step.number}
                </div>

                <div className="flex flex-col">
                  <span
                    className={`text-xs font-semibold tracking-tight transition-colors ${
                      isCurrent
                        ? 'text-navy-950 font-bold'
                        : isCompleted
                        ? 'text-slate-700 group-hover:text-[#2563EB]'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </div>

              {/* Connecting Bar */}
              {idx !== steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-3 transition-colors rounded-full ${
                    isCompleted ? 'bg-[#2563EB]' : 'bg-slate-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile Stepper (Compact Single Line + Progress Bar) */}
      <div className="sm:hidden space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-navy-950">
            Step {currentStep} of 4: {steps[currentStep - 1].label}
          </span>
          <span className="text-slate-400 font-medium">{Math.round((currentStep / 4) * 100)}%</span>
        </div>

        {/* 4 segmented progress bars */}
        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {steps.map((step) => {
            const isCompletedOrCurrent = step.number <= currentStep;
            return (
              <div
                key={step.number}
                className={`h-1.5 rounded-full transition-colors ${
                  isCompletedOrCurrent ? 'bg-[#2563EB]' : 'bg-slate-200'
                }`}
              />
            );
          })}
        </div>
      </div>
    </nav>
  );
};
