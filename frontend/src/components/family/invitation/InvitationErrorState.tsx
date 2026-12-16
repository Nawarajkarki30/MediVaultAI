// frontend/src/components/family/invitation/InvitationErrorState.tsx
// MediVault AI — Safe Invalid or Expired Invitation State

import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, LayoutDashboard } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationErrorStateProps {
  t: TranslationDictionary;
  customMessage?: string;
  isAuthenticated?: boolean;
}

export const InvitationErrorState: React.FC<InvitationErrorStateProps> = ({
  t,
  customMessage,
  isAuthenticated = false,
}) => {
  return (
    <div
      data-testid="invitation-error-state"
      role="region"
      aria-label={t.screen05InvalidTitle}
      className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs max-w-xl mx-auto text-center"
    >
      <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mx-auto mb-4">
        <AlertTriangle className="w-6 h-6 text-amber-600" />
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight mb-2">
        {t.screen05InvalidTitle}
      </h2>

      <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto mb-6">
        {customMessage || t.screen05InvalidDesc}
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
        <Link
          to="/"
          className="py-3 px-5 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[46px]"
        >
          <Home className="w-4 h-4" />
          <span>{t.screen05BackToHomeBtn}</span>
        </Link>

        {isAuthenticated && (
          <Link
            to="/patient/dashboard"
            className="py-3 px-5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-colors focus:outline-hidden focus:ring-2 focus:ring-slate-400 min-h-[46px]"
          >
            <LayoutDashboard className="w-4 h-4 text-slate-500" />
            <span>{t.screen05ReturnDashboardBtn}</span>
          </Link>
        )}
      </div>
    </div>
  );
};
