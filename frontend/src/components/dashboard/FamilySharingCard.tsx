import React from 'react';
import { Plus } from 'lucide-react';
import { FamilyMember, DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface FamilySharingCardProps {
  familyMembers: FamilyMember[];
  language: DashboardLanguage;
  onInviteClick: () => void;
  onManageClick: () => void;
}

export const FamilySharingCard: React.FC<FamilySharingCardProps> = ({
  familyMembers,
  language,
  onInviteClick,
  onManageClick,
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  return (
    <section
      aria-label="Family Sharing Section"
      className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 space-y-3 text-left"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[14.5px] font-semibold text-[#1E2629] tracking-tight">
          {t.familySharingTitle}
        </h2>

        <button
          type="button"
          onClick={onManageClick}
          className="text-xs font-medium text-[#075D30] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30 rounded px-1 py-0.5 shrink-0"
        >
          {t.manageLink}
        </button>
      </div>

      <div className="divide-y divide-[#F0F2EE]">
        {familyMembers.map((member) => {
          const relationship = isEn ? member.relationshipEn : member.relationshipNe;
          const isCanView = member.permissionStatus === 'can_view';

          return (
            <div
              key={member.id}
              className="py-2 first:pt-0.5 last:pb-0.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-[#F4F5F1] border border-[#E4E8E2] text-[#2B373C] flex items-center justify-center font-semibold text-[10.5px] shrink-0"
                >
                  {member.initials}
                </div>

                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-[13px] font-semibold text-[#1E2629] truncate">
                    {member.name}
                  </span>
                  <span aria-hidden="true" className="text-[#BCC7C0] text-xs">
                    ·
                  </span>
                  <span className="text-[11.5px] text-[#68777E] shrink-0">{relationship}</span>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium shrink-0 ${
                  isCanView ? 'text-[#075D30]' : 'text-[#8A5A12]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full ${
                    isCanView ? 'bg-[#0B7A41]' : 'bg-[#C9851A]'
                  }`}
                />
                {isCanView ? t.canViewStatus : t.pendingStatus}
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onInviteClick}
        className="w-full inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-xl bg-[#FAF9F5] hover:bg-[#EBF4EE] text-[#1E2629] hover:text-[#075D30] font-medium text-xs border border-[#E3E8E2] hover:border-[#CBE0D2] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>{t.inviteFamilyBtn}</span>
      </button>
    </section>
  );
};
