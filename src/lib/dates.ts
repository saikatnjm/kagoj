// Date helpers: exact age (for job circular age limits) and the revised Bangla calendar (Bangabda).
// No imports so node --test can run it directly.

export type YMD = { y: number; m: number; d: number };

function daysInMonth(y: number, m0: number): number {
  return new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();
}

/** Parse yyyy-mm-dd into a UTC date (no timezone drift). */
export function parseISO(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
}

export function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Calendar difference (years, months, days) from `from` to `to`, as used on job circulars. */
export function diffYMD(from: Date, to: Date): YMD | null {
  if (to < from) return null;
  // whole months first (day clamped to month end), then the remaining days
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  if (addMonths(from, months) > to) months -= 1;
  const anchor = addMonths(from, months);
  return { y: Math.floor(months / 12), m: months % 12, d: totalDays(anchor, to) };
}

export function addMonths(d: Date, months: number): Date {
  const total = d.getUTCMonth() + months;
  const y = d.getUTCFullYear() + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  const day = Math.min(d.getUTCDate(), daysInMonth(y, m));
  return new Date(Date.UTC(y, m, day));
}

export function addYears(d: Date, years: number): Date {
  return addMonths(d, years * 12);
}

export function totalDays(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

// ── Revised Bangla calendar (Bangla Academy, in use from 1426 / 2019) ──
// Boishakh..Ashwin: 31 days; Kartik..Magh and Chaitra: 30; Falgun: 29, or 30 when the
// Gregorian year in which Falgun falls is a leap year. 1 Boishakh = 14 April.
export const BN_MONTHS = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];
export const BN_MONTHS_EN = ["Boishakh", "Joishtho", "Asharh", "Shrabon", "Bhadro", "Ashwin", "Kartik", "Ogrohayon", "Poush", "Magh", "Falgun", "Choitro"];
export const BN_WEEKDAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
export const BN_SEASONS = ["গ্রীষ্ম", "গ্রীষ্ম", "বর্ষা", "বর্ষা", "শরৎ", "শরৎ", "হেমন্ত", "হেমন্ত", "শীত", "শীত", "বসন্ত", "বসন্ত"];

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function monthLengths(gregYearOfFalgun: number): number[] {
  return [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap(gregYearOfFalgun) ? 30 : 29, 30];
}

export type BanglaDate = { year: number; month: number; day: number; weekday: number };

/** Gregorian (UTC date) → revised Bangla date. month is 0-based. */
export function toBangla(date: Date): BanglaDate {
  const gy = date.getUTCFullYear();
  const startThis = Date.UTC(gy, 3, 14);
  const t = date.getTime();
  const startYear = t >= startThis ? gy : gy - 1; // Gregorian year in which this Bangla year began
  const start = Date.UTC(startYear, 3, 14);
  let days = Math.round((t - start) / 86400000);
  const lens = monthLengths(startYear + 1);
  let month = 0;
  while (days >= lens[month]) {
    days -= lens[month];
    month++;
  }
  return { year: startYear - 593, month, day: days + 1, weekday: date.getUTCDay() };
}

/** Revised Bangla date → Gregorian (UTC). month is 0-based. Returns null if out of range. */
export function fromBangla(year: number, month: number, day: number): Date | null {
  const startYear = year + 593;
  const lens = monthLengths(startYear + 1);
  if (month < 0 || month > 11 || day < 1 || day > lens[month]) return null;
  let offset = day - 1;
  for (let i = 0; i < month; i++) offset += lens[i];
  return new Date(Date.UTC(startYear, 3, 14) + offset * 86400000);
}
