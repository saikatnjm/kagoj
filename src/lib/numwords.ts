// Amount in words for Bangladeshi cheques, forms and pay orders.
// Bangla + English, South-Asian grouping (crore/lakh/thousand), plus English international (million).
// No imports so node --test can run it directly.

const BN_0_99 = [
  "শূন্য", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়",
  "দশ", "এগারো", "বারো", "তেরো", "চৌদ্দ", "পনেরো", "ষোলো", "সতেরো", "আঠারো", "উনিশ",
  "বিশ", "একুশ", "বাইশ", "তেইশ", "চব্বিশ", "পঁচিশ", "ছাব্বিশ", "সাতাশ", "আটাশ", "ঊনত্রিশ",
  "ত্রিশ", "একত্রিশ", "বত্রিশ", "তেত্রিশ", "চৌত্রিশ", "পঁয়ত্রিশ", "ছত্রিশ", "সাঁইত্রিশ", "আটত্রিশ", "ঊনচল্লিশ",
  "চল্লিশ", "একচল্লিশ", "বিয়াল্লিশ", "তেতাল্লিশ", "চুয়াল্লিশ", "পঁয়তাল্লিশ", "ছেচল্লিশ", "সাতচল্লিশ", "আটচল্লিশ", "ঊনপঞ্চাশ",
  "পঞ্চাশ", "একান্ন", "বাহান্ন", "তিপ্পান্ন", "চুয়ান্ন", "পঞ্চান্ন", "ছাপ্পান্ন", "সাতান্ন", "আটান্ন", "ঊনষাট",
  "ষাট", "একষট্টি", "বাষট্টি", "তেষট্টি", "চৌষট্টি", "পঁয়ষট্টি", "ছেষট্টি", "সাতষট্টি", "আটষট্টি", "ঊনসত্তর",
  "সত্তর", "একাত্তর", "বাহাত্তর", "তিয়াত্তর", "চুয়াত্তর", "পঁচাত্তর", "ছিয়াত্তর", "সাতাত্তর", "আটাত্তর", "ঊনআশি",
  "আশি", "একাশি", "বিরাশি", "তিরাশি", "চুরাশি", "পঁচাশি", "ছিয়াশি", "সাতাশি", "অষ্টআশি", "ঊননব্বই",
  "নব্বই", "একানব্বই", "বিরানব্বই", "তিরানব্বই", "চুরানব্বই", "পঁচানব্বই", "ছিয়ানব্বই", "সাতানব্বই", "আটানব্বই", "নিরানব্বই",
];

const EN_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function en0_99(n: number): string {
  if (n < 20) return EN_ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return EN_TENS[t] + (o ? "-" + EN_ONES[o] : "");
}

function en0_999(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(EN_ONES[h] + " hundred");
  if (r) parts.push(en0_99(r));
  return parts.join(" ");
}

/** Integer (BigInt-safe via string math) in Bangla words, crore/lakh system. */
export function bnWords(n: bigint): string {
  if (n === BigInt(0)) return BN_0_99[0];
  const crore = n / BigInt(10000000);
  let rest = Number(n % BigInt(10000000));
  const parts: string[] = [];
  if (crore > BigInt(0)) parts.push(bnWords(crore) + " কোটি");
  const lakh = Math.floor(rest / 100000);
  rest %= 100000;
  const thousand = Math.floor(rest / 1000);
  rest %= 1000;
  const hundred = Math.floor(rest / 100);
  rest %= 100;
  if (lakh) parts.push(BN_0_99[lakh] + " লক্ষ");
  if (thousand) parts.push(BN_0_99[thousand] + " হাজার");
  if (hundred) parts.push(BN_0_99[hundred] + "শত");
  if (rest) parts.push(BN_0_99[rest]);
  return parts.join(" ");
}

/** Integer in English words, crore/lakh system (Bangladesh banking style). */
export function enWordsSouthAsian(n: bigint): string {
  if (n === BigInt(0)) return "zero";
  const crore = n / BigInt(10000000);
  let rest = Number(n % BigInt(10000000));
  const parts: string[] = [];
  if (crore > BigInt(0)) parts.push(enWordsSouthAsian(crore) + " crore");
  const lakh = Math.floor(rest / 100000);
  rest %= 100000;
  const thousand = Math.floor(rest / 1000);
  rest %= 1000;
  if (lakh) parts.push(en0_99(lakh) + " lakh");
  if (thousand) parts.push(en0_99(thousand) + " thousand");
  if (rest) parts.push(en0_999(rest));
  return parts.join(" ");
}

const SCALES = ["", " thousand", " million", " billion", " trillion", " quadrillion"];

/** Integer in English words, international system. */
export function enWordsInternational(n: bigint): string {
  if (n === BigInt(0)) return "zero";
  const groups: number[] = [];
  let x = n;
  while (x > BigInt(0)) {
    groups.push(Number(x % BigInt(1000)));
    x /= BigInt(1000);
  }
  if (groups.length > SCALES.length) return "number too large";
  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i]) parts.push(en0_999(groups[i]) + SCALES[i]);
  }
  return parts.join(" ");
}

export function titleCase(s: string): string {
  return s.replace(/(^|[\s-])([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase()).replace(/ And /g, " and ");
}

export type AmountWords = { bn: string; enSA: string; enIntl: string; formattedBn: string; formattedEn: string } | null;

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Group digits South-Asian style: 1,23,45,678 */
export function groupSouthAsian(intStr: string): string {
  if (intStr.length <= 3) return intStr;
  const last3 = intStr.slice(-3);
  const rest = intStr.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return rest + "," + last3;
}

/** Parse "1,25,000.50" / "১২৫০০০.৫০" and produce words for taka + paisa. */
export function amountInWords(raw: string): AmountWords {
  const s = raw
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/[,\s৳]/g, "")
    .replace(/(tk|taka|টাকা)/gi, "");
  if (!/^\d+(\.\d{0,2})?$/.test(s)) return null;
  const [intPart, frac = ""] = s.split(".");
  const taka = BigInt(intPart.replace(/^0+(?=\d)/, ""));
  const paisa = frac ? parseInt((frac + "0").slice(0, 2), 10) : 0;

  let bn = bnWords(taka) + " টাকা";
  if (paisa) bn += " " + BN_0_99[paisa] + " পয়সা";
  bn += " মাত্র";

  let enSA = enWordsSouthAsian(taka) + " taka";
  let enIntl = enWordsInternational(taka) + " taka";
  if (paisa) {
    enSA += " and " + en0_99(paisa) + " paisa";
    enIntl += " and " + en0_99(paisa) + " paisa";
  }
  enSA = titleCase(enSA + " only");
  enIntl = titleCase(enIntl + " only");

  const grouped = groupSouthAsian(taka.toString()) + (paisa ? "." + String(paisa).padStart(2, "0") : "");
  return {
    bn,
    enSA,
    enIntl,
    formattedEn: "Tk " + grouped,
    formattedBn: grouped.replace(/\d/g, (d) => BN_DIGITS[+d]) + " টাকা",
  };
}
