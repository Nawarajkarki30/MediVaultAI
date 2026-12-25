// frontend/src/lib/nepaliDate.ts
// Lightweight, zero-dependency Gregorian (AD) -> Bikram Sambat (BS) date converter
// covering BS 2075–2090 (AD 2018–2034) with Devanagari numerals and Nepali month names.

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export const BS_MONTHS_NE = [
  'बैशाख',
  'जेठ',
  'असार',
  'साउन',
  'भदौ',
  'असोज',
  'कार्तिक',
  'मंसिर',
  'पुस',
  'माघ',
  'फागुन',
  'चैत',
] as const;

export const BS_MONTHS_EN = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
] as const;

// Official BS calendar month day counts from BS 2075 (starting 2018-04-14 AD UTC) through BS 2090.
// Anchor verified: 2075-01-01 BS = 2018-04-14 AD -> 2083-01-01 BS = 2026-04-14 AD.
const BS_ANCHOR_UTC_MS = Date.UTC(2018, 3, 14);
const BS_START_YEAR = 2075;

const BS_MONTH_DAYS: Record<number, readonly number[]> = {
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 365
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], // 366
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], // 365
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 365
  2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 366
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365
  2083: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], // 366
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 365
  2085: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], // 366
  2086: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], // 365
  2087: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365
  2088: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 365
  2089: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], // 366
  2090: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], // 365
};

export function toDevanagariDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)] ?? d);
}

export interface BikramSambatDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-32
  monthNameNe: string;
  monthNameEn: string;
}

export function adToBs(isoDateOrDate: string | Date): BikramSambatDate | null {
  let y: number;
  let m: number;
  let d: number;

  if (typeof isoDateOrDate === 'string') {
    const match = isoDateOrDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return null;
    y = Number(match[1]);
    m = Number(match[2]);
    d = Number(match[3]);
  } else {
    y = isoDateOrDate.getUTCFullYear();
    m = isoDateOrDate.getUTCMonth() + 1;
    d = isoDateOrDate.getUTCDate();
  }

  const targetMs = Date.UTC(y, m - 1, d);
  let remainingDays = Math.floor((targetMs - BS_ANCHOR_UTC_MS) / 86400000);
  if (remainingDays < 0) return null;

  let bsYear = BS_START_YEAR;
  while (BS_MONTH_DAYS[bsYear]) {
    const months = BS_MONTH_DAYS[bsYear];
    for (let monthIdx = 0; monthIdx < 12; monthIdx++) {
      const daysInMonth = months[monthIdx];
      if (remainingDays < daysInMonth) {
        return {
          year: bsYear,
          month: monthIdx + 1,
          day: remainingDays + 1,
          monthNameNe: BS_MONTHS_NE[monthIdx],
          monthNameEn: BS_MONTHS_EN[monthIdx],
        };
      }
      remainingDays -= daysInMonth;
    }
    bsYear++;
  }

  return null;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) cleanly:
 * - English ('en'): "Dec 26, 2026"
 * - Nepali ('ne'): Authentic Bikram Sambat e.g. "पुस ११, २०८३"
 */
export function formatVisitDate(isoDate: string, language: 'en' | 'ne'): string {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return language === 'ne' ? toDevanagariDigits(isoDate) : isoDate;
  }

  if (language === 'ne') {
    const bs = adToBs(isoDate);
    if (bs) {
      return `${bs.monthNameNe} ${toDevanagariDigits(bs.day)}, ${toDevanagariDigits(bs.year)}`;
    }
    return toDevanagariDigits(isoDate);
  }

  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const COMMON_GATE_TRANSLATIONS: Record<string, string> = {
  'Main OPD Registration Gate': 'मुख्य ओपीडी दर्ता गेट',
  'Koshi Main OPD Gate': 'कोशी मुख्य ओपीडी गेट',
  'Nobel Main Reception Gate': 'नोबेल मुख्य रिसेप्सन गेट',
  'Main Hospital Gate': 'मुख्य अस्पताल गेट',
  'Main OPD Gate (near registration desk)': 'मुख्य ओपीडी गेट (दर्ता काउन्टर नजिक)',
};

export function localizeMeetingPoint(meetingPoint: string, language: 'en' | 'ne'): string {
  if (language === 'en') return meetingPoint;
  return COMMON_GATE_TRANSLATIONS[meetingPoint.trim()] || meetingPoint;
}
