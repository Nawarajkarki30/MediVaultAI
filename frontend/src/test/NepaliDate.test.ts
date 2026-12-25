import { describe, it, expect } from 'vitest';
import { adToBs, formatVisitDate, localizeMeetingPoint, toDevanagariDigits } from '../lib/nepaliDate';

describe('Nepali Bikram Sambat (BS) date utility', () => {
  it('converts 2026-04-14 AD accurately to Baisakh 1, 2083 BS', () => {
    const bs = adToBs('2026-04-14');
    expect(bs).not.toBeNull();
    expect(bs?.year).toBe(2083);
    expect(bs?.month).toBe(1);
    expect(bs?.day).toBe(1);
    expect(bs?.monthNameNe).toBe('बैशाख');
  });

  it('formats ISO visit dates into English Gregorian and Nepali Bikram Sambat', () => {
    expect(formatVisitDate('2026-12-26', 'en')).toBe('Dec 26, 2026');
    const neDate = formatVisitDate('2026-12-26', 'ne');
    expect(neDate).toContain('पुस');
    expect(neDate).toContain('२०८३');
  });

  it('converts digits to Devanagari and localizes common hospital gate names', () => {
    expect(toDevanagariDigits('2083')).toBe('२०८३');
    expect(localizeMeetingPoint('Main OPD Registration Gate', 'ne')).toBe('मुख्य ओपीडी दर्ता गेट');
    expect(localizeMeetingPoint('Main OPD Registration Gate', 'en')).toBe(
      'Main OPD Registration Gate'
    );
  });
});
