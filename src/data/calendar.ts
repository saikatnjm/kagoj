// Admission & job calendar. Application windows come from each kit's `window`; the dated events below
// are machine-readable copies of the kits' official `dates` (same sources — keep both in sync when a
// circular changes). Extra institutions without a kit go in EXTRA with their own official source.
// No imports from components so tests can load it.
import type { L10n } from "@/lib/i18n";
import { KITS } from "./kits";

export type CalKind = "open" | "close" | "exam" | "admit" | "result" | "other";
export type CalTrack = "admission" | "job";

export type CalEvent = {
  /** kit slug (links to the kit page) */
  slug: string;
  date: string; // ISO YYYY-MM-DD
  /** optional last day for a range (e.g. "tests expected 10–21 Jan") */
  until?: string;
  time?: string; // "11:00" (24h, Dhaka time)
  kind: CalKind;
  label: L10n;
  tentative?: boolean;
};

const L = (bn: string, en: string): L10n => ({ bn, en });

/** Short institution names for the calendar (the kit pages carry the long names). */
export const CAL_NAMES: Record<string, { name: L10n; track: CalTrack; icon: string }> = {
  "du-admission-photo": { name: L("ঢাকা বিশ্ববিদ্যালয়", "University of Dhaka"), track: "admission", icon: "🎓" },
  "gst-admission-photo": { name: L("গুচ্ছ (GST)", "GST cluster"), track: "admission", icon: "🎓" },
  "medical-admission-photo-signature": { name: L("মেডিকেল (MBBS/BDS)", "Medical (MBBS/BDS)"), track: "admission", icon: "🩺" },
  "ru-admission-photo": { name: L("রাজশাহী বিশ্ববিদ্যালয়", "Rajshahi University"), track: "admission", icon: "🎓" },
  "ju-admission-photo-signature": { name: L("জাহাঙ্গীরনগর বিশ্ববিদ্যালয়", "Jahangirnagar University"), track: "admission", icon: "🎓" },
  "jnu-admission-photo-signature": { name: L("জগন্নাথ বিশ্ববিদ্যালয়", "Jagannath University"), track: "admission", icon: "🎓" },
  "ku-admission-photo-signature": { name: L("খুলনা বিশ্ববিদ্যালয়", "Khulna University"), track: "admission", icon: "🎓" },
  "sust-admission-photo": { name: L("শাবিপ্রবি (SUST)", "SUST"), track: "admission", icon: "🎓" },
  "bup-admission-photo-signature": { name: L("বিইউপি", "BUP"), track: "admission", icon: "🎓" },
  "buet-admission-photo-signature": { name: L("বুয়েট", "BUET"), track: "admission", icon: "⚙️" },
  "ruet-admission-photo-signature": { name: L("রুয়েট", "RUET"), track: "admission", icon: "⚙️" },
  "kuet-admission-photo-signature": { name: L("কুয়েট", "KUET"), track: "admission", icon: "⚙️" },
  "agri-cluster-admission-photo-signature": { name: L("কৃষি গুচ্ছ", "Agriculture cluster"), track: "admission", icon: "🌾" },
  "butex-admission-photo-signature": { name: L("বুটেক্স", "BUTEX"), track: "admission", icon: "🧵" },
  "afmc-admission-photo-signature": { name: L("আর্মড ফোর্সেস মেডিকেল কলেজ", "AFMC"), track: "admission", icon: "🩺" },
  "bmu-maritime-admission-photo-signature": { name: L("মেরিটাইম বিশ্ববিদ্যালয় (BMU)", "Maritime University (BMU)"), track: "admission", icon: "⚓" },
  "marine-cadet-admission-signature": { name: L("মেরিন একাডেমি (ক্যাডেট)", "Marine Academy (cadet)"), track: "admission", icon: "⚓" },
  "bou-admission-photo-signature": { name: L("উন্মুক্ত বিশ্ববিদ্যালয় (BOU)", "Open University (BOU)"), track: "admission", icon: "🎓" },
  "cu-admission-photo-signature": { name: L("চট্টগ্রাম বিশ্ববিদ্যালয়", "Chittagong University"), track: "admission", icon: "🎓" },
  "bcs-photo-signature": { name: L("বিসিএস", "BCS"), track: "job", icon: "🏛️" },
  "police-photo-signature": { name: L("পুলিশ ক্যাডেট এসআই", "Police Cadet SI"), track: "job", icon: "👮" },
  "bangladesh-bank-photo-signature": { name: L("বাংলাদেশ ব্যাংক এডি", "Bangladesh Bank AD"), track: "job", icon: "🏦" },
  "army-sainik-photo": { name: L("সেনাবাহিনী সৈনিক", "Army soldier"), track: "job", icon: "🪖" },
};

const E = (slug: string, date: string, kind: CalKind, bn: string, en: string, extra: Partial<CalEvent> = {}): CalEvent => ({ slug, date, kind, label: L(bn, en), ...extra });

const DU = "du-admission-photo";
const GST = "gst-admission-photo";
const MED = "medical-admission-photo-signature";
const RU = "ru-admission-photo";
const JU = "ju-admission-photo-signature";
const JNU = "jnu-admission-photo-signature";
const KU = "ku-admission-photo-signature";
const SUST = "sust-admission-photo";
const BUP = "bup-admission-photo-signature";
const BUET = "buet-admission-photo-signature";
const RUET = "ruet-admission-photo-signature";
const KUET = "kuet-admission-photo-signature";
const AGRI = "agri-cluster-admission-photo-signature";
const BUTEX = "butex-admission-photo-signature";
const AFMC = "afmc-admission-photo-signature";
const BMU = "bmu-maritime-admission-photo-signature";
const BOU = "bou-admission-photo-signature";

/** Dated events copied from the kits' official `dates`. */
const DATED: CalEvent[] = [
  E(DU, "2026-12-12", "exam", "বিজ্ঞান ইউনিট পরীক্ষা", "Science unit exam", { time: "11:00" }),
  E(DU, "2026-12-19", "exam", "কলা, আইন ও সমাজবিজ্ঞান ইউনিট পরীক্ষা", "Arts, Law & Social Science exam", { time: "11:00" }),
  E(DU, "2026-12-22", "exam", "চারুকলা ইউনিট পরীক্ষা", "Fine Arts exam", { time: "11:00" }),
  E(DU, "2026-12-26", "exam", "ব্যবসায় শিক্ষা ইউনিট পরীক্ষা", "Business Studies exam", { time: "11:00" }),
  E(GST, "2027-03-19", "exam", "C ইউনিট (বাণিজ্য) পরীক্ষা", "Unit C (Commerce) exam", { time: "11:00" }),
  E(GST, "2027-03-20", "exam", "B ইউনিট (মানবিক) পরীক্ষা", "Unit B (Humanities) exam", { time: "11:00" }),
  E(GST, "2027-03-27", "exam", "A ইউনিট (বিজ্ঞান) পরীক্ষা", "Unit A (Science) exam", { time: "11:00" }),
  E(MED, "2026-12-14", "admit", "প্রবেশপত্র ডাউনলোড ও রঙিন প্রিন্ট", "Admit card download & colour print", { until: "2026-12-17" }),
  E(MED, "2026-12-18", "exam", "ভর্তি পরীক্ষা", "Admission test", { time: "10:00" }),
  E(RU, "2027-02-12", "exam", "B ইউনিট (ব্যবসায়) পরীক্ষা", "Unit B (Business) exam"),
  E(RU, "2027-02-13", "exam", "C ইউনিট (বিজ্ঞান) পরীক্ষা", "Unit C (Science) exam"),
  E(RU, "2027-02-20", "exam", "A ইউনিট (মানবিক) পরীক্ষা", "Unit A (Humanities) exam"),
  E(JU, "2026-12-25", "admit", "প্রবেশপত্র ডাউনলোড শুরু", "Admit cards from"),
  E(JU, "2027-01-10", "exam", "ভর্তি পরীক্ষা (সম্ভাব্য)", "Admission tests (expected)", { until: "2027-01-21", tentative: true }),
  E(JNU, "2026-12-11", "other", "রেজিস্ট্রেশন করা প্রার্থীদের বাকি ফি জমার শেষ সময় (রাত ১১:৫৯)", "Last time for registered applicants to pay (11:59 PM)", { time: "23:59" }),
  E(JNU, "2026-12-18", "admit", "প্রবেশপত্র ডাউনলোড", "Admit card download", { until: "2026-12-25" }),
  E(JNU, "2027-01-01", "exam", "A ইউনিট (বিজ্ঞান ও লাইফ অ্যান্ড আর্থ সায়েন্স) পরীক্ষা", "Unit A (Science, Life & Earth Science) exam", { time: "10:00" }),
  E(JNU, "2027-01-08", "exam", "E ইউনিট (চারুকলা) পরীক্ষা", "Unit E (Fine Arts) exam", { time: "10:00" }),
  E(JNU, "2027-01-15", "exam", "B ইউনিট (কলা ও আইন) পরীক্ষা", "Unit B (Arts & Law) exam", { time: "10:00" }),
  E(JNU, "2027-01-22", "exam", "C ইউনিট (বিজনেস স্টাডিজ) পরীক্ষা", "Unit C (Business Studies) exam", { time: "10:00" }),
  E(JNU, "2027-01-23", "exam", "D ইউনিট (সামাজিক বিজ্ঞান) পরীক্ষা", "Unit D (Social Science) exam", { time: "10:00" }),
  E(KU, "2027-02-04", "exam", "A ইউনিট পরীক্ষা (রিপোর্টিং সকাল ৯:৩০)", "Unit A exam (report 9:30 AM)", { time: "09:30" }),
  E(KU, "2027-02-04", "exam", "B ইউনিট পরীক্ষা", "Unit B exam", { time: "14:30" }),
  E(KU, "2027-02-05", "exam", "D ইউনিট পরীক্ষা", "Unit D exam", { time: "10:00" }),
  E(KU, "2027-02-05", "exam", "C ইউনিট পরীক্ষা", "Unit C exam", { time: "13:30" }),
  E(KU, "2027-02-22", "result", "ফলাফল (মেধাক্রম)", "Result (merit order)"),
  E(KU, "2027-02-24", "other", "অনলাইনে ডিসিপ্লিন পছন্দক্রম পূরণ", "Online discipline choice list", { until: "2027-02-26" }),
  E(KU, "2027-03-03", "result", "চূড়ান্ত ফলাফল", "Final result"),
  E(KU, "2027-03-24", "other", "মেধাতালিকা থেকে ভর্তি", "Admission from the merit list", { until: "2027-03-25" }),
  E(KU, "2027-03-31", "other", "অপেক্ষমাণ তালিকা থেকে নিবন্ধন ও ভর্তি", "Waiting-list registration & admission"),
  E(SUST, "2027-01-14", "admit", "A ইউনিটের প্রবেশপত্র ও সিট প্ল্যান (পরীক্ষার ৭২ ঘণ্টা আগে)", "Unit A admit card & seat plan (72 hours before)"),
  E(SUST, "2027-01-15", "admit", "B ইউনিটের প্রবেশপত্র ও সিট প্ল্যান (পরীক্ষার ৭২ ঘণ্টা আগে)", "Unit B admit card & seat plan (72 hours before)"),
  E(SUST, "2027-01-17", "exam", "A ইউনিট পরীক্ষা (আর্কিটেকচারে ১ ঘণ্টার ড্রয়িং পরীক্ষা এরপর)", "Unit A test (Architecture drawing test right after)", { time: "14:30" }),
  E(SUST, "2027-01-18", "exam", "B ইউনিট পরীক্ষা", "Unit B test", { time: "14:30" }),
  E(BUP, "2027-01-11", "admit", "প্রবেশপত্র ডাউনলোড শুরু", "Admit cards from"),
  E(BUP, "2027-01-16", "exam", "কলা ও সামাজিক বিজ্ঞান (FASS) পরীক্ষা", "Arts & Social Sciences (FASS) exam", { time: "10:30" }),
  E(BUP, "2027-01-22", "exam", "বিজ্ঞান, প্রকৌশল, মেডিকেল ও সিকিউরিটি স্টাডিজ পরীক্ষা", "Science, Engineering, Medical & Security exams", { time: "10:30" }),
  E(BUP, "2027-01-23", "exam", "ব্যবসায় শিক্ষা (FBS) পরীক্ষা", "Business Studies (FBS) exam", { time: "10:30" }),
  E(BUET, "2027-01-08", "other", "ফি জমার শেষ সময় (বিকেল ৩টা)", "Fee deadline (3 PM)", { time: "15:00" }),
  E(BUET, "2027-01-16", "result", "যোগ্য প্রার্থীর তালিকা (সম্ভাব্য)", "Eligible list (probable)", { tentative: true }),
  E(BUET, "2027-02-01", "exam", "ভর্তি পরীক্ষা", "Admission test", { time: "09:00" }),
  E(RUET, "2027-01-10", "other", "ফি জমার শেষ সময় (দুপুর ১২টা)", "Fee deadline (12 PM)", { time: "12:00" }),
  E(RUET, "2027-01-20", "admit", "প্রবেশপত্র ডাউনলোড শুরু", "Admit cards from"),
  E(RUET, "2027-01-28", "exam", "ভর্তি পরীক্ষা", "Admission test", { time: "09:30" }),
  E(KUET, "2026-12-20", "result", "যোগ্য প্রার্থীর তালিকা", "Eligible list"),
  E(KUET, "2027-01-08", "exam", "ভর্তি পরীক্ষা", "Admission test", { time: "09:30" }),
  E(AGRI, "2026-12-27", "admit", "প্রবেশপত্র ও আসন বিন্যাস", "Admit card & seat plan"),
  E(AGRI, "2027-01-02", "exam", "ভর্তি পরীক্ষা", "Admission test", { time: "11:00" }),
  E(AGRI, "2027-01-07", "result", "ফলাফল", "Result"),
  E(BUTEX, "2027-01-15", "result", "যোগ্য প্রার্থীর তালিকা (সম্ভাব্য)", "Eligible list (probable)", { tentative: true }),
  E(BUTEX, "2027-01-17", "other", "১,২০০ টাকা ফি ও প্রবেশপত্র", "Tk 1,200 fee & admit card", { until: "2027-01-24" }),
  E(BUTEX, "2027-01-29", "exam", "লিখিত পরীক্ষা", "Written test", { time: "10:00" }),
  E(AFMC, "2027-01-12", "admit", "প্রবেশপত্র (রঙিন প্রিন্ট)", "Admit card (colour print)", { until: "2027-01-15" }),
  E(AFMC, "2027-01-15", "exam", "লিখিত পরীক্ষা", "Written test", { time: "10:00" }),
  E(BMU, "2027-01-17", "admit", "প্রবেশপত্র", "Admit card", { until: "2027-01-28" }),
  E(BMU, "2027-01-29", "exam", "আর্থ অ্যান্ড ওশান ও ইঞ্জিনিয়ারিং পরীক্ষা", "Earth & Ocean · Engineering exams"),
  E(BMU, "2027-01-30", "exam", "মেরিটাইম গভর্ন্যান্স ও শিপিং পরীক্ষা", "Maritime Governance · Shipping exams"),
  E(BOU, "2026-12-15", "close", "বিএ/বিএসএস আবেদনের শেষ দিন (বিলম্ব ফিসহ)", "BA/BSS last day (with late fee)"),
  E(BOU, "2026-12-31", "close", "বিএড আবেদনের শেষ দিন", "B.Ed applications close"),
  E(BOU, "2027-01-22", "exam", "বিএড ভর্তি পরীক্ষা", "B.Ed admission test", { time: "15:00" }),
  E(BOU, "2027-03-04", "close", "এসএসসি (উন্মুক্ত স্কুল) ভর্তির শেষ দিন", "SSC (Open School) last day"),
  E("bcs-photo-signature", "2026-12-11", "exam", "৫১তম (বিশেষ) বিসিএস এমসিকিউ", "51st (Special) BCS MCQ", { time: "10:00" }),
  E("bangladesh-bank-photo-signature", "2026-12-30", "other", "ফি জমা ও পেমেন্ট যাচাইয়ের শেষ সময়", "Fee & payment verification deadline", { time: "23:59" }),
];

/** Extra events with their own official source (institutions without a kit yet). */
export const EXTRA: (CalEvent & { source: string })[] = [
  // CU 2026-27 tentative unit test dates ("ইউনিট/উপ-ইউনিটওয়ারী ভর্তি পরীক্ষার সম্ভাব্য তারিখ"). The application
  // window was revised on 10 Dec 2026; only the news gives the new end date, so it is left out here.
  { ...E("cu-admission-photo-signature", "2027-01-29", "exam", "C ইউনিট পরীক্ষা", "Unit C exam", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
  { ...E("cu-admission-photo-signature", "2027-01-30", "exam", "A ইউনিট পরীক্ষা", "Unit A exam", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
  { ...E("cu-admission-photo-signature", "2027-02-03", "exam", "B1 উপ-ইউনিট পরীক্ষা (শুধু চবি ক্যাম্পাসে)", "Sub-unit B1 exam (CU campus only)", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
  { ...E("cu-admission-photo-signature", "2027-02-04", "exam", "B2 উপ-ইউনিট পরীক্ষা (শুধু চবি ক্যাম্পাসে)", "Sub-unit B2 exam (CU campus only)", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
  { ...E("cu-admission-photo-signature", "2027-02-05", "exam", "B ইউনিট পরীক্ষা", "Unit B exam", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
  { ...E("cu-admission-photo-signature", "2027-02-06", "exam", "D ইউনিট পরীক্ষা", "Unit D exam", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
  { ...E("cu-admission-photo-signature", "2027-02-08", "exam", "D1 উপ-ইউনিট পরীক্ষা (শুধু চবি ক্যাম্পাসে)", "Sub-unit D1 exam (CU campus only)", { tentative: true }), source: "https://cu.ac.bd/wp-content/uploads/2026/08/Admission-test-schedule-26-27.pdf" },
];

const KIND_ORDER: Record<CalKind, number> = { open: 0, admit: 1, exam: 2, result: 3, other: 4, close: 5 };

/** All events: kit windows → open/close, plus dated events. Sorted by date. */
export function calendarEvents(): CalEvent[] {
  const out: CalEvent[] = [];
  for (const k of KITS) {
    if (!CAL_NAMES[k.slug] || !k.window) continue;
    if (k.window.opens) out.push(E(k.slug, k.window.opens, "open", "আবেদন শুরু", "Applications open"));
    if (k.window.closes) out.push(E(k.slug, k.window.closes, "close", "আবেদনের শেষ দিন", "Last day to apply"));
  }
  out.push(...DATED, ...EXTRA);
  return out.sort((a, b) => a.date.localeCompare(b.date) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.slug.localeCompare(b.slug));
}

/** Kits listed on the calendar, for the "currently open" strip. */
export function calendarWindows(): { slug: string; opens?: string; closes?: string }[] {
  return KITS.filter((k) => CAL_NAMES[k.slug] && k.window).map((k) => ({ slug: k.slug, opens: k.window?.opens, closes: k.window?.closes }));
}

const MON_BN = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BND = (x: number | string) => String(x).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

/** "15 Jan 2027" / "১৫ জানুয়ারি ২০২৭" */
export function fmtDay(iso: string, lang: "bn" | "en"): string {
  const [y, m, d] = iso.split("-").map(Number);
  return lang === "bn" ? `${BND(d)} ${MON_BN[m - 1]} ${BND(y)}` : `${d} ${MON_EN[m - 1]} ${y}`;
}

/** One FAQ per admission kit: "When do X's applications and exams happen?" — answers built from the data above. */
export function calendarFaq(): { q: L10n; a: L10n }[] {
  const all = calendarEvents();
  const out: { q: L10n; a: L10n }[] = [];
  for (const k of KITS) {
    const m = CAL_NAMES[k.slug];
    if (!m || m.track !== "admission" || !k.window?.closes) continue;
    const exams = all.filter((e) => e.slug === k.slug && e.kind === "exam");
    const ans = (l: "bn" | "en") => {
      const w = k.window!;
      const apply = l === "bn" ? `আবেদন ${w.opens ? fmtDay(w.opens, l) + " থেকে " : ""}${fmtDay(w.closes!, l)} পর্যন্ত।` : `Applications ${w.opens ? fmtDay(w.opens, l) + " to " : "until "}${fmtDay(w.closes!, l)}.`;
      const ex = exams.length
        ? (l === "bn" ? " পরীক্ষা: " : " Exams: ") + exams.map((e) => `${e.label[l]} — ${fmtDay(e.date, l)}${e.until ? `–${fmtDay(e.until, l)}` : ""}${e.tentative ? (l === "bn" ? " (সম্ভাব্য)" : " (tentative)") : ""}`).join("; ") + (l === "bn" ? "।" : ".")
        : "";
      return apply + ex;
    };
    out.push({
      q: { bn: `${m.name.bn} ভর্তি ২০২৬-২৭: আবেদন ও পরীক্ষা কবে?`, en: `${m.name.en} admission 2026-27: when are applications and exams?` },
      a: { bn: ans("bn"), en: ans("en") },
    });
  }
  return out;
}
