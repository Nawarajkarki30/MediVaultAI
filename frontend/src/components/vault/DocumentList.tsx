import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  ScanLine,
  ClipboardList,
  Stethoscope,
  FileCheck2,
  MoreHorizontal,
  ChevronRight,
} from 'lucide-react';
import {
  VaultDocument,
  VaultCategory,
  VaultProcessingStatus,
  VaultSortOption,
} from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface DocumentListProps {
  documents: VaultDocument[];
  language: DashboardLanguage;
  sortBy?: VaultSortOption;
  onOpenActionMenu: (doc: VaultDocument) => void;
}

interface DocumentMonthGroup {
  key: string;
  label: string;
  items: VaultDocument[];
}

const NE_VAULT_TITLES: Record<string, string> = {
  'Blood Test Report': 'रगत परीक्षण रिपोर्ट',
  'Chest X-Ray': 'छातीको एक्स-रे',
  Prescription: 'औषधि पुर्जा',
  'General Health Checkup': 'सामान्य स्वास्थ्य जाँच',
  'MRI Brain Scan': 'मस्तिष्कको MRI स्क्यान',
  'Discharge Summary': 'डिस्चार्ज सारांश',
  'Consultation Note': 'डाक्टरको परामर्श नोट',
  'Vaccination Record': 'खोपको विवरण',
  'Lipid Profile Follow-up': 'कोलेस्ट्रोल फलो-अप जाँच',
  'Pediatric Dental Slip': 'दाँत परीक्षण पुर्जा',
  'Surgical Discharge Form': 'शल्यक्रिया डिस्चार्ज फारम',
  'Thyroid Function Panel': 'थाइराइड परीक्षण रिपोर्ट',
};

export const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  language,
  sortBy = 'newest',
  onOpenActionMenu,
}) => {
  const navigate = useNavigate();
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const getCategoryIcon = (category: VaultCategory) => {
    switch (category) {
      case 'imaging-reports':
        return ScanLine;
      case 'prescriptions':
        return ClipboardList;
      case 'consultation-notes':
        return Stethoscope;
      case 'discharge-summaries':
        return FileCheck2;
      default:
        return FileText;
    }
  };

  // Group chronologically into calm human time-buckets so everyday users never face a 12-row spreadsheet wall
  const groups = useMemo<DocumentMonthGroup[]>(() => {
    if (sortBy === 'name-asc') {
      return [
        {
          key: 'alphabetical',
          label: isEn ? 'Alphabetical (A – Z)' : 'वर्णानुक्रम अनुसार',
          items: documents,
        },
      ];
    }

    const buckets = new Map<string, DocumentMonthGroup>();

    documents.forEach((doc) => {
      const [yearStr, monthStr] = (doc.documentDate || '').split('-');
      const year = Number(yearStr) || 2026;
      const month = Number(monthStr) || 1;

      let key = `${year}-${String(month).padStart(2, '0')}`;
      let label = '';

      if (year === 2026 && month === 10) {
        label = isEn ? 'October 2026' : 'अक्टोबर २०२६';
      } else if (year === 2026 && month === 9) {
        label = isEn ? 'September 2026' : 'सेप्टेम्बर २०२६';
      } else if (year === 2026 && month < 9 && sortBy !== 'oldest') {
        key = '2026-earlier';
        label = isEn ? 'Earlier in 2026' : '२०२६ को सुरुमा';
      } else {
        const dt = new Date(year, Math.max(0, month - 1), 1);
        label = dt.toLocaleDateString(isEn ? 'en-US' : 'ne-NP', {
          month: 'long',
          year: 'numeric',
        });
      }

      const existing = buckets.get(key);
      if (existing) {
        existing.items.push(doc);
      } else {
        buckets.set(key, { key, label, items: [doc] });
      }
    });

    return Array.from(buckets.values());
  }, [documents, sortBy, isEn]);

  const renderDesktopStatus = (status: VaultProcessingStatus) => {
    switch (status) {
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24322B] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#077A45] shrink-0" aria-hidden="true" />
            <span>{t.statusReviewed}</span>
          </span>
        );
      case 'pending-review':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#855410] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9851A] shrink-0" aria-hidden="true" />
            <span>{t.statusPendingReview}</span>
          </span>
        );
      case 'uploaded':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B72] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8D9BA2] shrink-0" aria-hidden="true" />
            <span>{t.statusUploaded}</span>
          </span>
        );
      case 'not-available':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#76848B] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BAC4C9] shrink-0" aria-hidden="true" />
            <span>{t.statusNotAvailable}</span>
          </span>
        );
    }
  };

  return (
    /* Signature Login & v8 Dashboard Double-Bezel Stationery Frame */
    <div className="rounded-[22px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5">
      <div className="bg-white rounded-[17px] border border-[#E6ECE7] overflow-hidden shadow-[0_1px_2px_rgba(14,38,24,0.03)]">
        {/* Desktop Column Header Bar */}
        <div className="hidden md:grid md:grid-cols-[minmax(0,2.3fr)_minmax(0,1.15fr)_116px_148px_86px_40px] items-center gap-3 border-b border-[#EEF1ED] bg-[#FAFBF9] px-5 py-2.5 text-[11.5px] font-medium text-[#6C7A80]">
          <span>{t.thDocumentName}</span>
          <span>{t.thCategory}</span>
          <span>{t.documentDate}</span>
          <span>{t.thStatus}</span>
          <span className="text-right">{t.fileType}</span>
          <span className="sr-only">{t.thAction}</span>
        </div>

        {/* Time-Grouped Document Sections */}
        <div className="divide-y divide-[#EEF1ED]">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.label}>
              {/* Calm Matte Month Group Divider */}
              <div className="px-4 sm:px-5 py-1.5 bg-[#F7F8F5] border-b border-[#EEF1ED] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#5C6B72] tracking-wide">
                  {group.label}
                </span>
                <span className="text-[11px] text-[#8B989F] tabular-nums">
                  {group.items.length}{' '}
                  {isEn
                    ? group.items.length === 1
                      ? 'record'
                      : 'records'
                    : 'कागजात'}
                </span>
              </div>

              <div role="list" className="divide-y divide-[#F1F3EF]">
                {group.items.map((doc) => {
                  const categoryLabel = isEn ? doc.categoryLabelEn : doc.categoryLabelNe;
                  const displayTitle = isEn ? doc.title : NE_VAULT_TITLES[doc.title] || doc.title;
                  const RowIcon = getCategoryIcon(doc.category);
                  const shortDate = doc.documentDateDisplay.replace(/,\s*\d{4}$/, '');
                  const needsCheck = doc.status === 'pending-review';

                  return (
                    <div
                      key={doc.id}
                      role="listitem"
                      onClick={() => navigate(`/patient/vault/${doc.id}`)}
                      className="group flex items-center justify-between md:grid md:grid-cols-[minmax(0,2.3fr)_minmax(0,1.15fr)_116px_148px_86px_40px] gap-2.5 sm:gap-3 px-3.5 sm:px-5 py-3 hover:bg-[#FAFBF9] transition-colors cursor-pointer min-h-[60px]"
                    >
                      {/* Primary Human Identity ( strictly 2 lines on mobile — zero file-size noise! ) */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          aria-hidden="true"
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F5F7F4] border border-[#E6EAE4] flex items-center justify-center text-[#075D30] shrink-0"
                        >
                          <RowIcon className="w-4 h-4 stroke-[1.75]" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/patient/vault/${doc.id}`);
                              }}
                              className="font-semibold text-[13.5px] text-[#1E2629] truncate text-left group-hover:text-[#075D30] transition-colors focus:outline-none focus-visible:underline"
                            >
                              {displayTitle}
                            </button>
                            {needsCheck && (
                              <span className="md:hidden px-1.5 py-0.5 rounded-md bg-[#FAF3E3] text-[#8A5A12] text-[10px] font-semibold shrink-0 whitespace-nowrap">
                                {isEn ? 'Review' : 'जाँच'}
                              </span>
                            )}
                          </div>

                          {/* Line 2: Clinic · Short Date (Mobile) / Clinic only (Desktop) */}
                          <p className="text-[11.5px] sm:text-xs text-[#64737A] mt-0.5 truncate tabular-nums">
                            <span>{doc.facility}</span>
                            <span className="md:hidden">
                              <span aria-hidden="true" className="mx-1 text-[#BCC7C0]">
                                ·
                              </span>
                              <span>{shortDate}</span>
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Desktop Category */}
                      <div className="hidden md:block text-xs text-[#53616A] truncate">
                        {categoryLabel}
                      </div>

                      {/* Desktop Date */}
                      <div className="hidden md:block text-xs text-[#53616A] tabular-nums whitespace-nowrap">
                        {doc.documentDateDisplay}
                      </div>

                      {/* Desktop Status */}
                      <div className="hidden md:block">{renderDesktopStatus(doc.status)}</div>

                      {/* Desktop Quiet Format */}
                      <div className="hidden md:block text-xs text-[#75848B] font-mono text-right whitespace-nowrap">
                        {doc.fileType}
                      </div>

                      {/* Trailing Options Menu Inside · Far-Edge Mobile Chevron */}
                      <div className="flex items-center justify-end gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenActionMenu(doc);
                          }}
                          aria-label={`Options for ${doc.title}`}
                          className="p-1.5 rounded-lg text-[#88969D] hover:text-[#1E2629] hover:bg-[#EFF2EE] transition-colors min-h-[34px] min-w-[34px] inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        <ChevronRight
                          className="w-4 h-4 text-[#A4B1AA] md:hidden"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
