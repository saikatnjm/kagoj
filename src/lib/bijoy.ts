/**
 * Bijoy (SutonnyMJ ANSI / Windows-1252 glyph encoding) <-> Unicode Bangla.
 *
 * Clean-room re-implementation. Mapping tables were re-derived from, and the
 * contextual glyph rules follow, these permissively licensed references:
 *
 *  - Avro Keyboard, "Unicode to ascii converter/clsUnicodeToBijoy2000.pas"
 *    (OmicronLab / Mehdi Hasan Khan), MPL-2.0.
 *    https://github.com/mugli/Avro-Keyboard
 *    Source of the Bijoy glyph code points, the half/second-half form rules,
 *    the ra-phala, u-kar, uu-kar and ri-kar glyph choices, and the reph/kar
 *    reordering model used by unicodeToBijoy.
 *  - Mad-FOX/bijoy2unicode (the `bijoy2unicode` PyPI package), MPL-2.0.
 *    https://github.com/Mad-FOX/bijoy2unicode
 *    Bijoy->Unicode table and the reph / pre-base-kar reordering idea.
 *  - JehadurRE/Bijoy2Unicode (`bijoy2unicode` npm package), MIT.
 *    https://github.com/JehadurRE/Bijoy2Unicode
 *    Real-world SutonnyMJ variants: `ÿ` = ক্ষ, `iæ` = রু, `¯Í`/`šÍ` = স্ত/ন্ত,
 *    `ø` used as ল-phala (`D‡jøL`, `mswkøó`), and several test vectors.
 *
 * No code was copied: only the character tables (facts about the font) were
 * re-derived, and the algorithms here are written from scratch.
 *
 * Model: Bijoy stores glyphs in visual order. A pre-base vowel sign
 * (ি ে ৈ) is typed BEFORE its consonant cluster, the reph (©) is typed AFTER
 * the cluster it sits on, and ো / ৌ are typed as ে + cluster + া / ৗ.
 * Unicode stores logical order: র্ + cluster + vowel sign.
 *
 * Pure TypeScript, no imports, no enums/namespaces (erasable syntax only).
 */

const HASANTA = "\u09CD";
const ZWNJ = "\u200C";
const ZWJ = "\u200D";
const REPH_MARK = "\uE000"; // internal placeholder for Bijoy ©
const HAS_MARK = "\uE001"; // internal placeholder for Bijoy & (explicit hasanta)

const RR = "\u09DC"; // ড় (precomposed)
const RHA = "\u09DD"; // ঢ় (precomposed)
const YYA = "\u09DF"; // য় (precomposed)

// ---------------------------------------------------------------------------
// Bijoy -> Unicode table (single Bijoy code unit -> Unicode string).
// Context-dependent glyphs (© & Í æ ø ¨) are handled in code.
// ---------------------------------------------------------------------------
const B2U: Record<string, string> = {
  // independent vowels ("Av" = আ handled as a pair)
  A: "অ", B: "ই", C: "ঈ", D: "উ", E: "ঊ", F: "ঋ", G: "এ", H: "ঐ", I: "ও", J: "ঔ",
  // consonants
  K: "ক", L: "খ", M: "গ", N: "ঘ", O: "ঙ", P: "চ", Q: "ছ", R: "জ", S: "ঝ", T: "ঞ",
  U: "ট", V: "ঠ", W: "ড", X: "ঢ", Y: "ণ", Z: "ত", _: "থ", "`": "দ", a: "ধ", b: "ন",
  c: "প", d: "ফ", e: "ব", f: "ভ", g: "ম", h: "য", i: "র", j: "ল", k: "শ", l: "ষ",
  m: "স", n: "হ", o: RR, p: RHA, q: YYA,
  r: "ৎ", s: "ং", t: "ঃ", u: "ঁ",
  // digits
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
  // vowel signs
  v: "া", w: "ি", x: "ী",
  y: "ু", z: "ু", "\u201C": "ু", "\u2013": "ু",
  "~": "ূ", "\u0192": "ূ", "\u201A": "ূ",
  "\u201E": "ৃ", "\u2026": "ৃ",
  "\u2020": "ে", "\u2021": "ে",
  "\u02C6": "ৈ", "\u2030": "ৈ",
  "\u0160": "ৗ",
  // symbols
  "|": "\u0964", "\\": "\u0965", $: "৳",
  "\u00D0": "\u2013", "\u00D1": "\u2014",
  "\u00D2": "\u201C", "\u00D3": "\u201D", "\u00D4": "\u2018", "\u00D5": "\u2019",
  // first-half (pre-base) forms
  "\u2022": "ঙ্", // •
  "\u201D": "চ্", // ”
  "\u02DC": "দ্", // ˜
  "\u2122": "দ্", // ™
  "\u0161": "ন্", // š
  "\u203A": "ন্", // ›
  "\u00A4": "ম্", // ¤
  "\u00AE": "ষ্", // ®
  "\u00AF": "স্", // ¯
  "\u02C9": "স্", // ˉ (unused alternate)
  // second-half (subjoined) forms
  "^": "্ব", "\u0178": "্ব", "\u00A1": "্ব", "\u00A6": "্ব",
  "\u2018": "্তু", // ‘
  "\u2019": "্থ", // ’
  "\u2039": "্ক", // ‹
  "\u0152": "্ক্র", // Œ
  "\u2014": "্ত", // —
  "\u0153": "্ন", // œ
  "\u00E8": "্ণ", // è
  "\u00FA": "্প", // ú
  "\u00A2": "্ভ", // ¢
  "\u00A3": "্ভ্র", // £
  "\u00A5": "্ম", "\u00A7": "্ম",
  "\u00A8": "্য", // ¨ ya-phala
  "\u00AA": "্র", "\u00AB": "্র", "\u00D6": "্র", // ª « Ö ra-phala
  "\u00AC": "্ল", "\u00AD": "্ল", "\u2212": "্ল",
  "\u00BF": "্ত্র", // ¿
  // full conjunct glyphs
  "\u00B0": "ক্ক", "\u00B1": "ক্ট", "\u00B2": "ক্ষ্ম", "\u00B3": "ক্ত", "\u00B4": "ক্ম",
  "\u00B5": "ক্র", "\u00B6": "ক্ষ", "\u00B7": "ক্স", "\u00B8": "গু", "\u00B9": "গ্গ",
  "\u00BA": "গ্দ", "\u00BB": "গ্ধ", "\u00BC": "ঙ্ক", "\u00BD": "ঙ্গ", "\u00BE": "জ্জ",
  "\u00C0": "জ্ঝ", "\u00C1": "জ্ঞ", "\u00C2": "ঞ্চ", "\u00C3": "ঞ্ছ", "\u00C4": "ঞ্জ",
  "\u00C5": "ঞ্ঝ", "\u00C6": "ট্ট", "\u00C7": "ড্ড", "\u00C8": "ণ্ট", "\u00C9": "ণ্ঠ",
  "\u00CA": "ণ্ড", "\u00CB": "ত্ত", "\u00CC": "ত্থ", "\u00CE": "ত্র", "\u00CF": "দ্দ",
  "\u00D7": "দ্ধ", "\u00D8": "দ্ব", "\u00D9": "দ্ম", "\u00DA": "ন্ঠ", "\u00DB": "ন্ড",
  "\u00DC": "ন্ধ", "\u00DD": "ন্স", "\u00DE": "প্ট", "\u00DF": "প্ত", "\u00E0": "প্প",
  "\u00E1": "প্স", "\u00E2": "ব্জ", "\u00E3": "ব্দ", "\u00E4": "ব্ধ", "\u00E5": "ভ্র",
  "\u00E7": "ম্ফ", "\u00E9": "ল্ক", "\u00EA": "ল্গ", "\u00EB": "ল্ট", "\u00EC": "ল্ড",
  "\u00ED": "ল্প", "\u00EE": "ল্ফ", "\u00EF": "শু", "\u00F0": "শ্চ", "\u00F1": "শ্ছ",
  "\u00F2": "ষ্ণ", "\u00F3": "ষ্ট", "\u00F4": "ষ্ঠ", "\u00F5": "ষ্ফ", "\u00F6": "স্খ",
  "\u00F7": "স্ট", "\u00F9": "স্ফ", "\u00FB": "হু", "\u00FC": "হৃ", "\u00FD": "হ্ন",
  "\u00FE": "হ্ম", "\u00FF": "ক্ষ",
};

function isConsonant(c: string | undefined): boolean {
  if (!c) return false;
  const code = c.charCodeAt(0);
  return (code >= 0x0995 && code <= 0x09b9) || code === 0x09dc || code === 0x09dd || code === 0x09df;
}

function isPreKar(c: string | undefined): boolean {
  return c === "ি" || c === "ে" || c === "ৈ";
}

function isPostKar(c: string | undefined): boolean {
  return (
    c === "া" || c === "ী" || c === "ু" || c === "ূ" || c === "ৃ" ||
    c === "ৗ" || c === "ো" || c === "ৌ"
  );
}

function isVowelSign(c: string | undefined): boolean {
  return isPreKar(c) || isPostKar(c);
}

/** Convert Bijoy (SutonnyMJ) encoded text to Unicode Bangla. */
export function bijoyToUnicode(input: string): string {
  if (!input) return "";

  // 1. Glyph-by-glyph mapping (still in visual order).
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    const next = input[i + 1];
    const prev = i > 0 ? input[i - 1] : "";
    if (c === "A" && next === "v") { out += "আ"; i++; continue; }
    if (c === "\u201E" && next === "\u201E") { out += "ৃ"; i++; continue; }
    switch (c) {
      case "\u00A9": out += REPH_MARK; continue; // ©
      case "&": out += HAS_MARK; continue;
      case "\u00CD": // Í: subjoined ত after a half form (¯Í, šÍ), else ত্ম
        out += out.endsWith(HASANTA) ? "ত" : "ত্ম";
        continue;
      case "\u00E6": // æ: u-kar after র / ra-phala (iæ), else ম্ন
        out += prev === "i" || prev === "\u00AA" || prev === "\u00D6" || prev === "\u00AB" ? "ু" : "ম্ন";
        continue;
      case "\u00F8": // ø: ল-phala after these glyphs (D‡jøL, mswkøó), else স্ন
        out += "Mcekj\u00A4\u00AF".includes(prev) && prev !== "" ? "্ল" : "স্ন";
        continue;
      case "\u00A8": // ¨ directly after র is র\u200D্য (ZWJ form), otherwise ya-phala
        out += prev === "i" ? ZWJ + HASANTA + "য" : "্য";
        continue;
    }
    const m = B2U[c];
    out += m === undefined ? c : m;
  }

  // half form + subjoined form produce a doubled hasanta
  out = out.split(HASANTA + HASANTA).join(HASANTA);

  let arr = out.split("");

  // 2. Reph: © follows the cluster (and possibly a post-base kar). Move র্
  //    to the start of that cluster.
  for (let p = 0; p < arr.length; p++) {
    if (arr[p] !== REPH_MARK) continue;
    let e = p - 1;
    while (e >= 0 && (isPostKar(arr[e]) || arr[e] === "ঁ")) e--;
    arr.splice(p, 1);
    if (e >= 0 && isConsonant(arr[e])) {
      let s = e;
      while (s >= 2 && arr[s - 1] === HASANTA && isConsonant(arr[s - 2])) s -= 2;
      arr.splice(s, 0, "র", HASANTA);
      p += 1;
    } else {
      arr.splice(p, 0, "র", HASANTA);
      p += 1;
    }
  }

  // 3. Pre-base kars: move after the full cluster; compose ো / ৌ.
  const res: string[] = [];
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i];
    if (isPreKar(c)) {
      let j = i + 1;
      let candra = "";
      if (arr[j] === "ঁ" && isConsonant(arr[j + 1])) { candra = "ঁ"; j++; }
      if (isConsonant(arr[j])) {
        const cluster: string[] = [arr[j]];
        j++;
        for (;;) {
          if (arr[j] === HASANTA && isConsonant(arr[j + 1])) {
            cluster.push(arr[j], arr[j + 1]);
            j += 2;
          } else if (
            (arr[j] === HASANTA && arr[j + 1] === ZWJ && arr[j + 2] === "য") ||
            (arr[j] === ZWJ && arr[j + 1] === HASANTA && arr[j + 2] === "য")
          ) {
            cluster.push(arr[j], arr[j + 1], arr[j + 2]);
            j += 3;
          } else break;
        }
        let kar = c;
        let k = j;
        if (c === "ে") {
          let kk = k;
          let cb = "";
          if (arr[kk] === "ঁ") { cb = "ঁ"; kk++; }
          if (arr[kk] === "া") { kar = "ো"; k = kk + 1; candra = candra || cb; }
          else if (arr[kk] === "ৗ") { kar = "ৌ"; k = kk + 1; candra = candra || cb; }
        }
        res.push(...cluster, kar);
        if (candra) res.push(candra);
        i = k - 1;
        continue;
      }
    }
    res.push(c);
  }
  arr = res;

  // 4. Clean-ups: ঁ before a vowel sign goes after it; a post-base kar that
  //    precedes a subjoined consonant goes after it.
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] === "ঁ" && isVowelSign(arr[i + 1])) {
      arr[i] = arr[i + 1];
      arr[i + 1] = "ঁ";
    }
    if (isPostKar(arr[i]) && arr[i + 1] === HASANTA && isConsonant(arr[i + 2])) {
      const k = arr[i];
      arr[i] = HASANTA;
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = k;
    }
  }

  // 5. Explicit hasanta: keep it visible (ZWNJ) only before a consonant.
  let result = "";
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i];
    if (c === HAS_MARK) {
      result += isConsonant(arr[i + 1]) ? HASANTA + ZWNJ : HASANTA;
    } else if (c === REPH_MARK) {
      result += "র" + HASANTA;
    } else {
      result += c;
    }
  }
  // Emit ড় ঢ় য় in their NFC (decomposed, consonant + nukta) form.
  return result
    .split("অা").join("আ")
    .split(RR).join("\u09A1\u09BC")
    .split(RHA).join("\u09A2\u09BC")
    .split(YYA).join("\u09AF\u09BC");
}

// ---------------------------------------------------------------------------
// Unicode -> Bijoy
// ---------------------------------------------------------------------------
const U2B_SIMPLE: Record<string, string> = {
  "অ": "A", "আ": "Av", "ই": "B", "ঈ": "C", "উ": "D", "ঊ": "E", "ঋ": "F",
  "এ": "G", "ঐ": "H", "ও": "I", "ঔ": "J",
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  "ং": "s", "ঃ": "t", "ঁ": "u", "ৎ": "r",
  "\u0964": "|", "\u0965": "\\", "৳": "$",
  "\u201C": "\u00D2", "\u201D": "\u00D3", "\u2018": "\u00D4", "\u2019": "\u00D5",
  "\u2013": "\u00D0", "\u2014": "\u00D1",
};

const BASE: Record<string, string> = {
  "ক": "K", "খ": "L", "গ": "M", "ঘ": "N", "ঙ": "O", "চ": "P", "ছ": "Q", "জ": "R",
  "ঝ": "S", "ঞ": "T", "ট": "U", "ঠ": "V", "ড": "W", "ঢ": "X", "ণ": "Y", "ত": "Z",
  "থ": "_", "দ": "`", "ধ": "a", "ন": "b", "প": "c", "ফ": "d", "ব": "e", "ভ": "f",
  "ম": "g", "য": "h", "র": "i", "ল": "j", "শ": "k", "ষ": "l", "স": "m", "হ": "n",
  [RR]: "o", [RHA]: "p", [YYA]: "q",
};

/** Full conjunct glyphs, keyed by Unicode consonants joined with hasanta. */
const FULL: Record<string, string> = {
  "ক্ষ্ম": "\u00B2", "ঙ্ক্ষ": "\u2022\u00B6",
  "ক্ক": "\u00B0", "ক্ট": "\u00B1", "ক্ত": "\u00B3", "ক্ম": "\u00B4", "ক্ষ": "\u00B6",
  "ক্স": "\u00B7", "গ্গ": "\u00B9", "গ্দ": "\u00BA", "গ্ধ": "\u00BB", "ঙ্ক": "\u00BC",
  "ঙ্গ": "\u00BD", "জ্জ": "\u00BE", "জ্ঝ": "\u00C0", "জ্ঞ": "\u00C1", "ঞ্চ": "\u00C2",
  "ঞ্ছ": "\u00C3", "ঞ্জ": "\u00C4", "ঞ্ঝ": "\u00C5", "ট্ট": "\u00C6", "ড্ড": "\u00C7",
  "ণ্ট": "\u00C8", "ণ্ঠ": "\u00C9", "ণ্ড": "\u00CA", "ত্ত": "\u00CB", "ত্থ": "\u00CC",
  "দ্দ": "\u00CF", "দ্ধ": "\u00D7", "দ্ব": "\u00D8", "দ্ম": "\u00D9", "ন্ঠ": "\u00DA",
  "ন্ড": "\u00DB", "ন্ধ": "\u00DC", "ন্স": "\u00DD", "প্ট": "\u00DE", "প্ত": "\u00DF",
  "প্প": "\u00E0", "প্স": "\u00E1", "ব্জ": "\u00E2", "ব্দ": "\u00E3", "ব্ধ": "\u00E4",
  "ম্ন": "g\u0153", "ম্ফ": "\u00E7", "ল্ক": "\u00E9", "ল্গ": "\u00EA", "ল্ট": "\u00EB",
  "ল্ড": "\u00EC", "ল্প": "\u00ED", "ল্ফ": "\u00EE", "শ্চ": "\u00F0", "শ্ছ": "\u00F1",
  "ষ্ণ": "\u00F2", "ষ্ট": "\u00F3", "ষ্ঠ": "\u00F4", "ষ্ফ": "\u00F5", "স্খ": "\u00F6",
  "স্ট": "\u00F7", "স্ন": "\u00F8", "স্ফ": "\u00F9", "হ্ন": "\u00FD", "হ্ম": "\u00FE",
};

/** consonant + ra-phala glyphs: standalone, and after a half form. */
const RA_FULL: Record<string, string> = { "ক": "\u00B5", "ত": "\u00CE", "ভ": "\u00E5" };
const RA_SECOND: Record<string, string> = { "ক": "\u0152", "ত": "\u00BF", "ভ": "\u00A3" };

/** Baseline-right consonants (Avro's BaseLineRightCharacter). */
const BASELINE_RIGHT = "খগঘণথদধনপফবমযরলশষসহ" + YYA;

function halfForm(c: string, next: string): string | null {
  switch (c) {
    case "ম": return "\u00A4";
    case "ষ": return "\u00AE";
    case "চ": return "\u201D";
    case "ঙ": return "\u2022";
    case "স": return "\u00AF";
    case "দ": return next === "গ" || next === "ঘ" ? "\u02DC" : "\u2122";
    case "ন":
      if ("তথলব".includes(next)) return "\u0161";
      if (next === "ম" || next === "ন") return null;
      return "\u203A";
  }
  return null;
}

function secondHalf(c: string, p: string, prevHalf: boolean): string | null {
  switch (c) {
    case "ক": return "\u2039";
    case "ত": return "\u2014";
    case "থ": return "\u2019";
    case "ভ": return "\u00A2";
    case "প": return "\u00FA";
    case "ণ": return "\u00E8";
    case "ন": return "\u0153";
    case "য": return "\u00A8";
    case "ব":
      if ("সষমনদ".includes(p)) return "^";
      if ("ধবহ".includes(p)) return "\u0178";
      if ("শগপ".includes(p)) return "\u00A6";
      return "\u00A1";
    case "ম":
      if (prevHalf) return p === "ঙ" ? "g" : "\u00A7";
      return "\u00A5";
    case "ল":
      if (prevHalf ? "মস".includes(p) : "গপবশল".includes(p)) return "\u00F8";
      return "\u00AC";
  }
  return null;
}

type Core = { text: string; lastKind: string; lastCons: string; raDone: boolean };

function encodeCore(cons: string[], ra: boolean): Core {
  let t = "";
  let k = 0;
  let prevHalf = false;
  let prevCons = "";
  let lastKind = "";
  let raDone = false;
  const n = cons.length;
  while (k < n) {
    const c = cons[k];
    const isLast = k === n - 1;
    if (k === 0 || prevHalf) {
      if (isLast && ra && RA_FULL[c]) {
        t += prevHalf ? RA_SECOND[c] : RA_FULL[c];
        raDone = true;
        lastKind = "ra";
        prevCons = c;
        prevHalf = false;
        k++;
        continue;
      }
      let matched = false;
      for (let len = Math.min(3, n - k); len >= 2; len--) {
        const g = FULL[cons.slice(k, k + len).join(HASANTA)];
        if (g) {
          t += g;
          k += len;
          prevCons = cons[k - 1];
          lastKind = "full";
          prevHalf = false;
          matched = true;
          break;
        }
      }
      if (matched) continue;
      if (prevHalf && !(isLast && ra)) {
        const sh = secondHalf(c, prevCons, true);
        if (sh) {
          t += sh;
          lastKind = "second";
          prevHalf = false;
          prevCons = c;
          k++;
          continue;
        }
      }
      if (!isLast) {
        const hf = halfForm(c, cons[k + 1]);
        if (hf) {
          t += hf;
          lastKind = "half";
          prevHalf = true;
          prevCons = c;
          k++;
          continue;
        }
      }
      t += BASE[c];
      lastKind = "base";
      prevHalf = false;
      prevCons = c;
      k++;
    } else {
      const sh = isLast && ra ? null : secondHalf(c, prevCons, false);
      if (sh) {
        t += sh;
        lastKind = "second";
        prevCons = c;
        k++;
        continue;
      }
      // No subjoined glyph exists: write an explicit hasanta and start over.
      t += "&";
      prevHalf = false;
      // treat c as a fresh head
      const hf = !isLast ? halfForm(c, cons[k + 1]) : null;
      if (hf) {
        t += hf;
        lastKind = "half";
        prevHalf = true;
      } else if (isLast && ra && RA_FULL[c]) {
        t += RA_FULL[c];
        raDone = true;
        lastKind = "ra";
      } else {
        t += BASE[c];
        lastKind = "base";
      }
      prevCons = c;
      k++;
    }
  }
  return { text: t, lastKind, lastCons: prevCons, raDone };
}

const RU_LIST = "শদগতজথধপবভমস"; // ra-phala clusters whose u/uu-kar uses “ / ƒ
const LU_LIST = "গপবশস"; // ল-phala clusters whose u/uu-kar uses “ / ƒ

function isWordStart(out: string): boolean {
  if (out === "") return true;
  const last = out[out.length - 1];
  return /\s/.test(last) || "([{<\"'\u00D2\u00D4-\u00D0\u00D1".includes(last);
}

/** Convert Unicode Bangla text to Bijoy (SutonnyMJ) encoding. */
export function unicodeToBijoy(input: string): string {
  if (!input) return "";
  const s = input
    .split("\u09A1\u09BC").join(RR)
    .split("\u09A2\u09BC").join(RHA)
    .split("\u09AF\u09BC").join(YYA)
    .split("\u09CB").join("\u09C7\u09BE") // ো -> ে + া
    .split("\u09CC").join("\u09C7\u09D7"); // ৌ -> ে + ৗ

  let out = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];

    if (isConsonant(c)) {
      // --- parse one syllable ---
      let reph = false;
      if (c === "র" && s[i + 1] === HASANTA && isConsonant(s[i + 2])) {
        reph = true;
        i += 2;
      }
      const cons: string[] = [s[i]];
      i++;
      let zwjYa = false;
      for (;;) {
        if (s[i] === HASANTA && isConsonant(s[i + 1])) {
          cons.push(s[i + 1]);
          i += 2;
        } else if (
          (s[i] === HASANTA && s[i + 1] === ZWJ && s[i + 2] === "য") ||
          (s[i] === ZWJ && s[i + 1] === HASANTA && s[i + 2] === "য")
        ) {
          zwjYa = true;
          i += 3;
          break;
        } else break;
      }
      let ya = zwjYa;
      if (!zwjYa && cons.length > 1 && cons[cons.length - 1] === "য") {
        ya = true;
        cons.pop();
      }
      let ra = false;
      if (cons.length > 1 && cons[cons.length - 1] === "র") {
        ra = true;
        cons.pop();
      }
      let pre = "";
      const posts: string[] = [];
      while (isVowelSign(s[i])) {
        if (isPreKar(s[i])) pre = s[i];
        else posts.push(s[i]);
        i++;
      }

      // --- emit ---
      const core = encodeCore(cons, ra);
      let coreText = core.text;
      let raGlyph = "";
      if (ra && !core.raDone) {
        const p = core.lastCons;
        if (core.lastKind === "full" && p === "ত") raGlyph = "\u00AB";
        else if (p === "প" || p === "গ") raGlyph = "\u00D6";
        else if (p === "ফ") raGlyph = "\u00AB";
        else raGlyph = "\u00AA";
      }
      const yaGlyph = ya ? "\u00A8" : "";
      const plain = !reph && !ra && !ya;
      const lastCons = cons[cons.length - 1];
      const prevU = ya ? "য" : ra ? "র" : lastCons;

      let karText = "";
      for (const kar of posts) {
        if (kar === "া") { karText += "v"; continue; }
        if (kar === "ী") { karText += "x"; continue; }
        if (kar === "ৗ") { karText += "\u0160"; continue; }
        if (kar === "ু" || kar === "ূ") {
          const uu = kar === "ূ";
          if (!uu && plain && core.lastKind === "base" && cons.length === 1 && "গশহ".includes(lastCons)) {
            coreText = coreText.slice(0, -1) + (lastCons === "গ" ? "\u00B8" : lastCons === "শ" ? "\u00EF" : "\u00FB");
            continue;
          }
          if (!uu && plain && core.lastKind === "second" && lastCons === "ত") {
            coreText = coreText.slice(0, -1) + "\u2018";
            continue;
          }
          let g: string;
          if (BASELINE_RIGHT.includes(prevU)) {
            let curly = false;
            if (prevU === "র") curly = ra && !ya ? RU_LIST.includes(lastCons) : true;
            else if (prevU === "ল") curly = cons.length > 1 && LU_LIST.includes(cons[cons.length - 2]);
            g = uu ? (curly ? "\u0192" : "~") : curly ? "\u201C" : "y";
            if (!uu && plain && cons.join("") === "ষণ") g = "z";
          } else if (!uu && (prevU === RR || prevU === RHA)) {
            g = "\u2013";
          } else {
            g = uu ? "\u201A" : "z";
          }
          karText += g;
          continue;
        }
        if (kar === "ৃ") {
          if (plain && core.lastKind === "base" && cons.length === 1 && lastCons === "হ") {
            coreText = coreText.slice(0, -1) + "\u00FC";
            continue;
          }
          karText += BASELINE_RIGHT.includes(prevU) ? "\u201E" : "\u2026";
          continue;
        }
        karText += kar; // unreachable for valid input
      }

      let preGlyph = "";
      if (pre === "ি") preGlyph = "w";
      else if (pre === "ে") preGlyph = isWordStart(out) ? "\u2020" : "\u2021";
      else if (pre === "ৈ") preGlyph = isWordStart(out) ? "\u02C6" : "\u2030";

      out += preGlyph + coreText + raGlyph + yaGlyph + (reph ? "\u00A9" : "") + karText;
      continue;
    }

    if (isVowelSign(c)) {
      // orphan vowel sign (no consonant before it)
      const map: Record<string, string> = {
        "া": "v", "ি": "w", "ী": "x", "ু": "y", "ূ": "~", "ৃ": "\u2026",
        "ে": "\u2021", "ৈ": "\u2030", "ৗ": "\u0160",
      };
      out += map[c] ?? c;
      i++;
      continue;
    }
    if (c === HASANTA) {
      out += "&";
      i++;
      if (s[i] === ZWNJ || s[i] === ZWJ) i++;
      continue;
    }
    if (c === ZWNJ || c === ZWJ || c === "\u09BC") { i++; continue; }
    const m = U2B_SIMPLE[c];
    out += m === undefined ? c : m;
    i++;
  }
  return out;
}
