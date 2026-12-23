// frontend/src/components/explanation/BiomarkerRangeTrack.tsx
// MediVault AI — Everyday-Patient Biomarker Helpers:
//   1. Zero-Math 3-Zone Visual Range Bar (Low | Normal | High)
//   2. Everyday Dual-Labeling (plain English & natural Nepali alongside hospital lab names)
//   3. 3-Second Health Digest, Devanagari Numeral Formatting & Auto-Priority Ordering
//   4. 100% On-Device Web Speech Audio Read-Aloud (zero cloud calls)

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Volume2, Square, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AnalyteResult, ReportExplanationData } from '../../types/explanation';

export interface PlainTestLabel {
  en: string;
  ne: string;
}

const PLAIN_TEST_LABEL_MAP: Record<string, PlainTestLabel> = {
  ALT: { en: 'Main Liver Enzyme', ne: 'मुख्य कलेजो इन्जाइम' },
  AST: { en: 'Liver & Muscle Enzyme', ne: 'कलेजो र मांसपेशी इन्जाइम' },
  BILI_TOT: { en: 'Bile Pigment (Yellowing Check)', ne: 'पित्तको मात्रा (जन्डिस जाँच)' },
  ALP: { en: 'Bile Duct & Bone Enzyme', ne: 'पित्त नली र हड्डी इन्जाइम' },
  ALBUMIN: { en: 'Body Protein Made by Liver', ne: 'कलेजोले बनाउने प्रोटिन' },
  TOTAL_PROTEIN: { en: 'Overall Blood Proteins', ne: 'रगतमा कुल प्रोटिन' },
  BILI_DIR: { en: 'Processed Bile Pigment', ne: 'प्रशोधित पित्तको मात्रा' },
  GGT: { en: 'Bile Duct Health Enzyme', ne: 'पित्त नली स्वास्थ्य इन्जाइम' },
  HEMOGLOBIN: { en: 'Oxygen-Carrying Blood Protein', ne: 'रगतमा अक्सिजन बोक्ने तत्व' },
  WBC: { en: 'Infection-Fighting Cells', ne: 'रोगसँग लड्ने सेतो कोष' },
  PLATELETS: { en: 'Blood Clotting Cells', ne: 'रगत जमाउने कण' },
  'DEXA-BMD-T': { en: 'Bone Strength Score', ne: 'हड्डीको मजबुती स्कोर' },
  'SI-JOINT': { en: 'Lower Back & Hip Joint', ne: 'कम्मर र हिप जोर्नी' },
  'VENTRICLES-CSF': { en: 'Brain Fluid Pathways', ne: 'मस्तिष्कको तरल प्रवाह' },
  'CORTEX-SULCI': { en: 'Outer Brain Tissue', ne: 'मस्तिष्कको बाहिरी बनावट' },
  'WM-FAZEKAS': { en: 'Deep Brain Tissue Spots', ne: 'मस्तिष्कको भित्री तन्तु' },
  'MASS-EFFECT-MIDLINE': { en: 'Brain Center & Pressure Check', ne: 'मस्तिष्क सन्तुलन र दबाब जाँच' },
};

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function formatLocalizedNumber(value: number | string, language: 'en' | 'ne'): string {
  const str = String(value);
  if (language !== 'ne') return str;
  return str.replace(/[0-9]/g, (d) => NEPALI_DIGITS[Number(d)] ?? d);
}

/** Strips parenthetical qualifiers when embedding a short label inside prose sentences. */
function stripParenthetical(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

export function getPlainTestLabel(analyte: AnalyteResult, language: 'en' | 'ne'): string | null {
  const entry = PLAIN_TEST_LABEL_MAP[analyte.testCode];
  if (!entry) return null;
  return language === 'en' ? entry.en : entry.ne;
}

export function sortAnalytesByAttention(analytes: AnalyteResult[]): AnalyteResult[] {
  return [...analytes].sort((a, b) => {
    const aNeedsAttention = a.status === 'above-range' || a.status === 'below-range' ? 0 : 1;
    const bNeedsAttention = b.status === 'above-range' || b.status === 'below-range' ? 0 : 1;
    return aNeedsAttention - bNeedsAttention;
  });
}

export function stripLeadingDisclaimerLabel(text: string): string {
  return text.replace(/^(Important:\s*|महत्वपूर्ण:\s*)/i, '').trim();
}

export interface ReportDigestSummary {
  totalCount: number;
  inRangeCount: number;
  attentionCount: number;
  headlineEn: string;
  headlineNe: string;
  sublineEn: string;
  sublineNe: string;
  spokenEn: string;
  spokenNe: string;
  attentionAnalytes: AnalyteResult[];
}

export function buildReportDigest(data: ReportExplanationData): ReportDigestSummary {
  const totalCount = data.analytes.length;
  const attentionAnalytes = data.analytes.filter(
    (a) => a.status === 'above-range' || a.status === 'below-range'
  );
  const attentionCount = attentionAnalytes.length;
  const inRangeCount = totalCount - attentionCount;

  const totalNe = formatLocalizedNumber(totalCount, 'ne');
  const inRangeNe = formatLocalizedNumber(inRangeCount, 'ne');
  const attentionNe = formatLocalizedNumber(attentionCount, 'ne');

  if (totalCount === 0) {
    return {
      totalCount: 0,
      inRangeCount: 0,
      attentionCount: 0,
      headlineEn: data.aboutTitleEn,
      headlineNe: data.aboutTitleNe,
      sublineEn: data.simpleTermsEn,
      sublineNe: data.simpleTermsNe,
      spokenEn: `${data.aboutTitleEn}. ${data.simpleTermsEn}`,
      spokenNe: `${data.aboutTitleNe}। ${data.simpleTermsNe}`,
      attentionAnalytes: [],
    };
  }

  if (attentionCount === 0) {
    return {
      totalCount,
      inRangeCount,
      attentionCount: 0,
      headlineEn: `All ${totalCount} checked items look normal`,
      headlineNe: `सबै ${totalNe} परीक्षण मानहरू सामान्य दायराभित्र छन्`,
      sublineEn: 'Everything reviewed in this report falls within typical reference boundaries.',
      sublineNe: 'यस रिपोर्टमा हेरिएका सबै विवरण सामान्य सीमाभित्र छन्।',
      spokenEn: `${data.documentTitle}. All ${totalCount} checked items look normal. ${data.simpleTermsEn} Please remember, this summary is for personal understanding only and is not a medical diagnosis.`,
      spokenNe: `${data.aboutTitleNe}। सबै ${totalNe} परीक्षण मानहरू सामान्य दायराभित्र छन्। ${data.simpleTermsNe} यो जानकारी केवल बुझाइका लागि हो, चिकित्सकीय निदान होइन।`,
      attentionAnalytes: [],
    };
  }

  const firstAttention = attentionAnalytes[0];
  const shortPlainEn = stripParenthetical(
    getPlainTestLabel(firstAttention, 'en') || firstAttention.testName
  );
  const shortPlainNe = stripParenthetical(
    getPlainTestLabel(firstAttention, 'ne') || firstAttention.testNameNe
  );

  return {
    totalCount,
    inRangeCount,
    attentionCount,
    headlineEn: `${inRangeCount} of ${totalCount} tests are in typical range`,
    headlineNe: `${totalNe} मध्ये ${inRangeNe} परीक्षण सामान्य दायराभित्र छन्`,
    sublineEn:
      attentionCount === 1
        ? `1 value worth discussing with your doctor: ${shortPlainEn}.`
        : `${attentionCount} values are worth discussing with your doctor.`,
    sublineNe:
      attentionCount === 1
        ? `डाक्टरसँग सोध्नुपर्ने १ मान: ${shortPlainNe}।`
        : `डाक्टरसँग सोध्नुपर्ने ${attentionNe} मानहरू छन्।`,
    spokenEn: `${data.documentTitle}. ${inRangeCount} of ${totalCount} tests are in the typical range. ${
      attentionCount === 1
        ? `One item, ${shortPlainEn}, is slightly outside the printed reference range and is worth discussing with your doctor.`
        : `${attentionCount} items are outside the printed reference range and are worth discussing with your doctor.`
    } ${data.simpleTermsEn} Please remember, this explanation is for educational understanding only and is not a medical diagnosis.`,
    spokenNe: `${data.aboutTitleNe}। ${totalNe} मध्ये ${inRangeNe} परीक्षण सामान्य दायराभित्र छन्। ${
      attentionCount === 1
        ? `एउटा मान, ${shortPlainNe}, सामान्य दायराभन्दा केही बाहिर देखिएको छ, जसको बारेमा आफ्ना डाक्टरसँग सल्लाह गर्नु राम्रो हुन्छ।`
        : `${attentionNe} मानहरू सामान्य दायराभन्दा बाहिर देखिएका छन्, जसको बारेमा डाक्टरसँग सल्लाह गर्नुहोस्।`
    } ${data.simpleTermsNe} यो जानकारी केवल बुझाइका लागि हो, निदान होइन।`,
    attentionAnalytes,
  };
}

export const AUDIO_SLOW_STORAGE_KEY = 'medivault_audio_slow_mode';

/**
 * 100% on-device Web Speech API hook for low-literacy & elder accessibility.
 * Respects default voice speed preference saved in Profile & Settings.
 */
export function useOnDeviceSpeech(language: 'en' | 'ne') {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(AUDIO_SLOW_STORAGE_KEY) === 'true';
  });
  const activeIdRef = useRef<string | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const stop = useCallback(() => {
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }
    }
    activeIdRef.current = null;
    setActiveSpeechId(null);
    setIsSpeaking(false);
  }, [isSupported]);

  useEffect(() => {
    stop();
    return () => {
      stop();
    };
  }, [language, stop]);

  const toggleSpeak = useCallback(
    (id: string, text: string) => {
      if (!isSupported) return;

      if (activeIdRef.current === id && isSpeaking) {
        stop();
        return;
      }

      stop();

      try {
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = language === 'ne' ? 'ne-NP' : 'en-US';
        utterance.rate = slowMode ? 0.82 : 0.96;
        utterance.pitch = 1;

        utterance.onend = () => {
          activeIdRef.current = null;
          setActiveSpeechId(null);
          setIsSpeaking(false);
        };
        utterance.onerror = () => {
          activeIdRef.current = null;
          setActiveSpeechId(null);
          setIsSpeaking(false);
        };

        activeIdRef.current = id;
        setActiveSpeechId(id);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        activeIdRef.current = null;
        setActiveSpeechId(null);
        setIsSpeaking(false);
      }
    },
    [isSupported, isSpeaking, language, slowMode, stop]
  );

  return {
    isSupported,
    isSpeaking,
    activeSpeechId,
    slowMode,
    toggleSlowMode: () =>
      setSlowMode((prev) => {
        const next = !prev;
        try {
          window.localStorage.setItem(AUDIO_SLOW_STORAGE_KEY, next ? 'true' : 'false');
        } catch {
          // ignore storage errors
        }
        return next;
      }),
    toggleSpeak,
    stop,
  };
}

interface ListenPillButtonProps {
  speechId: string;
  text: string;
  language: 'en' | 'ne';
  speech: ReturnType<typeof useOnDeviceSpeech>;
  compact?: boolean;
}

export const ListenPillButton: React.FC<ListenPillButtonProps> = ({
  speechId,
  text,
  language,
  speech,
  compact = false,
}) => {
  if (!speech.isSupported) return null;

  const isThisPlaying = speech.isSpeaking && speech.activeSpeechId === speechId;

  return (
    <div className="inline-flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={() => speech.toggleSpeak(speechId, text)}
        aria-pressed={isThisPlaying}
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35 whitespace-nowrap ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs min-h-[34px]'
        } ${
          isThisPlaying
            ? 'bg-[#075D30] text-white'
            : 'bg-white text-[#1E2629] border border-[#DCE2DC] hover:border-[#075D30]/40 hover:text-[#075D30]'
        }`}
        title={
          isThisPlaying
            ? language === 'en'
              ? 'Stop audio reading'
              : 'पढ्न रोक्नुहोस्'
            : language === 'en'
              ? 'Listen to plain-language summary'
              : 'सरल भाषामा सुन्नुहोस्'
        }
      >
        {isThisPlaying ? (
          <Square className="w-3 h-3 fill-current" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 text-[#075D30]" />
        )}
        <span>
          {isThisPlaying
            ? language === 'en'
              ? 'Stop'
              : 'रोक्नुहोस्'
            : language === 'en'
              ? 'Listen'
              : 'सुन्नुहोस्'}
        </span>
      </button>

      {!compact && (
        <button
          type="button"
          onClick={speech.toggleSlowMode}
          aria-pressed={speech.slowMode}
          className={`px-2 py-1 rounded-full text-[11px] font-medium border transition-colors whitespace-nowrap ${
            speech.slowMode
              ? 'bg-[#EAF4EE] text-[#075D30] border-[#BBDCC8]'
              : 'bg-transparent text-[#64737A] border-transparent hover:bg-[#EFEFE9]'
          }`}
          title={language === 'en' ? 'Toggle slower voice speed' : 'बिस्तारै सुन्ने गति'}
        >
          {speech.slowMode
            ? language === 'en'
              ? '0.8×'
              : '०.८×'
            : language === 'en'
              ? '1×'
              : '१×'}
        </button>
      )}
    </div>
  );
};

function computeMarkerPercent(
  value: number,
  low: number | null,
  high: number | null,
  status: AnalyteResult['status']
): number {
  const NORMAL_START = 22;
  const NORMAL_END = 78;
  const NORMAL_SPAN = NORMAL_END - NORMAL_START;

  if (low !== null && high !== null && high > low) {
    const span = high - low;
    if (value >= low && value <= high) {
      const ratio = (value - low) / span;
      return Math.max(
        NORMAL_START + 3,
        Math.min(NORMAL_END - 3, NORMAL_START + ratio * NORMAL_SPAN)
      );
    }
    if (value < low) {
      const distance = (low - value) / span;
      return Math.max(6, NORMAL_START - Math.min(16, 5 + distance * 14));
    }
    const distance = (value - high) / span;
    return Math.min(94, NORMAL_END + Math.min(16, 5 + distance * 14));
  }

  if (status === 'within-range') return 52;
  if (status === 'below-range') return 14;
  if (status === 'above-range') return 84;
  return 50;
}

interface BiomarkerRangeTrackProps {
  analyte: AnalyteResult;
  language: 'en' | 'ne';
}

export const BiomarkerRangeTrack: React.FC<BiomarkerRangeTrackProps> = ({ analyte, language }) => {
  const isWithin = analyte.status === 'within-range';
  const hasNumericTrack =
    analyte.numericValue !== null &&
    (analyte.rangeLow !== null || analyte.rangeHigh !== null);

  if (!hasNumericTrack) {
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5B6970]">
        {isWithin ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-[#075D30] shrink-0" />
        ) : (
          <AlertTriangle className="w-3.5 h-3.5 text-[#C9851A] shrink-0" />
        )}
        <span className="font-medium text-[#1E2629]">{analyte.extractedValue}</span>
        <span className="text-[#A0ACB1]">·</span>
        <span className="text-[#64737A]">
          {language === 'en' ? 'Expected:' : 'सामान्य:'} {analyte.referenceRange}
        </span>
      </div>
    );
  }

  const markerPercent = computeMarkerPercent(
    analyte.numericValue as number,
    analyte.rangeLow,
    analyte.rangeHigh,
    analyte.status
  );

  return (
    <div className="space-y-1 pt-0.5" aria-hidden="true">
      <div className="relative h-2.5 flex items-center">
        <div className="w-full h-1.5 rounded-full overflow-hidden flex bg-[#ECECE6]">
          <div className="w-[22%] h-full bg-[#ECECE6]" />
          <div className="w-[56%] h-full bg-[#CBE7D7] border-x border-white/80" />
          <div className="w-[22%] h-full bg-[#F4E1C6]" />
        </div>

        <span
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-white transition-all ${
            isWithin
              ? 'bg-[#075D30] shadow-[0_0_0_2px_rgba(7,93,48,0.16)]'
              : 'bg-[#C9851A] shadow-[0_0_0_3px_rgba(201,133,26,0.22)]'
          }`}
          style={{ left: `${markerPercent}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[10.5px] text-[#7D8C92] tabular-nums">
        <span>{language === 'en' ? 'Low' : 'कम'}</span>
        <span className="font-medium text-[#526066]">
          {language === 'en' ? 'Normal' : 'सामान्य'}: {analyte.referenceRange}
        </span>
        <span>{language === 'en' ? 'High' : 'बढी'}</span>
      </div>
    </div>
  );
};
