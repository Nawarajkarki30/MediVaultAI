export type LandingLanguage = 'en' | 'ne';

export interface LandingCopy {
  skipToContent: string;
  tagline: string;
  nav: {
    home: string;
    features: string;
    howItWorks: string;
    security: string;
    about: string;
    logIn: string;
    createAccount: string;
    dashboard: string;
    logOut: string;
    languageLabel: string;
  };
  hero: {
    badge: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineAccentWord: string;
    headlineAccentRest: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    phoneHeader: string;
    phoneUploadTitle: string;
    phoneUploadSub: string;
    phoneRecordsTitle: string;
    phoneRecordsSub: string;
    phoneAiTitle: string;
    phoneAiSub: string;
    phoneShareTitle: string;
    phoneShareSub: string;
    phoneTabHome: string;
    phoneTabRecords: string;
    phoneTabUpload: string;
    phoneTabSharing: string;
    phoneTabProfile: string;
    reportSheetTitle: string;
  };
  featureCards: Array<{
    id: 'vault' | 'ai' | 'bilingual' | 'family';
    title: string;
    description: string;
    href: string;
  }>;
  securityStrip: {
    heading: string;
    items: Array<{
      id: 'encryption' | 'access' | 'sharing' | 'nepal';
      title: string;
      subtitle: string;
    }>;
  };
  howItWorks: {
    heading: string;
    subtitle: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
    sampleSheet: {
      sheetLabel: string;
      sampleTag: string;
      testColumnLabel: string;
      testName: string;
      observedLabel: string;
      observedValue: string;
      rangeLabel: string;
      rangeValue: string;
      explanationHeading: string;
      explanationEn: string;
      explanationNe: string;
      doctorQuestionLabel: string;
      doctorQuestionEn: string;
      doctorQuestionNe: string;
    };
    noticeStrong: string;
    noticeBody: string;
  };
  familiesAndRoadmap: {
    familyHeading: string;
    familyBody: string;
    familyPoints: Array<{ strong: string; text: string }>;
    familyCta: string;
    sheetTitle: string;
    sheetSubtitle: string;
    revokeLabel: string;
    sharedRows: Array<{
      relation: string;
      docTitle: string;
      permission: string;
      expiry: string;
    }>;
    sheetFooter: string;
    roadmapHeading: string;
    roadmapIntro: string;
    roadmapItems: Array<{
      title: string;
      timing: string;
      description: string;
    }>;
    roadmapBoundary: string;
  };
  about: {
    heading: string;
    paragraph1: string;
    paragraph2: string;
    faqHeading: string;
    faqs: Array<{
      question: string;
      answer: string;
    }>;
  };
  cta: {
    heading: string;
    body: string;
    primary: string;
    primaryAuthed: string;
    secondary: string;
  };
  footer: {
    description: string;
    colNav: string;
    colCapabilities: string;
    colLegal: string;
    capabilities: Array<{ label: string; href: string; note?: string }>;
    signIn: string;
    createAccount: string;
    privacyPolicy: string;
    termsOfService: string;
    disclaimerStrong: string;
    disclaimerBody: string;
    copyright: string;
    backToTop: string;
  };
}

export const LANDING_TRANSLATIONS: Record<LandingLanguage, LandingCopy> = {
  en: {
    skipToContent: 'Skip to main content',
    tagline: 'Your Personal Health Companion',
    nav: {
      home: 'Home',
      features: 'Features',
      howItWorks: 'How It Works',
      security: 'Security',
      about: 'About',
      logIn: 'Log In',
      createAccount: 'Create Free Account',
      dashboard: 'Dashboard',
      logOut: 'Log Out',
      languageLabel: 'Select language',
    },
    hero: {
      badge: 'Secure · Private · For You & Your Family',
      headlineLine1: 'Manage Your',
      headlineLine2: 'Health Records',
      headlineAccentWord: 'Smarter',
      headlineAccentRest: 'with AI',
      subtitle:
        'Store your medical documents, understand key information in English or नेपाली, and share selected records with your family — securely and privately.',
      primaryCta: 'Create Free Account',
      secondaryCta: 'Watch How It Works',
      phoneHeader: 'Your Health Vault',
      phoneUploadTitle: 'Upload Report',
      phoneUploadSub: 'PDF or Image',
      phoneRecordsTitle: 'My Records',
      phoneRecordsSub: 'Lab, Scans & Rx',
      phoneAiTitle: 'AI Summary',
      phoneAiSub: 'Get easy explanations',
      phoneShareTitle: 'Share with Family',
      phoneShareSub: 'Trusted access',
      phoneTabHome: 'Home',
      phoneTabRecords: 'Records',
      phoneTabUpload: 'Upload',
      phoneTabSharing: 'Sharing',
      phoneTabProfile: 'Profile',
      reportSheetTitle: 'Medical Report',
    },
    featureCards: [
      {
        id: 'vault',
        title: 'Health Vault',
        description: 'Store and organize your medical documents securely.',
        href: '#how-it-works',
      },
      {
        id: 'ai',
        title: 'AI Report Understanding',
        description: 'Get clear, easy-to-understand explanations from your reports.',
        href: '#sample-explanation',
      },
      {
        id: 'bilingual',
        title: 'English & Nepali Support',
        description: 'Understand your medical information in both languages.',
        href: '#sample-explanation',
      },
      {
        id: 'family',
        title: 'Family Sharing',
        description: 'Share selected records with trusted family members.',
        href: '#for-families',
      },
    ],
    securityStrip: {
      heading: 'Your Data, Always Protected',
      items: [
        {
          id: 'encryption',
          title: 'Encrypted Storage',
          subtitle: '(AES-256-GCM)',
        },
        {
          id: 'access',
          title: 'Secure Access',
          subtitle: 'Login & session management',
        },
        {
          id: 'sharing',
          title: 'Controlled Sharing',
          subtitle: 'You decide what to share',
        },
        {
          id: 'nepal',
          title: 'Built for',
          subtitle: 'People in Nepal',
        },
      ],
    },
    howItWorks: {
      heading: 'How MediVault AI Works',
      subtitle:
        'From hospital paper folders and PDF lab results to clear understanding and controlled family access.',
      steps: [
        {
          number: '01',
          title: 'Upload Your Reports',
          description:
            'Save PDFs or clear photos of blood tests, imaging reports, discharge summaries, and prescriptions in one private place.',
        },
        {
          number: '02',
          title: 'Get AI Explanations',
          description:
            'Review the extracted values from your document first, then read a plain-language explanation in English or नेपाली.',
        },
        {
          number: '03',
          title: 'Manage and Share',
          description:
            'Share only the specific documents a family member needs, set an expiry date, and turn off access whenever you choose.',
        },
      ],
      sampleSheet: {
        sheetLabel: 'Example Report Reading',
        sampleTag: 'Sample data — for illustration only',
        testColumnLabel: 'Printed on Lab Report',
        testName: 'Hemoglobin (Hb)',
        observedLabel: 'Result',
        observedValue: '13.8 g/dL',
        rangeLabel: 'Printed Reference Interval',
        rangeValue: '13.0 – 17.0 g/dL',
        explanationHeading: 'Plain-Language Reading',
        explanationEn:
          'Hemoglobin carries oxygen in your red blood cells. A reading of 13.8 g/dL falls within the printed laboratory reference interval (13.0–17.0 g/dL). Always review this alongside your full blood count with your doctor.',
        explanationNe:
          'हेमोग्लोबिनले रगतमा अक्सिजन पुर्‍याउने काम गर्छ। १३.८ g/dL को नतिजा प्रयोगशालाको सामान्य सन्दर्भ दायरा (१३.०–१७.० g/dL) भित्र पर्दछ। पूरा रिपोर्टको अर्थ बुझ्न सधैं आफ्ना चिकित्सकसँग सल्लाह लिनुहोस्।',
        doctorQuestionLabel: 'Helpful question for your visit:',
        doctorQuestionEn: '“How does this result compare with my previous blood test?”',
        doctorQuestionNe: '“मेरो अघिल्लो रगत जाँचको तुलनामा यो नतिजा कस्तो छ?”',
      },
      noticeStrong: 'Important Medical Notice:',
      noticeBody:
        'AI explanations are informational only and do not replace medical advice, diagnosis, or evaluation by a qualified healthcare professional. Prescriptions are never interpreted or altered by AI.',
    },
    familiesAndRoadmap: {
      familyHeading: 'Share Selected Records With Family, Without Losing Control',
      familyBody:
        'In many Nepali households, adult children help parents keep track of checkups across different clinics. Instead of forwarding unencrypted report photos on chat apps, you choose the exact file, what the recipient can do, and how long access lasts.',
      familyPoints: [
        {
          strong: 'Specific files only —',
          text: 'share a single blood test or discharge summary while keeping the rest of your vault private.',
        },
        {
          strong: 'View only or download —',
          text: 'let a relative read a report online without allowing raw PDF downloads when preferred.',
        },
        {
          strong: 'Automatic expiry & instant revoke —',
          text: 'access ends on the date you set, or immediately with one click.',
        },
      ],
      familyCta: 'Set Up Your Health Vault',
      sheetTitle: 'Shared Family Access',
      sheetSubtitle: 'Sample patient view',
      revokeLabel: 'Revoke',
      sharedRows: [
        {
          relation: 'Father (बुबा)',
          docTitle: 'Complete Blood Count (CBC)',
          permission: 'View only',
          expiry: 'Until 18 Apr',
        },
        {
          relation: 'Elder Sister (दिदी)',
          docTitle: 'Hospital Discharge Summary',
          permission: 'View & download',
          expiry: 'Until 04 Apr',
        },
      ],
      sheetFooter: 'Recipients must verify their email before viewing any shared record.',
      roadmapHeading: 'What We Are Building Next',
      roadmapIntro:
        'Alongside the live Health Vault, AI Report Understanding, and Family Sharing tools, two practical support modules are currently in development:',
      roadmapItems: [
        {
          title: 'Health & Medication Reminders',
          timing: 'In development',
          description:
            'Routine medication schedules, prescription refill prompts, and follow-up OPD checkup reminders for patients and family members.',
        },
        {
          title: 'Hospital Companions (Patient Support Assistants)',
          timing: 'In development',
          description:
            'Verified non-medical assistants to help elderly or unaccompanied patients with hospital registration counters, OPD queues, and lab report collection.',
        },
      ],
      roadmapBoundary:
        'Safety boundary: Planned Hospital Companions assist with hospital logistics only—they never provide medical advice, clinical care, or automatic vault access.',
    },
    about: {
      heading: 'About MediVault AI',
      paragraph1:
        'Across Nepal, medical records usually live in plastic folders—discharge slips from one hospital, lab printouts from another clinic, and handwritten prescriptions tucked in between. When a parent travels for a checkup or a family member tries to help from another city, important papers go missing and English lab terms feel overwhelming.',
      paragraph2:
        'MediVault AI was built to keep those records organized in one encrypted personal vault, make laboratory terminology easier to read in both English and नेपाली, and let families coordinate care without giving up privacy.',
      faqHeading: 'Common Questions',
      faqs: [
        {
          question: 'Does MediVault AI diagnose illnesses or recommend medicines?',
          answer:
            'No. MediVault AI organizes your documents and explains laboratory terms in plain educational language. It never diagnoses conditions, never suggests treatments, and blocks generative AI interpretation on prescriptions.',
        },
        {
          question: 'Who can view the medical reports I upload?',
          answer:
            'Only you by default. Each file is encrypted with AES-256-GCM before storage. Family members can view a document only after you send an invitation for that specific file and they verify their account.',
        },
        {
          question: 'Can I remove a family member’s access after sharing a report?',
          answer:
            'Yes. Every shared grant carries an expiration date you choose, and you can revoke access immediately at any time from your Family Sharing page.',
        },
        {
          question: 'Can my parents use MediVault AI in नेपाली?',
          answer:
            'Yes. Both the public site and report explanations support English and नेपाली so family members can read comfortably in their preferred language.',
        },
      ],
    },
    cta: {
      heading: 'Keep Your Health Records Safe, Clear, and Organized',
      body:
        'Create a free account to store your medical documents, read clear explanations in English or नेपाली, and manage family access on your terms.',
      primary: 'Create Free Account',
      primaryAuthed: 'Open Your Dashboard',
      secondary: 'How It Works',
    },
    footer: {
      description:
        'A personal health record vault built for patients and families in Nepal—secure document storage, plain-language English & नेपाली explanations, and permissioned family sharing.',
      colNav: 'Navigate',
      colCapabilities: 'Capabilities',
      colLegal: 'Account & Legal',
      capabilities: [
        { label: 'Personal Health Vault', href: '#features' },
        { label: 'Bilingual Report Reading', href: '#sample-explanation' },
        { label: 'Controlled Family Sharing', href: '#for-families' },
        {
          label: 'Reminders & Companions',
          href: '#companions',
          note: 'Roadmap',
        },
      ],
      signIn: 'Log In',
      createAccount: 'Create Free Account',
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
      disclaimerStrong: 'Medical Disclaimer:',
      disclaimerBody:
        'MediVault AI provides personal record organization and educational health information only. It is not a medical device and does not provide diagnosis, treatment, or emergency advice. Always consult a qualified healthcare professional.',
      copyright: 'MediVault AI. Built for patients and families in Nepal.',
      backToTop: 'Back to top ↑',
    },
  },
  ne: {
    skipToContent: 'मुख्य सामग्रीमा जानुहोस्',
    tagline: 'तपाईंको व्यक्तिगत स्वास्थ्य साथी',
    nav: {
      home: 'गृहपृष्ठ',
      features: 'विशेषताहरू',
      howItWorks: 'कसरी काम गर्छ',
      security: 'सुरक्षा',
      about: 'हाम्रो बारेमा',
      logIn: 'लग इन',
      createAccount: 'निःशुल्क खाता खोल्नुहोस्',
      dashboard: 'ड्यासबोर्ड',
      logOut: 'लग आउट',
      languageLabel: 'भाषा छान्नुहोस्',
    },
    hero: {
      badge: 'सुरक्षित · गोप्य · तपाईं र तपाईंको परिवारका लागि',
      headlineLine1: 'आफ्नो स्वास्थ्य',
      headlineLine2: 'रेकर्ड व्यवस्थापन',
      headlineAccentWord: 'एआई सँग',
      headlineAccentRest: 'अझ सहज',
      subtitle:
        'आफ्ना मेडिकल कागजातहरू सुरक्षित राख्नुहोस्, मुख्य जानकारी अंग्रेजी वा नेपालीमा सरल रूपमा बुझ्नुहोस्, र चुनिएका रिपोर्टहरू परिवारसँग सुरक्षित रूपमा साझा गर्नुहोस्।',
      primaryCta: 'निःशुल्क खाता खोल्नुहोस्',
      secondaryCta: 'कसरी काम गर्छ हेर्नुहोस्',
      phoneHeader: 'तपाईंको स्वास्थ्य भल्ट',
      phoneUploadTitle: 'रिपोर्ट अपलोड',
      phoneUploadSub: 'PDF वा फोटो',
      phoneRecordsTitle: 'मेरा कागजातहरू',
      phoneRecordsSub: 'ल्याब, स्क्यान र प्रेस्क्रिप्सन',
      phoneAiTitle: 'एआई सारांश',
      phoneAiSub: 'सरल भाषामा व्याख्या',
      phoneShareTitle: 'परिवारसँग साझा',
      phoneShareSub: 'विश्वसनीय पहुँच',
      phoneTabHome: 'गृह',
      phoneTabRecords: 'रेकर्ड',
      phoneTabUpload: 'अपलोड',
      phoneTabSharing: 'साझा',
      phoneTabProfile: 'प्रोफाइल',
      reportSheetTitle: 'मेडिकल रिपोर्ट',
    },
    featureCards: [
      {
        id: 'vault',
        title: 'स्वास्थ्य भल्ट',
        description: 'आफ्ना मेडिकल कागजातहरू सुरक्षित र व्यवस्थित रूपमा भण्डारण गर्नुहोस्।',
        href: '#how-it-works',
      },
      {
        id: 'ai',
        title: 'एआई रिपोर्ट बुझाइ',
        description: 'आफ्ना रिपोर्टहरूबाट स्पष्ट र सजिलै बुझिने व्याख्या प्राप्त गर्नुहोस्।',
        href: '#sample-explanation',
      },
      {
        id: 'bilingual',
        title: 'अंग्रेजी र नेपाली समर्थन',
        description: 'आफ्नो स्वास्थ्य जानकारी दुवै भाषामा सहज रूपमा बुझ्नुहोस्।',
        href: '#sample-explanation',
      },
      {
        id: 'family',
        title: 'परिवार साझेदारी',
        description: 'विश्वसनीय परिवारका सदस्यहरूसँग चुनिएका रेकर्डहरू साझा गर्नुहोस्।',
        href: '#for-families',
      },
    ],
    securityStrip: {
      heading: 'तपाईंको डाटा, सधैं सुरक्षित',
      items: [
        {
          id: 'encryption',
          title: 'इन्क्रिप्टेड भण्डारण',
          subtitle: '(AES-256-GCM)',
        },
        {
          id: 'access',
          title: 'सुरक्षित पहुँच',
          subtitle: 'लगइन र सेसन व्यवस्थापन',
        },
        {
          id: 'sharing',
          title: 'नियन्त्रित साझेदारी',
          subtitle: 'के साझा गर्ने तपाईंको निर्णय',
        },
        {
          id: 'nepal',
          title: 'नेपालका नागरिकका',
          subtitle: 'लागि निर्मित',
        },
      ],
    },
    howItWorks: {
      heading: 'MediVault AI ले कसरी काम गर्छ',
      subtitle:
        'अस्पतालका कागजी फाइल र PDF ल्याब रिपोर्टदेखि सरल बुझाइ र नियन्त्रित परिवार पहुँचसम्म।',
      steps: [
        {
          number: '०१',
          title: 'रिपोर्ट अपलोड गर्नुहोस्',
          description:
            'रगत जाँच, एक्स-रे/स्क्यान, डिस्चार्ज सारांश र प्रेस्क्रिप्सनका PDF वा स्पष्ट फोटोहरू एकै सुरक्षित ठाउँमा राख्नुहोस्।',
        },
        {
          number: '०२',
          title: 'एआई व्याख्या प्राप्त गर्नुहोस्',
          description:
            'रिपोर्टबाट निकालिएका मानहरू पहिले जाँच गर्नुहोस्, अनि अंग्रेजी वा नेपालीमा सरल व्याख्या पढ्नुहोस्।',
        },
        {
          number: '०३',
          title: 'व्यवस्थापन र साझा गर्नुहोस्',
          description:
            'परिवारका सदस्यलाई आवश्यक परेको कागजात मात्र म्याद तोकेर साझा गर्नुहोस् र चाहेको बेला पहुँच बन्द गर्नुहोस्।',
        },
      ],
      sampleSheet: {
        sheetLabel: 'रिपोर्ट बुझाइको उदाहरण',
        sampleTag: 'नमुना विवरण — उदाहरणका लागि मात्र',
        testColumnLabel: 'ल्याब रिपोर्टमा उल्लेखित',
        testName: 'हेमोग्लोबिन (Hemoglobin)',
        observedLabel: 'नतिजा',
        observedValue: '13.8 g/dL',
        rangeLabel: 'प्रयोगशाला सन्दर्भ दायरा',
        rangeValue: '13.0 – 17.0 g/dL',
        explanationHeading: 'सरल भाषामा अर्थ',
        explanationEn:
          'Hemoglobin carries oxygen in your red blood cells. A reading of 13.8 g/dL falls within the printed laboratory reference interval (13.0–17.0 g/dL). Always review this alongside your full blood count with your doctor.',
        explanationNe:
          'हेमोग्लोबिनले रगतमा अक्सिजन पुर्‍याउने काम गर्छ। १३.८ g/dL को नतिजा प्रयोगशालाको सामान्य सन्दर्भ दायरा (१३.०–१७.० g/dL) भित्र पर्दछ। पूरा रिपोर्टको अर्थ बुझ्न सधैं आफ्ना चिकित्सकसँग सल्लाह लिनुहोस्।',
        doctorQuestionLabel: 'डाक्टरलाई सोध्न सकिने प्रश्न:',
        doctorQuestionEn: '“How does this result compare with my previous blood test?”',
        doctorQuestionNe: '“मेरो अघिल्लो रगत जाँचको तुलनामा यो नतिजा कस्तो छ?”',
      },
      noticeStrong: 'महत्त्वपूर्ण स्वास्थ्य सूचना:',
      noticeBody:
        'एआई व्याख्याहरू जानकारीका लागि मात्र हुन् र यसले चिकित्सकको सल्लाह, रोग निदान वा उपचारलाई प्रतिस्थापन गर्दैन। प्रेस्क्रिप्सनमा एआई व्याख्या लागू गरिँदैन।',
    },
    familiesAndRoadmap: {
      familyHeading: 'नियन्त्रण नगुमाई परिवारसँग चुनिएका रिपोर्ट साझा गर्नुहोस्',
      familyBody:
        'नेपालका धेरै परिवारमा छोराछोरीले बुबाआमाको स्वास्थ्य जाँच र रिपोर्टको समन्वय गर्छन्। च्याट एपमा असुरक्षित फोटो पठाउनुको सट्टा कुन फाइल, कुन अनुमति र कति समयका लागि साझा गर्ने आफैं तय गर्नुहोस्।',
      familyPoints: [
        {
          strong: 'तोकिएका फाइल मात्र —',
          text: 'आवश्यक रगत जाँच वा डिस्चार्ज रिपोर्ट मात्र साझा राखी अन्य कागजात गोप्य राख्नुहोस्।',
        },
        {
          strong: 'हेर्ने मात्र वा डाउनलोड —',
          text: 'आवश्यकता अनुसार अनलाइन हेर्न मात्र मिल्ने वा PDF डाउनलोड गर्न मिल्ने अनुमति दिनुहोस्।',
        },
        {
          strong: 'स्वचालित म्याद र तत्काल रद्द —',
          text: 'तोकिएको मितिमा वा तपाईंले चाहेको क्षणमै एक क्लिकमा पहुँच समाप्त हुन्छ।',
        },
      ],
      familyCta: 'आफ्नो स्वास्थ्य भल्ट सुरु गर्नुहोस्',
      sheetTitle: 'साझा पारिवारिक पहुँच',
      sheetSubtitle: 'नमुना बिरामी दृश्य',
      revokeLabel: 'रद्द गर्नुहोस्',
      sharedRows: [
        {
          relation: 'बुबा (Father)',
          docTitle: 'कम्प्लिट ब्लड काउन्ट (CBC)',
          permission: 'हेर्ने मात्र',
          expiry: '१८ बैशाख सम्म',
        },
        {
          relation: 'दिदी (Elder Sister)',
          docTitle: 'अस्पताल डिस्चार्ज सारांश',
          permission: 'हेर्ने र डाउनलोड',
          expiry: '०४ बैशाख सम्म',
        },
      ],
      sheetFooter: 'कुनै पनि साझा कागजात हेर्नुअघि प्राप्तकर्ताको इमेल प्रमाणित हुनु आवश्यक छ।',
      roadmapHeading: 'हामीले विकास गरिरहेका आगामी सेवाहरू',
      roadmapIntro:
        'हाल सञ्चालनमा रहेका स्वास्थ्य भल्ट, एआई बुझाइ र परिवार साझेदारीसँगै दुई व्यावहारिक सहयोग सेवा विकासको चरणमा छन्:',
      roadmapItems: [
        {
          title: 'स्वास्थ्य तथा औषधि रिमाइन्डर',
          timing: 'विकासको क्रममा',
          description:
            'नियमित औषधि समयतालिका, प्रेस्क्रिप्सन रिफिल सम्झना र फलो-अप ओपीडी जाँचको सूचना।',
        },
        {
          title: 'अस्पताल सहयोगी (बिरामी सहायता सहायक)',
          timing: 'विकासको क्रममा',
          description:
            'ज्येष्ठ वा एक्लै अस्पताल जानुपर्ने बिरामीलाई दर्ता काउन्टर, ओपीडी लाइन र ल्याब रिपोर्ट संकलनमा गैर-चिकित्सकीय सहयोग।',
        },
      ],
      roadmapBoundary:
        'सुरक्षा सीमा: अस्पताल सहयोगीले केवल प्रक्रियागत सहयोग प्रदान गर्छन्—चिकित्सकीय सल्लाह वा भल्टमा स्वतः पहुँच कहिल्यै हुँदैन।',
    },
    about: {
      heading: 'MediVault AI को बारेमा',
      paragraph1:
        'नेपालमा प्रायः मेडिकल रेकर्डहरू प्लास्टिकका फाइलमा छरिएर रहेका हुन्छन्—एउटा अस्पतालको डिस्चार्ज पर्चा, अर्को क्लिनिकको ल्याब रिपोर्ट र हातले लेखिएका प्रेस्क्रिप्सनहरू। बुबाआमा जाँचका लागि जाँदा वा अर्को शहरमा रहेका छोराछोरीले सहयोग गर्न खोज्दा पुराना कागज भेटिँदैनन् र अंग्रेजी मेडिकल शब्द बुझ्न कठिन हुन्छ।',
      paragraph2:
        'ती कागजातहरूलाई एउटै सुरक्षित व्यक्तिगत भल्टमा व्यवस्थित राख्न, प्रयोगशालाका शब्दहरू अंग्रेजी र नेपाली दुवैमा बुझ्न सहज बनाउन र गोपनीयता कायम राख्दै परिवारबीच समन्वय गर्न MediVault AI निर्माण गरिएको हो।',
      faqHeading: 'प्रायः सोधिने प्रश्नहरू',
      faqs: [
        {
          question: 'के MediVault AI ले रोग निदान वा औषधि सिफारिस गर्छ?',
          answer:
            'गर्दैन। MediVault AI ले कागजात व्यवस्थित राख्न र प्रयोगशालाका शब्दहरू सरल शैक्षिक भाषामा बुझाउन मात्र मद्दत गर्छ। यसले रोग निदान गर्दैन र प्रेस्क्रिप्सनमा एआई व्याख्या निषेध गरिएको छ।',
        },
        {
          question: 'मैले अपलोड गरेका मेडिकल रिपोर्ट कसले हेर्न सक्छ?',
          answer:
            'तपाईंले मात्र। प्रत्येक फाइल AES-256-GCM प्रविधिबाट इन्क्रिप्ट गरिन्छ। तपाईंले निश्चित फाइलका लागि निमन्त्रणा पठाएपछि र प्राप्तकर्ताले खाता प्रमाणित गरेपछि मात्र परिवारका सदस्यले हेर्न सक्छन्।',
        },
        {
          question: 'रिपोर्ट साझा गरेपछि के म पहुँच फिर्ता लिन सक्छु?',
          answer:
            'सक्नुहुन्छ। प्रत्येक साझा अनुमतिमा म्याद तोकिएको हुन्छ र परिवार साझेदारी पृष्ठबाट जुनसुकै बेला एक क्लिकमा पहुँच रद्द गर्न सकिन्छ।',
        },
        {
          question: 'के बुबाआमाले नेपाली भाषामा प्रयोग गर्न सक्नुहुन्छ?',
          answer:
            'सक्नुहुन्छ। वेबसाइट र रिपोर्ट व्याख्या दुवै अंग्रेजी र नेपालीमा उपलब्ध छन्, जसले गर्दा आ-आफ्नो सहज भाषामा पढ्न सकिन्छ।',
        },
      ],
    },
    cta: {
      heading: 'आफ्ना स्वास्थ्य रेकर्डहरू सुरक्षित, स्पष्ट र व्यवस्थित राख्नुहोस्',
      body:
        'मेडिकल कागजात भण्डारण गर्न, अंग्रेजी वा नेपालीमा सरल व्याख्या पढ्न र परिवारको पहुँच नियन्त्रण गर्न निःशुल्क खाता खोल्नुहोस्।',
      primary: 'निःशुल्क खाता खोल्नुहोस्',
      primaryAuthed: 'ड्यासबोर्ड खोल्नुहोस्',
      secondary: 'कसरी काम गर्छ',
    },
    footer: {
      description:
        'नेपालका बिरामी र परिवारका लागि निर्मित व्यक्तिगत स्वास्थ्य रेकर्ड भल्ट—सुरक्षित भण्डारण, अंग्रेजी र नेपालीमा सरल बुझाइ, र नियन्त्रित परिवार साझेदारी।',
      colNav: 'नेभिगेसन',
      colCapabilities: 'सेवाहरू',
      colLegal: 'खाता र कानुनी',
      capabilities: [
        { label: 'व्यक्तिगत स्वास्थ्य भल्ट', href: '#features' },
        { label: 'द्विभाषिक रिपोर्ट बुझाइ', href: '#sample-explanation' },
        { label: 'नियन्त्रित परिवार साझेदारी', href: '#for-families' },
        {
          label: 'रिमाइन्डर र अस्पताल सहयोगी',
          href: '#companions',
          note: 'आगामी',
        },
      ],
      signIn: 'लग इन',
      createAccount: 'निःशुल्क खाता खोल्नुहोस्',
      privacyPolicy: 'गोपनीयता नीति',
      termsOfService: 'सेवाका सर्तहरू',
      disclaimerStrong: 'चिकित्सकीय अस्वीकरण:',
      disclaimerBody:
        'MediVault AI ले व्यक्तिगत कागजात व्यवस्थापन र शैक्षिक जानकारी मात्र प्रदान गर्छ। यो चिकित्सा उपकरण होइन र यसले रोग निदान, उपचार वा आपतकालीन सल्लाह प्रदान गर्दैन। स्वास्थ्य समस्याका लागि सधैं योग्य चिकित्सकसँग परामर्श लिनुहोस्।',
      copyright: 'MediVault AI. नेपालका बिरामी र परिवारका लागि निर्मित।',
      backToTop: 'माथि जानुहोस् ↑',
    },
  },
};
