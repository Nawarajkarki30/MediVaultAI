// frontend/src/components/family/SharedMemberMobileList.tsx
// MediVault AI — Screen 03: Mobile View for People With Access
// Matches the approved mobile wireframe with touch-friendly cards, clear badges, and accessible action menu.

import React, { useState } from 'react';
import { Folder, CheckCircle2, MoreVertical, Eye, Shield, X } from 'lucide-react';
import { SharedMember } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SharedMemberMobileListProps {
  members: SharedMember[];
  onMemberAction: (member: SharedMember, action: 'view' | 'manage' | 'revoke') => void;
  language: DashboardLanguage;
}

export const SharedMemberMobileList: React.FC<SharedMemberMobileListProps> = ({
  members,
  onMemberAction,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [activeMenuMember, setActiveMenuMember] = useState<SharedMember | null>(null);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-xs space-y-3">
      {/* Section Header */}
      <div>
        <h2 className="text-sm font-bold text-navy-950">{t.peopleWithAccessTitle}</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">{t.peopleWithAccessSubtitle}</p>
      </div>

      {/* List of Member Cards */}
      <div className="divide-y divide-slate-100/80">
        {members.map((member) => (
          <div
            key={member.id}
            className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
          >
            {/* Left: Avatar + Name + Documents */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs border shrink-0 ${member.avatarBg}`}
                aria-hidden="true"
              >
                {member.initials}
              </div>

              <div className="min-w-0">
                <span className="font-bold text-xs text-navy-950 block truncate">
                  {member.name}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                  <Folder className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {member.sharedDocumentsCount} {t.documentsCountLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Active Badge + Action Menu Button */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                <span>{t.memberStatusActive}</span>
              </span>

              <button
                type="button"
                aria-label={`Actions for ${member.name}`}
                onClick={() => setActiveMenuMember(member)}
                className="p-2 rounded-xl text-slate-400 hover:text-navy-950 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Slide-Up Action Sheet */}
      {activeMenuMember && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-xs flex flex-col justify-end lg:hidden animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label={`Actions for ${activeMenuMember.name}`}
        >
          <div
            className="fixed inset-0"
            onClick={() => setActiveMenuMember(null)}
            aria-hidden="true"
          />

          <div className="relative bg-white rounded-t-3xl border-t border-slate-200 p-5 space-y-3 z-10 animate-in slide-in-from-bottom duration-200">
            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-navy-950 block">
                  {activeMenuMember.name}
                </span>
                <span className="text-[11px] text-slate-400 block">{activeMenuMember.email}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveMenuMember(null)}
                aria-label={t.closeModal}
                className="p-2 rounded-xl text-slate-400 hover:text-navy-950 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const m = activeMenuMember;
                  setActiveMenuMember(null);
                  onMemberAction(m, 'view');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[44px]"
              >
                <Eye className="w-4 h-4 text-slate-400" />
                <span>{t.actionViewAccess}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const m = activeMenuMember;
                  setActiveMenuMember(null);
                  onMemberAction(m, 'manage');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[44px]"
              >
                <Shield className="w-4 h-4 text-slate-400" />
                <span>{t.actionManagePermissions}</span>
              </button>

              <div className="border-t border-slate-100 my-1" />

              <button
                type="button"
                onClick={() => {
                  const m = activeMenuMember;
                  setActiveMenuMember(null);
                  onMemberAction(m, 'revoke');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-rose-600 hover:bg-rose-50 min-h-[44px]"
              >
                <span>{t.actionRevokeAccess}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
