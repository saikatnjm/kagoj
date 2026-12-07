// Page-range parsing for the PDF tools. Accepts Bangla or English digits.
// "1-3, 5, 8-" with total 10 → [[0,1,2],[4],[7,8,9]] (0-based page indices, one group per comma part).
import { toEnDigits } from "./i18n";

export function parseRanges(input: string, total: number): number[][] {
  const s = toEnDigits(input).replace(/[–—]/g, "-").replace(/\s+/g, "");
  if (!s) return [];
  const groups: number[][] = [];
  for (const part of s.split(/[,;]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)-(\d*)$/);
    let a: number;
    let b: number;
    if (m) {
      a = m[1] ? +m[1] : 1;
      b = m[2] ? +m[2] : total;
    } else if (/^\d+$/.test(part)) a = b = +part;
    else throw new Error(`Bad range "${part}"`);
    if (a < 1 || b < 1 || a > total || b > total) throw new Error(`Page out of range in "${part}" (1–${total})`);
    const g: number[] = [];
    if (a <= b) for (let i = a; i <= b; i++) g.push(i - 1);
    else for (let i = a; i >= b; i--) g.push(i - 1);
    groups.push(g);
  }
  return groups;
}
