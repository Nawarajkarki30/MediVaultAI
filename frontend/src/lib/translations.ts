import { DashboardLanguage } from '../types/dashboard';

export interface TranslationDictionary {
  // Navigation
  navDashboard: string;
  navVault: string;
  navAI: string;
  navFamily: string;
  navCaregivers: string;
  navNotifications: string;
  navSettings: string;
  navProfile: string;
  navLogout: string;
  patientAccount: string;

  // Header
  searchPlaceholder: string;
  searchAriaLabel: string;
  searchShortcut: string;
  languageSelect: string;
  notificationsTitle: string;
  markAllAsRead: string;
  noNotifications: string;
  profileMenuTitle: string;
  accountSettings: string;
  securityPrivacy: string;

  // Hero
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  heroSubtitle: string;
  uploadReportBtn: string;
  exploreVaultBtn: string;
  healthInYourHands: string;
  secureSimpleTogether: string;

  // Summary Cards
  cardReportsTitle: string;
  cardReportsSubtitle: string;
  cardFamilyTitle: string;
  cardFamilySubtitle: string;
  cardAITitle: string;
  cardAISubtitle: string;
  demoDataNotice: string;

  // Recent Reports
  recentReportsTitle: string;
  viewAllLink: string;
  filterAll: string;
  filterBloodTests: string;
  filterXRay: string;
  filterPrescription: string;
  filterCheckup: string;
  filterMoreReports: string;
  thDocumentName: string;
  thCategory: string;
  thDateUploaded: string;
  thStatus: string;
  thAction: string;
  statusProcessed: string;
  statusAnalyzing: string;
  statusPending: string;
  actionView: string;
  actionDownload: string;
  actionShare: string;
  actionAiExplain: string;
  emptyReportsTitle: string;
  emptyReportsDesc: string;
  resetFiltersBtn: string;

  // AI Explanation Preview
  aiPreviewTitle: string;
  aiPreviewSubtitle: string;
  aiTryNow: string;
  sampleBadge: string;
  exploreAIBtn: string;
  medicalDisclaimer: string;

  // Family Sharing
  familySharingTitle: string;
  manageLink: string;
  familySubtitle: string;
  canViewStatus: string;
  pendingStatus: string;
  inviteFamilyBtn: string;

  // Quick Actions
  quickActionsTitle: string;
  qaUploadReport: string;
  qaViewReports: string;
  qaAIExplanation: string;
  qaManageFamily: string;
  qaFindCaregiver: string;

  // Mobile Bottom Nav
  tabHome: string;
  tabVault: string;
  tabAI: string;
  tabFamily: string;
  tabMore: string;

  // Modals & Banners
  closeModal: string;
  demoReportModalTitle: string;
  demoReportNotice: string;
  keyFindingsHeader: string;
  doctorInCharge: string;
  fileDetails: string;
  demoUploadTitle: string;
  demoUploadSubtitle: string;
  demoUploadDropzone: string;
  demoUploadSupported: string;
  demoUploadNotice: string;
  demoUploadSubmit: string;
  inviteFamilyTitle: string;
  inviteFamilySubtitle: string;
  inviteNameLabel: string;
  inviteRelationLabel: string;
  inviteSubmit: string;
  comingSoonTitle: string;
  comingSoonDesc: string;
  comingSoonClose: string;

  // Phase 2C.1 Health Vault Extensions
  vaultTitle: string;
  vaultSubtitle: string;
  vaultDemoBanner: string;
  uploadDocumentBtn: string;
  privateOrganizedControl: string;
  searchVaultPlaceholder: string;
  searchVaultMobile: string;
  allCategories: string;
  catLabReports: string;
  catPrescriptions: string;
  catImaging: string;
  catDischarge: string;
  catConsultation: string;
  catOther: string;
  fileType: string;
  allFileTypes: string;
  allStatus: string;
  statusUploaded: string;
  statusPendingReview: string;
  statusReviewed: string;
  statusNotAvailable: string;
  sortNewest: string;
  sortOldest: string;
  sortName: string;
  sortRecentlyAdded: string;
  viewGrid: string;
  viewList: string;
  filterPanelTitle: string;
  dateRangeFrom: string;
  dateRangeTo: string;
  applyFilters: string;
  clearFilters: string;
  documentDate: string;
  addedDate: string;
  facility: string;
  physician: string;
  viewDocument: string;
  editTitle: string;
  changeCategory: string;
  deleteDocument: string;
  deleteConfirmTitle: string;
  deleteConfirmDesc: string;
  confirmDeleteBtn: string;
  cancelBtn: string;
  downloadBtn: string;
  shareFamilyComingSoon: string;
  explainAIComingSoon: string;
  backToVault: string;
  originalPreview: string;
  previewUnavailable: string;
  previewUnavailableDesc: string;
  documentDetails: string;
  notesHeader: string;
  notesPlaceholder: string;
  saveNoteBtn: string;
  noteSaved: string;
  editDetailsBtn: string;
  summaryHeader: string;
  uploadModalTitle: string;
  uploadModalSubtitle: string;
  dragDropNotice: string;
  orBrowseFiles: string;
  supportedFiles: string;
  fileSizeError: string;
  fileTypeError: string;
  uploadNoticePrototype: string;
  continueUploadDemo: string;
  uploadSuccessMessage: string;
  privacyNoticeTitle: string;
  privacyPrivateDefault: string;
  privacyGranularShare: string;
  privacyRevocable: string;
  privacyNoticeNote: string;
  noVaultDocsFound: string;
  noVaultDocsDesc: string;
  resetVaultFilters: string;

  // Document Intelligence (Phase 2D.1)
  intelligenceTitle: string;
  intelligenceSubtitle: string;
  betaBadge: string;
  demoDataBadge: string;
  originalDocument: string;
  extractedInformation: string;
  reviewValidation: string;
  reviewProgress: string;
  itemsRequiringAttention: string;
  reviewChecklist: string;
  importantNotice: string;
  importantNoticeText: string;
  documentActions: string;
  downloadOriginal: string;
  viewInVault: string;
  shareFuture: string;
  tabSummary: string;
  tabLabResults: string;
  tabMedications: string;
  tabFacility: string;
  tabRawJson: string;
  patientInfoSection: string;
  reportInfoSection: string;
  labResultsSection: string;
  medicationsSection: string;
  generalNotesSection: string;
  editBtn: string;
  editAllBtn: string;
  saveCorrectionsBtn: string;
  cancelCorrectionBtn: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  statusNeedsReview: string;
  statusPatientReviewed: string;
  statusQualifiedReview: string;
  statusNotProcessed: string;
  statusUnableToRead: string;
  statusExtractionAvailable: string;
  pageLabel: string;
  zoomIn: string;
  zoomOut: string;
  fitWidth: string;
  medicationWarningAlert: string;
  editFieldModalTitle: string;
  originalExtractedValue: string;
  referenceRangeLabel: string;
  sourceLocationLabel: string;
  editValueLabel: string;
  reasonOptional: string;
  reasonPlaceholder: string;
  saveCorrectionModalBtn: string;
  demoCorrectionDisclaimer: string;
  fieldTestName: string;
  fieldExtractedValue: string;
  fieldUnit: string;
  fieldConfidence: string;
  fieldSource: string;
  fieldActions: string;
  showAllResults: string;
  demoBannerNotice: string;
  mobileViewExtractedCTA: string;
  mobileBackToDoc: string;
  mobileExtractedTab: string;
  mobileReviewTab: string;
  stateSwitcherLabel: string;
  unsavedChangesTitle: string;
  unsavedChangesMessage: string;
  discardBtn: string;
  keepEditingBtn: string;

  // Family Sharing Overview (Screen 03)
  familySharingHeading: string;
  familySharingPageSubtitle: string;
  shareDocumentsBtn: string;
  privacyYourControlTitle: string;
  privacyYourControlDesc: string;
  privacySecureSharingTitle: string;
  privacySecureSharingDesc: string;
  privacyTrustedAccessTitle: string;
  privacyTrustedAccessDesc: string;
  tabSharedWith: string;
  tabPendingInvitations: string;
  tabAccessRequests: string;
  tabSharingHistory: string;
  peopleWithAccessTitle: string;
  peopleWithAccessSubtitle: string;
  thMember: string;
  thRelationship: string;
  thSharedDocuments: string;
  thPermissions: string;
  thActions: string;
  permViewOnly: string;
  permViewAndDownload: string;
  memberStatusActive: string;
  memberStatusPending: string;
  memberStatusRevoked: string;
  actionViewAccess: string;
  actionManagePermissions: string;
  actionRevokeAccess: string;
  documentsCountLabel: string;
  recentActivityTitle: string;
  viewAllActivity: string;
  howItWorksTitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  step4Title: string;
  step4Desc: string;
  emptySharedTitle: string;
  emptySharedDesc: string;
  emptyPendingTitle: string;
  emptyPendingDesc: string;
  emptyRequestsTitle: string;
  emptyRequestsDesc: string;
  emptyHistoryTitle: string;
  emptyHistoryDesc: string;
  syntheticDemoNoticeTitle: string;
  syntheticDemoNoticeText: string;
  toggleLiveStateBtn: string;
  toggleDemoStateBtn: string;
  shareUnavailableModalTitle: string;
  shareUnavailableModalText: string;
  memberActionModalTitle: string;
  memberActionModalText: string;
  closeDialogBtn: string;

  // Family Sharing Wizard (Screen 04)
  wizardBreadcrumbPrefix: string;
  wizardBreadcrumbCurrent: string;
  wizardTitle: string;
  wizardSubtitle: string;
  wizardStep1Label: string;
  wizardStep2Label: string;
  wizardStep3Label: string;
  wizardStep4Label: string;
  wizardRemindersTitle: string;
  wizardReminder1: string;
  wizardReminder2: string;
  wizardReminder3: string;
  wizardStep1Heading: string;
  wizardStep1Desc: string;
  wizardSearchPlaceholder: string;
  wizardFilterAll: string;
  wizardFilterLab: string;
  wizardFilterImaging: string;
  wizardFilterPrescription: string;
  wizardFilterOther: string;
  wizardDocumentsSelected: string;
  wizardClearSelection: string;
  wizardSelectAtLeastOne: string;
  wizardStep2Heading: string;
  wizardStep2Desc: string;
  wizardRecipientEmailLabel: string;
  wizardRecipientEmailPlaceholder: string;
  wizardRecipientEmailHelp: string;
  wizardRelationshipLabel: string;
  wizardRelationshipPlaceholder: string;
  wizardRelationshipNotice: string;
  wizardPersonalNoteLabel: string;
  wizardPersonalNotePlaceholder: string;
  wizardPersonalNoteWarning: string;
  wizardStep3Heading: string;
  wizardStep3Desc: string;
  wizardPermViewOnlyTitle: string;
  wizardPermViewOnlyDesc: string;
  wizardPermViewOnlyNotice: string;
  wizardPermViewDownloadTitle: string;
  wizardPermViewDownloadDesc: string;
  wizardPermViewDownloadNotice: string;
  wizardAccessDurationLabel: string;
  wizardDuration7Days: string;
  wizardDuration30Days: string;
  wizardDuration90Days: string;
  wizardDuration1Year: string;
  wizardDurationCustom: string;
  wizardDurationExpiresNotice: string;
  wizardSafeguardsTitle: string;
  wizardSafeguardNoEdit: string;
  wizardSafeguardNoOnward: string;
  wizardSafeguardRevocation: string;
  wizardStep4Heading: string;
  wizardStep4Desc: string;
  wizardReviewRecipientTitle: string;
  wizardReviewDocumentsTitle: string;
  wizardReviewPermissionsTitle: string;
  wizardReviewEdit: string;
  wizardConsentCheckbox: string;
  wizardConsentNotice: string;
  wizardBtnCancel: string;
  wizardBtnBack: string;
  wizardBtnNext: string;
  wizardBtnNextRecipient: string;
  wizardBtnNextPermissions: string;
  wizardBtnNextReview: string;
  wizardBtnSendInvite: string;
  wizardSendingInvite: string;
  wizardInviteSuccessTitle: string;
  wizardInviteSuccessSubtitle: string;
  wizardInviteRecipientLabel: string;
  wizardInviteTokenExpiresLabel: string;
  wizardInviteAccessDurationLabel: string;
  wizardInviteDevTokenNotice: string;
  wizardBtnReturnOverview: string;
  wizardDiscardModalTitle: string;
  wizardDiscardModalMessage: string;
  wizardDiscardKeepEditing: string;
  wizardDiscardConfirm: string;

  // Family Invitation Acceptance (Screen 05)
  screen05HeroTitle: string;
  screen05HeroSubtitle: string;
  screen05CardTitle: string;
  screen05CardSubtitle: string;
  screen05TabSignIn: string;
  screen05TabSignInDesc: string;
  screen05TabRegister: string;
  screen05TabRegisterDesc: string;
  screen05EmailLabel: string;
  screen05EmailPlaceholder: string;
  screen05PasswordLabel: string;
  screen05PasswordPlaceholder: string;
  screen05ForgotPassword: string;
  screen05SignInBtn: string;
  screen05RegisterBtn: string;
  screen05FullNameLabel: string;
  screen05FullNamePlaceholder: string;
  screen05ConfirmPasswordLabel: string;
  screen05ConfirmPasswordPlaceholder: string;
  screen05TermsAgreement: string;
  screen05PrivacyTitle: string;
  screen05Pillar1Title: string;
  screen05Pillar1Desc: string;
  screen05Pillar2Title: string;
  screen05Pillar2Desc: string;
  screen05Pillar3Title: string;
  screen05Pillar3Desc: string;
  screen05AdvisoryNotice: string;
  screen05MismatchTitle: string;
  screen05MismatchDesc: string;
  screen05SwitchAccountBtn: string;
  screen05ReturnDashboardBtn: string;
  screen05UnverifiedTitle: string;
  screen05UnverifiedDesc: string;
  screen05ResendVerificationBtn: string;
  screen05InvalidTitle: string;
  screen05InvalidDesc: string;
  screen05BackToHomeBtn: string;
  screen05VerifiedReadyTitle: string;
  screen05VerifiedReadyDesc: string;

  // Screen 05: Checkpoint 4 (Review Manifest & Actions)
  screen05ReviewTitle: string;
  screen05ReviewSubtitle: string;
  screen05ReviewPrivacyTitle: string;
  screen05ReviewNoAccessNotice: string;
  screen05DetailsHeading: string;
  screen05InvitedBy: string;
  screen05AccessPermission: string;
  screen05AccessDuration: string;
  screen05DurationFromAcceptance: string;
  screen05AcceptanceDeadline: string;
  screen05ViewOnly: string;
  screen05ViewAndDownload: string;
  screen05ViewOnlyDesc: string;
  screen05ViewAndDownloadDesc: string;
  screen05PersonalNote: string;
  screen05SelectedDocuments: string;
  screen05CategoryLab: string;
  screen05CategoryImaging: string;
  screen05CategoryPrescription: string;
  screen05CategoryDischarge: string;
  screen05CategoryOther: string;
  screen05DisclosuresTitle: string;
  screen05DisclosureOwnership: string;
  screen05DisclosureRevocation: string;
  screen05DisclosureScreenshots: string;
  screen05ConsentCheckbox: string;
  screen05BtnBack: string;
  screen05BtnDecline: string;
  screen05BtnAccept: string;
  screen05BtnAccepting: string;
  screen05BtnDeclining: string;
  screen05DeclineModalTitle: string;
  screen05DeclineModalWarning: string;
  screen05DeclineReasonLabel: string;
  screen05DeclineReasonPlaceholder: string;
  screen05DeclineReasonDisclaimer: string;
  screen05DeclineKeepBtn: string;
  screen05DeclineConfirmBtn: string;
  screen05AcceptedTitle: string;
  screen05AcceptedSubtitle: string;
  screen05AcceptedSummaryHeading: string;
  screen05AcceptedPermission: string;
  screen05AcceptedDocuments: string;
  screen05AcceptedExpires: string;
  screen05AcceptedWorkspaceNotice: string;
  screen05AcceptedDashboardBtn: string;
  screen05DeclinedTitle: string;
  screen05DeclinedSubtitle: string;
  screen05DeclinedHomeBtn: string;

  // Screen 06: Recipient Shared Documents Workspace
  screen06Pill: string;
  screen06Title: string;
  screen06Subtitle: string;
  screen06MetricSharedDocs: string;
  screen06MetricSharingMembers: string;
  screen06MetricAccessTypes: string;
  screen06MetricAccessTypesSub: string;
  screen06MetricEarliestExpiry: string;
  screen06MetricDays: string;
  screen06MetricNoExpiry: string;
  screen06FiltersHeading: string;
  screen06FilterSharingMember: string;
  screen06FilterAccessPermission: string;
  screen06FilterAccessStatus: string;
  screen06FilterCategory: string;
  screen06ClearFilters: string;
  screen06MobileFilterBtn: string;
  screen06FilterDrawerTitle: string;
  screen06ApplyFilters: string;
  screen06SearchPlaceholder: string;
  screen06SortBy: string;
  screen06SortNewest: string;
  screen06SortOldest: string;
  screen06SortTitle: string;
  screen06SortExpiry: string;
  screen06DocumentsCount: string;
  screen06StatusActive: string;
  screen06StatusExpired: string;
  screen06StatusRevoked: string;
  screen06PermViewOnly: string;
  screen06PermViewDownload: string;
  screen06SharedBy: string;
  screen06ExpiresInDays: string;
  screen06ExpiresToday: string;
  screen06ExpiredOn: string;
  screen06RevokedOn: string;
  screen06ViewDetails: string;
  screen06TransitionNotice: string;
  screen06UnavailableNotice: string;
  screen06EmptyTitle: string;
  screen06EmptyDesc: string;
  screen06NoResultsTitle: string;
  screen06NoResultsDesc: string;
  screen06Loading: string;
  screen06ErrorTitle: string;
  screen06RetryBtn: string;
  screen06Checkpoint4ModalNotice: string;
  screen06Checkpoint4ModalTitle: string;
  screen06PaginationShowing: string;
  screen06PrevPage: string;
  screen06NextPage: string;

  // Screen 06: Checkpoint 4 (Document Details & Authorized File Downloads)
  screen06DetailModalTitle: string;
  screen06DetailModalSubtitle: string;
  screen06DetailRevalidating: string;
  screen06DetailSectionDocument: string;
  screen06DetailSectionProvenance: string;
  screen06DetailSectionPermissions: string;
  screen06DetailLabelFileName: string;
  screen06DetailLabelCategory: string;
  screen06DetailLabelFileSize: string;
  screen06DetailLabelMimeType: string;
  screen06DetailLabelDocDate: string;
  screen06DetailLabelSharedDate: string;
  screen06DetailLabelSharedBy: string;
  screen06DetailLabelRelationship: string;
  screen06DetailRelationshipUnspecified: string;
  screen06DetailLabelStatus: string;
  screen06DetailLabelPermission: string;
  screen06DetailLabelMetadataExpiry: string;
  screen06DetailLabelDownloadExpiry: string;
  screen06DetailViewOnlyHeading: string;
  screen06DetailViewOnlyExactNotice: string;
  screen06DetailViewOnlyScreenshotNotice: string;
  screen06DetailDownloadHeading: string;
  screen06DetailDownloadNotice: string;
  screen06DetailPatientRevokeNotice: string;
  screen06DetailDownloadBtn: string;
  screen06DetailDownloadPreparing: string;
  screen06DetailDownloadInitiated: string;
  screen06DetailCloseBtn: string;
  screen06DetailPermDeniedTitle: string;
  screen06DetailPermDeniedDesc: string;
  screen06DetailExpiredTitle: string;
  screen06DetailExpiredDesc: string;
  screen06DetailRevokedTitle: string;
  screen06DetailRevokedDesc: string;
  screen06DetailUnavailableTitle: string;
  screen06DetailUnavailableDesc: string;
  screen06DetailSessionExpiredTitle: string;
  screen06DetailSessionExpiredDesc: string;
  screen06DetailSignInBtn: string;
  screen06DetailDownloadNetworkError: string;
  screen06DetailDownloadServerError: string;
}

export const TRANSLATIONS: Record<DashboardLanguage, TranslationDictionary> = {
  en: {
    // Navigation
    navDashboard: 'Dashboard',
    navVault: 'My Health Vault',
    navAI: 'AI Explanations',
    navFamily: 'Family Sharing',
    navCaregivers: 'Hospital Companions',
    navNotifications: 'Notifications',
    navSettings: 'Profile & Settings',
    navProfile: 'Profile',
    navLogout: 'Log out',
    patientAccount: 'Patient Account',

    // Header
    searchPlaceholder: 'Search reports, documents, or help...',
    searchAriaLabel: 'Search medical reports and health documents',
    searchShortcut: 'Ctrl K',
    languageSelect: 'English',
    notificationsTitle: 'Notifications',
    markAllAsRead: 'Mark all as read',
    noNotifications: 'No unread notifications',
    profileMenuTitle: 'Patient Profile',
    accountSettings: 'Account Settings',
    securityPrivacy: 'Security & Access',

    // Hero
    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    heroSubtitle: 'Your health information, organized in one secure place.',
    uploadReportBtn: 'Upload Report',
    exploreVaultBtn: 'Explore My Vault',
    healthInYourHands: 'Your Health In Your Hands ♡',
    secureSimpleTogether: 'Secure. Simple. Together.',

    // Summary Cards
    cardReportsTitle: 'My Medical Reports',
    cardReportsSubtitle: 'Uploaded documents',
    cardFamilyTitle: 'Shared With Family',
    cardFamilySubtitle: 'Family members',
    cardAITitle: 'AI Explanations',
    cardAISubtitle: 'Reports explained',
    demoDataNotice: 'Sample overview records shown for workspace preview',

    // Recent Reports
    recentReportsTitle: 'Recent Medical Reports',
    viewAllLink: 'View all →',
    filterAll: 'All',
    filterBloodTests: 'Blood Tests',
    filterXRay: 'X-Ray',
    filterPrescription: 'Prescription',
    filterCheckup: 'Health Checkup',
    filterMoreReports: 'Reports',
    thDocumentName: 'Document Name',
    thCategory: 'Category',
    thDateUploaded: 'Date Uploaded',
    thStatus: 'Status',
    thAction: 'Action',
    statusProcessed: 'Processed',
    statusAnalyzing: 'Analyzing',
    statusPending: 'Pending',
    actionView: 'View',
    actionDownload: 'Download Demo PDF',
    actionShare: 'Share with Family',
    actionAiExplain: 'View AI Explanation',
    emptyReportsTitle: 'No medical reports found',
    emptyReportsDesc: 'Try adjusting your search query or category filters.',
    resetFiltersBtn: 'Reset filters',

    // AI Explanation Preview
    aiPreviewTitle: 'AI Explanation Preview',
    aiPreviewSubtitle: 'Understand your medical reports in simpler language.',
    aiTryNow: 'Try now →',
    sampleBadge: 'Sample',
    exploreAIBtn: 'Explore AI Explanations',
    medicalDisclaimer:
      'AI explanations are informational only and do not replace professional medical advice.',

    // Family Sharing
    familySharingTitle: 'Family Sharing',
    manageLink: 'Manage →',
    familySubtitle: 'Share your reports with trusted family members.',
    canViewStatus: 'Can view',
    pendingStatus: 'Pending',
    inviteFamilyBtn: 'Invite Family',

    // Quick Actions
    quickActionsTitle: 'Quick Actions',
    qaUploadReport: 'Upload Report',
    qaViewReports: 'View Reports',
    qaAIExplanation: 'AI Explanation',
    qaManageFamily: 'Manage Family',
    qaFindCaregiver: 'Hospital Companion',

    // Mobile Bottom Nav
    tabHome: 'Home',
    tabVault: 'Vault',
    tabAI: 'AI',
    tabFamily: 'Family',
    tabMore: 'More',

    // Modals & Banners
    closeModal: 'Close',
    demoReportModalTitle: 'Medical Report Preview (Demonstration)',
    demoReportNotice:
      'This is a synthetic demonstration report designed for interface testing. No real protected health information (PHI) is present.',
    keyFindingsHeader: 'Key Clinical Indicators (Simplified)',
    doctorInCharge: 'Physician / Specialist',
    fileDetails: 'File Information',
    demoUploadTitle: 'Upload Medical Report (Demonstration)',
    demoUploadSubtitle:
      'Simulate document ingestion for laboratory reports, scans, or prescriptions.',
    demoUploadDropzone: 'Drag and drop your file here, or click to browse',
    demoUploadSupported: 'Supported demo formats: PDF, JPG, PNG (Max 15MB)',
    demoUploadNotice:
      'Phase 2B runs simulated document processing. Files are not persisted to production storage until Phase 2C.',
    demoUploadSubmit: 'Simulate Upload',
    inviteFamilyTitle: 'Invite Trusted Family Member (Demonstration)',
    inviteFamilySubtitle:
      'Control read permissions for selected medical reports with family members.',
    inviteNameLabel: 'Family Member Full Name',
    inviteRelationLabel: 'Relationship (e.g. Father, Mother, Sister)',
    inviteSubmit: 'Send Invitation',
    comingSoonTitle: 'Feature in Active Roadmap',
    comingSoonDesc:
      'This module is planned for upcoming MediVault AI releases, including verified Hospital Companion (Patient Support Assistant) coordination for non-medical hospital visits.',
    comingSoonClose: 'Understood',

    // Phase 2C.1 Health Vault Extensions
    vaultTitle: 'My Health Vault',
    vaultSubtitle: 'Your medical documents, organized in one place.',
    vaultDemoBanner:
      'This is a demonstration view with sample documents. Secure document storage, encryption, and AI processing will be implemented in later phases.',
    uploadDocumentBtn: 'Upload Document',
    privateOrganizedControl: 'Private. Organized. In Your Control.',
    searchVaultPlaceholder: 'Search by document name, category, or keyword...',
    searchVaultMobile: 'Search documents...',
    allCategories: 'All Categories',
    catLabReports: 'Laboratory Reports',
    catPrescriptions: 'Prescriptions',
    catImaging: 'Imaging Reports',
    catDischarge: 'Discharge Summaries',
    catConsultation: 'Consultation Notes',
    catOther: 'Other Medical Documents',
    fileType: 'File Type',
    allFileTypes: 'All File Types',
    allStatus: 'All Status',
    statusUploaded: 'Uploaded',
    statusPendingReview: 'Pending Review',
    statusReviewed: 'Reviewed',
    statusNotAvailable: 'Extraction Not Available',
    sortNewest: 'Sort: Newest first',
    sortOldest: 'Sort: Oldest first',
    sortName: 'Sort: Document name',
    sortRecentlyAdded: 'Sort: Recently added',
    viewGrid: 'Grid',
    viewList: 'List',
    filterPanelTitle: 'Filter Documents',
    dateRangeFrom: 'From date',
    dateRangeTo: 'To date',
    applyFilters: 'Apply Filters',
    clearFilters: 'Clear Filters',
    documentDate: 'Document Date',
    addedDate: 'Added Date',
    facility: 'Source / Facility',
    physician: 'Physician / Specialist',
    viewDocument: 'View Document',
    editTitle: 'Edit Title (Demo)',
    changeCategory: 'Change Category (Demo)',
    deleteDocument: 'Delete Document (Demo)',
    deleteConfirmTitle: 'Delete Document (Demonstration)',
    deleteConfirmDesc:
      'Are you sure you want to remove this sample document from your current session? You can restore demo records at any time.',
    confirmDeleteBtn: 'Delete Document',
    cancelBtn: 'Cancel',
    downloadBtn: 'Download',
    shareFamilyComingSoon: 'Share with Family (Coming Soon)',
    explainAIComingSoon: 'Explain with AI (Coming Soon)',
    backToVault: 'Back to My Health Vault',
    originalPreview: 'Original Document Preview',
    previewUnavailable: 'Visual Preview Not Available',
    previewUnavailableDesc:
      'A rendered visual preview is not available for this synthetic document format in Phase 2C.1.',
    documentDetails: 'Document Details',
    notesHeader: 'Notes',
    notesPlaceholder: 'Add your personal notes about this document...',
    saveNoteBtn: 'Save Note (Demo)',
    noteSaved: 'Note updated in demonstration session!',
    editDetailsBtn: 'Edit Details (Demo)',
    summaryHeader: 'Extracted Clinical Findings (Demo Summary)',
    uploadModalTitle: 'Upload Medical Document',
    uploadModalSubtitle: 'Select a medical document from your device to test the upload prototype.',
    dragDropNotice: 'Drag and drop your file here',
    orBrowseFiles: 'or Browse Files',
    supportedFiles: 'Supported files: PDF, PNG, JPG, JPEG • Maximum file size: 10 MB',
    fileSizeError: 'File exceeds the 10 MB limit (Selected file is',
    fileTypeError: 'Unsupported file type. Please select a valid PDF, PNG, or JPG document.',
    uploadNoticePrototype:
      'This is a prototype demonstration. The file will not be uploaded or stored yet. Secure uploads will be implemented in a later phase.',
    continueUploadDemo: 'Continue (Demo)',
    uploadSuccessMessage:
      'Secure uploads are being developed for Phase 2C.2. Your file was validated client-side and safely cleared.',
    privacyNoticeTitle: 'Privacy & Security Safeguards (Planned Architecture)',
    privacyPrivateDefault:
      'Private by default: Only you have access to your personal medical vault.',
    privacyGranularShare:
      'Granular controls: Choose exactly which documents to share and with whom.',
    privacyRevocable: 'Revocable access: Change permissions or revoke family access at any time.',
    privacyNoticeNote:
      '* These safeguards describe the planned privacy architecture. All documents currently shown are synthetic prototypes.',
    noVaultDocsFound: 'No medical documents found',
    noVaultDocsDesc:
      'Try adjusting your search query, clearing filters, or switching category tabs.',
    resetVaultFilters: 'Reset filters',

    // Document Intelligence (Phase 2D.1)
    intelligenceTitle: 'Document Intelligence',
    intelligenceSubtitle: 'Review AI-extracted information alongside the original document',
    betaBadge: 'Beta',
    demoDataBadge: 'Demo Data',
    originalDocument: 'Original Document',
    extractedInformation: 'Extracted Information',
    reviewValidation: 'Review & Validation',
    reviewProgress: 'Review Progress',
    itemsRequiringAttention: 'Items Requiring Attention',
    reviewChecklist: 'Review Checklist',
    importantNotice: 'Important Notice',
    importantNoticeText:
      'AI-extracted information may contain errors. Always verify important medical information with the original document and consult a qualified healthcare professional.',
    documentActions: 'Document Actions',
    downloadOriginal: 'Download Original',
    viewInVault: 'View in Health Vault',
    shareFuture: 'Share (Future)',
    tabSummary: 'Summary',
    tabLabResults: 'Lab Results',
    tabMedications: 'Medications',
    tabFacility: 'Doctor & Facility',
    tabRawJson: 'Raw JSON',
    patientInfoSection: 'Patient Information',
    reportInfoSection: 'Report Information',
    labResultsSection: 'Laboratory Results',
    medicationsSection: 'Medications',
    generalNotesSection: 'General Notes',
    editBtn: 'Edit',
    editAllBtn: 'Edit All',
    saveCorrectionsBtn: 'Save Patient Corrections (Demo Only)',
    cancelCorrectionBtn: 'Cancel',
    confidenceHigh: 'High',
    confidenceMedium: 'Medium',
    confidenceLow: 'Low',
    statusNeedsReview: 'Needs Review',
    statusPatientReviewed: 'Patient Reviewed',
    statusQualifiedReview: 'Qualified Review Required',
    statusNotProcessed: 'Not Processed',
    statusUnableToRead: 'Unable to Read',
    statusExtractionAvailable: 'Extraction Available',
    pageLabel: 'Page',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    fitWidth: 'Fit to Width',
    medicationWarningAlert:
      'The medication information may be incomplete or unclear. Please verify with the original document and consult a healthcare professional.',
    editFieldModalTitle: 'Edit Extracted Field',
    originalExtractedValue: 'Original Extracted Value',
    referenceRangeLabel: 'Reference Range',
    sourceLocationLabel: 'Source Location',
    editValueLabel: 'Edit Value',
    reasonOptional: 'Reason for Correction (Optional)',
    reasonPlaceholder: 'e.g., OCR read 14.2 instead of 14.1',
    saveCorrectionModalBtn: 'Save',
    demoCorrectionDisclaimer: 'This is a demo correction and will not be permanently saved.',
    fieldTestName: 'Test Name',
    fieldExtractedValue: 'Extracted Value',
    fieldUnit: 'Unit',
    fieldConfidence: 'Confidence',
    fieldSource: 'Source',
    fieldActions: 'Actions',
    showAllResults: 'Show all results',
    demoBannerNotice:
      'This is a demonstration of document intelligence using synthetic data. No real medical analysis has been performed.',
    mobileViewExtractedCTA: 'View Extracted Information',
    mobileBackToDoc: 'Original',
    mobileExtractedTab: 'Extracted',
    mobileReviewTab: 'Review',
    stateSwitcherLabel: 'Demo State:',
    unsavedChangesTitle: 'Unsaved Corrections',
    unsavedChangesMessage: 'You have unsaved corrections. Are you sure you want to discard them?',
    discardBtn: 'Discard',
    keepEditingBtn: 'Keep Editing',

    // Family Sharing Overview (Screen 03)
    familySharingHeading: 'Family Sharing',
    familySharingPageSubtitle: 'Share selected health documents with your trusted family members.',
    shareDocumentsBtn: 'Share Documents',
    privacyYourControlTitle: 'Your Control',
    privacyYourControlDesc: 'Choose exactly what to share.',
    privacySecureSharingTitle: 'Secure Sharing',
    privacySecureSharingDesc: 'Access is permission-controlled.',
    privacyTrustedAccessTitle: 'Trusted Access',
    privacyTrustedAccessDesc: 'Family can view only what you allow.',
    tabSharedWith: 'Shared With',
    tabPendingInvitations: 'Pending Invitations',
    tabAccessRequests: 'Access Requests',
    tabSharingHistory: 'Sharing History',
    peopleWithAccessTitle: 'People With Access',
    peopleWithAccessSubtitle: 'Family members who can view your shared health documents.',
    thMember: 'MEMBER',
    thRelationship: 'RELATIONSHIP',
    thSharedDocuments: 'SHARED DOCUMENTS',
    thPermissions: 'PERMISSIONS',
    thActions: 'ACTIONS',
    permViewOnly: 'View only',
    permViewAndDownload: 'View & Download',
    memberStatusActive: 'Active',
    memberStatusPending: 'Pending',
    memberStatusRevoked: 'Revoked',
    actionViewAccess: 'View Access',
    actionManagePermissions: 'Manage Permissions',
    actionRevokeAccess: 'Revoke Access',
    documentsCountLabel: 'documents',
    recentActivityTitle: 'Recent Activity',
    viewAllActivity: 'View All',
    howItWorksTitle: 'How Family Sharing Works?',
    step1Title: 'Select documents',
    step1Desc: 'Choose specific reports to share.',
    step2Title: 'Invite a family member',
    step2Desc: 'Send a secure invitation via email or phone.',
    step3Title: 'Set permissions',
    step3Desc: 'Allow view only or view & download, with optional expiry.',
    step4Title: 'Review anytime',
    step4Desc: 'See shared members and revoke access if needed.',
    emptySharedTitle: 'No Family Members Added Yet',
    emptySharedDesc:
      'You have not shared any documents with family members. When you share documents, your trusted family will appear here.',
    emptyPendingTitle: 'No Pending Invitations',
    emptyPendingDesc: 'All sent invitations have been accepted or expired.',
    emptyRequestsTitle: 'No Access Requests',
    emptyRequestsDesc:
      'When a family member requests access to a health report, their request will appear here for your approval.',
    emptyHistoryTitle: 'No Sharing History',
    emptyHistoryDesc: 'Audit logs of views, downloads, and permission changes will appear here.',
    syntheticDemoNoticeTitle: 'Synthetic Demonstration Record',
    syntheticDemoNoticeText:
      'Synthetic demonstration — no actual document access has been granted. This interface displays sample data for UI evaluation and academic defense.',
    toggleLiveStateBtn: 'Switch to Live Patient State',
    toggleDemoStateBtn: 'Preview Synthetic Demo Data',
    shareUnavailableModalTitle: 'Document Sharing Setup (Phase 3 Milestone)',
    shareUnavailableModalText:
      'Patient-controlled document sharing and invitation creation (Screen 04) is scheduled for Phase 3. Real invitations will require patient document selection, permission boundaries (View Only vs View & Download), and cryptographic authorization. No invitation or access grant has been created.',
    memberActionModalTitle: 'Family Member Access Management',
    memberActionModalText:
      'Granular permission adjustments and cryptographic access revocation are scheduled for Phase 3. In this prototype overview, no changes have been applied to your health vault.',
    closeDialogBtn: 'Understood',

    // Family Sharing Wizard (Screen 04)
    wizardBreadcrumbPrefix: 'Family Sharing',
    wizardBreadcrumbCurrent: 'Share Documents',
    wizardTitle: 'Share Documents',
    wizardSubtitle: 'Invite a family member and share selected health documents securely.',
    wizardStep1Label: 'Select Documents',
    wizardStep2Label: 'Choose Recipient',
    wizardStep3Label: 'Set Permissions',
    wizardStep4Label: 'Review & Confirm',
    wizardRemindersTitle: 'Sharing Reminders',
    wizardReminder1: 'You choose exactly which documents to share.',
    wizardReminder2: 'The recipient can only access the selected documents.',
    wizardReminder3: 'You will set what they can do (view or download) and how long the access lasts.',
    wizardStep1Heading: 'Step 1: Select Documents',
    wizardStep1Desc: 'Choose the specific medical documents you want to share.',
    wizardSearchPlaceholder: 'Search your documents...',
    wizardFilterAll: 'All',
    wizardFilterLab: 'Lab Report',
    wizardFilterImaging: 'Imaging',
    wizardFilterPrescription: 'Prescription',
    wizardFilterOther: 'Other',
    wizardDocumentsSelected: '{count} documents selected',
    wizardClearSelection: 'Clear Selection',
    wizardSelectAtLeastOne: 'Select at least one document to proceed.',
    wizardStep2Heading: 'Step 2: Choose Recipient',
    wizardStep2Desc: 'Enter the family member\'s email and relationship.',
    wizardRecipientEmailLabel: 'Recipient Email Address',
    wizardRecipientEmailPlaceholder: 'e.g. family.member@example.com',
    wizardRecipientEmailHelp: 'An invitation link will be sent to this email. The recipient must verify this email to access shared documents.',
    wizardRelationshipLabel: 'Family Relationship (Optional)',
    wizardRelationshipPlaceholder: 'Select relationship...',
    wizardRelationshipNotice: 'Relationship label is for your personal record-keeping only and does not grant any special medical access.',
    wizardPersonalNoteLabel: 'Personal Message (Optional)',
    wizardPersonalNotePlaceholder: 'e.g. Hi Mom, here are my recent test results from the doctor.',
    wizardPersonalNoteWarning: 'Do NOT include sensitive medical history, diagnoses, or passwords in this message. Note contents are delivered in the notification.',
    wizardStep3Heading: 'Step 3: Set Permissions',
    wizardStep3Desc: 'Choose view or view & download access and set an expiration date.',
    wizardPermViewOnlyTitle: 'View Only (Recommended)',
    wizardPermViewOnlyDesc: 'Recipient can view documents in their browser. Download is disabled.',
    wizardPermViewOnlyNotice: 'Notice: View Only restricts software downloads, but cannot physically prevent screen captures, photographs, or external recording.',
    wizardPermViewDownloadTitle: 'View & Download',
    wizardPermViewDownloadDesc: 'Recipient can view and download decrypted PDF copies to their personal device.',
    wizardPermViewDownloadNotice: 'Notice: Downloaded files leave MediVault\'s encrypted environment. Revocation cannot recall already downloaded files.',
    wizardAccessDurationLabel: 'Access Duration',
    wizardDuration7Days: '7 Days',
    wizardDuration30Days: '30 Days (Recommended)',
    wizardDuration90Days: '90 Days',
    wizardDuration1Year: '1 Year',
    wizardDurationCustom: 'Custom Date',
    wizardDurationExpiresNotice: 'Access will expire on {date}.',
    wizardSafeguardsTitle: 'Security Safeguards',
    wizardSafeguardNoEdit: 'No Edit Access: Family members can never alter, delete, or annotate your original documents.',
    wizardSafeguardNoOnward: 'Zero Onward Sharing: Recipients cannot invite other users or re-share your documents.',
    wizardSafeguardRevocation: 'Instant Revocation: You can immediately revoke this grant at any moment from Family Sharing Overview.',
    wizardStep4Heading: 'Step 4: Review & Confirm',
    wizardStep4Desc: 'Review all details and send the invitation.',
    wizardReviewRecipientTitle: 'Recipient Information',
    wizardReviewDocumentsTitle: 'Selected Documents ({count})',
    wizardReviewPermissionsTitle: 'Permissions & Expiry',
    wizardReviewEdit: 'Edit',
    wizardConsentCheckbox: 'I confirm that I am authorizing the sharing of these specific health documents with {email}. I understand that I retain full ownership and can revoke this permission at any time.',
    wizardConsentNotice: 'Important: The recipient receives NO access until they authenticate and verify their email address. No documents are accessible while the invitation is pending.',
    wizardBtnCancel: 'Cancel',
    wizardBtnBack: 'Back',
    wizardBtnNext: 'Next',
    wizardBtnNextRecipient: 'Next: Choose Recipient',
    wizardBtnNextPermissions: 'Next: Set Permissions',
    wizardBtnNextReview: 'Next: Review & Confirm',
    wizardBtnSendInvite: 'Send Invitation',
    wizardSendingInvite: 'Sending Invitation...',
    wizardInviteSuccessTitle: 'Invitation Sent Successfully!',
    wizardInviteSuccessSubtitle: 'A secure invitation token has been generated. Access remains PENDING until your family member logs in and verifies their email.',
    wizardInviteRecipientLabel: 'Invited Recipient',
    wizardInviteTokenExpiresLabel: 'Invitation Token Expires',
    wizardInviteAccessDurationLabel: 'Grant Access Duration',
    wizardInviteDevTokenNotice: 'Academic Prototype Note: For demonstration and testing, you can use the token below to simulate recipient acceptance in another browser session:',
    wizardBtnReturnOverview: 'Return to Family Sharing',
    wizardDiscardModalTitle: 'Discard Invitation?',
    wizardDiscardModalMessage: 'You have unsaved changes in this sharing wizard. Leaving will reset your selections.',
    wizardDiscardKeepEditing: 'Keep Editing',
    wizardDiscardConfirm: 'Discard & Leave',

    // Family Invitation Acceptance (Screen 05)
    screen05HeroTitle: 'Invitation to Access Health Documents',
    screen05HeroSubtitle: 'A family member has invited you to view specific health documents on MediVault AI.',
    screen05CardTitle: 'Sign In or Register',
    screen05CardSubtitle: 'To view this invitation, please sign in to your MediVault AI account or create a new account with the invited email address.',
    screen05TabSignIn: 'Sign In',
    screen05TabSignInDesc: 'I already have a MediVault AI account.',
    screen05TabRegister: 'Create New Account',
    screen05TabRegisterDesc: "I'm new to MediVault AI.",
    screen05EmailLabel: 'Email Address (Invited)',
    screen05EmailPlaceholder: 'Enter the email address you were invited on',
    screen05PasswordLabel: 'Password',
    screen05PasswordPlaceholder: 'Enter your password',
    screen05ForgotPassword: 'Forgot password?',
    screen05SignInBtn: 'Sign In and Continue ->',
    screen05RegisterBtn: 'Create Account and Continue ->',
    screen05FullNameLabel: 'Full Name',
    screen05FullNamePlaceholder: 'Enter your full name',
    screen05ConfirmPasswordLabel: 'Confirm Password',
    screen05ConfirmPasswordPlaceholder: 'Confirm your password',
    screen05TermsAgreement: 'I agree to the Terms of Service and Privacy Policy',
    screen05PrivacyTitle: 'Your Privacy & Security',
    screen05Pillar1Title: 'Secure & Private',
    screen05Pillar1Desc: 'Access only the documents specifically shared with you.',
    screen05Pillar2Title: 'Time-Limited',
    screen05Pillar2Desc: "Your access will expire automatically based on the patient's settings.",
    screen05Pillar3Title: 'Patient Controlled',
    screen05Pillar3Desc: 'The patient can revoke access at any time.',
    screen05AdvisoryNotice: 'You must sign in or register with the same email address that received the invitation.',
    screen05MismatchTitle: 'Account Mismatch',
    screen05MismatchDesc: 'You are currently signed in as {email}. This invitation was sent to a different email address.',
    screen05SwitchAccountBtn: 'Switch Account',
    screen05ReturnDashboardBtn: 'Return to Dashboard',
    screen05UnverifiedTitle: 'Email Verification Required',
    screen05UnverifiedDesc: 'Your email address is not yet verified. Please verify your email before reviewing this invitation.',
    screen05ResendVerificationBtn: 'Resend Verification Link',
    screen05InvalidTitle: 'Invitation Unavailable',
    screen05InvalidDesc: 'This invitation link is invalid, expired, or has been cancelled.',
    screen05BackToHomeBtn: 'Back to Home',
    screen05VerifiedReadyTitle: 'Identity Verified — Ready for Checkpoint 4',
    screen05VerifiedReadyDesc: 'You are signed in as the authorized recipient. Review manifest and decision controls will be loaded in Checkpoint 4.',

    // Screen 05: Checkpoint 4 (Review Manifest & Actions)
    screen05ReviewTitle: 'Step 2: Review Invitation',
    screen05ReviewSubtitle: 'Review the invitation details, selected documents, permissions, and access duration before making your decision.',
    screen05ReviewPrivacyTitle: 'Your Privacy & Control',
    screen05ReviewNoAccessNotice: 'No access will be granted until you explicitly accept this invitation.',
    screen05DetailsHeading: 'Invitation Details',
    screen05InvitedBy: 'Invited by',
    screen05AccessPermission: 'Access Permission',
    screen05AccessDuration: 'Access Duration',
    screen05DurationFromAcceptance: '{days} days from acceptance',
    screen05AcceptanceDeadline: 'Must accept before',
    screen05ViewOnly: 'View Only',
    screen05ViewAndDownload: 'View & Download',
    screen05ViewOnlyDesc: 'Allows reading report contents in-browser; raw file download is restricted.',
    screen05ViewAndDownloadDesc: 'Allows reading report contents and downloading authorized document attachments.',
    screen05PersonalNote: 'Personal Note from Inviter',
    screen05SelectedDocuments: 'Selected Documents',
    screen05CategoryLab: 'Lab Report',
    screen05CategoryImaging: 'Imaging',
    screen05CategoryPrescription: 'Prescription',
    screen05CategoryDischarge: 'Discharge Summary',
    screen05CategoryOther: 'Other Document',
    screen05DisclosuresTitle: 'Access Terms & Privacy Boundary Disclosures',
    screen05DisclosureOwnership: 'The patient retains complete ownership and may revoke access at any time.',
    screen05DisclosureRevocation: 'Revocation denies new requests. Previously obtained copies cannot be recalled.',
    screen05DisclosureScreenshots: 'View Only mode restricts file downloads within MediVault AI, but cannot prevent hardware-level photography or operating system screenshots.',
    screen05ConsentCheckbox: 'I understand and accept the access permissions, boundaries, and privacy disclosures.',
    screen05BtnBack: '← Back',
    screen05BtnDecline: 'Decline Invitation',
    screen05BtnAccept: 'Accept Invitation ✓',
    screen05BtnAccepting: 'Accepting...',
    screen05BtnDeclining: 'Declining...',
    screen05DeclineModalTitle: 'Decline Invitation',
    screen05DeclineModalWarning: 'Are you sure you want to decline this invitation? You will not receive access to any of the shared documents.',
    screen05DeclineReasonLabel: 'Reason for declining (Optional)',
    screen05DeclineReasonPlaceholder: 'Let the patient know why you are declining (optional)...',
    screen05DeclineReasonDisclaimer: 'Do NOT enter sensitive personal or medical health information.',
    screen05DeclineKeepBtn: 'Keep Invitation',
    screen05DeclineConfirmBtn: 'Confirm Decline',
    screen05AcceptedTitle: 'Invitation Accepted Successfully!',
    screen05AcceptedSubtitle: 'You now have authorized access to the shared documents.',
    screen05AcceptedSummaryHeading: 'Granted Access Summary',
    screen05AcceptedPermission: 'Permission Level',
    screen05AcceptedDocuments: 'Authorized Documents',
    screen05AcceptedExpires: 'Access Valid Until',
    screen05AcceptedWorkspaceNotice: 'Document grants are now active. Recipient clinical viewing workspace is scheduled for future release. You can return to your dashboard or sign in again whenever access is needed.',
    screen05AcceptedDashboardBtn: 'Go to Dashboard',
    screen05DeclinedTitle: 'Invitation Declined',
    screen05DeclinedSubtitle: 'You have declined access to these documents. Zero access grants were created and the patient has been notified.',
    screen05DeclinedHomeBtn: 'Return to Home',

    // Screen 06: Recipient Shared Documents Workspace
    screen06Pill: 'Shared With Me',
    screen06Title: 'Health Documents Shared With You',
    screen06Subtitle: 'Documents your family members have shared with you for a limited time.',
    screen06MetricSharedDocs: 'Shared Documents',
    screen06MetricSharingMembers: 'Sharing Members',
    screen06MetricAccessTypes: 'Access Types',
    screen06MetricAccessTypesSub: '(View Only, View & Download)',
    screen06MetricEarliestExpiry: 'Earliest Expiry',
    screen06MetricDays: 'days',
    screen06MetricNoExpiry: 'None',
    screen06FiltersHeading: 'Filters',
    screen06FilterSharingMember: 'Sharing Member',
    screen06FilterAccessPermission: 'Access Permission',
    screen06FilterAccessStatus: 'Access Status',
    screen06FilterCategory: 'Document Category',
    screen06ClearFilters: 'Clear Filters',
    screen06MobileFilterBtn: 'Filters',
    screen06FilterDrawerTitle: 'Filter Shared Documents',
    screen06ApplyFilters: 'Apply Filters',
    screen06SearchPlaceholder: 'Search shared documents...',
    screen06SortBy: 'Sort by:',
    screen06SortNewest: 'Newest',
    screen06SortOldest: 'Oldest',
    screen06SortTitle: 'Title (A-Z)',
    screen06SortExpiry: 'Earliest Expiry',
    screen06DocumentsCount: 'Shared Documents',
    screen06StatusActive: 'Active',
    screen06StatusExpired: 'Expired',
    screen06StatusRevoked: 'Revoked',
    screen06PermViewOnly: 'View Only',
    screen06PermViewDownload: 'View & Download',
    screen06SharedBy: 'Shared by {name}',
    screen06ExpiresInDays: 'Expires in {days} days',
    screen06ExpiresToday: 'Expires today',
    screen06ExpiredOn: 'Expired on {date}',
    screen06RevokedOn: 'Access Revoked',
    screen06ViewDetails: 'View Details',
    screen06TransitionNotice: 'Download expires in {days}d; View-only continues',
    screen06UnavailableNotice: 'Document unavailable or removed by owner',
    screen06EmptyTitle: 'No Health Documents Shared With You Yet',
    screen06EmptyDesc: 'When family members share lab reports, prescriptions, or medical records with you, they will securely appear in this workspace.',
    screen06NoResultsTitle: 'No Matching Shared Documents',
    screen06NoResultsDesc: 'Try clearing some filters or searching with a different term.',
    screen06Loading: 'Loading shared health documents...',
    screen06ErrorTitle: 'Unable to Load Shared Documents',
    screen06RetryBtn: 'Retry',
    screen06Checkpoint4ModalNotice: 'Document details and verified downloads are scheduled for Checkpoint 4.',
    screen06Checkpoint4ModalTitle: 'Checkpoint 4 Scheduled',
    screen06PaginationShowing: 'Showing {start}-{end} of {total} documents',
    screen06PrevPage: 'Previous',
    screen06NextPage: 'Next',

    // Screen 06: Checkpoint 4 (Document Details & Authorized File Downloads)
    screen06DetailModalTitle: 'Shared Document Details',
    screen06DetailModalSubtitle: 'Live-verified authorization and document metadata',
    screen06DetailRevalidating: 'Verifying current access permissions...',
    screen06DetailSectionDocument: 'Document Information',
    screen06DetailSectionProvenance: 'Sharing & Provenance',
    screen06DetailSectionPermissions: 'Access & Permission Terms',
    screen06DetailLabelFileName: 'Original File Name',
    screen06DetailLabelCategory: 'Document Category',
    screen06DetailLabelFileSize: 'File Size',
    screen06DetailLabelMimeType: 'File Format',
    screen06DetailLabelDocDate: 'Document Date',
    screen06DetailLabelSharedDate: 'Uploaded / Shared Date',
    screen06DetailLabelSharedBy: 'Shared By (Patient)',
    screen06DetailLabelRelationship: 'Family Relationship',
    screen06DetailRelationshipUnspecified: 'Family Member',
    screen06DetailLabelStatus: 'Current Access Status',
    screen06DetailLabelPermission: 'Effective Permission',
    screen06DetailLabelMetadataExpiry: 'Access Valid Until',
    screen06DetailLabelDownloadExpiry: 'Download Permitted Until',
    screen06DetailViewOnlyHeading: 'View Only Access — Download Restricted',
    screen06DetailViewOnlyExactNotice:
      'View Only access lets you review the information currently available for this shared document. Downloading the original file is not permitted.',
    screen06DetailViewOnlyScreenshotNotice:
      'Software controls block file downloads, but cannot prevent hardware photography or operating system screenshots.',
    screen06DetailDownloadHeading: 'View & Download Authorized',
    screen06DetailDownloadNotice:
      'You are authorized to download the original encrypted PDF document. Once downloaded to your device, revocation cannot recall local copies.',
    screen06DetailPatientRevokeNotice:
      'The patient retains full ownership and may revoke access at any time.',
    screen06DetailDownloadBtn: 'Download Original',
    screen06DetailDownloadPreparing: 'Preparing download...',
    screen06DetailDownloadInitiated: 'Download initiated — check your browser downloads.',
    screen06DetailCloseBtn: 'Close',
    screen06DetailPermDeniedTitle: 'Download Not Permitted',
    screen06DetailPermDeniedDesc:
      'This document is shared with View Only access, or your download window has expired. Downloading the original file is not permitted.',
    screen06DetailExpiredTitle: 'Access Expired',
    screen06DetailExpiredDesc:
      'The sharing duration for this document has ended. Protected document details and file downloads are no longer available.',
    screen06DetailRevokedTitle: 'Access Revoked by Patient',
    screen06DetailRevokedDesc:
      'The patient has revoked access to this shared document. Protected details have been cleared and downloads are blocked.',
    screen06DetailUnavailableTitle: 'Document No Longer Available',
    screen06DetailUnavailableDesc:
      "This document was removed from the patient's Health Vault or is no longer available for family sharing.",
    screen06DetailSessionExpiredTitle: 'Session Expired — Sign In Required',
    screen06DetailSessionExpiredDesc:
      'Your authentication session has expired. Please sign in again to verify your identity and access shared documents.',
    screen06DetailSignInBtn: 'Sign In Again',
    screen06DetailDownloadNetworkError:
      'Network error while requesting download. Please check your connection and try again.',
    screen06DetailDownloadServerError:
      'Unable to decrypt or stream document right now. Please try again shortly.',
  },
  ne: {
    // Navigation
    navDashboard: 'ड्यासबोर्ड',
    navVault: 'स्वास्थ्य भल्ट',
    navAI: 'एआई व्याख्या',
    navFamily: 'परिवार साझेदारी',
    navCaregivers: 'अस्पताल सहयोगी',
    navNotifications: 'सूचनाहरू',
    navSettings: 'प्रोफाइल र सेटिङ',
    navProfile: 'प्रोफाइल',
    navLogout: 'लग आउट',
    patientAccount: 'बिरामी खाता',

    // Header
    searchPlaceholder: 'रिपोर्ट, कागजात वा मद्दत खोज्नुहोस्...',
    searchAriaLabel: 'मेडिकल रिपोर्ट र स्वास्थ्य कागजात खोज्नुहोस्',
    searchShortcut: 'Ctrl K',
    languageSelect: 'नेपाली',
    notificationsTitle: 'सूचनाहरू',
    markAllAsRead: 'सबै पढिएको जनाउनुहोस्',
    noNotifications: 'कुनै नयाँ सूचना छैन',
    profileMenuTitle: 'बिरामी प्रोफाइल',
    accountSettings: 'खाता सेटिङ',
    securityPrivacy: 'सुरक्षा र पहुँच',

    // Hero
    greetingMorning: 'शुभ प्रभात',
    greetingAfternoon: 'शुभ दिउँसो',
    greetingEvening: 'शुभ सन्ध्या',
    heroSubtitle: 'तपाईंको स्वास्थ्य जानकारी, एकै सुरक्षित ठाउँमा व्यवस्थित।',
    uploadReportBtn: 'रिपोर्ट अपलोड गर्नुहोस्',
    exploreVaultBtn: 'मेरो भल्ट हेर्नुहोस्',
    healthInYourHands: 'तपाईंको स्वास्थ्य, तपाईंको हातमा ♡',
    secureSimpleTogether: 'सुरक्षित। सरल। सँगै।',

    // Summary Cards
    cardReportsTitle: 'मेरा मेडिकल रिपोर्टहरू',
    cardReportsSubtitle: 'अपलोड गरिएका कागजातहरू',
    cardFamilyTitle: 'परिवारसँग साझा',
    cardFamilySubtitle: 'परिवारका सदस्यहरू',
    cardAITitle: 'एआई व्याख्याहरू',
    cardAISubtitle: 'व्याख्या गरिएका रिपोर्टहरू',
    demoDataNotice: 'नमुना तथ्याङ्क',

    // Recent Reports
    recentReportsTitle: 'हालैका मेडिकल रिपोर्टहरू',
    viewAllLink: 'सबै हेर्नुहोस् →',
    filterAll: 'सबै',
    filterBloodTests: 'रगत परीक्षण',
    filterXRay: 'एक्स-रे',
    filterPrescription: 'प्रेस्क्रिप्सन',
    filterCheckup: 'स्वास्थ्य जाँच',
    filterMoreReports: 'रिपोर्टहरू',
    thDocumentName: 'कागजातको नाम',
    thCategory: 'वर्ग',
    thDateUploaded: 'अपलोड मिति',
    thStatus: 'स्थिति',
    thAction: 'कार्य',
    statusProcessed: 'सम्पन्न',
    statusAnalyzing: 'विश्लेषण हुँदै',
    statusPending: 'प्रतीक्षारत',
    actionView: 'हेर्नुहोस्',
    actionDownload: 'नमुना PDF डाउनलोड',
    actionShare: 'परिवारसँग साझा',
    actionAiExplain: 'एआई व्याख्या हेर्नुहोस्',
    emptyReportsTitle: 'कुनै मेडिकल रिपोर्ट फेला परेन',
    emptyReportsDesc: 'कृपया अर्को शब्द खोजी हेर्नुहोस् वा फिल्टर परिवर्तन गर्नुहोस्।',
    resetFiltersBtn: 'फिल्टर रिसेट गर्नुहोस्',

    // AI Explanation Preview
    aiPreviewTitle: 'एआई व्याख्या पूर्वावलोकन',
    aiPreviewSubtitle: 'तपाईंको मेडिकल रिपोर्टहरू सरल भाषामा बुझ्नुहोस्।',
    aiTryNow: 'अहिले प्रयास गर्नुहोस् →',
    sampleBadge: 'नमुना',
    exploreAIBtn: 'एआई व्याख्या अन्वेषण गर्नुहोस्',
    medicalDisclaimer:
      'एआई व्याख्या जानकारीका लागि मात्र हो र यसले चिकित्सकीय सल्लाहलाई प्रतिस्थापन गर्दैन।',

    // Family Sharing
    familySharingTitle: 'परिवार साझेदारी',
    manageLink: 'व्यवस्थापन →',
    familySubtitle: 'विश्वसनीय परिवारका सदस्यहरूसँग रिपोर्टहरू साझा गर्नुहोस्।',
    canViewStatus: 'हेर्न मिल्ने',
    pendingStatus: 'पेन्डिङ',
    inviteFamilyBtn: 'परिवार आमन्त्रण',

    // Quick Actions
    quickActionsTitle: 'द्रुत कार्यहरू',
    qaUploadReport: 'रिपोर्ट अपलोड',
    qaViewReports: 'रिपोर्ट हेर्नुहोस्',
    qaAIExplanation: 'एआई व्याख्या',
    qaManageFamily: 'परिवार व्यवस्थापन',
    qaFindCaregiver: 'अस्पताल सहयोगी',

    // Mobile Bottom Nav
    tabHome: 'गृह',
    tabVault: 'भल्ट',
    tabAI: 'एआई',
    tabFamily: 'परिवार',
    tabMore: 'थप',

    // Modals & Banners
    closeModal: 'बन्द गर्नुहोस्',
    demoReportModalTitle: 'मेडिकल रिपोर्ट पूर्वावलोकन (प्रदर्शन नमुना)',
    demoReportNotice:
      'यो इन्टरफेस परीक्षणका लागि तयार गरिएको नमुना प्रदर्शन रिपोर्ट हो। यहाँ कुनै वास्तविक बिरामी स्वास्थ्य विवरण छैन।',
    keyFindingsHeader: 'मुख्य स्वास्थ्य सूचकहरू (सरलीकृत)',
    doctorInCharge: 'सम्बन्धित चिकित्सक / विशेषज्ञ',
    fileDetails: 'फाइल विवरण',
    demoUploadTitle: 'मेडिकल रिपोर्ट अपलोड (नमुना)',
    demoUploadSubtitle:
      'प्रयोगशाला रिपोर्ट, एक्स-रे वा प्रेस्क्रिप्सन कागजात अपलोड सिमुलेट गर्नुहोस्।',
    demoUploadDropzone: 'यहाँ फाइल तानेर ल्याउनुहोस् वा ब्राउज गर्न क्लिक गर्नुहोस्',
    demoUploadSupported: 'समर्थित नमुना ढाँचा: PDF, JPG, PNG (अधिकतम १५MB)',
    demoUploadNotice:
      'फेज २B मा फाइल अपलोडको सिमुलेसन मात्र गरिएको छ। वास्तविक सर्भरमा भण्डारण फेज २C मा हुनेछ।',
    demoUploadSubmit: 'अपलोड सिमुलेट गर्नुहोस्',
    inviteFamilyTitle: 'परिवारका सदस्यलाई आमन्त्रण गर्नुहोस् (नमुना)',
    inviteFamilySubtitle:
      'विश्वसनीय परिवारका सदस्यहरूलाई चयन गरिएका मेडिकल रिपोर्ट हेर्ने अनुमति दिनुहोस्।',
    inviteNameLabel: 'परिवारका सदस्यको पूरा नाम',
    inviteRelationLabel: 'सम्बन्ध (उदा. बुबा, आमा, बहिनी)',
    inviteSubmit: 'आमन्त्रण पठाउनुहोस्',
    comingSoonTitle: 'सुविधा विकासको क्रममा छ',
    comingSoonDesc:
      'यो सेवा आगामी MediVault AI संस्करणका लागि योजना गरिएको छ, जसमा गैर-चिकित्सकीय अस्पताल भ्रमण सहयोगका लागि प्रमाणित अस्पताल सहयोगी (बिरामी सहायता सहायक) समन्वय समावेश छ।',
    comingSoonClose: 'बुझें',

    // Phase 2C.1 Health Vault Extensions
    vaultTitle: 'मेरो स्वास्थ्य भल्ट',
    vaultSubtitle: 'तपाईंको मेडिकल कागजातहरू, एकै ठाउँमा व्यवस्थित।',
    vaultDemoBanner:
      'यो नमुना कागजातसहितको प्रदर्शन दृश्य हो। सुरक्षित भण्डारण, इन्क्रिप्सन र एआई प्रशोधन पछिल्ला चरणहरूमा कार्यान्वयन हुनेछ।',
    uploadDocumentBtn: 'कागजात अपलोड गर्नुहोस्',
    privateOrganizedControl: 'निजी। व्यवस्थित। तपाईंको नियन्त्रणमा।',
    searchVaultPlaceholder: 'कागजातको नाम, वर्ग वा शब्द खोज्नुहोस्...',
    searchVaultMobile: 'कागजात खोज्नुहोस्...',
    allCategories: 'सबै वर्गहरू',
    catLabReports: 'प्रयोगशाला रिपोर्ट',
    catPrescriptions: 'प्रेस्क्रिप्सन',
    catImaging: 'इमेजिङ रिपोर्ट',
    catDischarge: 'डिस्चार्ज सारांश',
    catConsultation: 'परामर्श टिपोट',
    catOther: 'अन्य मेडिकल कागजात',
    fileType: 'फाइल प्रकार',
    allFileTypes: 'सबै फाइल ढाँचा',
    allStatus: 'सबै स्थिति',
    statusUploaded: 'अपलोड गरिएको',
    statusPendingReview: 'समीक्षा बाँकी',
    statusReviewed: 'समीक्षा सम्पन्न',
    statusNotAvailable: 'विवरण उपलब्ध छैन',
    sortNewest: 'क्रम: नयाँ पहिले',
    sortOldest: 'क्रम: पुरानो पहिले',
    sortName: 'क्रम: कागजातको नाम',
    sortRecentlyAdded: 'क्रम: हालै थपिएको',
    viewGrid: 'ग्रिड',
    viewList: 'सूची',
    filterPanelTitle: 'कागजात फिल्टर गर्नुहोस्',
    dateRangeFrom: 'सुरु मिति',
    dateRangeTo: 'अन्तिम मिति',
    applyFilters: 'फिल्टर लागू गर्नुहोस्',
    clearFilters: 'फिल्टर हटाउनुहोस्',
    documentDate: 'कागजात मिति',
    addedDate: 'थपिएको मिति',
    facility: 'स्वास्थ्य संस्था',
    physician: 'सम्बन्धित चिकित्सक',
    viewDocument: 'कागजात हेर्नुहोस्',
    editTitle: 'शीर्षक सम्पादन (नमुना)',
    changeCategory: 'वर्ग परिवर्तन (नमुना)',
    deleteDocument: 'कागजात मेटाउनुहोस् (नमुना)',
    deleteConfirmTitle: 'कागजात मेटाउने पुष्टि (नमुना)',
    deleteConfirmDesc:
      'के तपाईं यो नमुना कागजात हालको सत्रबाट हटाउन निश्चित हुनुहुन्छ? तपाईं जुनसुकै बेला नमुना कागजातहरू पुनः प्राप्त गर्न सक्नुहुन्छ।',
    confirmDeleteBtn: 'मेटाउनुहोस्',
    cancelBtn: 'रद्द गर्नुहोस्',
    downloadBtn: 'डाउनलोड',
    shareFamilyComingSoon: 'परिवारसँग साझा (छिट्टै)',
    explainAIComingSoon: 'एआईबाट व्याख्या (छिट्टै)',
    backToVault: 'मेरो स्वास्थ्य भल्टमा फर्कनुहोस्',
    originalPreview: 'मूल कागजात पूर्वावलोकन',
    previewUnavailable: 'पूर्वावलोकन उपलब्ध छैन',
    previewUnavailableDesc: 'फेज २C.१ मा यो फाइल ढाँचाका लागि भिजुअल पूर्वावलोकन उपलब्ध छैन।',
    documentDetails: 'कागजात विवरण',
    notesHeader: 'व्यक्तिगत टिपोट',
    notesPlaceholder: 'यस कागजात बारे आफ्नो टिपोट लेख्नुहोस्...',
    saveNoteBtn: 'टिपोट सुरक्षित गर्नुहोस् (नमुना)',
    noteSaved: 'नमुना टिपोट सुरक्षित भयो!',
    editDetailsBtn: 'विवरण सम्पादन गर्नुहोस् (नमुना)',
    summaryHeader: 'नमुना क्लिनिकल निष्कर्ष सारांश',
    uploadModalTitle: 'मेडिकल कागजात अपलोड',
    uploadModalSubtitle: 'अपलोड नमुना परीक्षणका लागि आफ्नो डिभाइसबाट मेडिकल कागजात चयन गर्नुहोस्।',
    dragDropNotice: 'यहाँ फाइल तानेर ल्याउनुहोस्',
    orBrowseFiles: 'वा फाइल ब्राउज गर्नुहोस्',
    supportedFiles: 'समर्थित फाइल: PDF, PNG, JPG, JPEG • अधिकतम फाइल आकार: १० MB',
    fileSizeError: 'फाइल १० MB भन्दा ठूलो छ (चयन गरिएको फाइल आकार:',
    fileTypeError: 'असमर्थित फाइल ढाँचा। कृपया मान्य PDF, PNG वा JPG कागजात चयन गर्नुहोस्।',
    uploadNoticePrototype:
      'यो नमुना परीक्षण मात्र हो। फाइल सर्भरमा अपलोड वा भण्डारण हुने छैन। सुरक्षित अपलोड पछिल्लो चरणमा कार्यान्वयन हुनेछ।',
    continueUploadDemo: 'जारी राख्नुहोस् (नमुना)',
    uploadSuccessMessage:
      'सुरक्षित अपलोड पछिल्लो चरणका लागि विकास हुँदैछ। फाइल सफलतापूर्वक प्रमाणित भयो र खाली गरियो।',
    privacyNoticeTitle: 'गोपनीयता तथा सुरक्षा मापदण्ड (योजनाबद्ध संरचना)',
    privacyPrivateDefault:
      'निजी पूर्वनिर्धारित: तपाईंको स्वास्थ्य भल्टमा तपाईंको मात्र पहुँच हुनेछ।',
    privacyGranularShare: 'विशिष्ट नियन्त्रण: कुन कागजात कोसँग साझा गर्ने निर्णय तपाईंको हातमा।',
    privacyRevocable:
      'फिर्ता लिन सकिने पहुँच: जुनसुकै बेला साझेदारी अनुमति परिवर्तन वा रद्द गर्न सकिने।',
    privacyNoticeNote:
      '* यी बुँदाहरूले योजनाबद्ध गोपनीयता संरचना प्रस्तुत गर्दछ। हाल देखाइएका सम्पूर्ण कागजातहरू नमुना हुन्।',
    noVaultDocsFound: 'कुनै मेडिकल कागजात फेला परेन',
    noVaultDocsDesc:
      'कृपया खोजी शब्द परिवर्तन गर्नुहोस्, फिल्टर हटाउनुहोस् वा अर्को वर्ग चयन गर्नुहोस्।',
    resetVaultFilters: 'फिल्टर रिसेट गर्नुहोस्',

    // Document Intelligence (Phase 2D.1)
    intelligenceTitle: 'कागजात इन्टेलिजेन्स',
    intelligenceSubtitle: 'मूल कागजातको साथमा एआई-निष्कर्षित जानकारी समीक्षा गर्नुहोस्',
    betaBadge: 'बेटा',
    demoDataBadge: 'नमुना डेटा',
    originalDocument: 'मूल कागजात',
    extractedInformation: 'निष्कर्षित जानकारी',
    reviewValidation: 'समीक्षा तथा प्रमाणीकरण',
    reviewProgress: 'समीक्षा प्रगति',
    itemsRequiringAttention: 'ध्यान दिनुपर्ने विषयहरू',
    reviewChecklist: 'समीक्षा चेकलिस्ट',
    importantNotice: 'महत्त्वपूर्ण सूचना',
    importantNoticeText:
      'एआई-निष्कर्षित जानकारीमा त्रुटिहरू हुन सक्छन्। सधैं मूल कागजातसँग महत्त्वपूर्ण स्वास्थ्य विवरण प्रमाणीकरण गर्नुहोस् र योग्य स्वास्थ्यकर्मीको सल्लाह लिनुहोस्।',
    documentActions: 'कागजात कार्यहरू',
    downloadOriginal: 'मूल फाइल डाउनलोड',
    viewInVault: 'हेल्थ भल्टमा हेर्नुहोस्',
    shareFuture: 'साझा गर्नुहोस् (भविष्यमा)',
    tabSummary: 'सारांश',
    tabLabResults: 'ल्याब नतिजा',
    tabMedications: 'औषधिहरू',
    tabFacility: 'चिकित्सक तथा संस्था',
    tabRawJson: 'कच्चा JSON',
    patientInfoSection: 'बिरामीको विवरण',
    reportInfoSection: 'रिपोर्ट विवरण',
    labResultsSection: 'प्रयोगशाला नतिजाहरू',
    medicationsSection: 'औषधिहरू',
    generalNotesSection: 'सामान्य टिपोट',
    editBtn: 'सम्पादन',
    editAllBtn: 'सबै सम्पादन',
    saveCorrectionsBtn: 'बिरामी सुधार सुरक्षित गर्नुहोस् (नमुना मात्र)',
    cancelCorrectionBtn: 'रद्द गर्नुहोस्',
    confidenceHigh: 'उच्च',
    confidenceMedium: 'मध्यम',
    confidenceLow: 'न्यून',
    statusNeedsReview: 'समीक्षा आवश्यक',
    statusPatientReviewed: 'बिरामीद्वारा समीक्षित',
    statusQualifiedReview: 'योग्य समीक्षा आवश्यक',
    statusNotProcessed: 'प्रशोधन नभएको',
    statusUnableToRead: 'पढ्न नसकिएको',
    statusExtractionAvailable: 'निष्कर्षण उपलब्ध',
    pageLabel: 'पृष्ठ',
    zoomIn: 'जुम बढाउनुहोस्',
    zoomOut: 'जुम घटाउनुहोस्',
    fitWidth: 'चौडाइ मिलाउनुहोस्',
    medicationWarningAlert:
      'औषधिको जानकारी अपूर्ण वा अस्पष्ट हुन सक्छ। कृपया मूल कागजातसँग प्रमाणित गर्नुहोस् र स्वास्थ्यकर्मीको सल्लाह लिनुहोस्।',
    editFieldModalTitle: 'निष्कर्षित विवरण सम्पादन गर्नुहोस्',
    originalExtractedValue: 'मूल निष्कर्षित मान',
    referenceRangeLabel: 'सन्दर्भ दायरा',
    sourceLocationLabel: 'स्रोत स्थान',
    editValueLabel: 'मान सम्पादन',
    reasonOptional: 'सुधारको कारण (ऐच्छिक)',
    reasonPlaceholder: 'जस्तै: OCR ले १४.१ को सट्टा १४.२ पढ्यो',
    saveCorrectionModalBtn: 'सुरक्षित गर्नुहोस्',
    demoCorrectionDisclaimer: 'यो नमुना सुधार हो र स्थायी रूपमा सुरक्षित हुने छैन।',
    fieldTestName: 'परीक्षणको नाम',
    fieldExtractedValue: 'निष्कर्षित मान',
    fieldUnit: 'इकाइ',
    fieldConfidence: 'विश्वसनीयता',
    fieldSource: 'स्रोत',
    fieldActions: 'कार्यहरू',
    showAllResults: 'सबै नतिजाहरू देखाउनुहोस्',
    demoBannerNotice:
      'यो काल्पनिक नमुना डेटा प्रयोग गरेर कागजात इन्टेलिजेन्सको प्रदर्शन हो। कुनै वास्तविक मेडिकल विश्लेषण गरिएको छैन।',
    mobileViewExtractedCTA: 'निष्कर्षित जानकारी हेर्नुहोस्',
    mobileBackToDoc: 'मूल',
    mobileExtractedTab: 'निष्कर्षित',
    mobileReviewTab: 'समीक्षा',
    stateSwitcherLabel: 'नमुना अवस्था:',
    unsavedChangesTitle: 'असुरक्षित सुधारहरू',
    unsavedChangesMessage: 'तपाईंसँग असुरक्षित सुधारहरू छन्। के तपाईं तिनीहरूलाई हटाउन चाहनुहुन्छ?',
    discardBtn: 'हटाउनुहोस्',
    keepEditingBtn: 'सम्पादन जारी राख्नुहोस्',

    // Family Sharing Overview (Screen 03)
    familySharingHeading: 'परिवार साझेदारी',
    familySharingPageSubtitle:
      'आफ्ना विश्वासिला परिवारका सदस्यहरूसँग छानिएका स्वास्थ्य कागजातहरू साझा गर्नुहोस्।',
    shareDocumentsBtn: 'कागजात साझा गर्नुहोस्',
    privacyYourControlTitle: 'तपाईंको नियन्त्रण',
    privacyYourControlDesc: 'के साझा गर्ने भन्ने ठ्याक्कै तपाईं छान्नुहोस्।',
    privacySecureSharingTitle: 'सुरक्षित साझेदारी',
    privacySecureSharingDesc: 'पहुँच अनुमति-नियन्त्रित छ।',
    privacyTrustedAccessTitle: 'विश्वसनीय पहुँच',
    privacyTrustedAccessDesc: 'तपाईंले अनुमति दिनुभएको मात्र परिवारले हेर्न पाउँछन्।',
    tabSharedWith: 'साझेदारी गरिएका',
    tabPendingInvitations: 'पर्खाइमा रहेका निमन्त्रणाहरू',
    tabAccessRequests: 'पहुँच अनुरोधहरू',
    tabSharingHistory: 'साझेदारी इतिहास',
    peopleWithAccessTitle: 'पहुँच भएका व्यक्तिहरू',
    peopleWithAccessSubtitle:
      'तपाईंले साझा गरेका स्वास्थ्य कागजातहरू हेर्न सक्ने परिवारका सदस्यहरू।',
    thMember: 'सदस्य',
    thRelationship: 'सम्बन्ध',
    thSharedDocuments: 'साझेदारी गरिएका कागजात',
    thPermissions: 'अनुमतिहरू',
    thActions: 'कार्यहरू',
    permViewOnly: 'हेर्न मात्र मिल्ने',
    permViewAndDownload: 'हेर्न र डाउनलोड गर्न मिल्ने',
    memberStatusActive: 'सक्रिय',
    memberStatusPending: 'प्रतीक्षारत',
    memberStatusRevoked: 'रद्द गरिएको',
    actionViewAccess: 'पहुँच हेर्नुहोस्',
    actionManagePermissions: 'अनुमति व्यवस्थापन',
    actionRevokeAccess: 'पहुँच रद्द गर्नुहोस्',
    documentsCountLabel: 'कागजातहरू',
    recentActivityTitle: 'हालैको गतिविधि',
    viewAllActivity: 'सबै हेर्नुहोस्',
    howItWorksTitle: 'पारिवारिक साझेदारी कसरी काम गर्छ?',
    step1Title: 'कागजातहरू छान्नुहोस्',
    step1Desc: 'साझा गर्नका लागि निश्चित रिपोर्टहरू छान्नुहोस्।',
    step2Title: 'परिवारका सदस्यलाई निमन्त्रणा गर्नुहोस्',
    step2Desc: 'इमेल वा फोन मार्फत सुरक्षित निमन्त्रणा पठाउनुहोस्।',
    step3Title: 'अनुमतिहरू सेट गर्नुहोस्',
    step3Desc: 'हेर्न मात्र वा डाउनलोड पनि गर्न सकिने गरी म्याद सहित अनुमति दिनुहोस्।',
    step4Title: 'कुनै पनि समय समीक्षा गर्नुहोस्',
    step4Desc: 'साझा गरिएका सदस्यहरू हेर्नुहोस् र आवश्यक परे पहुँच रद्द गर्नुहोस्।',
    emptySharedTitle: 'हालसम्म कुनै परिवारका सदस्य थपिएको छैन',
    emptySharedDesc:
      'तपाईंले परिवारका सदस्यहरूसँग कुनै कागजात साझा गर्नुभएको छैन। कागजात साझा गरेपछि तपाईंको विश्वासिलो परिवार यहाँ देखिनेछ।',
    emptyPendingTitle: 'कुनै प्रतीक्षारत निमन्त्रणा छैन',
    emptyPendingDesc: 'पठाइएका सबै निमन्त्रणाहरू स्वीकार गरिएका वा म्याद सकिएका छन्।',
    emptyRequestsTitle: 'कुनै पहुँच अनुरोध छैन',
    emptyRequestsDesc:
      'जब कुनै परिवारका सदस्यले स्वास्थ्य रिपोर्टमा पहुँचको अनुरोध गर्छन्, तिनीहरूको अनुरोध यहाँ तपाईंको स्वीकृतिको लागि देखा पर्नेछ।',
    emptyHistoryTitle: 'कुनै साझेदारी इतिहास छैन',
    emptyHistoryDesc: 'हेरेको, डाउनलोड गरेको र अनुमति परिवर्तनहरूको अडिट लग यहाँ देखा पर्नेछ।',
    syntheticDemoNoticeTitle: 'काल्पनिक नमुना प्रदर्शन अभिलेख',
    syntheticDemoNoticeText:
      'काल्पनिक नमुना प्रदर्शन — कुनै वास्तविक कागजात पहुँच दिइएको छैन। यो इन्टरफेसले UI मूल्याङ्कन र प्राज्ञिक प्रयोजनका लागि नमुना डेटा देखाउँछ।',
    toggleLiveStateBtn: 'वास्तविक बिरामी स्थितिमा जानुहोस्',
    toggleDemoStateBtn: 'काल्पनिक नमुना डेटा पूर्वावलोकन गर्नुहोस्',
    shareUnavailableModalTitle: 'कागजात साझेदारी सेटअप (चरण ३ माइलस्टोन)',
    shareUnavailableModalText:
      'बिरामी-नियन्त्रित कागजात साझेदारी र निमन्त्रणा सिर्जना (स्क्रिन ०४) चरण ३ को लागि तालिकाबद्ध गरिएको छ। वास्तविक निमन्त्रणाहरूका लागि कागजात चयन, अनुमति सीमा र क्रिप्टोग्राफिक प्रमाणीकरण आवश्यक पर्नेछ।',
    memberActionModalTitle: 'परिवारका सदस्यको पहुँच व्यवस्थापन',
    memberActionModalText:
      'विस्तृत अनुमति समायोजन र क्रिप्टोग्राफिक पहुँच खारेजी चरण ३ को लागि तालिकाबद्ध गरिएको छ। यस प्रोटोटाइपमा भल्टमा कुनै परिवर्तन गरिएको छैन।',
    closeDialogBtn: 'बुझें',

    // Family Sharing Wizard (Screen 04)
    wizardBreadcrumbPrefix: 'पारिवारिक साझेदारी',
    wizardBreadcrumbCurrent: 'कागजात साझेदारी',
    wizardTitle: 'कागजातहरू साझेदारी गर्नुहोस्',
    wizardSubtitle:
      'परिवारका सदस्यलाई आमन्त्रण गर्नुहोस् र चयन गरिएका स्वास्थ्य कागजातहरू सुरक्षित रूपमा साझेदारी गर्नुहोस्।',
    wizardStep1Label: 'कागजातहरू छान्नुहोस्',
    wizardStep2Label: 'प्राप्तकर्ता छान्नुहोस्',
    wizardStep3Label: 'अनुमतिहरू निर्धारण गर्नुहोस्',
    wizardStep4Label: 'समीक्षा र पुष्टि गर्नुहोस्',
    wizardRemindersTitle: 'साझेदारी सम्झौता र सुरक्षा',
    wizardReminder1: 'के साझेदारी गर्ने भन्ने ठ्याक्कै तपाईं छान्नुहुन्छ।',
    wizardReminder2: 'प्राप्तकर्ताले तपाईंले चयन गरेका कागजातहरू मात्र हेर्न पाउनेछन्।',
    wizardReminder3:
      'पहुँचको प्रकार (हेर्न वा डाउनलोड गर्न) र समयावधि तपाईंले नै निर्धारण गर्नुहुनेछ।',
    wizardStep1Heading: 'चरण १: कागजातहरू चयन गर्नुहोस्',
    wizardStep1Desc: 'तपाईंले साझेदारी गर्न चाहनुभएको विशिष्ट स्वास्थ्य कागजातहरू छान्नुहोस्।',
    wizardSearchPlaceholder: 'आफ्ना कागजातहरू खोज्नुहोस्...',
    wizardFilterAll: 'सबै',
    wizardFilterLab: 'प्रयोगशाला रिपोर्ट',
    wizardFilterImaging: 'इमेजिङ',
    wizardFilterPrescription: 'प्रेस्क्रिप्सन',
    wizardFilterOther: 'अन्य',
    wizardDocumentsSelected: '{count} वटा कागजात चयन गरियो',
    wizardClearSelection: 'चयन हटाउनुहोस्',
    wizardSelectAtLeastOne: 'अगाडि बढ्न कम्तिमा एउटा कागजात चयन गर्नुहोस्।',
    wizardStep2Heading: 'चरण २: प्राप्तकर्ता छान्नुहोस्',
    wizardStep2Desc: 'परिवारका सदस्यको इमेल र सम्बन्ध विवरण प्रविष्ट गर्नुहोस्।',
    wizardRecipientEmailLabel: 'प्राप्तकर्ताको इमेल ठेगाना',
    wizardRecipientEmailPlaceholder: 'उदा. family.member@example.com',
    wizardRecipientEmailHelp:
      'यस इमेलमा निमन्त्रणा लिङ्क पठाइनेछ। प्राप्तकर्ताले यही इमेलबाट लगइन गरी प्रमाणीकरण गर्नुपर्नेछ।',
    wizardRelationshipLabel: 'पारिवारिक सम्बन्ध (वैकल्पिक)',
    wizardRelationshipPlaceholder: 'सम्बन्ध छान्नुहोस्...',
    wizardRelationshipNotice:
      'सम्बन्ध विवरण तपाईंको व्यक्तिगत अभिलेखका लागि मात्र हो र यसले कुनै थप अधिकार दिँदैन।',
    wizardPersonalNoteLabel: 'व्यक्तिगत सन्देश (वैकल्पिक)',
    wizardPersonalNotePlaceholder: 'उदा. आमा, यहाँ मेरो पछिल्लो स्वास्थ्य परीक्षणको रिपोर्टहरू छन्।',
    wizardPersonalNoteWarning:
      'यस सन्देशमा संवेदनशील स्वास्थ्य विवरण वा गोप्य पासवर्डहरू नलेख्नुहोस्। यो सन्देश सूचनामा खुला पठाइन्छ।',
    wizardStep3Heading: 'चरण ३: अनुमतिहरू निर्धारण गर्नुहोस्',
    wizardStep3Desc: 'हेर्न मात्र वा डाउनलोड गर्न सकिने गरी म्याद सहित पहुँच निर्धारण गर्नुहोस्।',
    wizardPermViewOnlyTitle: 'हेर्न मात्र मिल्ने (सिफारिस गरिएको)',
    wizardPermViewOnlyDesc:
      'प्राप्तकर्ताले ब्राउजरमा मात्र कागजात हेर्न सक्नेछन्। फाइल डाउनलोड असक्षम हुनेछ।',
    wizardPermViewOnlyNotice:
      'जानकारी: हेर्न मात्र मिल्ने अनुमतिले सफ्टवेयर डाउनलोड रोक्छ, तर स्क्रिनसट वा बाह्य क्यामेरा खिच्न रोक्न सक्दैन।',
    wizardPermViewDownloadTitle: 'हेर्न र डाउनलोड गर्न मिल्ने',
    wizardPermViewDownloadDesc:
      'प्राप्तकर्ताले कागजात हेर्न र डिक्रिप्ट गरिएको पीडीएफ प्रतिलिपि आफ्नो डिभाइसमा सुरक्षित गर्न सक्नेछन्।',
    wizardPermViewDownloadNotice:
      'जानकारी: डाउनलोड गरिएका फाइलहरू मेडिभल्टको सुरक्षित सीमाभन्दा बाहिर जान्छन्। पहुँच रद्द गर्दा पहिले नै डाउनलोड गरिएका फाइल फिर्ता गर्न सकिँदैन।',
    wizardAccessDurationLabel: 'पहुँचको समयावधि',
    wizardDuration7Days: '७ दिन',
    wizardDuration30Days: '३० दिन (सिफारिस)',
    wizardDuration90Days: '९० दिन',
    wizardDuration1Year: '१ वर्ष',
    wizardDurationCustom: 'अन्य मिति',
    wizardDurationExpiresNotice: 'पहुँचको म्याद {date} मा समाप्त हुनेछ।',
    wizardSafeguardsTitle: 'सुरक्षा सुरक्षाहरू',
    wizardSafeguardNoEdit:
      'सम्पादन अधिकार छैन: परिवारका सदस्यले तपाईंको सक्कल कागजात फेरबदल गर्न वा हटाउन सक्दैनन्।',
    wizardSafeguardNoOnward:
      'थप साझेदारी असम्भव: प्राप्तकर्ताले अरू कसैलाई निमन्त्रणा पठाउन वा फाइल पुन: साझा गर्न सक्दैनन्।',
    wizardSafeguardRevocation:
      'तत्काल खारेजी: तपाईंले परिवार साझेदारी पृष्ठबाट जुनसुकै बेला पहुँच रद्द गर्न सक्नुहुन्छ।',
    wizardStep4Heading: 'चरण ४: समीक्षा र पुष्टि गर्नुहोस्',
    wizardStep4Desc: 'सबै विवरण समीक्षा गर्नुहोस् र निमन्त्रणा पठाउनुहोस्।',
    wizardReviewRecipientTitle: 'प्राप्तकर्ताको जानकारी',
    wizardReviewDocumentsTitle: 'चयन गरिएका कागजातहरू ({count})',
    wizardReviewPermissionsTitle: 'अनुमति र म्याद',
    wizardReviewEdit: 'सच्याउनुहोस्',
    wizardConsentCheckbox:
      'म यी विशिष्ट कागजातहरू {email} सँग साझेदारी गर्न अधिकृत गर्दछु भनी पुष्टि गर्दछु। मलाई थाहा छ कि सक्कल स्वामित्व मेरै रहनेछ र म जुनसुकै बेला यो पहुँच रद्द गर्न सक्छु।',
    wizardConsentNotice:
      'महत्वपूर्ण: प्राप्तकर्ताले लगइन र इमेल प्रमाणीकरण नगरेसम्म कुनै पनि पहुँच प्राप्त गर्ने छैनन्। निमन्त्रणा प्रतीक्षारत रहँदा कागजातहरू खुला हुँदैनन्।',
    wizardBtnCancel: 'रद्द गर्नुहोस्',
    wizardBtnBack: 'पछाडि',
    wizardBtnNext: 'अगाडि',
    wizardBtnNextRecipient: 'अगाडि: प्राप्तकर्ता छान्नुहोस्',
    wizardBtnNextPermissions: 'अगाडि: अनुमति निर्धारण गर्नुहोस्',
    wizardBtnNextReview: 'अगाडि: समीक्षा र पुष्टि',
    wizardBtnSendInvite: 'निमन्त्रणा पठाउनुहोस्',
    wizardSendingInvite: 'निमन्त्रणा पठाउँदै...',
    wizardInviteSuccessTitle: 'निमन्त्रणा सफलतापूर्वक पठाइयो!',
    wizardInviteSuccessSubtitle:
      'सुरक्षित निमन्त्रणा टोकन सिर्जना गरिएको छ। तपाईंको परिवारका सदस्यले लगइन गरी इमेल प्रमाणित नगरेसम्म स्थिति पर्खाइमा रहनेछ।',
    wizardInviteRecipientLabel: 'आमन्त्रित प्राप्तकर्ता',
    wizardInviteTokenExpiresLabel: 'निमन्त्रणा टोकनको म्याद',
    wizardInviteAccessDurationLabel: 'पहुँचको समयावधि',
    wizardInviteDevTokenNotice:
      'प्राज्ञिक प्रोटोटाइप सूचना: परीक्षण र प्रदर्शनको लागि, तपाईंले अर्को ब्राउजरमा तलको टोकन प्रयोग गर्न सक्नुहुन्छ:',
    wizardBtnReturnOverview: 'परिवार साझेदारी पृष्ठमा फर्कनुहोस्',
    wizardDiscardModalTitle: 'निमन्त्रणा रद्द गर्ने?',
    wizardDiscardModalMessage:
      'तपाईंका केही असंग्रहीत परिवर्तनहरू छन्। पृष्ठ छोड्दा तपाईंका चयनहरू हट्नेछन्।',
    wizardDiscardKeepEditing: 'जारी राख्नुहोस्',
    wizardDiscardConfirm: 'रद्द गरी फर्कनुहोस्',

    // Family Invitation Acceptance (Screen 05)
    screen05HeroTitle: 'स्वास्थ्य कागजात पहुँच गर्न आमन्त्रण',
    screen05HeroSubtitle:
      'एक परिवारका सदस्यले तपाईंलाई MediVault AI मा विशिष्ट स्वास्थ्य कागजातहरू हेर्न आमन्त्रण गर्नुभएको छ।',
    screen05CardTitle: 'साइन इन वा दर्ता गर्नुहोस्',
    screen05CardSubtitle:
      'यो आमन्त्रण हेर्नको लागि, कृपया आफ्नो MediVault AI खातामा साइन इन गर्नुहोस् वा आमन्त्रित इमेल ठेगानासँग नयाँ खाता सिर्जना गर्नुहोस्।',
    screen05TabSignIn: 'साइन इन',
    screen05TabSignInDesc: 'मसँग पहिले नै MediVault AI खाता छ।',
    screen05TabRegister: 'नयाँ खाता सिर्जना गर्नुहोस्',
    screen05TabRegisterDesc: 'म MediVault AI मा नयाँ छु।',
    screen05EmailLabel: 'इमेल ठेगाना (आमन्त्रित)',
    screen05EmailPlaceholder: 'तपाईंलाई आमन्त्रण गरिएको इमेल ठेगाना प्रविष्ट गर्नुहोस्',
    screen05PasswordLabel: 'पासवर्ड',
    screen05PasswordPlaceholder: 'आफ्नो पासवर्ड प्रविष्ट गर्नुहोस्',
    screen05ForgotPassword: 'पासवर्ड बिर्सनुभयो?',
    screen05SignInBtn: 'साइन इन गरी अगाडि बढ्नुहोस् ->',
    screen05RegisterBtn: 'खाता सिर्जना गरी अगाडि बढ्नुहोस् ->',
    screen05FullNameLabel: 'पूरा नाम',
    screen05FullNamePlaceholder: 'आफ्नो पूरा नाम प्रविष्ट गर्नुहोस्',
    screen05ConfirmPasswordLabel: 'पासवर्ड पुष्टि गर्नुहोस्',
    screen05ConfirmPasswordPlaceholder: 'आफ्नो पासवर्ड पुनः प्रविष्ट गर्नुहोस्',
    screen05TermsAgreement: 'म सेवाका सर्तहरू र गोपनीयता नीतिमा सहमत छु',
    screen05PrivacyTitle: 'तपाईंको गोपनीयता र सुरक्षा',
    screen05Pillar1Title: 'सुरक्षित र निजी',
    screen05Pillar1Desc: 'विशेष रूपमा तपाईंसँग साझेदारी गरिएका कागजातहरू मात्र पहुँच गर्नुहोस्।',
    screen05Pillar2Title: 'समय-सीमित',
    screen05Pillar2Desc: 'बिरामीको सेटिङ अनुसार तपाईंको पहुँच स्वतः समाप्त हुनेछ।',
    screen05Pillar3Title: 'बिरामी नियन्त्रित',
    screen05Pillar3Desc: 'बिरामीले कुनै पनि समयमा पहुँच रद्द गर्न सक्नुहुन्छ।',
    screen05AdvisoryNotice: 'तपाईंले आमन्त्रण प्राप्त गरेको उही इमेल ठेगानाबाट साइन इन वा दर्ता गर्नुपर्छ।',
    screen05MismatchTitle: 'खाता मेल खाएन',
    screen05MismatchDesc: 'तपाईं हाल {email} को रूपमा साइन इन हुनुहुन्छ। यो आमन्त्रण फरक इमेल ठेगानामा पठाइएको थियो।',
    screen05SwitchAccountBtn: 'खाता बदल्नुहोस्',
    screen05ReturnDashboardBtn: 'ड्यासबोर्डमा फर्कनुहोस्',
    screen05UnverifiedTitle: 'इमेल प्रमाणीकरण आवश्यक छ',
    screen05UnverifiedDesc: 'तपाईंको इमेल ठेगाना अझै प्रमाणित भएको छैन। कृपया यो आमन्त्रण समीक्षा गर्नु अघि आफ्नो इमेल प्रमाणित गर्नुहोस्।',
    screen05ResendVerificationBtn: 'प्रमाणीकरण लिङ्क पुनः पठाउनुहोस्',
    screen05InvalidTitle: 'आमन्त्रण उपलब्ध छैन',
    screen05InvalidDesc: 'यो आमन्त्रण लिङ्क अमान्य छ, म्याद सकिएको छ वा रद्द गरिएको छ।',
    screen05BackToHomeBtn: 'गृहपृष्ठमा फर्कनुहोस्',
    screen05VerifiedReadyTitle: 'पहिचान प्रमाणित — चेकपोइन्ट ४ को लागि तयार',
    screen05VerifiedReadyDesc: 'तपाईं अधिकृत प्राप्तकर्ताको रूपमा साइन इन हुनुहुन्छ। समीक्षा र निर्णय नियन्त्रणहरू चेकपोइन्ट ४ मा लोड हुनेछन्।',

    // Screen 05: Checkpoint 4 (Review Manifest & Actions)
    screen05ReviewTitle: 'चरण २: निमन्त्रणा समीक्षा गर्नुहोस्',
    screen05ReviewSubtitle: 'आफ्नो निर्णय लिनु अघि निमन्त्रणा विवरण, चयन गरिएका कागजातहरू, अनुमति र पहुँच अवधि समीक्षा गर्नुहोस्।',
    screen05ReviewPrivacyTitle: 'तपाईंको गोपनीयता र नियन्त्रण',
    screen05ReviewNoAccessNotice: 'तपाईंले यो निमन्त्रणा स्पष्ट रूपमा स्वीकार नगरेसम्म कुनै पहुँच प्रदान गरिने छैन।',
    screen05DetailsHeading: 'आमन्त्रण विवरण',
    screen05InvitedBy: 'आमन्त्रक',
    screen05AccessPermission: 'पहुँच अनुमति',
    screen05AccessDuration: 'पहुँच अवधि',
    screen05DurationFromAcceptance: 'स्वीकृति पछि {days} दिन',
    screen05AcceptanceDeadline: 'स्वीकार गर्ने अन्तिम मिति',
    screen05ViewOnly: 'हेर्न मात्र',
    screen05ViewAndDownload: 'हेर्न र डाउनलोड गर्न',
    screen05ViewOnlyDesc: 'कागजातको विवरण हेर्न अनुमति दिन्छ; फाइल डाउनलोड प्रतिबन्धित छ।',
    screen05ViewAndDownloadDesc: 'कागजात हेर्न र अधिकृत फाइल डाउनलोड गर्न अनुमति दिन्छ।',
    screen05PersonalNote: 'आमन्त्रकको व्यक्तिगत नोट',
    screen05SelectedDocuments: 'चयन गरिएका कागजातहरू',
    screen05CategoryLab: 'ल्याब रिपोर्ट',
    screen05CategoryImaging: 'इमेजिङ',
    screen05CategoryPrescription: 'प्रेस्क्रिप्सन',
    screen05CategoryDischarge: 'डिस्चार्ज सारांश',
    screen05CategoryOther: 'अन्य कागजात',
    screen05DisclosuresTitle: 'पहुँच सर्त र गोपनीयता सीमा खुलासे',
    screen05DisclosureOwnership: 'बिरामीको पूर्ण स्वामित्व रहन्छ र कुनै पनि समयमा पहुँच रद्द गर्न सक्नुहुन्छ।',
    screen05DisclosureRevocation: 'रद्द गर्दा नयाँ पहुँच रोकिन्छ। पहिले डाउनलोड गरिएका प्रतिलिपिहरू फिर्ता गर्न सकिँदैन।',
    screen05DisclosureScreenshots: 'हेर्न मात्र मोडले डाउनलोड रोक्छ, तर बाह्य फोटो वा स्क्रिनसट रोक्न सक्दैन।',
    screen05ConsentCheckbox: 'म पहुँच सर्तहरू, गोपनीयता सीमाहरू र खुलासेहरू बुझ्दछु र स्वीकार गर्दछु।',
    screen05BtnBack: '← पछाडि फर्कनुहोस्',
    screen05BtnDecline: 'निमन्त्रणा अस्वीकार गर्नुहोस्',
    screen05BtnAccept: 'निमन्त्रणा स्वीकार गर्नुहोस् ✓',
    screen05BtnAccepting: 'स्वीकार गरिँदैछ...',
    screen05BtnDeclining: 'अस्वीकार गरिँदैछ...',
    screen05DeclineModalTitle: 'निमन्त्रणा अस्वीकार गर्नुहोस्',
    screen05DeclineModalWarning: 'के तपाईं यो निमन्त्रणा अस्वीकार गर्न निश्चित हुनुहुन्छ? तपाईंले कुनै पनि कागजातमा पहुँच पाउनुहुने छैन।',
    screen05DeclineReasonLabel: 'अस्वीकार गर्नुको कारण (ऐच्छिक)',
    screen05DeclineReasonPlaceholder: 'अस्वीकार गर्नुको कारण लेख्नुहोस् (ऐच्छिक)...',
    screen05DeclineReasonDisclaimer: 'कृपया संवेदनशील स्वास्थ्य वा व्यक्तिगत विवरण उल्लेख नगर्नुहोस्।',
    screen05DeclineKeepBtn: 'निमन्त्रणा राख्नुहोस्',
    screen05DeclineConfirmBtn: 'अस्वीकार पुष्टि गर्नुहोस्',
    screen05AcceptedTitle: 'निमन्त्रणा सफलतापूर्वक स्वीकृत भयो!',
    screen05AcceptedSubtitle: 'तपाईंले साझा गरिएका कागजातहरूमा अधिकृत पहुँच प्राप्त गर्नुभएको छ।',
    screen05AcceptedSummaryHeading: 'प्रदान गरिएको पहुँच सारांश',
    screen05AcceptedPermission: 'पहुँच स्तर',
    screen05AcceptedDocuments: 'अधिकृत कागजातहरू',
    screen05AcceptedExpires: 'पहुँच मान्य मिति',
    screen05AcceptedWorkspaceNotice: 'कागजात पहुँच अब सक्रिय छ। प्राप्तकर्ता क्लिनिकल हेर्ने कार्यस्थान भविष्यको रिलीजको लागि निर्धारित छ। तपाईं ड्यासबोर्डमा फर्कन सक्नुहुन्छ।',
    screen05AcceptedDashboardBtn: 'ड्यासबोर्डमा जानुहोस्',
    screen05DeclinedTitle: 'निमन्त्रणा अस्वीकार गरियो',
    screen05DeclinedSubtitle: 'तपाईंले यी कागजातहरूको पहुँच अस्वीकार गर्नुभएको छ। कुनै पहुँच प्रदान गरिएको छैन र बिरामीलाई जानकारी दिइएको छ।',
    screen05DeclinedHomeBtn: 'गृहपृष्ठमा फर्कनुहोस्',

    // Screen 06: Recipient Shared Documents Workspace
    screen06Pill: 'मलाई साझा गरिएको',
    screen06Title: 'तपाईंसँग साझा गरिएका स्वास्थ्य कागजातहरू',
    screen06Subtitle: 'तपाईंका परिवारका सदस्यहरूले सीमित समयका लागि तपाईंसँग साझा गरेका कागजातहरू।',
    screen06MetricSharedDocs: 'साझा कागजातहरू',
    screen06MetricSharingMembers: 'साझा गर्ने सदस्यहरू',
    screen06MetricAccessTypes: 'पहुँच प्रकारहरू',
    screen06MetricAccessTypesSub: '(हेर्न मात्र, हेर्न र डाउनलोड)',
    screen06MetricEarliestExpiry: 'सबैभन्दा छिटो म्याद',
    screen06MetricDays: 'दिन',
    screen06MetricNoExpiry: 'कुनै छैन',
    screen06FiltersHeading: 'फिल्टरहरू',
    screen06FilterSharingMember: 'साझा गर्ने सदस्य',
    screen06FilterAccessPermission: 'पहुँच अनुमति',
    screen06FilterAccessStatus: 'पहुँच स्थिति',
    screen06FilterCategory: 'कागजात वर्ग',
    screen06ClearFilters: 'फिल्टर खाली गर्नुहोस्',
    screen06MobileFilterBtn: 'फिल्टरहरू',
    screen06FilterDrawerTitle: 'साझा कागजात फिल्टर गर्नुहोस्',
    screen06ApplyFilters: 'फिल्टर लागू गर्नुहोस्',
    screen06SearchPlaceholder: 'साझा कागजातहरू खोज्नुहोस्...',
    screen06SortBy: 'क्रमबद्ध:',
    screen06SortNewest: 'नयाँ',
    screen06SortOldest: 'पुरानो',
    screen06SortTitle: 'शीर्षक (क-ज्ञ)',
    screen06SortExpiry: 'सबैभन्दा छिटो म्याद',
    screen06DocumentsCount: 'साझा कागजातहरू',
    screen06StatusActive: 'सक्रिय',
    screen06StatusExpired: 'म्याद सकिएको',
    screen06StatusRevoked: 'रद्द गरिएको',
    screen06PermViewOnly: 'हेर्न मात्र',
    screen06PermViewDownload: 'हेर्न र डाउनलोड',
    screen06SharedBy: '{name} द्वारा साझा गरिएको',
    screen06ExpiresInDays: '{days} दिनमा म्याद सकिँदैछ',
    screen06ExpiresToday: 'आज म्याद सकिँदैछ',
    screen06ExpiredOn: '{date} मा म्याद सकियो',
    screen06RevokedOn: 'पहुँच रद्द गरिएको',
    screen06ViewDetails: 'विवरण हेर्नुहोस्',
    screen06TransitionNotice: 'डाउनलोड {days} दिनमा सकिन्छ; हेर्न मात्र जारी रहनेछ',
    screen06UnavailableNotice: 'कागजात अनुपलब्ध छ वा मालिकद्वारा हटाइएको छ',
    screen06EmptyTitle: 'अहिलेसम्म तपाईंसँग कुनै स्वास्थ्य कागजात साझा गरिएको छैन',
    screen06EmptyDesc: 'जब परिवारका सदस्यहरूले तपाईंसँग ल्याब रिपोर्ट, प्रेस्क्रिप्सन, वा मेडिकल रेकर्ड साझा गर्छन्, तिनीहरू सुरक्षित रूपमा यहाँ देखिनेछन्।',
    screen06NoResultsTitle: 'कुनै मिल्दो साझा कागजात फेला परेन',
    screen06NoResultsDesc: 'कृपया केही फिल्टर खाली गर्नुहोस् वा अर्को शब्द खोजी हेर्नुहोस्।',
    screen06Loading: 'साझा गरिएका स्वास्थ्य कागजातहरू लोड हुँदैछ...',
    screen06ErrorTitle: 'साझा कागजातहरू लोड गर्न असमर्थ',
    screen06RetryBtn: 'पुनः प्रयास गर्नुहोस्',
    screen06Checkpoint4ModalNotice: 'कागजात विवरण र प्रमाणीकृत डाउनलोडहरू चेकपोइन्ट ४ को लागि निर्धारित छन्।',
    screen06Checkpoint4ModalTitle: 'चेकपोइन्ट ४ निर्धारित',
    screen06PaginationShowing: '{total} मध्ये {start}-{end} कागजातहरू देखाउँदै',
    screen06PrevPage: 'अघिल्लो',
    screen06NextPage: 'पछिल्लो',

    // Screen 06: Checkpoint 4 (Document Details & Authorized File Downloads)
    screen06DetailModalTitle: 'साझा कागजात विवरण',
    screen06DetailModalSubtitle: 'प्रत्यक्ष-प्रमाणीकृत अनुमति र कागजात विवरण',
    screen06DetailRevalidating: 'हालको पहुँच अनुमति प्रमाणीकरण हुँदैछ...',
    screen06DetailSectionDocument: 'कागजात जानकारी',
    screen06DetailSectionProvenance: 'साझेदारी र स्रोत',
    screen06DetailSectionPermissions: 'पहुँच र अनुमति सर्तहरू',
    screen06DetailLabelFileName: 'मूल फाइलको नाम',
    screen06DetailLabelCategory: 'कागजात वर्ग',
    screen06DetailLabelFileSize: 'फाइल आकार',
    screen06DetailLabelMimeType: 'फाइल ढाँचा',
    screen06DetailLabelDocDate: 'कागजात मिति',
    screen06DetailLabelSharedDate: 'अपलोड / साझा मिति',
    screen06DetailLabelSharedBy: 'साझा गर्ने (बिरामी)',
    screen06DetailLabelRelationship: 'पारिवारिक सम्बन्ध',
    screen06DetailRelationshipUnspecified: 'परिवारको सदस्य',
    screen06DetailLabelStatus: 'हालको पहुँच स्थिति',
    screen06DetailLabelPermission: 'प्रभावकारी अनुमति',
    screen06DetailLabelMetadataExpiry: 'पहुँच मान्य मिति',
    screen06DetailLabelDownloadExpiry: 'डाउनलोड अनुमति मिति',
    screen06DetailViewOnlyHeading: 'हेर्न मात्र पहुँच — डाउनलोड प्रतिबन्धित',
    screen06DetailViewOnlyExactNotice:
      'हेर्न मात्र पहुँचले तपाईंलाई यस साझा कागजातको उपलब्ध जानकारी समीक्षा गर्न दिन्छ। मूल फाइल डाउनलोड गर्न अनुमति छैन।',
    screen06DetailViewOnlyScreenshotNotice:
      'सफ्टवेयर नियन्त्रणहरूले फाइल डाउनलोड रोक्छन्, तर बाह्य फोटो वा स्क्रिनसट रोक्न सक्दैनन्।',
    screen06DetailDownloadHeading: 'हेर्न र डाउनलोड गर्न अधिकृत',
    screen06DetailDownloadNotice:
      'तपाईं मूल PDF कागजात डाउनलोड गर्न अधिकृत हुनुहुन्छ। एकपटक डिभाइसमा डाउनलोड भएपछि, पहुँच रद्द गर्दा स्थानीय फाइल फिर्ता गर्न सकिँदैन।',
    screen06DetailPatientRevokeNotice:
      'बिरामीको पूर्ण स्वामित्व रहन्छ र जुनसुकै बेला पहुँच रद्द गर्न सक्नुहुन्छ।',
    screen06DetailDownloadBtn: 'मूल फाइल डाउनलोड गर्नुहोस्',
    screen06DetailDownloadPreparing: 'डाउनलोड तयार हुँदैछ...',
    screen06DetailDownloadInitiated: 'डाउनलोड सुरु भयो — कृपया आफ्नो ब्राउजर डाउनलोड जाँच गर्नुहोस्।',
    screen06DetailCloseBtn: 'बन्द गर्नुहोस्',
    screen06DetailPermDeniedTitle: 'डाउनलोड अनुमति छैन',
    screen06DetailPermDeniedDesc:
      'यो कागजात हेर्न मात्र पहुँचका साथ साझा गरिएको छ, वा तपाईंको डाउनलोड अवधि समाप्त भएको छ। मूल फाइल डाउनलोड गर्न अनुमति छैन।',
    screen06DetailExpiredTitle: 'पहुँचको म्याद सकियो',
    screen06DetailExpiredDesc:
      'यस कागजातको साझेदारी अवधि समाप्त भएको छ। सुरक्षित कागजात विवरण र फाइल डाउनलोड अब उपलब्ध छैनन्।',
    screen06DetailRevokedTitle: 'बिरामीद्वारा पहुँच रद्द गरियो',
    screen06DetailRevokedDesc:
      'बिरामीले यस साझा कागजातको पहुँच रद्द गर्नुभएको छ। सुरक्षित विवरणहरू हटाइएका छन् र डाउनलोड रोकिएको छ।',
    screen06DetailUnavailableTitle: 'कागजात अब उपलब्ध छैन',
    screen06DetailUnavailableDesc:
      'यो कागजात बिरामीको स्वास्थ्य भल्टबाट हटाइएको छ वा अब परिवार साझेदारीका लागि उपलब्ध छैन।',
    screen06DetailSessionExpiredTitle: 'सत्र समाप्त भयो — साइन इन आवश्यक',
    screen06DetailSessionExpiredDesc:
      'तपाईंको प्रमाणीकरण सत्र समाप्त भएको छ। कृपया आफ्नो पहिचान प्रमाणित गर्न र साझा कागजातहरू हेर्न पुनः साइन इन गर्नुहोस्।',
    screen06DetailSignInBtn: 'पुनः साइन इन गर्नुहोस्',
    screen06DetailDownloadNetworkError:
      'डाउनलोड अनुरोध गर्दा नेटवर्क त्रुटि भयो। कृपया जडान जाँच गरी पुनः प्रयास गर्नुहोस्।',
    screen06DetailDownloadServerError:
      'अहिले कागजात डिक्रिप्ट वा डाउनलोड गर्न सकिएन। कृपया केही समयपछि पुनः प्रयास गर्नुहोस्।',
  },
};
