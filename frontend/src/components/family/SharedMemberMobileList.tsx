// frontend/src/components/family/SharedMemberMobileList.tsx
// MediVault AI — Mobile Double-Bezel People With Access Sheet + Warm Action Sheet

import React, { useState } from 'react';
import { MoreHorizontal, Eye, Shield, Trash2, X } from 'lucide-react';
import { SharedMember } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { localizeFamilyName } from '../../lib/familyLocalization';

interface SharedMemberMobileListProps {
  members: SharedMember[];
  onMemberAction: (member: SharedMember, action: 'view' | 'manage' | 'revoke') => void;
  language: DashboardLanguage;
}

const AVATAR_TONES = [
  'bg-[#EEF5F0] text-[#075D30] border-[#D8E7DD]',
  'bg-[#F3F2EC] text-[#3B4A50] border-[#E0E2DA]',
  'bg-[#EAF3EE] text-[#075D30] border-[#D3E4DA]',
];

export const SharedMemberMobileList: React.FC<SharedMemberMobileListProps> = ({
  members,
  onMemberAction,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [activeMenuMember, setActiveMenuMember] = useState<SharedMember | null>(null);

  const activeCountLabel =
    language === 'ne' ? `${members.length} सक्रिय` : `${members.length} active`;

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] overflow-hidden">
        {/* Header */}
        <div className="px-4 pt-4 pb-3 border-b border-[#EEF1EC] flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-[#1E2629] leading-tight">
              {t.peopleWithAccessTitle}
            </h2>
            <p className="text-[11px] text-[#64737A] mt-0.5 leading-snug">
              {t.peopleWithAccessSubtitle}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF5F0] text-[#075D30] text-[10px] font-semibold shrink-0 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#078353]" aria-hidden="true" />
            {activeCountLabel}
          </span>
        </div>

        {/* Member Rows */}
        <div className="divide-y divide-[#EEF1EC]">
          {members.map((member, index) => {
            const tone = AVATAR_TONES[index % AVATAR_TONES.length];
            const permLabel =
              member.permissions === 'view_and_download'
                ? t.permViewAndDownload
                : t.permViewOnly;

            return (
              <div
                key={member.id}
                className="px-4 py-3 flex items-center justify-between gap-2.5 active:bg-[#FAF9F5] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onMemberAction(member, 'view')}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left focus:outline-hidden"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-xs border shrink-0 ${tone}`}
                    aria-hidden="true"
                  >
                    {member.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[13px] text-[#1E2629] truncate">
                        {localizeFamilyName(member.name, language)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#075D30] shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#078353]" aria-hidden="true" />
                        {t.memberStatusActive}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64737A] mt-0.5 truncate">
                      {member.sharedDocumentsCount} {t.documentsCountLabel} · {permLabel}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  aria-label={`Actions for ${member.name}`}
                  onClick={() => setActiveMenuMember(member)}
                  className="p-2 -mr-1.5 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#F3F5F1] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Native Warm Slide-Up Action Sheet */}
      {activeMenuMember && (
        <div
          className="fixed inset-0 z-50 bg-[#1E2629]/45 backdrop-blur-[2px] flex flex-col justify-end sm:hidden animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label={`Actions for ${activeMenuMember.name}`}
        >
          <div
            className="fixed inset-0"
            onClick={() => setActiveMenuMember(null)}
            aria-hidden="true"
          />

          <div className="relative bg-[#FAF9F5] rounded-t-[28px] border-t border-[#E0E5DF] px-5 pt-3 pb-6 space-y-3 z-10 animate-in slide-in-from-bottom duration-200">
            <div className="w-9 h-1 rounded-full bg-[#D3DAD4] mx-auto mb-1" aria-hidden="true" />

            <div className="flex items-center justify-between pb-2.5 border-b border-[#E5E9E4]">
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#1E2629] block truncate">
                  {localizeFamilyName(activeMenuMember.name, language)}
                </span>
                <span className="text-[11px] text-[#64737A] block truncate">
                  {activeMenuMember.email}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveMenuMember(null)}
                aria-label={t.closeModal}
                className="p-2 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#EFEFE9] min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5E9E4] divide-y divide-[#EEF1EC] overflow-hidden">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const m = activeMenuMember;
                  setActiveMenuMember(null);
                  onMemberAction(m, 'view');
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-[13px] font-medium text-[#1E2629] active:bg-[#FAF9F5] min-h-[48px]"
              >
                <Eye className="w-4 h-4 text-[#64737A]" />
                <span>{t.actionViewAccess}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const m = activeMenuMember;
                  setActiveMenuMember(null);
                  onMemberAction(m, 'manage');
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-[13px] font-medium text-[#1E2629] active:bg-[#FAF9F5] min-h-[48px]"
              >
                <Shield className="w-4 h-4 text-[#075D30]" />
                <span>{t.actionManagePermissions}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const m = activeMenuMember;
                  setActiveMenuMember(null);
                  onMemberAction(m, 'revoke');
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-[13px] font-semibold text-[#C23B3B] active:bg-[#FDF2F2] min-h-[48px]"
              >
                <Trash2 className="w-4 h-4 text-[#C23B3B]" />
                <span>{t.actionRevokeAccess}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
