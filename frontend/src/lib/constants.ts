import { BenefitItem, NavItem, StepItem, MockReport } from '../types';

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'For Families', href: '#for-families' },
  { label: 'Companions', href: '#companions' },
  { label: 'About', href: '#about' },
];

export const KEY_BENEFITS: BenefitItem[] = [
  {
    id: 'secure-storage',
    title: 'Secure Storage',
    description:
      'Store lab reports, prescriptions, imaging, and discharge summaries in an encrypted Personal Health Vault.',
    iconName: 'Lock',
    status: 'live',
    statusLabel: 'Live Module',
  },
  {
    id: 'document-understanding',
    title: 'AI Document Understanding',
    description:
      'Extract key laboratory values, dates, and observations from uploaded medical documents for structured patient review.',
    iconName: 'ScanText',
    status: 'live',
    statusLabel: 'Live Module',
  },
  {
    id: 'ai-explanations',
    title: 'AI Explanations',
    description:
      'Understand complex medical terminology and test findings in plain, accessible English or Nepali.',
    iconName: 'FileText',
    status: 'live',
    statusLabel: 'Live Module',
  },
  {
    id: 'family-sharing',
    title: 'Family Sharing',
    description:
      'Grant time-limited View Only or View & Download access to trusted family members with instant revocation.',
    iconName: 'Users',
    status: 'live',
    statusLabel: 'Live Module',
  },
  {
    id: 'health-reminders',
    title: 'Health & Medication Reminders',
    description:
      'Schedule medication routines, prescription refills, and follow-up checkup alerts for patients and families.',
    iconName: 'Bell',
    status: 'planned',
    statusLabel: 'Planned Module',
  },
  {
    id: 'verified-caregivers',
    title: 'Verified Hospital Companions',
    description:
      'Patient Support Assistants to help with hospital visits, OPD registration, queues, and report collection—never diagnosis or treatment.',
    iconName: 'ShieldCheck',
    status: 'planned',
    statusLabel: 'Planned Module',
  },
];

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    stepNumber: 1,
    title: 'Upload Your Reports',
    description: 'Organize medical reports, prescriptions, and supporting documents.',
    iconName: 'Upload',
  },
  {
    stepNumber: 2,
    title: 'Get AI Explanations',
    description:
      'Review extracted information and receive understandable explanations in English or Nepali.',
    iconName: 'FileSearch',
  },
  {
    stepNumber: 3,
    title: 'Manage and Share',
    description: 'Maintain your health information and control selected sharing permissions.',
    iconName: 'Users',
  },
];

export const MOCK_REPORTS: MockReport[] = [
  {
    id: 'rep-1',
    name: 'Blood Test Report',
    date: 'Mar 12, 2024',
    status: 'Explained',
    type: 'Laboratory',
  },
  {
    id: 'rep-2',
    name: 'X-Ray Report',
    date: 'Feb 5, 2024',
    status: 'Explained',
    type: 'Radiology',
  },
  {
    id: 'rep-3',
    name: 'Prescription',
    date: 'Jan 20, 2024',
    status: 'Explained',
    type: 'Prescription',
  },
];

export const ALL_MOCK_REPORTS: MockReport[] = [
  ...MOCK_REPORTS,
  {
    id: 'rep-4',
    name: 'Lipid Profile Panel',
    date: 'Dec 11, 2023',
    status: 'Explained',
    type: 'Laboratory',
  },
  {
    id: 'rep-5',
    name: 'Discharge Summary',
    date: 'Nov 03, 2023',
    status: 'Explained',
    type: 'Hospital Summary',
  },
];
