// frontend/src/pages/legal/TermsOfServicePage.tsx
// MediVault AI — Calm Editorial Bilingual Terms of Service (/terms)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { DashboardLanguage } from '../../types/dashboard';

const LANG_KEY = 'medivault_dashboard_lang';

const SECTIONS = [
  {
    id: 'informational-only',
    titleEn: '1. Informational Tool Only — Not Medical Advice',
    titleNe: '१. शैक्षिक जानकारीका लागि मात्र — चिकित्सा सल्लाह होइन',
    bodyEn:
      'MediVault AI helps you organize medical documents and read plain-language educational explanations in English and Nepali. It does not diagnose disease, prescribe medication, or replace a licensed doctor. Always consult a qualified healthcare professional before making medical decisions.',
    bodyNe:
      'MediVault AI ले तपाईंका मेडिकल कागजात व्यवस्थित गर्न र अंग्रेजी तथा नेपालीमा सरल शैक्षिक व्याख्या पढ्न मद्दत गर्छ। यसले रोग निदान गर्दैन, औषधि सिफारिस गर्दैन र प्रमाणित डाक्टरको विकल्प होइन। कुनै पनि उपचार निर्णयअघि योग्य चिकित्सकसँग सल्लाह लिनुहोस्।',
  },
  {
    id: 'vault-ownership',
    titleEn: '2. Your Health Vault & Patient-Controlled Sharing',
    titleNe: '२. तपाईंको हेल्थ भल्ट र पारिवारिक साझेदारी नियन्त्रण',
    bodyEn:
      'You remain the sole owner of every lab report, prescription, or imaging scan uploaded to your vault. Family access is strictly opt-in: you choose specific documents, permission level (View Only or View & Download), and expiry date, and you may revoke access at any time.',
    bodyNe:
      'तपाईंको भल्टमा अपलोड गरिएका सबै ल्याब रिपोर्ट, प्रेस्क्रिप्सन र एक्सरेको पूर्ण स्वामित्व तपाईंसँगै रहन्छ। परिवारलाई पहुँच दिनु पूर्ण रूपमा तपाईंको छनोट हो — तपाईंले कुन कागजात, कति अवधिसम्म र हेर्ने वा डाउनलोड गर्ने अनुमति तोक्न तथा जुनसुकै बेला फिर्ता लिन सक्नुहुन्छ।',
  },
  {
    id: 'companion-boundaries',
    titleEn: '3. Hospital Companion Non-Medical & Zero-Cash Policy',
    titleNe: '३. अस्पताल सहयोगीको गैर-चिकित्सकीय र नगद-रहित सीमा',
    bodyEn:
      'Hospital Companions on MediVault AI are vetted by MediVault Trust & Safety using Nepal Citizenship Certificate (नागरिकता) and Nepal Police Online Clearance Certificate (OPCR). Companions provide strictly non-medical logistical help (OPD counters, lab queues, wheelchair mobility, and safe escort). They never provide clinical advice, never administer medicine, never handle patient cash or valuables, and have zero technical access to your medical vault.',
    bodyNe:
      'MediVault AI का अस्पताल सहयोगीहरूलाई नेपालको नागरिकता प्रमाणपत्र र नेपाल प्रहरीको OPCR चारित्रिक प्रमाणपत्रद्वारा मेडिभल्ट टोलीले रुजु गर्छ। सहयोगीहरूले ओपीडी टिकट, लाइन, ह्विलचेयर र सुरक्षित साथजस्ता गैर-चिकित्सकीय सहयोग मात्र गर्छन्। उनीहरूले चिकित्सकीय सल्लाह दिँदैनन्, नगद वा गरगहना समात्दैनन् र तपाईंको हेल्थ भल्टमा शून्य पहुँच हुन्छ।',
  },
  {
    id: 'safety-enforcement',
    titleEn: '4. Safety, Gate Handshake & Immediate Suspension',
    titleNe: '४. सुरक्षा, गेट कोड प्रमाणिकरण र तत्काल निलम्बन',
    bodyEn:
      'Every confirmed companion visit uses a 4-digit Gate Handshake Code to verify identity in person. Critical safety reports (including theft, out-of-contact behavior, threats, or abandonment) automatically freeze the companion account, cancel active visits, and produce a timestamped summary for Nepal Police (100), Ambulance (102), or Women’s Helpline (1145).',
    bodyNe:
      'प्रत्येक निश्चित अस्पताल भेटमा प्रत्यक्ष पहिचानका लागि ४-अंकको गेट कोड प्रयोग हुन्छ। चोरी, सम्पर्कविहीन व्यवहार, धम्की वा अलपत्र पार्ने गम्भीर उजुरी आएमा सहयोगीको खाता स्वतः रोक्का हुन्छ, सक्रिय भेट रद्द हुन्छ र नेपाल प्रहरी (१००), एम्बुलेन्स (१०२) वा महिला हेल्पलाइन (११४५) का लागि समयसहितको विवरण तयार हुन्छ।',
  },
  {
    id: 'account-responsibility',
    titleEn: '5. Account Responsibility & Lawful Use',
    titleNe: '५. खाताको जिम्मेवारी र कानुनी प्रयोग',
    bodyEn:
      'You are responsible for keeping your password confidential and providing accurate identity details when applying as a companion. Submitting forged citizenship or police clearance documents results in permanent account removal and an immutable entry in our Trust & Safety audit log.',
    bodyNe:
      'आफ्नो पासवर्ड सुरक्षित राख्नु र सहयोगी आवेदनमा सही पहिचान विवरण दिनु तपाईंको जिम्मेवारी हो। नक्कली नागरिकता वा प्रहरी रिपोर्ट पेश गरेमा खाता स्थायी रूपमा बन्द गरिनेछ र सुरक्षा अडिट अभिलेखमा दर्ता हुनेछ।',
  },
] as const;

export const TermsOfServicePage: React.FC = () => {
  const [language, setLanguage] = useState<DashboardLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    return window.localStorage.getItem(LANG_KEY) === 'ne' ? 'ne' : 'en';
  });
  const isEn = language === 'en';

  const handleToggleLanguage = () => {
    const next: DashboardLanguage = isEn ? 'ne' : 'en';
    setLanguage(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1E2629] flex flex-col">
      {/* Slim Header */}
      <header className="sticky top-0 z-20 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E5E9E4]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Logo variant="emerald" size="sm" />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="px-2.5 py-1 rounded-full bg-[#EFEFE9] border border-[#DCE2DC] text-[11.5px] font-semibold text-[#1E2629] hover:border-[#075D30]/40 transition-colors"
              aria-label="Toggle language"
            >
              {isEn ? 'EN · ने' : 'ने · EN'}
            </button>
            <Link
              to="/privacy"
              className="text-xs font-medium text-[#075D30] hover:underline whitespace-nowrap"
            >
              {isEn ? 'Privacy Policy' : 'गोपनीयता नीति'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526066] hover:text-[#075D30] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isEn ? 'Back to MediVault AI' : 'MediVault AI मा फर्कनुहोस्'}</span>
        </Link>

        {/* Single Double-Bezel Editorial Hero Sheet */}
        <section className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
          <article className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-8 space-y-6">
            <header className="space-y-2 pb-5 border-b border-[#ECEFE9]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold">
                <FileText className="w-3 h-3" aria-hidden="true" />
                <span>{isEn ? 'Effective December 2026' : 'लागू मिति: डिसेम्बर २०२६'}</span>
              </span>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E2629]">
                {isEn ? 'Terms of Service' : 'सेवाका सर्तहरू'}
              </h1>
              <p className="text-xs sm:text-[13.5px] text-[#526066] leading-relaxed">
                {isEn
                  ? 'Clear, plain-language terms explaining how MediVault AI protects patients, families, and Hospital Companions in Nepal.'
                  : 'नेपालका बिरामी, परिवार र अस्पताल सहयोगीहरूलाई सुरक्षित राख्न बनाइएका सरल र स्पष्ट सेवा सर्तहरू।'}
              </p>
            </header>

            <div className="space-y-5">
              {SECTIONS.map((sec) => (
                <section key={sec.id} className="space-y-1.5">
                  <h2 className="text-sm sm:text-[15.5px] font-semibold text-[#1E2629]">
                    {isEn ? sec.titleEn : sec.titleNe}
                  </h2>
                  <p className="text-xs sm:text-[13.5px] text-[#455359] leading-[1.7]">
                    {isEn ? sec.bodyEn : sec.bodyNe}
                  </p>
                </section>
              ))}
            </div>

            <footer className="pt-5 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64737A]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#075D30]" aria-hidden="true" />
                <span>
                  {isEn
                    ? 'Questions? Read our Privacy Policy or contact MediVault Trust & Safety.'
                    : 'कुनै जिज्ञासा छ? हाम्रो गोपनीयता नीति पढ्नुहोस्।'}
                </span>
              </span>
              <Link
                to="/privacy"
                className="font-semibold text-[#075D30] hover:underline whitespace-nowrap"
              >
                {isEn ? 'Read Privacy Policy →' : 'गोपनीयता नीति पढ्नुहोस् →'}
              </Link>
            </footer>
          </article>
        </section>
      </main>
    </div>
  );
};

export default TermsOfServicePage;
