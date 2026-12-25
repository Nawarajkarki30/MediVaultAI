// frontend/src/pages/admin/AdminDashboardPage.tsx
// MediVault AI — Zero-PHI Trust & Safety Admin Panel (Role.ADMIN)
// Companion Citizenship/OPCR Verification Queue, Severity-Triaged Safety Incidents & SHA-256 Audit Feed.

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  MapPin,
  Search,
  Lock,
  Loader2,
  AlertCircle,
  Ban,
  RotateCcw,
  FileCheck2,
  PhoneCall,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { useAuth } from '../../contexts/AuthContext';
import { AdminLayout, AdminPortalTab } from '../../components/admin/AdminLayout';
import {
  adminApi,
  AdminCompanionRecord,
  AdminSafetyIncidentRecord,
  AdminAuditEventRecord,
  AdminPlatformOverview,
  AdminCompanionStatus,
} from '../../services/admin.api';

const LANG_KEY = 'medivault_dashboard_lang';

const SAMPLE_OVERVIEW: AdminPlatformOverview = {
  pendingCompanions: 2,
  verifiedCompanions: 6,
  suspendedCompanions: 1,
  openIncidents: 2,
  criticalIncidents: 1,
  completedVisits: 184,
  totalUsers: 412,
};

const SAMPLE_COMPANIONS: AdminCompanionRecord[] = [
  {
    id: 'comp-pending-kiran',
    badgeCode: 'MV-COMP-108',
    nameEn: 'Kiran Thapa',
    nameNe: 'किरण थापा',
    phoneNumber: '+977 9812-449012',
    citizenshipNumber: '14-01-76-04108',
    opcrReference: 'OPCR-2026-99104',
    optionalCredentialRef: 'Nepal Red Cross Morang #RC-MRG-204',
    gender: 'male',
    initials: 'KT',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    serviceRadiusKm: 3,
    isOnline: false,
    fixedFeeNpr: 450,
    familiarHospitalsEn: ['Koshi Hospital, Biratnagar', 'Nobel Medical College'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    supportSkills: ['opd-registration', 'wheelchair-mobility'],
    completedVisits: 0,
    verificationStatus: 'PENDING',
    nationalIdVerified: false,
    backgroundCheckedAt: null,
    safetyFlagCount: 0,
    suspensionReason: null,
    bioEn: 'Morang Red Cross volunteer familiar with Koshi Hospital OPD counters and diagnostic blocks.',
    createdAt: '2026-12-23T14:20:00.000Z',
  },
  {
    id: 'comp-pending-anita',
    badgeCode: 'MV-COMP-112',
    nameEn: 'Anita Basnet',
    nameNe: 'अनिता बस्नेत',
    phoneNumber: '+977 9849-712305',
    citizenshipNumber: '27-01-78-06512',
    opcrReference: 'OPCR-2026-99418',
    optionalCredentialRef: 'B.Sc. Nursing Student ID #TU-NS-418',
    gender: 'female',
    initials: 'AB',
    cityEn: 'Kathmandu',
    cityNe: 'काठमाडौं',
    serviceRadiusKm: 3,
    isOnline: false,
    fixedFeeNpr: 500,
    familiarHospitalsEn: ['TUTH Teaching Hospital, Maharajgunj'],
    languagesEn: ['Nepali', 'English'],
    supportSkills: ['opd-registration', 'elder-wait-support', 'lab-xray-escort'],
    completedVisits: 0,
    verificationStatus: 'PENDING',
    nationalIdVerified: false,
    backgroundCheckedAt: null,
    safetyFlagCount: 0,
    suspensionReason: null,
    bioEn: 'Final-year B.Sc. Nursing student supporting elderly mothers at TUTH morning registration lines.',
    createdAt: '2026-12-23T11:05:00.000Z',
  },
  {
    id: 'comp-sita-01',
    badgeCode: 'MV-COMP-042',
    nameEn: 'Sita Gurung',
    nameNe: 'सीता गुरुङ',
    phoneNumber: '+977 9841-224108',
    citizenshipNumber: '27-01-74-04218',
    opcrReference: 'OPCR-2026-88412',
    optionalCredentialRef: null,
    gender: 'female',
    initials: 'SG',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    serviceRadiusKm: 3,
    isOnline: true,
    fixedFeeNpr: 450,
    familiarHospitalsEn: ['Koshi Hospital, Biratnagar', 'TUTH Teaching Hospital'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    supportSkills: ['opd-registration', 'lab-xray-escort', 'wheelchair-mobility'],
    completedVisits: 42,
    verificationStatus: 'VERIFIED',
    nationalIdVerified: true,
    backgroundCheckedAt: '2026-09-15T00:00:00.000Z',
    safetyFlagCount: 0,
    suspensionReason: null,
    bioEn: 'MediVault-verified local companion helping elderly visitors calmly.',
    createdAt: '2026-09-15T00:00:00.000Z',
  },
  {
    id: 'comp-susp-09',
    badgeCode: 'MV-COMP-089',
    nameEn: 'Dipak Rai',
    nameNe: 'दिपक राई',
    phoneNumber: '+977 9803-552819',
    citizenshipNumber: '27-01-72-09981',
    opcrReference: 'OPCR-2026-81209',
    optionalCredentialRef: null,
    gender: 'male',
    initials: 'DR',
    cityEn: 'Kathmandu',
    cityNe: 'काठमाडौं',
    serviceRadiusKm: 5,
    isOnline: false,
    fixedFeeNpr: 500,
    familiarHospitalsEn: ['Bir Hospital, Ratnapark'],
    languagesEn: ['Nepali'],
    supportSkills: ['opd-registration'],
    completedVisits: 3,
    verificationStatus: 'SUSPENDED',
    nationalIdVerified: true,
    backgroundCheckedAt: '2026-10-02T00:00:00.000Z',
    safetyFlagCount: 1,
    suspensionReason: 'Auto-suspended due to THEFT_OR_MISSING_VALUABLES safety report (MV-INC-9F2A11C0).',
    bioEn: 'Hospital navigation assistant around Ratnapark.',
    createdAt: '2026-10-02T00:00:00.000Z',
  },
];

const SAMPLE_INCIDENTS: AdminSafetyIncidentRecord[] = [
  {
    id: '9f2a11c0-88d4-4f88-a111-000000000001',
    referenceId: 'MV-INC-9F2A11C0',
    visitId: 'visit-bir-44',
    companionId: 'comp-susp-09',
    companionName: 'Dipak Rai',
    companionBadgeCode: 'MV-COMP-089',
    companionStatus: 'SUSPENDED',
    hospitalEn: 'Bir Hospital, Ratnapark',
    meetingPoint: 'New Surgical Block Entrance',
    visitDate: '2026-12-22',
    gateVerifiedAt: '2026-12-22T08:12:00.000Z',
    category: 'THEFT_OR_MISSING_VALUABLES',
    severity: 'CRITICAL',
    description:
      'Patient reported missing wallet after hospital exit and companion phone went switched off. SOS triggered.',
    isSosTrigger: true,
    autoSuspendedCompanion: true,
    status: 'OPEN',
    resolvedAt: null,
    createdAt: '2026-12-22T11:40:00.000Z',
  },
  {
    id: '7c4e22b1-44a1-4b22-b222-000000000002',
    referenceId: 'MV-INC-7C4E22B1',
    visitId: 'visit-patan-18',
    companionId: 'comp-sita-01',
    companionName: 'Bikash Shrestha',
    companionBadgeCode: 'MV-COMP-031',
    companionStatus: 'VERIFIED',
    hospitalEn: 'Patan Hospital, Lagankhel',
    meetingPoint: 'Main OPD Courtyard Gate',
    visitDate: '2026-12-21',
    gateVerifiedAt: '2026-12-21T08:25:00.000Z',
    category: 'LATE_OR_NO_SHOW',
    severity: 'MEDIUM',
    description: 'Companion arrived 20 minutes late due to Lagankhel traffic congestion.',
    isSosTrigger: false,
    autoSuspendedCompanion: false,
    status: 'OPEN',
    resolvedAt: null,
    createdAt: '2026-12-21T12:15:00.000Z',
  },
];

const SAMPLE_AUDIT_LOGS: AdminAuditEventRecord[] = [
  {
    id: 'aud-seed-01',
    actorAdminId: 'admin-nawaraj',
    action: 'COMPANION_APPROVED',
    targetType: 'COMPANION_PROFILE',
    targetId: 'comp-sita-01',
    targetLabel: 'Sita Gurung (MV-COMP-042)',
    justification: 'Verified Nepal Citizenship certificate and Nepal Police OPCR #2026-88412.',
    integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    createdAt: '2026-12-20T09:15:00.000Z',
  },
  {
    id: 'aud-seed-02',
    actorAdminId: 'system-auto-safety',
    action: 'COMPANION_SUSPENDED',
    targetType: 'COMPANION_PROFILE',
    targetId: 'comp-susp-09',
    targetLabel: 'Dipak Rai (MV-COMP-089)',
    justification: 'Automatic account freeze triggered by CRITICAL SOS theft report MV-INC-9F2A11C0.',
    integrityHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    createdAt: '2026-12-22T11:40:05.000Z',
  },
];

const CATEGORY_LABELS: Record<string, { en: string; ne: string }> = {
  THEFT_OR_MISSING_VALUABLES: { en: 'Theft / Missing Valuables', ne: 'चोरी / सामान हराएको' },
  WENT_OUT_OF_CONTACT: { en: 'Went Out of Contact', ne: 'सम्पर्कविहीन भएको' },
  PHYSICAL_OR_VERBAL_THREAT: { en: 'Unsafe / Threatening Conduct', ne: 'असुरक्षित वा दुर्व्यवहार' },
  ABANDONED_PATIENT: { en: 'Abandoned Patient', ne: 'बिरामीलाई एक्लै छोडेको' },
  FINANCIAL_FRAUD_OR_COERCION: { en: 'Cash Demand / Fraud', ne: 'नगद ठगी वा जबरजस्ती' },
  UNAUTHORIZED_MEDICAL_ADVICE: { en: 'Unauthorized Medical Advice', ne: 'चिकित्सकीय सल्लाह दिएको' },
  PRIVACY_BOUNDARY_VIOLATION: { en: 'Privacy Boundary Violation', ne: 'गोपनीयता उल्लंघन' },
  LATE_OR_NO_SHOW: { en: 'Late Arrival / No-Show', ne: 'ढिलो आएको वा नआएको' },
};

interface AdminDashboardPageProps {
  isDemo?: boolean;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ isDemo = false }) => {
  const location = useLocation();
  const { user } = useAuth();
  const isPreviewRoute = isDemo || location.pathname.startsWith('/demo');
  const isLiveSession =
    !isPreviewRoute &&
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true';

  const [language, setLanguageState] = useState<DashboardLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    return window.localStorage.getItem(LANG_KEY) === 'ne' ? 'ne' : 'en';
  });

  const setLanguage = (lang: DashboardLanguage) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  };

  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<AdminPortalTab>('verification');
  const [overview, setOverview] = useState<AdminPlatformOverview>(SAMPLE_OVERVIEW);
  const [companions, setCompanions] = useState<AdminCompanionRecord[]>(SAMPLE_COMPANIONS);
  const [incidents, setIncidents] = useState<AdminSafetyIncidentRecord[]>(SAMPLE_INCIDENTS);
  const [auditLogs, setAuditLogs] = useState<AdminAuditEventRecord[]>(SAMPLE_AUDIT_LOGS);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Tab 1: Verification Queue filters & selected applicant
  const [statusFilter, setStatusFilter] = useState<'ALL' | AdminCompanionStatus>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompanionId, setSelectedCompanionId] = useState<string>(SAMPLE_COMPANIONS[0].id);
  const [citizenshipChecked, setCitizenshipChecked] = useState(false);
  const [opcrChecked, setOpcrChecked] = useState(false);
  const [verifyNote, setVerifyNote] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isSubmittingVerify, setIsSubmittingVerify] = useState(false);

  // Tab 2: Safety Incidents adjudication
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(SAMPLE_INCIDENTS[0].id);
  const [resolutionNote, setResolutionNote] = useState('');
  const [reinstateOnDismiss, setReinstateOnDismiss] = useState(false);
  const [incidentError, setIncidentError] = useState<string | null>(null);
  const [isSubmittingIncident, setIsSubmittingIncident] = useState(false);

  // Tab 3: Audit search
  const [auditSearch, setAuditSearch] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3500);
  }, []);

  // Hydrate live PostgreSQL Admin APIs when signed in as Role.ADMIN
  useEffect(() => {
    if (!isLiveSession) return;
    let cancelled = false;
    setIsLoadingLive(true);

    Promise.all([
      adminApi.getOverview(),
      adminApi.listCompanions({ status: 'ALL' }),
      adminApi.listSafetyIncidents('ALL'),
      adminApi.listAuditLogs(50),
    ])
      .then(([ovRes, compRes, incRes, audRes]) => {
        if (cancelled) return;
        setOverview(ovRes.overview);
        setCompanions(compRes.companions);
        setIncidents(incRes.incidents);
        setAuditLogs(audRes.events);
        if (compRes.companions.length > 0) {
          const firstPending = compRes.companions.find((c) => c.verificationStatus === 'PENDING');
          setSelectedCompanionId((firstPending || compRes.companions[0]).id);
        }
        if (incRes.incidents.length > 0) {
          setSelectedIncidentId(incRes.incidents[0].id);
        }
      })
      .catch(() => {
        // Keep clean local preview if backend offline
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isLiveSession]);

  const filteredCompanions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companions.filter((c) => {
      const matchesStatus = statusFilter === 'ALL' || c.verificationStatus === statusFilter;
      const matchesQuery =
        !q ||
        c.nameEn.toLowerCase().includes(q) ||
        c.badgeCode.toLowerCase().includes(q) ||
        c.cityEn.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [companions, statusFilter, searchQuery]);

  const selectedCompanion =
    companions.find((c) => c.id === selectedCompanionId) || filteredCompanions[0] || null;

  const selectedIncident =
    incidents.find((i) => i.id === selectedIncidentId) || incidents[0] || null;

  const pendingCount = companions.filter((c) => c.verificationStatus === 'PENDING').length;
  const openIncidentsCount = incidents.filter(
    (i) => i.status === 'OPEN' || i.status === 'UNDER_REVIEW'
  ).length;

  const selectCompanionForReview = (comp: AdminCompanionRecord) => {
    setSelectedCompanionId(comp.id);
    setCitizenshipChecked(comp.nationalIdVerified);
    setOpcrChecked(Boolean(comp.backgroundCheckedAt));
    setVerifyNote('');
    setVerifyError(null);
  };

  const handleCompanionDecision = async (decision: 'APPROVE' | 'SUSPEND') => {
    if (!selectedCompanion) return;
    setVerifyError(null);

    if (decision === 'APPROVE' && (!citizenshipChecked || !opcrChecked)) {
      setVerifyError(
        isEn
          ? 'Confirm both Nepal Citizenship ID and Nepal Police OPCR clearance before approving.'
          : 'स्वीकृत गर्नुअघि नागरिकता र नेपाल प्रहरी OPCR दुवै रुजु गर्नुहोस्।'
      );
      return;
    }

    const note =
      verifyNote.trim() ||
      (decision === 'APPROVE'
        ? 'Verified Nepal Citizenship ID and Nepal Police OPCR clearance.'
        : '');

    if (note.length < 6) {
      setVerifyError(
        isEn
          ? 'Please enter a written audit reason (at least 6 characters).'
          : 'कृपया लिखित कारण लेख्नुहोस् (कम्तीमा ६ अक्षर)।'
      );
      return;
    }

    setIsSubmittingVerify(true);
    try {
      if (isLiveSession) {
        const res = await adminApi.verifyOrSuspendCompanion(selectedCompanion.id, {
          decision,
          citizenshipVerified: citizenshipChecked,
          opcrCleared: opcrChecked,
          justification: note,
        });
        setCompanions((prev) =>
          prev.map((c) =>
            c.id === selectedCompanion.id
              ? {
                  ...c,
                  verificationStatus: res.companion.verificationStatus,
                  nationalIdVerified: decision === 'APPROVE' ? true : c.nationalIdVerified,
                  backgroundCheckedAt:
                    decision === 'APPROVE' ? new Date().toISOString() : c.backgroundCheckedAt,
                  suspensionReason: res.companion.suspensionReason,
                  isOnline: decision === 'SUSPEND' ? false : c.isOnline,
                }
              : c
          )
        );
        setAuditLogs((prev) => [res.auditEvent, ...prev]);
      } else {
        const nextStatus: AdminCompanionStatus = decision === 'APPROVE' ? 'VERIFIED' : 'SUSPENDED';
        setCompanions((prev) =>
          prev.map((c) =>
            c.id === selectedCompanion.id
              ? {
                  ...c,
                  verificationStatus: nextStatus,
                  nationalIdVerified: decision === 'APPROVE' ? true : c.nationalIdVerified,
                  backgroundCheckedAt:
                    decision === 'APPROVE' ? new Date().toISOString() : c.backgroundCheckedAt,
                  suspensionReason: decision === 'SUSPEND' ? note : null,
                  isOnline: decision === 'SUSPEND' ? false : c.isOnline,
                }
              : c
          )
        );
        const newAudit: AdminAuditEventRecord = {
          id: `aud-${Date.now()}`,
          actorAdminId: user?.id || 'admin-officer',
          action: decision === 'APPROVE' ? 'COMPANION_APPROVED' : 'COMPANION_SUSPENDED',
          targetType: 'COMPANION_PROFILE',
          targetId: selectedCompanion.id,
          targetLabel: `${selectedCompanion.nameEn} (${selectedCompanion.badgeCode})`,
          justification: note,
          integrityHash: `sha256-${Date.now().toString(16)}a84c91f2e0b4412c9d7e`,
          createdAt: new Date().toISOString(),
        };
        setAuditLogs((prev) => [newAudit, ...prev]);
      }

      setVerifyNote('');
      showToast(
        decision === 'APPROVE'
          ? isEn
            ? `${selectedCompanion.nameEn} verified and unlocked for 3 km requests.`
            : `${selectedCompanion.nameNe} प्रमाणित भई ३ किमी सेवाका लागि सक्रिय गरियो।`
          : isEn
            ? `${selectedCompanion.nameEn} suspended and logged to Audit Trail.`
            : `${selectedCompanion.nameNe} निलम्बन गरी अडिट अभिलेखमा सुरक्षित गरियो।`
      );
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Unable to save decision.');
    } finally {
      setIsSubmittingVerify(false);
    }
  };

  const handleResolveIncident = async (
    nextStatus: 'UNDER_REVIEW' | 'RESOLVED_BAN' | 'RESOLVED_DISMISSED'
  ) => {
    if (!selectedIncident) return;
    setIncidentError(null);

    if (resolutionNote.trim().length < 8) {
      setIncidentError(
        isEn
          ? 'Enter a written resolution justification (at least 8 characters) for the audit log.'
          : 'अडिट अभिलेखका लागि कम्तीमा ८ अक्षरको लिखित निर्णय लेख्नुहोस्।'
      );
      return;
    }

    setIsSubmittingIncident(true);
    try {
      if (isLiveSession) {
        const res = await adminApi.resolveSafetyIncident(selectedIncident.id, {
          status: nextStatus,
          resolutionNote: resolutionNote.trim(),
          reinstateCompanion: nextStatus === 'RESOLVED_DISMISSED' ? reinstateOnDismiss : false,
        });
        setIncidents((prev) =>
          prev.map((inc) =>
            inc.id === selectedIncident.id
              ? { ...inc, status: res.incident.status, resolvedAt: res.incident.resolvedAt }
              : inc
          )
        );
        setAuditLogs((prev) => [res.auditEvent, ...prev]);
      } else {
        setIncidents((prev) =>
          prev.map((inc) =>
            inc.id === selectedIncident.id
              ? {
                  ...inc,
                  status: nextStatus,
                  resolvedAt: nextStatus === 'UNDER_REVIEW' ? null : new Date().toISOString(),
                }
              : inc
          )
        );
        if (selectedIncident.companionId) {
          if (nextStatus === 'RESOLVED_BAN') {
            setCompanions((prev) =>
              prev.map((c) =>
                c.id === selectedIncident.companionId
                  ? { ...c, verificationStatus: 'SUSPENDED', isOnline: false }
                  : c
              )
            );
          } else if (nextStatus === 'RESOLVED_DISMISSED' && reinstateOnDismiss) {
            setCompanions((prev) =>
              prev.map((c) =>
                c.id === selectedIncident.companionId
                  ? { ...c, verificationStatus: 'VERIFIED', suspensionReason: null }
                  : c
              )
            );
          }
        }
        setAuditLogs((prev) => [
          {
            id: `aud-inc-${Date.now()}`,
            actorAdminId: user?.id || 'admin-officer',
            action: `INCIDENT_${nextStatus}`,
            targetType: 'SAFETY_INCIDENT',
            targetId: selectedIncident.id,
            targetLabel: `${selectedIncident.referenceId} (${selectedIncident.companionBadgeCode || 'Unassigned'})`,
            justification: resolutionNote.trim(),
            integrityHash: `sha256-${Date.now().toString(16)}f49c82a109e33d7b`,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      setResolutionNote('');
      setReinstateOnDismiss(false);
      showToast(
        isEn
          ? `Incident ${selectedIncident.referenceId} updated and sealed in Audit Log.`
          : `उजुरी ${selectedIncident.referenceId} अद्यावधिक भई अडिट अभिलेखमा सुरक्षित गरियो।`
      );
    } catch (err) {
      setIncidentError(err instanceof Error ? err.message : 'Unable to update incident.');
    } finally {
      setIsSubmittingIncident(false);
    }
  };

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (ev) =>
        ev.action.toLowerCase().includes(q) ||
        ev.targetLabel.toLowerCase().includes(q) ||
        ev.justification.toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      language={language}
      onLanguageChange={setLanguage}
      adminName={user?.fullName || 'Nawaraj Admin'}
      pendingCount={pendingCount}
      openIncidentsCount={openIncidentsCount}
    >
      {isLoadingLive && (
        <div className="p-3.5 rounded-2xl bg-white border border-[#E5E9E4] flex items-center gap-2 text-xs text-[#64737A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#075D30]" />
          <span>{isEn ? 'Syncing Trust & Safety queue...' : 'सुरक्षा तथा प्रमाणीकरण सूची लोड हुँदैछ...'}</span>
        </div>
      )}

      {/* TAB 1: COMPANION VERIFICATION QUEUE */}
      {activeTab === 'verification' && (
        <div className="space-y-4">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1 border-b border-[#E6EAE4]">
            <div>
              <h1 className="text-[20px] sm:text-[23px] font-bold text-[#1E2629] tracking-tight">
                {isEn ? 'Companion Verification Queue' : 'सहयोगी प्रमाणीकरण सूची'}
              </h1>
              <p className="text-xs text-[#64737A] mt-0.5">
                {isEn
                  ? 'Verify Nepal Citizenship ID and Nepal Police OPCR clearance before unlocking live 3 km dispatch.'
                  : '३ किमी प्रत्यक्ष सेवा खोल्नुअघि नागरिकता र नेपाल प्रहरी OPCR प्रमाणपत्र रुजु गर्नुहोस्।'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs tabular-nums">
              <span className="px-2.5 py-1 rounded-full bg-[#FDF8EC] border border-[#EFE0BC] text-[#9A600C] font-semibold">
                {pendingCount} {isEn ? 'Pending' : 'बाँकी'}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#EBF4EE] border border-[#CFE3D6] text-[#075D30] font-semibold">
                {companions.filter((c) => c.verificationStatus === 'VERIFIED').length}{' '}
                {isEn ? 'Verified' : 'प्रमाणित'}
              </span>
            </div>
          </header>

          {/* Status Chips + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(['PENDING', 'VERIFIED', 'SUSPENDED', 'ALL'] as const).map((st) => {
                const active = statusFilter === st;
                const label =
                  st === 'PENDING'
                    ? isEn ? 'Pending' : 'बाँकी'
                    : st === 'VERIFIED'
                      ? isEn ? 'Verified' : 'प्रमाणित'
                      : st === 'SUSPENDED'
                        ? isEn ? 'Suspended' : 'निलम्बित'
                        : isEn ? 'All' : 'सबै';
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 h-8 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#075D30] text-white font-semibold'
                        : 'bg-white border border-[#E0E5DF] text-[#526066] hover:bg-[#F3F6F3]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#7B8990] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search name, badge, or city...' : 'नाम, ब्याज वा शहर खोज्नुहोस्...'}
                className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-[#DCE2DC] text-xs text-[#1E2629] focus:outline-none focus:border-[#075D30]"
              />
            </div>
          </div>

          {/* Split-Pane Master-Detail Verification Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Queue List */}
            <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9E4] divide-y divide-[#EEF1EC] overflow-hidden">
              {filteredCompanions.length === 0 ? (
                <div className="p-7 text-center text-xs text-[#64737A]">
                  {isEn ? 'No companion profiles match this filter.' : 'यो छनोटमा कुनै सहयोगी भेटिएनन्।'}
                </div>
              ) : (
                filteredCompanions.map((comp) => {
                  const isSelected = selectedCompanion?.id === comp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => selectCompanionForReview(comp)}
                      className={`w-full p-4 text-left flex items-start justify-between gap-3 transition-colors ${
                        isSelected ? 'bg-[#F3FAF5]' : 'hover:bg-[#FAF9F5]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] text-[#075D30] font-bold text-xs flex items-center justify-center shrink-0">
                          {comp.initials}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[13.5px] font-semibold text-[#1E2629] truncate">
                            {isEn ? comp.nameEn : comp.nameNe}
                          </p>
                          <p className="text-[11px] text-[#64737A] tabular-nums truncate">
                            {comp.badgeCode} · {isEn ? comp.cityEn : comp.cityNe} ({comp.serviceRadiusKm} km)
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          comp.verificationStatus === 'VERIFIED'
                            ? 'bg-[#EBF4EE] text-[#075D30]'
                            : comp.verificationStatus === 'SUSPENDED'
                              ? 'bg-[#FDF2F2] text-[#A83232]'
                              : 'bg-[#FDF8EC] text-[#9A600C]'
                        }`}
                      >
                        {comp.verificationStatus}
                      </span>
                    </button>
                  );
                })
              )}
            </section>

            {/* Right Detail Inspection & Checklist-Gated Action Card (Signature Double-Bezel) */}
            <section className="lg:col-span-7 p-1.5 rounded-[22px] bg-[#EFEFE9] border border-[#E0E5DF]">
              {selectedCompanion ? (
                <div className="bg-white rounded-[16px] border border-[#E5E9E4] p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#EEF1EC]">
                    <div>
                      <h2 className="text-[17px] font-bold text-[#1E2629]">
                        {isEn ? selectedCompanion.nameEn : selectedCompanion.nameNe}
                      </h2>
                      <p className="text-xs text-[#526066] mt-0.5 flex items-center gap-1.5 tabular-nums">
                        <MapPin className="w-3.5 h-3.5 text-[#075D30]" />
                        <span>
                          {selectedCompanion.badgeCode} ·{' '}
                          {isEn ? selectedCompanion.cityEn : selectedCompanion.cityNe} ·{' '}
                          {selectedCompanion.serviceRadiusKm} km · Rs. {selectedCompanion.fixedFeeNpr}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        selectedCompanion.verificationStatus === 'VERIFIED'
                          ? 'bg-[#EBF4EE] text-[#075D30]'
                          : selectedCompanion.verificationStatus === 'SUSPENDED'
                            ? 'bg-[#FDF2F2] text-[#A83232]'
                            : 'bg-[#FDF8EC] text-[#9A600C]'
                      }`}
                    >
                      {selectedCompanion.verificationStatus}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-[#354349]">
                    <p className="leading-relaxed">{selectedCompanion.bioEn}</p>
                    <p className="text-[#526066]">
                      <strong className="text-[#1E2629]">
                        {isEn ? 'Familiar hospitals:' : 'परिचित अस्पताल:'}
                      </strong>{' '}
                      {selectedCompanion.familiarHospitalsEn.join(' · ')}
                    </p>
                    <p className="text-[#526066]">
                      <strong className="text-[#1E2629]">
                        {isEn ? 'Languages:' : 'भाषाहरू:'}
                      </strong>{' '}
                      {selectedCompanion.languagesEn.join(', ')}
                    </p>
                  </div>

                  {selectedCompanion.suspensionReason && (
                    <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-xs text-[#882B2B]">
                      <strong>{isEn ? 'Suspension reason:' : 'निलम्बन कारण:'}</strong>{' '}
                      {selectedCompanion.suspensionReason}
                    </div>
                  )}

                  {/* Submitted Phone, Citizenship & Nepal Police OPCR Details */}
                  <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64737A]">
                        {isEn ? 'Mobile Number' : 'मोबाइल नम्बर'}
                      </p>
                      {selectedCompanion.phoneNumber ? (
                        <a
                          href={`tel:${selectedCompanion.phoneNumber.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#075D30] hover:underline tabular-nums mt-0.5"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>{selectedCompanion.phoneNumber}</span>
                        </a>
                      ) : (
                        <p className="text-[#88969C] mt-0.5">
                          {isEn ? 'Not provided' : 'उपलब्ध छैन'}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64737A]">
                        {isEn ? 'Citizenship No. (नागरिकता)' : 'नागरिकता नम्बर'}
                      </p>
                      <p className="font-semibold text-[#1E2629] tabular-nums mt-0.5">
                        {selectedCompanion.citizenshipNumber || (isEn ? 'Not provided' : 'उपलब्ध छैन')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64737A]">
                        {isEn ? 'Nepal Police OPCR Ref.' : 'नेपाल प्रहरी OPCR नं.'}
                      </p>
                      <p className="font-semibold text-[#1E2629] tabular-nums mt-0.5">
                        {selectedCompanion.opcrReference || (isEn ? 'Not provided' : 'उपलब्ध छैन')}
                      </p>
                    </div>
                    {selectedCompanion.optionalCredentialRef && (
                      <div>
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#64737A]">
                          {isEn ? 'Optional Credential' : 'अतिरिक्त परिचयपत्र'}
                        </p>
                        <p className="font-medium text-[#1E2629] mt-0.5">
                          {selectedCompanion.optionalCredentialRef}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Mandatory 2-Tick MediVault Verification Checklist */}
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64737A]">
                      {isEn ? 'MediVault Verification Checklist' : 'मेडिभल्ट प्रमाणीकरण जाँचसूची'}
                    </p>

                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] cursor-pointer text-xs text-[#1E2629]">
                      <input
                        type="checkbox"
                        checked={citizenshipChecked}
                        onChange={(e) => setCitizenshipChecked(e.target.checked)}
                        className="mt-0.5 rounded accent-[#075D30]"
                      />
                      <span>
                        {isEn
                          ? 'Nepal Citizenship Certificate (नागरिकता) verified by MediVault'
                          : 'राष्ट्रिय नागरिकता प्रमाणपत्र मेडिभल्टद्वारा रुजु गरियो'}
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] cursor-pointer text-xs text-[#1E2629]">
                      <input
                        type="checkbox"
                        checked={opcrChecked}
                        onChange={(e) => setOpcrChecked(e.target.checked)}
                        className="mt-0.5 rounded accent-[#075D30]"
                      />
                      <span>
                        {isEn
                          ? 'Nepal Police Online Clearance Certificate (OPCR) verified'
                          : 'नेपाल प्रहरी अनलाइन चारित्रिक प्रमाणपत्र (OPCR) रुजु गरियो'}
                      </span>
                    </label>
                  </div>

                  {/* Audit Justification Input */}
                  <div className="space-y-1">
                    <label htmlFor="admin-verify-note" className="block text-xs font-semibold text-[#2A3438]">
                      {isEn ? 'Audit note / justification' : 'अडिट टिप्पणी / कारण'}
                    </label>
                    <input
                      id="admin-verify-note"
                      type="text"
                      value={verifyNote}
                      onChange={(e) => setVerifyNote(e.target.value)}
                      placeholder={
                        isEn
                          ? 'e.g. Verified Morang Citizenship & OPCR #2026-99104'
                          : 'जस्तै: नागरिकता र OPCR नं. रुजु गरियो'
                      }
                      className="w-full h-10 px-3 rounded-xl border border-[#D4DDD7] bg-[#FCFDFC] text-xs text-[#1E2629] focus:outline-none focus:border-[#075D30]"
                    />
                  </div>

                  {verifyError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{verifyError}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={isSubmittingVerify || !citizenshipChecked || !opcrChecked}
                      onClick={() => {
                        void handleCompanionDecision('APPROVE');
                      }}
                      className="w-full sm:flex-1 h-11 px-4 rounded-xl bg-[#075D30] hover:bg-[#054A26] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {isEn ? 'Approve & Verify Companion' : 'स्वीकृत र प्रमाणित गर्नुहोस्'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isSubmittingVerify}
                      onClick={() => {
                        void handleCompanionDecision('SUSPEND');
                      }}
                      className="w-full sm:w-auto h-11 px-4 rounded-xl bg-[#FDF2F2] hover:bg-[#F9E2E2] border border-[#EBCACA] text-[#A83232] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Suspend Account' : 'खाता निलम्बन'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-[16px] p-8 text-center text-xs text-[#64737A]">
                  {isEn ? 'Select a companion profile to inspect.' : 'समीक्षाका लागि सहयोगी छान्नुहोस्।'}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: SAFETY & SOS INCIDENTS */}
      {activeTab === 'incidents' && (
        <div className="space-y-4">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1 border-b border-[#E6EAE4]">
            <div>
              <h1 className="text-[20px] sm:text-[23px] font-bold text-[#1E2629] tracking-tight">
                {isEn ? 'Safety & SOS Incidents' : 'सुरक्षा र SOS उजुरीहरू'}
              </h1>
              <p className="text-xs text-[#64737A] mt-0.5">
                {isEn
                  ? 'Critical theft, out-of-contact, and SOS cases auto-freeze the companion immediately.'
                  : 'चोरी, सम्पर्कविहीन वा SOS उजुरीमा सहयोगी खाता स्वतः रोक्का हुन्छ।'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#A83232] tabular-nums">
              {openIncidentsCount} {isEn ? 'open cases' : 'खुला उजुरी'}
            </span>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9E4] divide-y divide-[#EEF1EC] overflow-hidden">
              {incidents.map((inc) => {
                const active = selectedIncident?.id === inc.id;
                const catLabel = CATEGORY_LABELS[inc.category]?.[isEn ? 'en' : 'ne'] || inc.category;
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      setSelectedIncidentId(inc.id);
                      setResolutionNote('');
                      setIncidentError(null);
                    }}
                    className={`w-full p-4 text-left space-y-1.5 transition-colors ${
                      active ? 'bg-[#FDF6F6]' : 'hover:bg-[#FAF9F5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                          inc.severity === 'CRITICAL'
                            ? 'bg-[#A83232] text-white'
                            : inc.severity === 'HIGH'
                              ? 'bg-[#FDF8EC] text-[#9A600C]'
                              : 'bg-[#F1F3F4] text-[#526066]'
                        }`}
                      >
                        {inc.severity}
                      </span>
                      <span className="text-[11px] font-semibold text-[#64737A] tabular-nums">
                        {inc.referenceId}
                      </span>
                    </div>
                    <p className="text-[13.5px] font-semibold text-[#1E2629]">{catLabel}</p>
                    <p className="text-xs text-[#526066] truncate">
                      {inc.companionName} ({inc.companionBadgeCode || 'Unassigned'}) · {inc.hospitalEn}
                    </p>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-medium text-[#64737A]">{inc.status}</span>
                      {inc.autoSuspendedCompanion && (
                        <span className="text-[#A83232] font-semibold">· Auto-Suspended</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </section>

            <section className="lg:col-span-7 p-1.5 rounded-[22px] bg-[#EFEFE9] border border-[#E0E5DF]">
              {selectedIncident ? (
                <div className="bg-white rounded-[16px] border border-[#E5E9E4] p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#EEF1EC]">
                    <div>
                      <p className="text-[11px] font-bold text-[#A83232] tabular-nums">
                        {selectedIncident.referenceId} · {selectedIncident.severity}
                      </p>
                      <h2 className="text-[17px] font-bold text-[#1E2629] mt-0.5">
                        {CATEGORY_LABELS[selectedIncident.category]?.[isEn ? 'en' : 'ne'] ||
                          selectedIncident.category}
                      </h2>
                    </div>
                    <a
                      href="tel:100"
                      className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs font-semibold"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Nepal Police 100' : 'नेपाल प्रहरी १००'}</span>
                    </a>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-1.5 text-xs text-[#354349]">
                    <p>
                      <strong>{isEn ? 'Companion:' : 'सहयोगी:'}</strong>{' '}
                      {selectedIncident.companionName} ({selectedIncident.companionBadgeCode})
                    </p>
                    <p>
                      <strong>{isEn ? 'Hospital & Gate:' : 'अस्पताल र गेट:'}</strong>{' '}
                      {selectedIncident.hospitalEn} · {selectedIncident.meetingPoint}
                    </p>
                    <p>
                      <strong>{isEn ? 'Visit Date:' : 'भ्रमण मिति:'}</strong>{' '}
                      <span className="tabular-nums">{selectedIncident.visitDate}</span>
                    </p>
                    <p className="pt-1 border-t border-[#E6EAE4] text-[#1E2629] leading-relaxed">
                      {selectedIncident.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="incident-resolution-note"
                      className="block text-xs font-semibold text-[#2A3438]"
                    >
                      {isEn ? 'Written adjudication note (sealed in audit log)' : 'लिखित निर्णय विवरण'}
                    </label>
                    <textarea
                      id="incident-resolution-note"
                      rows={2}
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Document findings, police coordination reference, or reinstatement reason...'
                          : 'जाँच निष्कर्ष वा प्रहरी समन्वय विवरण लेख्नुहोस्...'
                      }
                      className="w-full p-3 rounded-xl border border-[#D4DDD7] bg-[#FCFDFC] text-xs text-[#1E2629] focus:outline-none focus:border-[#075D30]"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-[#354349] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reinstateOnDismiss}
                      onChange={(e) => setReinstateOnDismiss(e.target.checked)}
                      className="rounded accent-[#075D30]"
                    />
                    <span>
                      {isEn
                        ? 'Reinstate companion to VERIFIED if dismissing this report'
                        : 'उजुरी खारेज गर्दा सहयोगीलाई पुनः प्रमाणित अवस्थामा फर्काउनुहोस्'}
                    </span>
                  </label>

                  {incidentError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{incidentError}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isSubmittingIncident}
                      onClick={() => {
                        void handleResolveIncident('RESOLVED_BAN');
                      }}
                      className="flex-1 h-10 px-4 rounded-xl bg-[#A83232] hover:bg-[#8E2828] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Confirm Permanent Ban' : 'स्थायी प्रतिबन्ध पुष्टि'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSubmittingIncident}
                      onClick={() => {
                        void handleResolveIncident('RESOLVED_DISMISSED');
                      }}
                      className="h-10 px-4 rounded-xl bg-white hover:bg-[#FAF9F5] border border-[#D4DDD7] text-[#1E2629] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Dismiss Case' : 'खारेज गर्नुहोस्'}</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: IMMUTABLE AUDIT LOG & PLATFORM HEALTH */}
      {activeTab === 'audit' && (
        <div className="space-y-5">
          <header className="pb-1 border-b border-[#E6EAE4]">
            <h1 className="text-[20px] sm:text-[23px] font-bold text-[#1E2629] tracking-tight">
              {isEn ? 'Audit Log & Platform Health' : 'अडिट अभिलेख र प्रणाली अवस्था'}
            </h1>
            <p className="text-xs text-[#64737A] mt-0.5">
              {isEn
                ? 'Append-only SHA-256 sealed Trust & Safety compliance records — strictly zero patient PHI.'
                : 'SHA-256 सुरक्षित अडिट अभिलेख — बिरामीको कुनै पनि स्वास्थ्य विवरण बिना।'}
            </p>
          </header>

          {/* Non-PHI Aggregate Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: isEn ? 'Verified Companions' : 'प्रमाणित सहयोगी',
                value: companions.filter((c) => c.verificationStatus === 'VERIFIED').length,
              },
              {
                label: isEn ? 'Pending Review' : 'रुजु बाँकी',
                value: pendingCount,
              },
              {
                label: isEn ? 'Open Safety Cases' : 'खुला सुरक्षा उजुरी',
                value: openIncidentsCount,
              },
              {
                label: isEn ? 'Completed Visits' : 'पूरा भएका भ्रमण',
                value: overview.completedVisits,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-[#E5E9E4] p-4 space-y-1"
              >
                <p className="text-[11px] font-medium text-[#64737A]">{stat.label}</p>
                <p className="text-2xl font-bold text-[#1E2629] tabular-nums">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Searchable SHA-256 Audit Feed */}
          <section className="bg-white rounded-2xl border border-[#E5E9E4] overflow-hidden">
            <div className="p-4 border-b border-[#EEF1EC] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E2629]">
                <FileCheck2 className="w-4 h-4 text-[#075D30]" />
                <span>{isEn ? 'Tamper-Evident Admin Decisions' : 'सुरक्षित एडमिन निर्णय अभिलेख'}</span>
              </div>
              <div className="relative sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#7B8990] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder={isEn ? 'Filter audit log...' : 'अडिट खोज्नुहोस्...'}
                  className="w-full h-8 pl-8 pr-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-xs focus:outline-none focus:border-[#075D30]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#EEF1EC]">
              {filteredAuditLogs.map((ev) => (
                <div key={ev.id} className="p-4 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                          ev.action.includes('SUSPEND') || ev.action.includes('BAN')
                            ? 'bg-[#FDF2F2] text-[#A83232]'
                            : 'bg-[#EBF4EE] text-[#075D30]'
                        }`}
                      >
                        {ev.action}
                      </span>
                      <span className="font-semibold text-[#1E2629]">{ev.targetLabel}</span>
                    </div>
                    <span className="text-[11px] text-[#64737A] tabular-nums">
                      {new Date(ev.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#526066] leading-relaxed">{ev.justification}</p>
                  <p className="text-[10.5px] font-mono text-[#7B8990] inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 text-[#075D30]" />
                    <span>SHA-256: {ev.integrityHash.slice(0, 20)}…</span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-[#16201B] text-[#FAF9F5] text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg border border-[#2C3A33] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4EC47F] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboardPage;
