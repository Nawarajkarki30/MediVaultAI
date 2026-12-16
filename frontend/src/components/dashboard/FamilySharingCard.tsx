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
      className="bg-white rounded-[20px] border border-[#E7EDE9] shadow-landing-card p-5 sm:p-6 space-y-3 text-left"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-bold text-[#252D31]">{t.familySharingTitle}</h2>

        <button
          type="button"
          onClick={onManageClick}
          className="text-xs font-semibold text-[#075D30] hover:bg-[#EFF7F1] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 rounded-full px-3 py-1 shrink-0"
        >
          {t.manageLink}
        </button>
      </div>

      {/* Compact Family Access Rows */}
      <div className="divide-y divide-[#EEF3EF]">
        {familyMembers.map((member) => {
          const relationship = isEn ? member.relationshipEn : member.relationshipNe;
          const isCanView = member.permissionStatus === 'can_view';

          return (
            <div
              key={member.id}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  aria-hidden="true"
                  className="w-8 h-8 rounded-full bg-[#EFF7F1] border border-[#DFEFE3] text-[#075D30] flex items-center justify-center font-semibold text-[11px] shrink-0"
                >
                  {member.initials}
                </div>

                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-[13.5px] font-semibold text-[#252D31] truncate">
                    {member.name}
                  </span>
                  <span aria-hidden="true" className="text-[#B8C6BD] text-xs">
                    &middot;
                  </span>
                  <span className="text-xs text-[#64737B] shrink-0">{relationship}</span>
                </div>
              </div>

              <span
                className={`text-[11.5px] font-medium shrink-0 ${
                  isCanView ? 'text-[#076839]' : 'text-[#8B6A2B]'
                }`}
              >
                {isCanView ? t.canViewStatus : t.pendingStatus}
              </span>
            </div>
          );
        })}
      </div>

      {/* Pill Invite Action */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onInviteClick}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-full bg-white hover:bg-[#F3F8F5] text-[#075D30] font-semibold text-xs border border-[#CFE3D6] hover:border-[#B4D3BF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.inviteFamilyBtn}</span>
        </button>
      </div>
    </section>
  );
};
