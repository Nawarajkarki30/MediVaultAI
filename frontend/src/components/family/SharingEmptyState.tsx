// frontend/src/components/family/SharingEmptyState.tsx
// MediVault AI — Calm Stationery Empty State for Family Sharing Tabs

import React from 'react';
import { LucideIcon, Users, Plus } from 'lucide-react';

interface SharingEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SharingEmptyState: React.FC<SharingEmptyStateProps> = ({
  icon: Icon = Users,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2 ${className}`}
      role="region"
      aria-label={title}
    >
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] px-6 py-10 sm:py-12 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-[#EEF5F0] border border-[#D8E7DD] flex items-center justify-center text-[#075D30] mb-3.5">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>

        <h3 className="text-sm sm:text-base font-bold text-[#1E2629] mb-1">{title}</h3>

        <p className="text-xs sm:text-[13px] text-[#64737A] max-w-md leading-relaxed mb-5">
          {description}
        </p>

        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold shadow-2xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35 min-h-[44px] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
