/**
 * Avro Phonetic: Roman (phonetic English) -> Unicode Bangla transliteration.
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * MPL-2.0 DERIVED FILE. This is a TypeScript port of "jsAvroPhonetic"
 * (OmicronLab.Avro.Phonetic), as shipped in ibus-avro's `avrolib.js`:
 *
 *  - Original Code: jsAvroPhonetic. Initial Developer: Rifat Nabi
 *    <to.rifat@gmail.com>. Copyright (C) OmicronLab
 *    (http://www.omicronlab.com). All Rights Reserved. MPL-2.0.
 *  - Ported from https://github.com/sarim/ibus-avro (avrolib.js,
 *    commit dd521a139af0b4bb64eaeeca44fef03f5fb770cf).
 *
 * What was ported, unchanged in meaning:
 *  - The complete pattern table (289 patterns, 20 of them with contextual
 *    rules) in its original order, including the vowel / consonant /
 *    case-sensitive character classes. Order matters: the first pattern
 *    whose `find` matches at the cursor wins, so longer conjuncts are listed
 *    before their parts.
 *  - The matching algorithm (`parse`), the input normalisation
 *    (`fixString`: every letter except o i u d g j n r s t y z is
 *    lower-cased, so e.g. `T` = ট but `K` = `k`), and the rule scopes
 *    (punctuation / vowel / consonant / exact, each optionally negated with a
 *    leading `!`, checked as a prefix or a suffix of the matched text).
 *
 * Differences from the original JavaScript (structure only):
 *  - Typed tables and pure functions; rules are pre-parsed once instead of
 *    being mutated lazily while matching.
 *  - Patterns are bucketed by their first character. Within a bucket the
 *    original order is kept, so the first match is the same one the original
 *    linear scan would find.
 *  - None in output: a differential test against the original parse()
 *    over every 1-3 character string of the table's alphabet plus 200k random
 *    strings found no difference. Even the original `isExact` off-by-one
 *    (`end < length`, so an "exact" suffix can never touch the last
 *    character; visible as "rrr" -> র্র at the end of input) is kept.
 *
 * Avro has no escape syntax for embedding literal English, so none is
 * offered. Characters that no pattern matches (spaces, most punctuation,
 * already-Bangla text, emoji, ...) pass through unchanged.
 *
 * Pure TypeScript, no imports, no DOM, no enums/namespaces (erasable syntax
 * only).
 */

const VOWELS = "aeiou";
const CONSONANTS = "bcdfghjklmnpqrstvwxyz";
const CASE_SENSITIVE = "oiudgjnrstyz";

/**
 * Rule table, verbatim from avrolib.js `data.patterns`, in original order.
 *
 *   [find, replace]                       plain pattern
 *   [find, replace, [rule, rule, ...]]    pattern with contextual rules
 *   rule  = [replace, match, match, ...]  every match must hold
 *   match = "prefix|suffix scope [value]" scope may start with "!" (negated)
 *
 * The first rule whose matches all hold supplies the output; if none holds,
 * the pattern's own `replace` is used.
 */
type RawRule = readonly [string, ...string[]];
type RawPattern =
  | readonly [string, string]
  | readonly [string, string, readonly RawRule[]];

const RAW: readonly RawPattern[] = [
  ["bhl", "ভ্ল"],
  ["psh", "পশ"],
  ["bdh", "ব্ধ"],
  ["bj", "ব্জ"],
  ["bd", "ব্দ"],
  ["bb", "ব্ব"],
  ["bl", "ব্ল"],
  ["bh", "ভ"],
  ["vl", "ভ্ল"],
  ["b", "ব"],
  ["v", "ভ"],
  ["cNG", "চ্ঞ"],
  ["cch", "চ্ছ"],
  ["cc", "চ্চ"],
  ["ch", "ছ"],
  ["c", "চ"],
  ["dhn", "ধ্ন"],
  ["dhm", "ধ্ম"],
  ["dgh", "দ্ঘ"],
  ["ddh", "দ্ধ"],
  ["dbh", "দ্ভ"],
  ["dv", "দ্ভ"],
  ["dm", "দ্ম"],
  ["DD", "ড্ড"],
  ["Dh", "ঢ"],
  ["dh", "ধ"],
  ["dg", "দ্গ"],
  ["dd", "দ্দ"],
  ["D", "ড"],
  ["d", "দ"],
  ["...", "..."],
  [".`", "."],
  ["..", "।।"],
  [".", "।"],
  ["ghn", "ঘ্ন"],
  ["Ghn", "ঘ্ন"],
  ["gdh", "গ্ধ"],
  ["Gdh", "গ্ধ"],
  ["gN", "গ্ণ"],
  ["GN", "গ্ণ"],
  ["gn", "গ্ন"],
  ["Gn", "গ্ন"],
  ["gm", "গ্ম"],
  ["Gm", "গ্ম"],
  ["gl", "গ্ল"],
  ["Gl", "গ্ল"],
  ["gg", "জ্ঞ"],
  ["GG", "জ্ঞ"],
  ["Gg", "জ্ঞ"],
  ["gG", "জ্ঞ"],
  ["gh", "ঘ"],
  ["Gh", "ঘ"],
  ["g", "গ"],
  ["G", "গ"],
  ["hN", "হ্ণ"],
  ["hn", "হ্ন"],
  ["hm", "হ্ম"],
  ["hl", "হ্ল"],
  ["h", "হ"],
  ["jjh", "জ্ঝ"],
  ["jNG", "জ্ঞ"],
  ["jh", "ঝ"],
  ["jj", "জ্জ"],
  ["j", "জ"],
  ["J", "জ"],
  ["kkhN", "ক্ষ্ণ"],
  ["kShN", "ক্ষ্ণ"],
  ["kkhm", "ক্ষ্ম"],
  ["kShm", "ক্ষ্ম"],
  ["kxN", "ক্ষ্ণ"],
  ["kxm", "ক্ষ্ম"],
  ["kkh", "ক্ষ"],
  ["kSh", "ক্ষ"],
  ["ksh", "কশ"],
  ["kx", "ক্ষ"],
  ["kk", "ক্ক"],
  ["kT", "ক্ট"],
  ["kt", "ক্ত"],
  ["kl", "ক্ল"],
  ["ks", "ক্স"],
  ["kh", "খ"],
  ["k", "ক"],
  ["lbh", "ল্ভ"],
  ["ldh", "ল্ধ"],
  ["lkh", "লখ"],
  ["lgh", "লঘ"],
  ["lph", "লফ"],
  ["lk", "ল্ক"],
  ["lg", "ল্গ"],
  ["lT", "ল্ট"],
  ["lD", "ল্ড"],
  ["lp", "ল্প"],
  ["lv", "ল্ভ"],
  ["lm", "ল্ম"],
  ["ll", "ল্ল"],
  ["lb", "ল্ব"],
  ["l", "ল"],
  ["mth", "ম্থ"],
  ["mph", "ম্ফ"],
  ["mbh", "ম্ভ"],
  ["mpl", "মপ্ল"],
  ["mn", "ম্ন"],
  ["mp", "ম্প"],
  ["mv", "ম্ভ"],
  ["mm", "ম্ম"],
  ["ml", "ম্ল"],
  ["mb", "ম্ব"],
  ["mf", "ম্ফ"],
  ["m", "ম"],
  ["0", "০"],
  ["1", "১"],
  ["2", "২"],
  ["3", "৩"],
  ["4", "৪"],
  ["5", "৫"],
  ["6", "৬"],
  ["7", "৭"],
  ["8", "৮"],
  ["9", "৯"],
  ["NgkSh", "ঙ্ক্ষ"],
  ["Ngkkh", "ঙ্ক্ষ"],
  ["NGch", "ঞ্ছ"],
  ["Nggh", "ঙ্ঘ"],
  ["Ngkh", "ঙ্খ"],
  ["NGjh", "ঞ্ঝ"],
  ["ngOU", "ঙ্গৌ"],
  ["ngOI", "ঙ্গৈ"],
  ["Ngkx", "ঙ্ক্ষ"],
  ["NGc", "ঞ্চ"],
  ["nch", "ঞ্ছ"],
  ["njh", "ঞ্ঝ"],
  ["ngh", "ঙ্ঘ"],
  ["Ngk", "ঙ্ক"],
  ["Ngx", "ঙ্ষ"],
  ["Ngg", "ঙ্গ"],
  ["Ngm", "ঙ্ম"],
  ["NGj", "ঞ্জ"],
  ["ndh", "ন্ধ"],
  ["nTh", "ন্ঠ"],
  ["NTh", "ণ্ঠ"],
  ["nth", "ন্থ"],
  ["nkh", "ঙ্খ"],
  ["ngo", "ঙ্গ"],
  ["nga", "ঙ্গা"],
  ["ngi", "ঙ্গি"],
  ["ngI", "ঙ্গী"],
  ["ngu", "ঙ্গু"],
  ["ngU", "ঙ্গূ"],
  ["nge", "ঙ্গে"],
  ["ngO", "ঙ্গো"],
  ["NDh", "ণ্ঢ"],
  ["nsh", "নশ"],
  ["Ngr", "ঙর"],
  ["NGr", "ঞর"],
  ["ngr", "ংর"],
  ["nj", "ঞ্জ"],
  ["Ng", "ঙ"],
  ["NG", "ঞ"],
  ["nk", "ঙ্ক"],
  ["ng", "ং"],
  ["nn", "ন্ন"],
  ["NN", "ণ্ণ"],
  ["Nn", "ণ্ন"],
  ["nm", "ন্ম"],
  ["Nm", "ণ্ম"],
  ["nd", "ন্দ"],
  ["nT", "ন্ট"],
  ["NT", "ণ্ট"],
  ["nD", "ন্ড"],
  ["ND", "ণ্ড"],
  ["nt", "ন্ত"],
  ["ns", "ন্স"],
  ["nc", "ঞ্চ"],
  ["n", "ন"],
  ["N", "ণ"],
  ["OI`", "ৈ"],
  ["OU`", "ৌ"],
  ["O`", "ো"],
  ["OI", "ৈ", [
    ["ঐ", "prefix !consonant"],
    ["ঐ", "prefix punctuation"],
  ]],
  ["OU", "ৌ", [
    ["ঔ", "prefix !consonant"],
    ["ঔ", "prefix punctuation"],
  ]],
  ["O", "ো", [
    ["ও", "prefix !consonant"],
    ["ও", "prefix punctuation"],
  ]],
  ["phl", "ফ্ল"],
  ["pT", "প্ট"],
  ["pt", "প্ত"],
  ["pn", "প্ন"],
  ["pp", "প্প"],
  ["pl", "প্ল"],
  ["ps", "প্স"],
  ["ph", "ফ"],
  ["fl", "ফ্ল"],
  ["f", "ফ"],
  ["p", "প"],
  ["rri`", "ৃ"],
  ["rri", "ৃ", [
    ["ঋ", "prefix !consonant"],
    ["ঋ", "prefix punctuation"],
  ]],
  ["rrZ", "রর\u200D্য"],
  ["rry", "রর\u200D্য"],
  ["rZ", "র\u200D্য", [
    ["্র্য", "prefix consonant", "prefix !exact r", "prefix !exact y", "prefix !exact w", "prefix !exact x"],
  ]],
  ["ry", "র\u200D্য", [
    ["্র্য", "prefix consonant", "prefix !exact r", "prefix !exact y", "prefix !exact w", "prefix !exact x"],
  ]],
  ["rr", "রর", [
    ["র্", "prefix !consonant", "suffix !vowel", "suffix !exact r", "suffix !punctuation"],
    ["্রর", "prefix consonant", "prefix !exact r"],
  ]],
  ["Rg", "ড়্গ"],
  ["Rh", "ঢ়"],
  ["R", "ড়"],
  ["r", "র", [
    ["্র", "prefix consonant", "prefix !exact r", "prefix !exact y", "prefix !exact w", "prefix !exact x", "prefix !exact Z"],
  ]],
  ["shch", "শ্ছ"],
  ["ShTh", "ষ্ঠ"],
  ["Shph", "ষ্ফ"],
  ["Sch", "শ্ছ"],
  ["skl", "স্ক্ল"],
  ["skh", "স্খ"],
  ["sth", "স্থ"],
  ["sph", "স্ফ"],
  ["shc", "শ্চ"],
  ["sht", "শ্ত"],
  ["shn", "শ্ন"],
  ["shm", "শ্ম"],
  ["shl", "শ্ল"],
  ["Shk", "ষ্ক"],
  ["ShT", "ষ্ট"],
  ["ShN", "ষ্ণ"],
  ["Shp", "ষ্প"],
  ["Shf", "ষ্ফ"],
  ["Shm", "ষ্ম"],
  ["spl", "স্প্ল"],
  ["sk", "স্ক"],
  ["Sc", "শ্চ"],
  ["sT", "স্ট"],
  ["st", "স্ত"],
  ["sn", "স্ন"],
  ["sp", "স্প"],
  ["sf", "স্ফ"],
  ["sm", "স্ম"],
  ["sl", "স্ল"],
  ["sh", "শ"],
  ["Sc", "শ্চ"],
  ["St", "শ্ত"],
  ["Sn", "শ্ন"],
  ["Sm", "শ্ম"],
  ["Sl", "শ্ল"],
  ["Sh", "ষ"],
  ["s", "স"],
  ["S", "শ"],
  ["oo`", "ু"],
  ["oo", "ু", [
    ["উ", "prefix !consonant", "suffix !exact `"],
    ["উ", "prefix punctuation", "suffix !exact `"],
  ]],
  ["o`", ""],
  ["oZ", "অ্য"],
  ["o", "", [
    ["ও", "prefix vowel", "prefix !exact o"],
    ["অ", "prefix vowel", "prefix exact o"],
    ["অ", "prefix punctuation"],
  ]],
  ["tth", "ত্থ"],
  ["t``", "ৎ"],
  ["TT", "ট্ট"],
  ["Tm", "ট্ম"],
  ["Th", "ঠ"],
  ["tn", "ত্ন"],
  ["tm", "ত্ম"],
  ["th", "থ"],
  ["tt", "ত্ত"],
  ["T", "ট"],
  ["t", "ত"],
  ["aZ", "অ্যা"],
  ["AZ", "অ্যা"],
  ["a`", "া"],
  ["A`", "া"],
  ["a", "া", [
    ["আ", "prefix punctuation", "suffix !exact `"],
    ["য়া", "prefix !consonant", "prefix !exact a", "suffix !exact `"],
    ["আ", "prefix exact a", "suffix !exact `"],
  ]],
  ["i`", "ি"],
  ["i", "ি", [
    ["ই", "prefix !consonant", "suffix !exact `"],
    ["ই", "prefix punctuation", "suffix !exact `"],
  ]],
  ["I`", "ী"],
  ["I", "ী", [
    ["ঈ", "prefix !consonant", "suffix !exact `"],
    ["ঈ", "prefix punctuation", "suffix !exact `"],
  ]],
  ["u`", "ু"],
  ["u", "ু", [
    ["উ", "prefix !consonant", "suffix !exact `"],
    ["উ", "prefix punctuation", "suffix !exact `"],
  ]],
  ["U`", "ূ"],
  ["U", "ূ", [
    ["ঊ", "prefix !consonant", "suffix !exact `"],
    ["ঊ", "prefix punctuation", "suffix !exact `"],
  ]],
  ["ee`", "ী"],
  ["ee", "ী", [
    ["ঈ", "prefix !consonant", "suffix !exact `"],
    ["ঈ", "prefix punctuation", "suffix !exact `"],
  ]],
  ["e`", "ে"],
  ["e", "ে", [
    ["এ", "prefix !consonant", "suffix !exact `"],
    ["এ", "prefix punctuation", "suffix !exact `"],
  ]],
  ["z", "য"],
  ["Z", "্য"],
  ["y", "্য", [
    ["য়", "prefix !consonant", "prefix !punctuation"],
    ["ইয়", "prefix punctuation"],
  ]],
  ["Y", "য়"],
  ["q", "ক"],
  ["w", "ও", [
    ["ওয়", "prefix punctuation", "suffix vowel"],
    ["্ব", "prefix consonant"],
  ]],
  ["x", "ক্স", [
    ["এক্স", "prefix punctuation"],
  ]],
  [":`", ":"],
  [":", "ঃ"],
  ["^`", "^"],
  ["^", "ঁ"],
  [",,", "্\u200C"],
  [",", ","],
  ["$", "৳"],
  ["`", ""],
];

type Scope = "punctuation" | "vowel" | "consonant" | "exact";

interface Match {
  suffix: boolean;
  negative: boolean;
  scope: Scope;
  value: string;
}

interface Rule {
  replace: string;
  matches: Match[];
}

interface Pattern {
  find: string;
  replace: string;
  rules: Rule[];
}

function parseMatch(spec: string): Match {
  const [type, rawScope, value = ""] = spec.split(" ");
  const negative = rawScope.startsWith("!");
  const scope = (negative ? rawScope.slice(1) : rawScope) as Scope;
  return { suffix: type === "suffix", negative, scope, value };
}

/** Patterns bucketed by first character, original relative order kept. */
const BUCKETS: Map<string, Pattern[]> = (() => {
  const map = new Map<string, Pattern[]>();
  for (const raw of RAW) {
    const pattern: Pattern = {
      find: raw[0],
      replace: raw[1],
      rules: (raw.length === 3 ? raw[2] : []).map(([replace, ...specs]) => ({
        replace,
        matches: specs.map(parseMatch),
      })),
    };
    const key = pattern.find[0];
    const bucket = map.get(key);
    if (bucket) bucket.push(pattern);
    else map.set(key, [pattern]);
  }
  return map;
})();

function isVowel(c: string): boolean {
  return c !== "" && VOWELS.includes(c.toLowerCase());
}

function isConsonant(c: string): boolean {
  return c !== "" && CONSONANTS.includes(c.toLowerCase());
}

function isPunctuation(c: string): boolean {
  return !(isVowel(c) || isConsonant(c));
}

/** Avro's fixString: lower-case everything except the case-sensitive keys. */
function fixString(input: string): string {
  let out = "";
  for (const ch of input) {
    out += CASE_SENSITIVE.includes(ch.toLowerCase()) ? ch : ch.toLowerCase();
  }
  return out;
}

/** Does `m` hold for the pattern matched at text[start, end)? */
function matchHolds(m: Match, text: string, start: number, end: number): boolean {
  if (m.scope === "exact") {
    const s = m.suffix ? end : start - m.value.length;
    const e = m.suffix ? end + m.value.length : start;
    // `e < length` (not <=) is the original's quirk, kept on purpose.
    const hit = s >= 0 && e < text.length && text.slice(s, e) === m.value;
    return hit !== m.negative;
  }
  const chk = m.suffix ? end : start - 1;
  const inside = chk >= 0 && chk < text.length;
  const c = inside ? text[chk] : "";
  let hit: boolean;
  if (m.scope === "punctuation") hit = !inside || isPunctuation(c);
  else if (m.scope === "vowel") hit = inside && isVowel(c);
  else hit = inside && isConsonant(c);
  return hit !== m.negative;
}

/**
 * Convert Avro Phonetic Roman input to Unicode Bangla.
 *
 *   phonetic("ami banglay gan gai") === "আমি বাংলায় গান গাই"
 *   phonetic("coTTogram")           === "চট্টগ্রাম"
 *
 * Case matters for o i u d g j n r s t y z (T = ট, t = ত, Dh = ঢ, dh = ধ,
 * S = শ, Sh = ষ, R = ড়, N = ণ, Ng = ঙ, NG = ঞ, O = ও/ো, I = ঈ/ী, U = ঊ/ূ,
 * OI = ঐ, OU = ঔ, Z = য-ফলা, rr = রেফ, rri = ঋ, ,, = explicit hasanta,
 * ` = break a conjunct / force a kar).
 */
export function phonetic(input: string): string {
  const text = fixString(input);
  let out = "";
  let cur = 0;
  while (cur < text.length) {
    const bucket = BUCKETS.get(text[cur]);
    let consumed = 0;
    if (bucket) {
      for (const p of bucket) {
        const end = cur + p.find.length;
        if (end > text.length || !text.startsWith(p.find, cur)) continue;
        const rule = p.rules.find((r) =>
          r.matches.every((m) => matchHolds(m, text, cur, end)),
        );
        out += rule ? rule.replace : p.replace;
        consumed = p.find.length;
        break;
      }
    }
    if (consumed === 0) {
      out += text[cur];
      consumed = 1;
    }
    cur += consumed;
  }
  return out;
}

/**
 * Live-typing helper for a plain text field that holds the mixed buffer.
 *
 * Converts every Roman word that has been finished (followed by whitespace)
 * and leaves the trailing, still-being-typed word in Roman, so the next key
 * can still change it ("k" + "h" -> খ, "o" + "i" -> অই, "rr" + "i" -> ঋ),
 * the way Avro keeps the current word in its preedit buffer. Already-Bangla
 * text passes through unchanged, so calling this on every input event is
 * idempotent. Call `phonetic` on the whole buffer to commit the last word.
 *
 *   phoneticLive("ami bhalo ach") === "আমি ভাল ach"
 */
export function phoneticLive(input: string): string {
  const m = /\S+$/.exec(input);
  if (!m) return phonetic(input);
  return phonetic(input.slice(0, m.index)) + m[0];
}
