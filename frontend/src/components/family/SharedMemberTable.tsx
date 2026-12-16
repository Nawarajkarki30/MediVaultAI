// frontend/src/components/family/SharedMemberTable.tsx
// MediVault AI — Screen 03: Desktop Semantic Table for People With Access
// Renders semantic table with accessible action menu dropdowns and WCAG compliance.

import React, { useState, useRef, useEffect } from 'react';
import { Folder, Eye, Download, CheckCircle2, MoreVertical, Shield } from 'lucide-react';
import { SharedMember } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SharedMemberTableProps {
  members: SharedMember[];
  onMemberAction: (member: SharedMember, action: 'view' | 'manage' | 'revoke') => void;
  language: DashboardLanguage;
}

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

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Section Header */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-navy-950">{t.peopleWithAccessTitle}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.peopleWithAccessSubtitle}</p>
      </div>

      {/* Semantic Table Wrapper */}
      <div className="overflow-x-auto -mx-5 sm:mx-0">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 tracking-wider">
              <th scope="col" className="py-3 px-4">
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
              <th scope="col" className="py-3 px-4 text-right">
                {t.thActions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/80 text-xs">
            {members.map((member) => {
              const isMenuOpen = openMenuId === member.id;

              return (
                <tr key={member.id} className="hover:bg-slate-50/70 transition-colors group">
                  {/* Member: Avatar + Name + Email */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${member.avatarBg}`}
                        aria-hidden="true"
                      >
                        {member.initials}
                      </div>
                      <div>
                        <div className="font-bold text-navy-950">{member.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{member.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Relationship */}
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200/80">
                      {member.relationship}
                    </span>
                  </td>

                  {/* Shared Documents */}
                  <td className="py-3.5 px-4 text-slate-700">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <Folder className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      <span>
                        {member.sharedDocumentsCount} {t.documentsCountLabel}
                      </span>
                    </div>
                  </td>

                  {/* Permissions */}
                  <td className="py-3.5 px-4 text-slate-700">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                      {member.permissions === 'view_and_download' ? (
                        <>
                          <Download className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
                          <span>{t.permViewAndDownload}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                          <span>{t.permViewOnly}</span>
                        </>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                      <span>{t.memberStatusActive}</span>
                    </span>
                  </td>

                  {/* Actions Menu */}
                  <td className="py-3.5 px-4 text-right relative">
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
                        className="p-2 rounded-xl text-slate-400 hover:text-navy-950 hover:bg-slate-100 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[44px] min-w-[44px] flex items-center justify-center ml-auto"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <div
                          role="menu"
                          aria-orientation="vertical"
                          className="absolute right-0 mt-1 w-48 rounded-2xl bg-white shadow-xl border border-slate-200 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuId(null);
                              onMemberAction(member, 'view');
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-navy-950 flex items-center gap-2 min-h-[40px]"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                            <span>{t.actionViewAccess}</span>
                          </button>

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuId(null);
                              onMemberAction(member, 'manage');
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-navy-950 flex items-center gap-2 min-h-[40px]"
                          >
                            <Shield className="w-3.5 h-3.5 text-slate-400" />
                            <span>{t.actionManagePermissions}</span>
                          </button>

                          <div className="border-t border-slate-100 my-1" />

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuId(null);
                              onMemberAction(member, 'revoke');
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 min-h-[40px] font-medium"
                          >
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
  );
};
