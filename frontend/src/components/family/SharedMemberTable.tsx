// frontend/src/components/family/SharedMemberTable.tsx
// MediVault AI — Desktop Double-Bezel People With Access Sheet

import React, { useState, useRef, useEffect } from 'react';
import { Eye, Download, MoreHorizontal, Shield, Trash2 } from 'lucide-react';
import { SharedMember } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { localizeFamilyName, localizeRelationship } from '../../lib/familyLocalization';

interface SharedMemberTableProps {
  members: SharedMember[];
  onMemberAction: (member: SharedMember, action: 'view' | 'manage' | 'revoke') => void;
  language: DashboardLanguage;
}

const AVATAR_TONES = [
  'bg-[#EEF5F0] text-[#075D30] border-[#D8E7DD]',
  'bg-[#F3F2EC] text-[#3B4A50] border-[#E0E2DA]',
  'bg-[#EAF3EE] text-[#075D30] border-[#D3E4DA]',
];

export const SharedMemberTable: React.FC<SharedMemberTableProps> = ({
  members,
  onMemberAction,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };

    if (openMenuId) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('mousedown', handleOutsideClick);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [openMenuId]);

  const activeCountLabel =
    language === 'ne' ? `${members.length} सक्रिय` : `${members.length} active`;

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] overflow-visible">
        {/* Sheet Header */}
        <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[#EEF1EC] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] sm:text-base font-bold text-[#1E2629] tracking-tight">
              {t.peopleWithAccessTitle}
            </h2>
            <p className="text-xs text-[#64737A] mt-0.5">{t.peopleWithAccessSubtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF5F0] text-[#075D30] text-[11px] font-semibold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#078353]" aria-hidden="true" />
            {activeCountLabel}
          </span>
        </div>

        {/* Semantic Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#EEF1EC] text-[11px] font-semibold text-[#64737A] uppercase tracking-wider">
                <th scope="col" className="py-3 pl-6 pr-4">
                  {t.thMember}
                </th>
                <th scope="col" className="py-3 px-4">
                  {t.thRelationship}
                </th>
                <th scope="col" className="py-3 px-4">
                  {t.thSharedDocuments}
                </th>
                <th scope="col" className="py-3 px-4">
                  {t.thPermissions}
                </th>
                <th scope="col" className="py-3 px-4">
                  {t.thStatus}
                </th>
                <th scope="col" className="py-3 pl-4 pr-6 text-right">
                  {t.thActions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EC] text-xs">
              {members.map((member, index) => {
                const isMenuOpen = openMenuId === member.id;
                const tone = AVATAR_TONES[index % AVATAR_TONES.length];

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-[#FAF9F5]/80 transition-colors"
                  >
                    {/* Member */}
                    <td className="py-3 pl-6 pr-4">
                      <button
                        type="button"
                        onClick={() => onMemberAction(member, 'view')}
                        className="flex items-center gap-3 text-left group cursor-pointer focus:outline-hidden"
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs border shrink-0 ${tone}`}
                          aria-hidden="true"
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-[13px] text-[#1E2629] group-hover:text-[#075D30] transition-colors">
                            {localizeFamilyName(member.name, language)}
                          </div>
                          <div className="text-[11px] text-[#64737A]">{member.email}</div>
                        </div>
                      </button>
                    </td>

                    {/* Relationship */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F4F5F0] text-[#4C5A61] border border-[#E5E9E4]">
                        {localizeRelationship(member.relationship, language)}
                      </span>
                    </td>

                    {/* Shared Documents */}
                    <td className="py-3 px-4 text-[#1E2629] font-medium tabular-nums">
                      {member.sharedDocumentsCount} {t.documentsCountLabel}
                    </td>

                    {/* Permissions */}
                    <td className="py-3 px-4 text-[#4C5A61]">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                        {member.permissions === 'view_and_download' ? (
                          <>
                            <Download className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                            <span>{t.permViewAndDownload}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-[#64737A]" aria-hidden="true" />
                            <span>{t.permViewOnly}</span>
                          </>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF5F0] text-[#075D30]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#078353]" aria-hidden="true" />
                        <span>{t.memberStatusActive}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 pl-4 pr-6 text-right relative">
                      <div
                        className="relative inline-block text-left"
                        ref={isMenuOpen ? menuRef : null}
                      >
                        <button
                          type="button"
                          aria-label={`Actions for ${member.name}`}
                          aria-expanded={isMenuOpen}
                          aria-haspopup="true"
                          onClick={() => setOpenMenuId(isMenuOpen ? null : member.id)}
                          className="p-2 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#F3F5F1] transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35 min-h-[40px] min-w-[40px] flex items-center justify-center ml-auto cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div
                            role="menu"
                            aria-orientation="vertical"
                            className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white shadow-lg border border-[#E0E5DF] py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                onMemberAction(member, 'view');
                              }}
                              className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1E2629] hover:bg-[#FAF9F5] flex items-center gap-2.5 min-h-[38px] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#64737A]" />
                              <span>{t.actionViewAccess}</span>
                            </button>

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                onMemberAction(member, 'manage');
                              }}
                              className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#1E2629] hover:bg-[#FAF9F5] flex items-center gap-2.5 min-h-[38px] cursor-pointer"
                            >
                              <Shield className="w-3.5 h-3.5 text-[#075D30]" />
                              <span>{t.actionManagePermissions}</span>
                            </button>

                            <div className="border-t border-[#EEF1EC] my-1" />

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                onMemberAction(member, 'revoke');
                              }}
                              className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#C23B3B] hover:bg-[#FDF2F2] flex items-center gap-2.5 min-h-[38px] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-[#C23B3B]" />
                              <span>{t.actionRevokeAccess}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
