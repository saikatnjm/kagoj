// Structured GPA rules for the admission eligibility checker (2026-27 session). Every number is
// copied from the official circular already cited on the matching kit page (kits.ts `eligibility`
// + research notes kits-phase1/2a/2b/2c.md). Department-level extra conditions are NOT modelled —
// they show as a note. No imports so tests and the client bundle stay small.

export type Stream = "science" | "humanities" | "commerce";
export type Subj = "phy" | "chem" | "hmath" | "bio" | "eng";
type T = { bn: string; en: string };
type PerStream = Partial<Record<Stream, number>> & { any?: number };

export type Rule = {
  id: string;
  /** kit slug: the result links there for dates, documents and tools */
  slug: string;
  unit: T;
  /** HSC streams allowed (undefined = any stream) */
  streams?: Stream[];
  /** minimum GPA in EACH of SSC and HSC (4th subject included) */
  each?: PerStream;
  /** minimum SSC + HSC total */
  total?: PerStream;
  minSsc?: number;
  minHsc?: number;
  sscYears?: [number, number];
  hscYears?: number[];
  subj?: { min?: Partial<Record<Subj, number>>; sum?: { of: Subj[]; min: number } };
  shortlist?: T;
  note?: T;
};

const t = (bn: string, en: string): T => ({ bn, en });
const SCI: Stream[] = ["science"];

const DU = "du-admission-photo";
const JU = "ju-admission-photo-signature";
const BUP = "bup-admission-photo-signature";
const BMU = "bmu-maritime-admission-photo-signature";
const DU_Y = { sscYears: [2021, 2024] as [number, number], hscYears: [2026] };
const JU_Y = { sscYears: [2023, 2100] as [number, number], hscYears: [2025, 2026] };
const JU_NOTE = t("বিভাগভিত্তিক এইচএসসি বিষয়ের গ্রেড শর্ত আলাদা (যেমন সিএসই-তে গণিত ও পদার্থে A-) — সার্কুলার দেখুন।", "Departments add HSC subject-grade conditions (e.g. A- in Maths and Physics for CSE) — see the circular.");
const JNU = "jnu-admission-photo-signature";
const JNU_Y = { sscYears: [2023, 2024] as [number, number], hscYears: [2026] };
const JNU_SUPP = t("এইচএসসি সম্পূরক ২০২৬ (সর্বোচ্চ ২ বিষয়ে ফেল) দিলে শুধু এসএসসির শর্ত দেখে আবেদন নেওয়া হয়।", "If you're sitting the HSC supplementary 2026 (failed up to 2 subjects), only the SSC condition is checked when you apply.");
const KU = "ku-admission-photo-signature";
const KU_Y = { sscYears: [2023, 2024] as [number, number], hscYears: [2025, 2026] };
const SUST = "sust-admission-photo";
const SUST_Y = { sscYears: [2023, 2024] as [number, number], hscYears: [2025, 2026] };
const SUST_NOTE = t(
  "কোন শাখা থেকে কোন ইউনিট, মোট জিপিএ বা বিষয়ের গ্রেডের শর্ত পোর্টালে এখনো লেখা নেই (গত বছর A ইউনিট ছিল শুধু বিজ্ঞানের জন্য)। ডিপ্লোমাধারীদের এসএসসি ২০২১ বা ২০২২ চলবে।",
  "Stream-per-unit, total-GPA and subject-grade rules aren't on the portal yet (last year Unit A was Science only). Diploma holders may have SSC 2021 or 2022.",
);

export const RULES: Rule[] = [
  // ── University of Dhaka (applications closed; listed so students can see where they stood)
  { id: "du-sci", slug: DU, unit: t("বিজ্ঞান ইউনিট", "Science unit"), ...DU_Y, each: { science: 3.5, humanities: 3, commerce: 3 }, total: { science: 8, humanities: 7.5, commerce: 7.5 } },
  { id: "du-arts", slug: DU, unit: t("কলা, আইন ও সামাজিক বিজ্ঞান ইউনিট", "Arts, Law & Social Science unit"), ...DU_Y, each: { humanities: 3, science: 3.5, commerce: 3 }, total: { humanities: 7.5, science: 8, commerce: 7.5 } },
  { id: "du-bus", slug: DU, unit: t("ব্যবসায় শিক্ষা ইউনিট", "Business Studies unit"), ...DU_Y, each: { commerce: 3, science: 3.5, humanities: 3 }, total: { commerce: 7.5, science: 8, humanities: 7.5 } },
  { id: "du-fine", slug: DU, unit: t("চারুকলা ইউনিট", "Fine Arts unit"), ...DU_Y, each: { any: 3 }, total: { any: 6.5 } },

  // ── GST cluster (allowed SSC/HSC years not yet published → not checked)
  { id: "gst-a", slug: "gst-admission-photo", unit: t("A ইউনিট (বিজ্ঞান)", "Unit A (Science)"), streams: SCI, each: { any: 3 }, total: { any: 6.5 }, note: t("কোন সালের এসএসসি/এইচএসসি চলবে তা এখনো প্রকাশ হয়নি।", "Allowed SSC/HSC years are not published yet.") },
  { id: "gst-b", slug: "gst-admission-photo", unit: t("B ইউনিট (মানবিক)", "Unit B (Humanities)"), streams: ["humanities"], each: { any: 2.75 }, total: { any: 6 } },
  { id: "gst-c", slug: "gst-admission-photo", unit: t("C ইউনিট (বাণিজ্য)", "Unit C (Commerce)"), streams: ["commerce"], each: { any: 2.75 }, total: { any: 6 } },

  // ── Medical & AFMC
  { id: "med", slug: "medical-admission-photo-signature", unit: t("এমবিবিএস/বিডিএস", "MBBS/BDS"), streams: SCI, sscYears: [2023, 2100], hscYears: [2025, 2026], total: { any: 8.5 }, subj: { min: { bio: 3.5 } }, note: t("উপজাতি/পার্বত্য কোটায় মোট ৮.০০ ও জীববিজ্ঞান ৩.০০। এইচএসসিতে জীববিজ্ঞান, পদার্থ ও রসায়ন থাকতে হবে।", "Tribal/hill quota: total 8.00 and Biology 3.00. HSC must include Biology, Physics and Chemistry.") },
  { id: "afmc", slug: "afmc-admission-photo-signature", unit: t("এমবিবিএস (AFMC)", "MBBS (AFMC)"), streams: SCI, sscYears: [2023, 2100], hscYears: [2025, 2026], total: { any: 8.5 }, subj: { min: { bio: 3.5 } }, note: t("অবিবাহিত এবং ১ জুলাই ২০২৬-এ বয়স সর্বোচ্চ ২০ বছর; চোখ ও ডোপ টেস্টের শর্ত আছে।", "Unmarried and at most 20 on 1 July 2026; eyesight and dope-test conditions apply.") },

  // ── Rajshahi University (the rule follows your HSC stream, for units A, B and C alike)
  { id: "ru", slug: "ru-admission-photo", unit: t("A, B ও C ইউনিট (যেকোনো বিভাগ থেকে)", "Units A, B and C (from any stream)"), hscYears: [2025, 2026], each: { science: 3.5, humanities: 3, commerce: 3 }, total: { science: 7.5, humanities: 6.5, commerce: 6.5 } },

  // ── Jahangirnagar University
  { id: "ju-a", slug: JU, unit: t("A ইউনিট (গাণিতিক ও পদার্থবিষয়ক)", "Unit A (Mathematical & Physical)"), ...JU_Y, each: { any: 3.5 }, total: { any: 7.5 }, note: JU_NOTE },
  { id: "ju-b", slug: JU, unit: t("B ইউনিট (সমাজবিজ্ঞান, আইন)", "Unit B (Social Sciences, Law)"), ...JU_Y, each: { science: 3.5, any: 3 }, total: { science: 7.5, any: 6.5 }, note: JU_NOTE },
  { id: "ju-c", slug: JU, unit: t("C ইউনিট (কলা ও মানবিকী)", "Unit C (Arts & Humanities)"), ...JU_Y, each: { humanities: 3, any: 3.5 }, total: { humanities: 6.5, any: 7.5 }, note: JU_NOTE },
  { id: "ju-c1", slug: JU, unit: t("C1 ইউনিট (নাটক, চারুকলা)", "Unit C1 (Drama, Fine Arts)"), ...JU_Y, each: { any: 3 }, total: { any: 6.5 } },
  { id: "ju-d", slug: JU, unit: t("D ইউনিট (জীববিজ্ঞান)", "Unit D (Biological Sciences)"), ...JU_Y, each: { any: 3.5 }, total: { any: 8 }, note: JU_NOTE },
  { id: "ju-e", slug: JU, unit: t("E ইউনিট (ব্যবসায় শিক্ষা) ও IBA-JU", "Unit E (Business) & IBA-JU"), ...JU_Y, each: { science: 3.5, any: 3 }, total: { science: 7.5, any: 6.5 } },
  { id: "jnu-a", slug: JNU, unit: t("A ইউনিট (বিজ্ঞান ও লাইফ অ্যান্ড আর্থ সায়েন্স)", "Unit A (Science, Life & Earth Science)"), streams: SCI, ...JNU_Y, each: { any: 3 }, total: { any: 7 }, note: t("মাদ্রাসা (বিজ্ঞান) ও ভোকেশনালও আবেদন করতে পারে। অনেক বিভাগে এইচএসসির বিষয়ভিত্তিক গ্রেড লাগে (যেমন সিএসইতে সব বিষয়ে A), নির্দেশিকা দেখুন।", "Madrasa (Science) and Vocational can apply too. Many departments need HSC subject grades (e.g. A in all subjects for CSE), so see the guide.") },
  { id: "jnu-b", slug: JNU, unit: t("B ইউনিট (কলা ও আইন)", "Unit B (Arts & Law)"), ...JNU_Y, each: { any: 3 }, total: { any: 6 }, note: JNU_SUPP },
  { id: "jnu-c", slug: JNU, unit: t("C ইউনিট (বিজনেস স্টাডিজ)", "Unit C (Business Studies)"), ...JNU_Y, each: { any: 3 }, total: { any: 6.5 }, note: JNU_SUPP },
  { id: "jnu-d", slug: JNU, unit: t("D ইউনিট (সামাজিক বিজ্ঞান)", "Unit D (Social Science)"), ...JNU_Y, each: { any: 3 }, total: { any: 6 }, note: JNU_SUPP },
  { id: "jnu-e", slug: JNU, unit: t("E ইউনিট (চারুকলা)", "Unit E (Fine Arts)"), ...JNU_Y, each: { any: 2.75 }, total: { any: 5.5 }, note: t("জাতীয় বিশ্ববিদ্যালয়ের প্রাক-বিএফএ সার্টিফিকেটধারীরাও আবেদন করতে পারে।", "Holders of a National University pre-BFA certificate can also apply.") },
  { id: "ku-a", slug: KU, unit: t("A ইউনিট (বিজ্ঞান, প্রকৌশল ও প্রযুক্তিবিদ্যা)", "Unit A (Science, Engineering & Technology)"), streams: SCI, ...KU_Y, total: { any: 8 }, note: t("এইচএসসিতে পদার্থবিজ্ঞান, রসায়ন ও গণিত থাকতে হবে। স্থাপত্যে আলাদা মুক্তহস্তে অংকন পরীক্ষা আছে।", "HSC must include Physics, Chemistry and Maths. Architecture adds a freehand drawing test.") },
  { id: "ku-b", slug: KU, unit: t("B ইউনিট (জীব বিজ্ঞান)", "Unit B (Life Science)"), streams: SCI, ...KU_Y, total: { any: 8 }, note: t("এইচএসসিতে জীববিজ্ঞান, রসায়ন, গণিত ও পদার্থবিজ্ঞান — চারটিই থাকতে হবে।", "HSC must include Biology, Chemistry, Maths and Physics — all four.") },
  { id: "ku-c", slug: KU, unit: t("C ইউনিট (কলা ও মানবিক, সামাজিক বিজ্ঞান, আইন, শিক্ষা, চারুকলা)", "Unit C (Arts & Humanities, Social Science, Law, Education, Fine Arts)"), ...KU_Y, total: { any: 7 }, note: t("চারুকলার তিন ডিসিপ্লিনে আলাদা ড্রইং পরীক্ষা আছে।", "The three Fine Arts disciplines add a drawing test.") },
  { id: "ku-d", slug: KU, unit: t("D ইউনিট (ব্যবস্থাপনা ও ব্যবসায় প্রশাসন)", "Unit D (Management & Business Administration)"), ...KU_Y, each: { any: 3.25 }, subj: { min: { eng: 3 } }, note: t("পরীক্ষা শুধু খুলনা ও ঢাকা কেন্দ্রে, প্রশ্ন শুধু ইংরেজিতে।", "Tests only at the Khulna and Dhaka centres; questions in English only.") },
  { id: "sust-a", slug: SUST, unit: t("A ইউনিট (বিজ্ঞান ও প্রকৌশল; গ্রুপ ২-এ আর্কিটেকচার)", "Unit A (Science & Engineering; Group 2 adds Architecture)"), ...SUST_Y, each: { any: 3 }, note: SUST_NOTE },
  { id: "sust-b", slug: SUST, unit: t("B ইউনিট (সমাজবিজ্ঞান, ভাষা ও ব্যবসায়)", "Unit B (Social Sciences, Languages & Business)"), ...SUST_Y, each: { any: 3 }, note: SUST_NOTE },

  // ── BUP (total GPA only; no per-exam minimum stated)
  { id: "bup-fass", slug: BUP, unit: t("কলা ও সামাজিক বিজ্ঞান (FASS)", "Arts & Social Sciences (FASS)"), hscYears: [2025, 2026], total: { science: 8, commerce: 8, humanities: 7.5 } },
  { id: "bup-fbs", slug: BUP, unit: t("ব্যবসায় শিক্ষা (FBS)", "Business Studies (FBS)"), hscYears: [2025, 2026], total: { science: 8.5, commerce: 8, humanities: 7.5 } },
  { id: "bup-fsss", slug: BUP, unit: t("সিকিউরিটি অ্যান্ড স্ট্র্যাটেজিক স্টাডিজ (FSSS)", "Security & Strategic Studies (FSSS)"), hscYears: [2025, 2026], total: { science: 8.5, commerce: 8, humanities: 8 } },
  { id: "bup-fst", slug: BUP, unit: t("বিজ্ঞান ও মেডিকেল স্টাডিজ (FST/FMS)", "Science & Medical Studies (FST/FMS)"), streams: SCI, hscYears: [2025, 2026], total: { any: 9 }, subj: { min: { phy: 4, chem: 4, bio: 4, eng: 3.5 } } },
  { id: "bup-fet", slug: BUP, unit: t("প্রকৌশল (FET)", "Engineering (FET)"), streams: SCI, hscYears: [2025, 2026], total: { any: 9 }, subj: { min: { phy: 4, chem: 4, hmath: 4, eng: 3.5 } } },

  // ── Engineering
  { id: "buet", slug: "buet-admission-photo-signature", unit: t("ইঞ্জিনিয়ারিং ও আর্কিটেকচার", "Engineering & Architecture"), streams: SCI, sscYears: [2023, 2024], hscYears: [2026], minSsc: 4, minHsc: 5, subj: { min: { hmath: 5, phy: 5, chem: 5 } }, shortlist: t("এই তিন বিষয়ের মোট নম্বরে সেরা ১০,০০০ জন পরীক্ষা দিতে পারবে।", "Only the top 10,000 by marks in these three subjects may sit.") },
  { id: "ruet", slug: "ruet-admission-photo-signature", unit: t("সব বিভাগ", "All departments"), streams: SCI, sscYears: [2023, 2024], hscYears: [2026], minSsc: 4, subj: { min: { hmath: 4, phy: 4, chem: 4 }, sum: { of: ["hmath", "phy", "chem"], min: 13 } }, shortlist: t("এই তিন বিষয়ের জিপিতে সেরা ১৮,০০০ জন পরীক্ষা দিতে পারবে।", "Only the top 18,000 by these three subjects' GP may sit.") },
  { id: "kuet", slug: "kuet-admission-photo-signature", unit: t("সব বিভাগ", "All departments"), streams: SCI, sscYears: [2023, 2024], hscYears: [2026], minSsc: 4, subj: { sum: { of: ["hmath", "phy", "chem", "eng"], min: 16 } }, note: t("বায়োমেডিকেলে জীববিজ্ঞানে ৪.০০ লাগবে। সব যোগ্য আবেদনকারী পরীক্ষা দিতে পারবে।", "Biomedical also needs Biology 4.00. Every valid applicant may sit.") },
  { id: "butex", slug: "butex-admission-photo-signature", unit: t("সব বিভাগ", "All departments"), streams: SCI, hscYears: [2026], minSsc: 4, minHsc: 4, subj: { min: { hmath: 3.5, phy: 3.5, chem: 3.5, eng: 3.5 }, sum: { of: ["hmath", "phy", "chem", "eng"], min: 16.5 } }, shortlist: t("গণিত, পদার্থ ও রসায়নের নম্বরে সেরা ১৪,০০০ জন লিখিত পরীক্ষা দেবে।", "The top 14,000 by Maths, Physics and Chemistry marks sit the written test.") },

  // ── Agriculture cluster
  { id: "agri", slug: "agri-cluster-admission-photo-signature", unit: t("৯টি কৃষি বিশ্ববিদ্যালয়", "9 agricultural universities"), streams: SCI, sscYears: [2022, 2024], hscYears: [2025, 2026], each: { any: 4 }, note: t("বিজ্ঞানে জীববিজ্ঞান, রসায়ন, পদার্থ ও গণিত থাকতে হবে।", "Science with Biology, Chemistry, Physics and Maths.") },

  // ── Maritime
  { id: "bmu-sci", slug: BMU, unit: t("আর্থ অ্যান্ড ওশান সায়েন্স ও ইঞ্জিনিয়ারিং", "Earth & Ocean Science and Engineering"), streams: SCI, sscYears: [2023, 2024], hscYears: [2025, 2026], each: { any: 3.5 }, total: { any: 7.5 }, note: t("নির্দিষ্ট বিষয়ে গ্রেডের শর্তও আছে — কিট পাতা দেখুন।", "Specific subject grades are also required — see the kit page.") },
  { id: "bmu-law", slug: BMU, unit: t("মেরিটাইম ল ও শিপিং", "Maritime Law and Shipping"), sscYears: [2023, 2024], hscYears: [2025, 2026], each: { any: 3 }, total: { any: 7 }, note: t("সব বিষয়ে কমপক্ষে B গ্রেড লাগবে।", "At least B in every subject.") },
  { id: "marine", slug: "marine-cadet-admission-signature", unit: t("ক্যাডেট ভর্তি", "Cadet intake"), streams: SCI, minSsc: 3.75, minHsc: 3.75, subj: { min: { phy: 3.5, hmath: 3.5 } }, note: t("ইংরেজিতে ৫০% (না হলে IELTS ৫.৫); ৩১-১০-২০২৬-এ বয়স সর্বোচ্চ ২২, অবিবাহিত, উচ্চতা ও চোখের শর্ত।", "English 50% (else IELTS 5.5); max age 22 on 31-10-2026, unmarried, height and eyesight rules.") },
];

export type Input = { stream: Stream; ssc: number; hsc: number; sscYear?: number; hscYear?: number; subj: Partial<Record<Subj, number>> };
export type Verdict = { ok: boolean; missing: Subj[]; reasons: T[] };

const pick = (m: PerStream | undefined, s: Stream) => (m ? (m[s] ?? m.any) : undefined);
const f = (x: number) => (Math.round(x * 100) / 100).toFixed(2);

export const SUBJ_NAME: Record<Subj, T> = {
  phy: t("পদার্থবিজ্ঞান", "Physics"),
  chem: t("রসায়ন", "Chemistry"),
  hmath: t("উচ্চতর গণিত", "Higher Maths"),
  bio: t("জীববিজ্ঞান", "Biology"),
  eng: t("ইংরেজি", "English"),
};

/** Check one rule. `missing` lists HSC subject grades the rule needs but the user left blank. */
export function check(r: Rule, x: Input): Verdict {
  const reasons: T[] = [];
  const missing: Subj[] = [];
  if (r.streams && !r.streams.includes(x.stream)) reasons.push(t("আপনার এইচএসসি বিভাগ থেকে এখানে আবেদন করা যায় না", "Not open to your HSC stream"));
  if (r.hscYears && x.hscYear && !r.hscYears.includes(x.hscYear)) reasons.push(t(`এইচএসসি ${r.hscYears.join(" বা ")} সালের হতে হবে`, `HSC must be from ${r.hscYears.join(" or ")}`));
  if (r.sscYears && x.sscYear && (x.sscYear < r.sscYears[0] || x.sscYear > r.sscYears[1]))
    reasons.push(r.sscYears[1] > 2050 ? t(`এসএসসি ${r.sscYears[0]} বা পরের হতে হবে`, `SSC must be ${r.sscYears[0]} or later`) : t(`এসএসসি ${r.sscYears[0]}–${r.sscYears[1]} সালের হতে হবে`, `SSC must be from ${r.sscYears[0]}–${r.sscYears[1]}`));
  const each = pick(r.each, x.stream);
  if (each !== undefined && (x.ssc < each || x.hsc < each)) reasons.push(t(`এসএসসি ও এইচএসসি প্রতিটিতে কমপক্ষে ${f(each)} লাগবে`, `Needs at least ${f(each)} in each of SSC and HSC`));
  const total = pick(r.total, x.stream);
  if (total !== undefined && x.ssc + x.hsc < total - 1e-9) reasons.push(t(`মোট জিপিএ ${f(x.ssc + x.hsc)} — লাগবে কমপক্ষে ${f(total)}`, `Total GPA ${f(x.ssc + x.hsc)} — needs at least ${f(total)}`));
  if (r.minSsc !== undefined && x.ssc < r.minSsc) reasons.push(t(`এসএসসিতে কমপক্ষে ${f(r.minSsc)} লাগবে`, `Needs at least ${f(r.minSsc)} in SSC`));
  if (r.minHsc !== undefined && x.hsc < r.minHsc) reasons.push(t(`এইচএসসিতে কমপক্ষে ${f(r.minHsc)} লাগবে`, `Needs at least ${f(r.minHsc)} in HSC`));
  const need = new Set<Subj>([...(Object.keys(r.subj?.min ?? {}) as Subj[]), ...(r.subj?.sum?.of ?? [])]);
  for (const s of need) if (x.subj[s] === undefined) missing.push(s);
  for (const [s, min] of Object.entries(r.subj?.min ?? {}) as [Subj, number][]) {
    const v = x.subj[s];
    if (v !== undefined && v < min) reasons.push(t(`এইচএসসি ${SUBJ_NAME[s].bn}-এ কমপক্ষে ${f(min)} লাগবে`, `Needs at least ${f(min)} in HSC ${SUBJ_NAME[s].en}`));
  }
  const sum = r.subj?.sum;
  if (sum && sum.of.every((s) => x.subj[s] !== undefined)) {
    const got = sum.of.reduce((a, s) => a + (x.subj[s] ?? 0), 0);
    if (got < sum.min - 1e-9) reasons.push(t(`${sum.of.map((s) => SUBJ_NAME[s].bn).join(" + ")} = ${f(got)} — লাগবে ${f(sum.min)}`, `${sum.of.map((s) => SUBJ_NAME[s].en).join(" + ")} = ${f(got)} — needs ${f(sum.min)}`));
  }
  return { ok: reasons.length === 0 && missing.length === 0, missing: reasons.length ? [] : missing, reasons };
}
