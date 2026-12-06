// Form presets. Single source of truth for every size/KB rule on the site.
// RULE: every number must be traceable to an official page or circular listed in `sources`.
// When a form does not state something (e.g. KB limit or format), leave it undefined and say so in notes.
import type { L10n } from "@/lib/i18n";

export type Spec = {
  width: number;
  height: number;
  /** Max file size in KB. undefined = not stated by the source. */
  maxKB?: number;
  minKB?: number;
  /** Output format we produce. Sources rarely state it; JPEG is accepted everywhere we checked. */
  format: "jpeg";
  /** Source says the size must be exact (no more, no less). */
  exact?: boolean;
  bg?: "white" | "white-offwhite" | "any";
  color?: boolean;
  /** Acceptable range, if the source gives one (output uses width/height). */
  range?: { min: number; max: number };
};

export type Source = { url: string; label: string; checkedOn: string; quote?: string };

export type Category = "govt-job" | "admission" | "visa" | "id";

export type Preset = {
  slug: string;
  category: Category;
  name: L10n; // short card name
  title: L10n; // SEO <title> body (site name appended)
  h1: L10n;
  desc: L10n; // meta description
  photo?: Spec;
  signature?: Spec;
  notes?: { bn: string[]; en: string[] };
  sources: Source[];
  /** extra words for on-site search */
  keywords: string[];
  faq?: { q: L10n; a: L10n }[];
  /** Info-only page (no upload spec exists, e.g. e-passport) */
  infoOnly?: boolean;
  popular?: boolean;
};

export const CATEGORIES: Record<Category, L10n> = {
  "govt-job": { bn: "সরকারি চাকরি", en: "Government jobs" },
  admission: { bn: "ভর্তি পরীক্ষা", en: "Admission" },
  visa: { bn: "ভিসা ও বিদেশ", en: "Visa & abroad" },
  id: { bn: "পাসপোর্ট ও এনআইডি", en: "Passport & NID" },
};

const CHECKED = "2026-12-07";

const B = (v: string | number) => String(v).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

/** Compact builder for admission presets (keeps titles/descriptions consistent in both languages). */
function admission(o: {
  slug: string;
  bn: string;
  en: string;
  photo: Spec;
  signature?: Spec;
  notes?: { bn: string[]; en: string[] };
  source: Source;
  keywords: string[];
  popular?: boolean;
}): Preset {
  const p = o.photo;
  const g = o.signature;
  const kbBn = p.maxKB ? `, ${B(p.maxKB)} KB` : "";
  const kbEn = p.maxKB ? `, ${p.maxKB} KB` : "";
  const sigBn = g ? ` ও স্বাক্ষর ${B(g.width)}×${B(g.height)}` : "";
  const sigEn = g ? ` & signature ${g.width}×${g.height}` : "";
  return {
    slug: o.slug,
    category: "admission",
    popular: o.popular,
    name: { bn: `${o.bn} ভর্তি`, en: `${o.en} admission` },
    title: {
      bn: `${o.bn} ভর্তি আবেদনের ছবি${g ? " ও স্বাক্ষর" : ""} — ${B(p.width)}×${B(p.height)} পিক্সেল${kbBn}`,
      en: `${o.en} Admission Photo${g ? " & Signature" : ""} — ${p.width}×${p.height} px${kbEn}`,
    },
    h1: { bn: `${o.bn} ভর্তি আবেদনের ছবি${g ? " ও স্বাক্ষর" : ""}`, en: `${o.en} admission photo${g ? " & signature" : ""}` },
    desc: {
      bn: `${o.bn} ভর্তি আবেদনের ছবি ${B(p.width)}×${B(p.height)} পিক্সেল${p.maxKB ? ` (সর্বোচ্চ ${B(p.maxKB)} KB)` : ""}${sigBn} — ফোনেই ঠিক মাপে তৈরি করুন, ফ্রি, ছবি আপলোড ছাড়া।`,
      en: `${o.en} admission photo at ${p.width}×${p.height} px${p.maxKB ? ` (max ${p.maxKB} KB)` : ""}${sigEn} — make it on your phone, free, nothing uploaded.`,
    },
    photo: p,
    signature: g,
    notes: o.notes,
    sources: [o.source],
    keywords: [...o.keywords, "admission", "ভর্তি", `${p.width}x${p.height}`],
  };
}

const TELETALK_HELP: Source = {
  url: "http://ntrca.teletalk.com.bd/options/help.php",
  label: "Teletalk online application help (shared by *.teletalk.com.bd forms)",
  checkedOn: CHECKED,
  quote:
    "Photo dimensions are 300 X 300 pixels (Width X Height). The file size is less than 100 kbytes. … Dimensions of signature are 300 x 80 pixels (Width X Height). Ensure that the size of the scanned image is not more than 60kb.",
};

const TELETALK_PHOTO: Spec = { width: 300, height: 300, maxKB: 100, format: "jpeg", color: true };
const TELETALK_SIG: Spec = { width: 300, height: 80, maxKB: 60, format: "jpeg" };

const teletalkFaq: { q: L10n; a: L10n }[] = [
  {
    q: { bn: "টেলিটকে ছবির সাইজ কত?", en: "What photo size does Teletalk want?" },
    a: {
      bn: "৩০০×৩০০ পিক্সেল (প্রস্থ × উচ্চতা), ফাইল সাইজ ১০০ KB-এর কম, রঙিন ছবি।",
      en: "300×300 pixels (width × height), under 100 KB, in colour.",
    },
  },
  {
    q: { bn: "স্বাক্ষরের সাইজ কত?", en: "What signature size does Teletalk want?" },
    a: {
      bn: "৩০০×৮০ পিক্সেল, ফাইল সাইজ সর্বোচ্চ ৬০ KB। সাদা কাগজে কালো কালিতে স্বাক্ষর করে ছবি তুলুন।",
      en: "300×80 pixels, at most 60 KB. Sign in black ink on white paper, then photograph it.",
    },
  },
  {
    q: { bn: "ছবি কি কোথাও আপলোড হয়?", en: "Is my photo uploaded anywhere?" },
    a: {
      bn: "না। কাগজ সম্পূর্ণ আপনার ব্রাউজারে কাজ করে। ছবি আপনার ফোন/কম্পিউটারেই থাকে।",
      en: "No. Kagoj runs entirely in your browser; the photo stays on your phone or computer.",
    },
  },
  {
    q: { bn: "কম্পিউটারের দোকানে যেতে হবে?", en: "Do I need a computer shop?" },
    a: {
      bn: "না। ফোনে ছবি তুলে এখানে ঠিক মাপে করে নিন, তারপর সরাসরি টেলিটক ফর্মে আপলোড করুন।",
      en: "No. Take the photo on your phone, size it here, and upload it straight to the Teletalk form.",
    },
  },
];

export const PRESETS: Preset[] = [
  // ───────────── Government jobs ─────────────
  {
    slug: "teletalk-photo-signature",
    category: "govt-job",
    popular: true,
    name: { bn: "টেলিটক সরকারি চাকরি", en: "Teletalk govt job form" },
    title: {
      bn: "টেলিটক ছবি ও স্বাক্ষর রিসাইজ — ৩০০×৩০০ (১০০KB), ৩০০×৮০ (৬০KB)",
      en: "Teletalk Photo & Signature Resize — 300×300 (100 KB), 300×80 (60 KB)",
    },
    h1: { bn: "টেলিটক চাকরির আবেদনের ছবি ও স্বাক্ষর", en: "Teletalk job application photo & signature" },
    desc: {
      bn: "সরকারি চাকরির টেলিটক ফর্মের জন্য ছবি ৩০০×৩০০ পিক্সেল ১০০ KB-এর নিচে এবং স্বাক্ষর ৩০০×৮০ পিক্সেল ৬০ KB-এর নিচে করুন — ফ্রি, ফোনেই, আপলোড ছাড়া।",
      en: "Make your photo 300×300 px under 100 KB and signature 300×80 px under 60 KB for any Teletalk government job form — free, on your phone, nothing uploaded.",
    },
    photo: TELETALK_PHOTO,
    signature: TELETALK_SIG,
    notes: {
      bn: [
        "রঙিন ছবি দিন। সাম্প্রতিক তোলা ছবি ব্যবহার করুন।",
        "স্বাক্ষর সাদা কাগজে কালো কালিতে করে স্ক্যান বা ছবি তুলুন।",
        "বেশিরভাগ মন্ত্রণালয়/অধিদপ্তরের *.teletalk.com.bd ফর্মে এই একই মাপ লাগে।",
      ],
      en: [
        "Use a recent colour photo.",
        "Sign in black ink on white paper, then scan or photograph it.",
        "Most ministry/directorate forms on *.teletalk.com.bd use these same sizes.",
      ],
    },
    sources: [
      TELETALK_HELP,
      {
        url: "https://nbr.gov.bd/uploads/public-notice/20240625__TRP_Readvertisement.pdf",
        label: "NBR / BCS Tax Academy circular (bcsta.teletalk.com.bd), 25 Jun 2024",
        checkedOn: CHECKED,
        quote: "ছবির সাইজ সর্বোচ্চ ১০০ KB ও স্বাক্ষরের সাইজ সর্বোচ্চ ৬০ KB হতে হবে।",
      },
    ],
    keywords: ["teletalk", "টেলিটক", "alljobs", "govt job", "সরকারি চাকরি", "300x300", "300x80", "100kb", "60kb"],
    faq: teletalkFaq,
  },
  {
    slug: "bcs-photo-signature",
    category: "govt-job",
    popular: true,
    name: { bn: "বিসিএস (BPSC)", en: "BCS (BPSC)" },
    title: {
      bn: "বিসিএস আবেদনের ছবি ও স্বাক্ষর — হুবহু ৩০০×৩০০ ও ৩০০×৮০ পিক্সেল",
      en: "BCS Application Photo & Signature — exactly 300×300 & 300×80 px",
    },
    h1: { bn: "বিসিএস আবেদনের ছবি ও স্বাক্ষর", en: "BCS application photo & signature" },
    desc: {
      bn: "BPSC বিসিএস অনলাইন আবেদনের জন্য ছবি হুবহু ৩০০×৩০০ পিক্সেল (১০০ KB-এর বেশি নয়) ও স্বাক্ষর ৩০০×৮০ পিক্সেল (৬০ KB-এর বেশি নয়) তৈরি করুন।",
      en: "Prepare the BPSC BCS online application photo at exactly 300×300 px (max 100 KB) and signature at exactly 300×80 px (max 60 KB).",
    },
    photo: { ...TELETALK_PHOTO, exact: true },
    signature: { ...TELETALK_SIG, exact: true },
    notes: {
      bn: ["মাপ ৩০০×৩০০ পিক্সেলের কম বা বেশি হলে চলবে না।", "ছবি আবেদনের ৩ মাসের মধ্যে তোলা হতে হবে; সানগ্লাস পরা ছবি চলবে না।"],
      en: ["The size must be exactly 300×300 px — no more, no less.", "The photo must be taken within the last 3 months; no sunglasses."],
    },
    sources: [
      {
        url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bpsc/2026/8/4b70ae19-3f03-409c-8367-8ba77a8f1468.pdf",
        label: "BPSC, 51st BCS (Special) notice, 24 Sep 2026",
        checkedOn: CHECKED,
        quote: "300 × 300 (দৈর্ঘ্য × প্রস্থ) pixel এর কম বা বেশি নয় এবং File Size 100 KB এর বেশি নয়",
      },
    ],
    keywords: ["bcs", "বিসিএস", "bpsc", "পিএসসি", "psc", "cadre"],
  },
  {
    slug: "bpsc-non-cadre-photo-signature",
    category: "govt-job",
    name: { bn: "BPSC নন-ক্যাডার", en: "BPSC non-cadre" },
    title: {
      bn: "পিএসসি নন-ক্যাডার আবেদনের ছবি ও স্বাক্ষর — ৩০০×৩০০, ৩০০×৮০",
      en: "BPSC Non-Cadre Application Photo & Signature — 300×300, 300×80",
    },
    h1: { bn: "BPSC নন-ক্যাডার আবেদনের ছবি ও স্বাক্ষর", en: "BPSC non-cadre application photo & signature" },
    desc: {
      bn: "বাংলাদেশ সরকারি কর্ম কমিশনের নন-ক্যাডার পদের আবেদনের জন্য ছবি ৩০০×৩০০ (≤১০০ KB) ও স্বাক্ষর ৩০০×৮০ (≤৬০ KB) তৈরি করুন।",
      en: "Photo 300×300 (≤100 KB) and signature 300×80 (≤60 KB) for BPSC non-cadre post applications.",
    },
    photo: { ...TELETALK_PHOTO, exact: true },
    signature: { ...TELETALK_SIG, exact: true },
    notes: {
      bn: ["ছবি ২ মাসের মধ্যে তোলা রঙিন ছবি হতে হবে; সাদা-কালো ছবি চলবে না।"],
      en: ["Colour photo taken within the last 2 months; black-and-white is not accepted."],
    },
    sources: [
      {
        url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bpsc/2026/9/8b80196e-5911-425b-8972-95b2cec453c0.pdf",
        label: "BPSC non-cadre application instructions, 19 Oct 2026",
        checkedOn: CHECKED,
        quote: "300 x 300 pixel এর কম বা বেশি হতে পারবে না এবং ফাইল সাইজ 100 KB এর বেশি গ্রহণযোগ্য নয়",
      },
    ],
    keywords: ["non cadre", "নন ক্যাডার", "bpsc", "psc", "9th grade", "নবম গ্রেড"],
  },
  {
    slug: "ntrca-photo-signature",
    category: "govt-job",
    popular: true,
    name: { bn: "এনটিআরসিএ শিক্ষক নিবন্ধন", en: "NTRCA teacher registration" },
    title: {
      bn: "এনটিআরসিএ আবেদনের ছবি ও স্বাক্ষর রিসাইজ — ৩০০×৩০০, ৩০০×৮০",
      en: "NTRCA Application Photo & Signature Resize — 300×300, 300×80",
    },
    h1: { bn: "এনটিআরসিএ শিক্ষক নিবন্ধনের ছবি ও স্বাক্ষর", en: "NTRCA teacher registration photo & signature" },
    desc: {
      bn: "শিক্ষক নিবন্ধন (NTRCA) ও গণবিজ্ঞপ্তির আবেদনের জন্য ছবি ৩০০×৩০০ পিক্সেল ১০০ KB ও স্বাক্ষর ৩০০×৮০ পিক্সেল ৬০ KB-এর মধ্যে করুন।",
      en: "Size your photo (300×300, under 100 KB) and signature (300×80, max 60 KB) for NTRCA registration and recruitment applications.",
    },
    photo: TELETALK_PHOTO,
    signature: TELETALK_SIG,
    sources: [TELETALK_HELP],
    keywords: ["ntrca", "এনটিআরসিএ", "teacher", "শিক্ষক নিবন্ধন", "gono biggopti"],
    faq: teletalkFaq.slice(0, 2),
  },
  {
    slug: "primary-teacher-photo-signature",
    category: "govt-job",
    popular: true,
    name: { bn: "প্রাথমিক সহকারী শিক্ষক", en: "Primary assistant teacher (DPE)" },
    title: {
      bn: "প্রাথমিক শিক্ষক নিয়োগ আবেদনের ছবি ও স্বাক্ষর — ৩০০×৩০০, ৩০০×৮০",
      en: "Primary Assistant Teacher (DPE) Photo & Signature — 300×300, 300×80",
    },
    h1: { bn: "প্রাথমিক সহকারী শিক্ষক আবেদনের ছবি ও স্বাক্ষর", en: "Primary assistant teacher application photo & signature" },
    desc: {
      bn: "প্রাথমিক শিক্ষা অধিদপ্তরের (DPE) সহকারী শিক্ষক নিয়োগের অনলাইন আবেদনের জন্য রঙিন ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০ পিক্সেলে তৈরি করুন।",
      en: "Prepare the colour photo (300×300 px) and signature (300×80 px) for the DPE primary assistant teacher online application.",
    },
    photo: { width: 300, height: 300, format: "jpeg", color: true, maxKB: 100 },
    signature: { width: 300, height: 80, format: "jpeg", maxKB: 60 },
    notes: {
      bn: [
        "DPE-এর নির্দেশিকায় পিক্সেল মাপ আছে কিন্তু KB সীমা লেখা নেই। নিরাপদ থাকতে আমরা টেলিটকের সাধারণ সীমা (ছবি ১০০ KB, স্বাক্ষর ৬০ KB) ব্যবহার করছি।",
        "ছবি অবশ্যই রঙিন হতে হবে।",
      ],
      en: [
        "DPE's instructions give the pixel sizes but no KB limit. To be safe we keep the usual Teletalk limits (photo 100 KB, signature 60 KB).",
        "The photo must be in colour.",
      ],
    },
    sources: [
      {
        url: "http://dpe.teletalk.com.bd/docs/DPE-Application-Instructions.pdf",
        label: "DPE application instructions (linked from dpe.teletalk.com.bd)",
        checkedOn: CHECKED,
        quote: "প্রার্থীর ছবি সাইজ (300 x 300 Pixel) এবং স্বাক্ষর সাইজ (300 x 80 Pixel)",
      },
      TELETALK_HELP,
    ],
    keywords: ["dpe", "primary", "প্রাথমিক", "সহকারী শিক্ষক", "assistant teacher"],
  },
  {
    slug: "bangladesh-bank-photo-signature",
    category: "govt-job",
    name: { bn: "বাংলাদেশ ব্যাংক নিয়োগ", en: "Bangladesh Bank recruitment" },
    title: {
      bn: "বাংলাদেশ ব্যাংক আবেদনের ছবি ও স্বাক্ষর — সাদা ব্যাকগ্রাউন্ড",
      en: "Bangladesh Bank Application Photo & Signature — white background",
    },
    h1: { bn: "বাংলাদেশ ব্যাংক নিয়োগ আবেদনের ছবি ও স্বাক্ষর", en: "Bangladesh Bank recruitment photo & signature" },
    desc: {
      bn: "বাংলাদেশ ব্যাংকের ই-রিক্রুটমেন্ট আবেদনে ছবি ও স্বাক্ষরের ব্যাকগ্রাউন্ড অবশ্যই সাদা। AI দিয়ে ব্যাকগ্রাউন্ড সাদা করুন, ফোনেই।",
      en: "Bangladesh Bank e-recruitment requires a white background for both photo and signature. Whiten it with in-browser AI, on your phone.",
    },
    // Circular gives no pixel or KB numbers; we use the common 300×300 / 300×80 as a starting point and say so.
    photo: { width: 300, height: 300, format: "jpeg", bg: "white", maxKB: 100 },
    signature: { width: 300, height: 80, format: "jpeg", bg: "white", maxKB: 60 },
    notes: {
      bn: [
        "সার্কুলারে শুধু বলা আছে ব্যাকগ্রাউন্ড সাদা হতে হবে; পিক্সেল বা KB লেখা নেই। আমরা প্রচলিত ৩০০×৩০০ / ৩০০×৮০ দিয়ে শুরু করছি — ফর্মে অন্য মাপ চাইলে 'নিজের মাপে' টুল ব্যবহার করুন।",
      ],
      en: [
        "The circular only says the background must be white; it gives no pixel or KB numbers. We start from the common 300×300 / 300×80 — if the form asks for something else, use the Custom size tool.",
      ],
    },
    sources: [
      {
        url: "https://erecruitment.bb.org.bd/career/20261126_bb_90_1795696310.pdf",
        label: "Bangladesh Bank Assistant Director circular, 26 Nov 2026",
        checkedOn: CHECKED,
        quote: "স্বাক্ষর এবং ছবির ব্যাকগ্রাউন্ড অবশ্যই সাদা হতে হবে।",
      },
    ],
    keywords: ["bangladesh bank", "বাংলাদেশ ব্যাংক", "bb", "erecruitment", "ad", "officer"],
  },

  {
    slug: "police-photo-signature",
    category: "govt-job",
    popular: true,
    name: { bn: "পুলিশ কনস্টেবল ও এসআই", en: "Police constable & SI" },
    title: {
      bn: "পুলিশ কনস্টেবল/এসআই আবেদনের ছবি ও স্বাক্ষর — ৩০০×৩০০, ৩০০×৮০",
      en: "Police Constable/SI Application Photo & Signature — 300×300, 300×80",
    },
    h1: { bn: "বাংলাদেশ পুলিশ নিয়োগ আবেদনের ছবি ও স্বাক্ষর", en: "Bangladesh Police recruitment photo & signature" },
    desc: {
      bn: "ট্রেইনি রিক্রুট কনস্টেবল ও ক্যাডেট এসআই আবেদনের জন্য রঙিন ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০ পিক্সেলে তৈরি করুন — ফ্রি, ফোনেই।",
      en: "Colour photo 300×300 and signature 300×80 px for Trainee Recruit Constable and Cadet SI applications — free, on your phone.",
    },
    photo: { ...TELETALK_PHOTO },
    signature: { ...TELETALK_SIG },
    notes: {
      bn: ["সার্কুলারে KB সীমা লেখা নেই; আমরা টেলিটকের সাধারণ সীমা (ছবি ১০০ KB, স্বাক্ষর ৬০ KB) ব্যবহার করি।", "ছবি অবশ্যই রঙিন।"],
      en: ["The circulars give no KB limit; we keep the usual Teletalk limits (photo 100 KB, signature 60 KB).", "The photo must be in colour."],
    },
    sources: [
      {
        url: "https://www.police.gov.bd/storage/upload/announcement/tqFVo0jVUT7SEXoM4zzQeok3lYWYMUF2ePeoS8Ug.pdf",
        label: "Bangladesh Police — Trainee Recruit Constable circular, Oct 2026",
        checkedOn: CHECKED,
        quote: "স্বাক্ষর (দৈর্ঘ্য ৩০০ × প্রস্থ ৮০ Pixel) ও রঙিন ছবি (দৈর্ঘ্য ৩০০ × প্রস্থ ৩০০ Pixel)",
      },
      {
        url: "https://www.police.gov.bd/storage/upload/announcement/fAoL5WHbrF6mScJ71H4H1uNu.pdf",
        label: "Bangladesh Police — Cadet SI (Unarmed) circular, 03-12-2026, clause 2.1.4",
        checkedOn: CHECKED,
      },
    ],
    keywords: ["police", "পুলিশ", "constable", "কনস্টেবল", "si", "এসআই", "trc"],
  },

  // ───────────── Admission ─────────────
  {
    slug: "du-admission-photo",
    category: "admission",
    popular: true,
    name: { bn: "ঢাকা বিশ্ববিদ্যালয় ভর্তি", en: "Dhaka University admission" },
    title: {
      bn: "ঢাবি ভর্তি আবেদনের ছবি — ৪৫০×৫৫০ পিক্সেল, সাদা ব্যাকগ্রাউন্ড",
      en: "Dhaka University Admission Photo — 450×550 px, white background",
    },
    h1: { bn: "ঢাকা বিশ্ববিদ্যালয় ভর্তি আবেদনের ছবি", en: "Dhaka University admission photo" },
    desc: {
      bn: "ঢাবি স্নাতক ভর্তি আবেদনের ছবি: কমপক্ষে ৪৫০×৫৫০ পিক্সেল, কমপক্ষে ২০ KB, JPG, সাদা ব্যাকগ্রাউন্ড। ফোনেই তৈরি করুন, AI দিয়ে ব্যাকগ্রাউন্ড সাদা।",
      en: "DU undergraduate admission photo: at least 450×550 px, at least 20 KB, JPG, plain white background. Make it on your phone with AI white background.",
    },
    photo: { width: 450, height: 550, minKB: 20, format: "jpeg", bg: "white" },
    notes: {
      bn: ["সর্বোচ্চ সাইজ লেখা নেই; আমরা ভালো কোয়ালিটিতে রাখি এবং ২০ KB-এর বেশি নিশ্চিত করি।", "ব্যাকগ্রাউন্ড অবশ্যই সাদা — 'সাদা ব্যাকগ্রাউন্ড (AI)' চালু করুন।"],
      en: ["No maximum is stated; we keep high quality and make sure it is over 20 KB.", "Background must be plain white — turn on 'White background (AI)'."],
    },
    sources: [
      {
        url: "https://admission.eis.du.ac.bd/en/",
        label: "University of Dhaka admission portal (2026-27)",
        checkedOn: CHECKED,
        quote: "Width minimum 450 px Height minimum 550 px Size minimum 20 KB Type: .jpg or .jpeg Background : Plain White",
      },
    ],
    keywords: ["du", "ঢাবি", "dhaka university", "ঢাকা বিশ্ববিদ্যালয়", "admission", "ভর্তি", "450x550"],
  },
  {
    slug: "gst-admission-photo",
    category: "admission",
    popular: true,
    name: { bn: "গুচ্ছ (GST) ভর্তি", en: "GST cluster admission" },
    title: {
      bn: "গুচ্ছ (GST) ভর্তি আবেদনের ছবি — ৩০০×৩০০, ১০০ KB, সাদা ব্যাকগ্রাউন্ড",
      en: "GST Cluster Admission Photo — 300×300, 100 KB, white background",
    },
    h1: { bn: "গুচ্ছ ভর্তি (GST) আবেদনের ছবি", en: "GST cluster admission photo" },
    desc: {
      bn: "জিএসটি গুচ্ছ বিশ্ববিদ্যালয় ভর্তির ছবি: সাদা ব্যাকগ্রাউন্ড, ৩০০×৩০০ পিক্সেল, রঙিন JPG, ১০০ KB-এর বেশি নয়। ফোনে ফ্রি তৈরি করুন।",
      en: "GST cluster university admission photo: white background, 300×300 px, colour JPG, max 100 KB. Make it free on your phone.",
    },
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg", bg: "white", color: true },
    notes: {
      bn: ["স্টুডিও কোয়ালিটির স্পষ্ট ছবি; দুই কান দেখা যাবে; মুখমণ্ডল ছবির উচ্চতার প্রায় ২/৩ অংশ।", "আবেদনে লাইভ সেলফিও নেওয়া হয় (বায়োমেট্রিক যাচাই)।"],
      en: ["Clear studio-quality photo; both ears visible; face about 2/3 of the photo height.", "The form also takes a live selfie for biometric checks."],
    },
    sources: [
      {
        url: "https://gstadmission.ac.bd/site/photo-guideline",
        label: "GST admission photo guideline (2026-27)",
        checkedOn: CHECKED,
        quote: "সাদা ব্যাকগ্রাউন্ডের সদ্য তোলা ৩০০×৩০০ পিক্সেল সাইজের স্পষ্ট (Studio Quality) রঙ্গিন jpg ফরমেটের ছবি (সাইজ ১০০KB এর বেশী নয়)",
      },
    ],
    keywords: ["gst", "গুচ্ছ", "guccho", "cluster", "admission", "ভর্তি"],
  },
  {
    slug: "medical-admission-photo-signature",
    category: "admission",
    popular: true,
    name: { bn: "মেডিকেল (MBBS/BDS) ভর্তি", en: "MBBS/BDS medical admission" },
    title: {
      bn: "মেডিকেল ভর্তি আবেদনের ছবি ও স্বাক্ষর — ৩০০×৩০০, ৩০০×৮০",
      en: "MBBS/BDS Admission Photo & Signature — 300×300, 300×80",
    },
    h1: { bn: "এমবিবিএস/বিডিএস ভর্তি আবেদনের ছবি ও স্বাক্ষর", en: "MBBS/BDS admission photo & signature" },
    desc: {
      bn: "স্বাস্থ্য শিক্ষা অধিদপ্তরের (DGME) মেডিকেল ভর্তি আবেদন: রঙিন ছবি ৩০০×৩০০ পিক্সেল ১০০ KB-এর মধ্যে, স্বাক্ষর ৩০০×৮০ পিক্সেল।",
      en: "DGME medical admission application: colour photo 300×300 px within 100 KB, signature 300×80 px.",
    },
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg", color: true },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: {
      bn: ["২০২৬-২৭ নির্দেশিকায় স্বাক্ষরের KB সীমা লেখা নেই; আগের বছর ৬০ KB ছিল, তাই আমরা ৬০ KB-এর নিচে রাখি।"],
      en: ["The 2026-27 instructions give no KB limit for the signature; last year's was 60 KB, so we keep it under 60 KB."],
    },
    sources: [
      {
        url: "https://dgme.teletalk.com.bd/mbbs/docs/instructions.pdf",
        label: "DGME MBBS/BDS admission instructions, 25 Nov 2026",
        checkedOn: CHECKED,
        quote: "৩০০×৩০০ pixel মাপের… রঙিন ছবি (jpg)… ছবির ফাইলের সাইজ 100 kb এর বেশী হবে না। ৩০০×৮০ pixel মাপের স্ক্যান করা… স্বাক্ষর",
      },
    ],
    keywords: ["medical", "মেডিকেল", "mbbs", "bds", "dgme", "dghs", "ডেন্টাল"],
  },
  {
    slug: "nu-admission-photo",
    category: "admission",
    popular: true,
    name: { bn: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি", en: "National University honours" },
    title: {
      bn: "জাতীয় বিশ্ববিদ্যালয় ভর্তির ছবি — ১২০×১৫০ পিক্সেল, ৫০ KB",
      en: "National University Admission Photo — 120×150 px, 50 KB",
    },
    h1: { bn: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি আবেদনের ছবি", en: "National University honours admission photo" },
    desc: {
      bn: "জাতীয় বিশ্ববিদ্যালয়ের অনার্স (স্নাতক সম্মান) ভর্তি আবেদনের ছবি ১২০×১৫০ পিক্সেল, JPG, সর্বোচ্চ ৫০ KB — ফোনেই তৈরি করুন।",
      en: "National University honours admission photo: 120×150 px, JPG, max 50 KB — make it on your phone.",
    },
    photo: { width: 120, height: 150, maxKB: 50, format: "jpeg", color: true },
    sources: [
      {
        url: "http://app11.nu.edu.bd/notice/HONS_Guideline.pdf",
        label: "National University honours admission guideline 2025-26",
        checkedOn: CHECKED,
        quote: "ছবির মাপ 120×150 pixels, Image Type: jpg এবং maximum file size: 50Kb",
      },
    ],
    keywords: ["nu", "national university", "জাতীয় বিশ্ববিদ্যালয়", "honours", "অনার্স", "120x150"],
  },

  admission({
    slug: "ru-admission-photo",
    popular: true,
    bn: "রাজশাহী বিশ্ববিদ্যালয়",
    en: "Rajshahi University",
    photo: { width: 300, height: 400, maxKB: 100, format: "jpeg", bg: "white" },
    notes: {
      bn: ["সাদা ব্যাকগ্রাউন্ড, কোনো বর্ডার নয়, দুই কান দেখা যাবে, মুখ ছবির উচ্চতার প্রায় ২/৩।", "স্বাক্ষর আপলোড নেই; 'RU Admission' অ্যাপে সেলফি নেওয়া হয়।"],
      en: ["White background, no border, both ears visible, face about 2/3 of the height.", "No signature upload; a selfie is taken in the 'RU Admission' app."],
    },
    source: { url: "https://admission.ru.ac.bd/student/photo-selfie-instructions", label: "University of Rajshahi — photo & selfie instructions (2026-27)", checkedOn: CHECKED, quote: "৩০০×৪০০ পিক্সেল … jpg … ১০০KB এর বেশী নয়" },
    keywords: ["ru", "রাবি", "rajshahi", "রাজশাহী"],
  }),
  admission({
    slug: "ju-admission-photo-signature",
    popular: true,
    bn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়",
    en: "Jahangirnagar University",
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg" },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: { bn: ["স্বাক্ষর সাদা কাগজে কালো কালিতে।"], en: ["Signature in black ink on white paper."] },
    source: { url: "https://juadmission.org/application-instruction", label: "Jahangirnagar University admission — application instructions (2026-27)", checkedOn: CHECKED, quote: "৩০০ × ৩০০ পিক্সেল … সর্বোচ্চ ১০০ KB" },
    keywords: ["ju", "জাবি", "jahangirnagar", "জাহাঙ্গীরনগর"],
  }),
  admission({
    slug: "cu-admission-photo-signature",
    popular: true,
    bn: "চট্টগ্রাম বিশ্ববিদ্যালয়",
    en: "Chittagong University",
    photo: { width: 300, height: 300, maxKB: 200, format: "jpeg", bg: "white", exact: true },
    signature: { width: 300, height: 80, maxKB: 150, format: "jpeg", exact: true },
    notes: {
      bn: ["মাপ হুবহু হতে হবে। তথ্যটি admission.cu.ac.bd পোর্টালের আপলোড যাচাইয়ের নিয়ম থেকে নেওয়া; সেশন সাল উল্লেখ নেই — সার্কুলার মিলিয়ে নিন।"],
      en: ["Sizes must be exact. Taken from the upload checks on the admission.cu.ac.bd portal; the session year isn't labelled — check the circular."],
    },
    source: { url: "https://admission.cu.ac.bd/", label: "University of Chittagong admission portal (upload validation)", checkedOn: CHECKED, quote: "Image dimension must be exactly {w}x{h} px" },
    keywords: ["cu", "চবি", "chittagong", "চট্টগ্রাম", "ctg"],
  }),
  admission({
    slug: "buet-admission-photo-signature",
    popular: true,
    bn: "বুয়েট",
    en: "BUET",
    photo: { width: 350, height: 450, maxKB: 100, format: "jpeg", bg: "white" },
    signature: { width: 300, height: 80, maxKB: 20, format: "jpeg" },
    notes: { bn: ["সাদা ব্যাকগ্রাউন্ড, ছবিতে কোনো লেখা থাকবে না।", "স্বাক্ষর মাত্র ২০ KB — আমরা স্বয়ংক্রিয়ভাবে সেই সীমায় আনি।"], en: ["White background, no writing on the photo.", "The signature limit is only 20 KB — we compress to fit automatically."] },
    source: { url: "https://buet.ac.bd/web/#/ugAdmission/1", label: "BUET undergraduate admission 2026-27 — prospectus (linked PDF)", checkedOn: CHECKED },
    keywords: ["buet", "বুয়েট", "engineering", "ইঞ্জিনিয়ারিং", "350x450"],
  }),
  admission({
    slug: "ruet-admission-photo-signature",
    bn: "রুয়েট",
    en: "RUET",
    photo: { width: 300, height: 350, maxKB: 75, format: "jpeg" },
    signature: { width: 300, height: 80, maxKB: 20, format: "jpeg" },
    notes: { bn: ["ছবি ৩ মাসের মধ্যে তোলা হতে হবে। তথ্য ২০২৫-২৬ প্রসপেক্টাস থেকে।"], en: ["Photo taken within the last 3 months. From the 2025-26 prospectus."] },
    source: { url: "https://admission.ruet.ac.bd/notices/prospectus/en-prospectus-2025-26.pdf", label: "RUET admission prospectus 2025-26", checkedOn: CHECKED },
    keywords: ["ruet", "রুয়েট", "rajshahi engineering"],
  }),
  admission({
    slug: "agri-cluster-admission-photo-signature",
    bn: "কৃষি গুচ্ছ",
    en: "Agriculture cluster",
    photo: { width: 300, height: 300, maxKB: 50, format: "jpeg" },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: {
      bn: ["একরঙা ব্যাকগ্রাউন্ড, ছবিতে একজনের মুখ। PNG গ্রহণযোগ্য নয় — আমরা JPG দিই।", "স্বাক্ষরের KB সীমা লেখা নেই; আমরা ৬০ KB-এর নিচে রাখি।"],
      en: ["Single-colour background, one face only. PNG is rejected — we output JPG.", "No KB limit is stated for the signature; we keep it under 60 KB."],
    },
    source: { url: "https://acas.edu.bd/assets/i18n/en.json", label: "Agricultural universities cluster (ACAS) portal text", checkedOn: CHECKED, quote: "Photo size must be 50 KB or less" },
    keywords: ["agri", "কৃষি", "acas", "agriculture", "গুচ্ছ"],
  }),
  admission({
    slug: "sust-admission-photo",
    bn: "শাবিপ্রবি (SUST)",
    en: "SUST",
    photo: { width: 300, height: 400, maxKB: 100, format: "jpeg" },
    notes: { bn: ["তথ্য ২০২৫-২৬ প্রসপেক্টাস থেকে; স্বাক্ষরের উল্লেখ নেই।"], en: ["From the 2025-26 prospectus; no signature mentioned."] },
    source: { url: "https://admission.sust.edu.bd/prospectus_eng_2025.pdf", label: "SUST admission prospectus 2025-26", checkedOn: CHECKED },
    keywords: ["sust", "শাবিপ্রবি", "shahjalal", "sylhet"],
  }),
  admission({
    slug: "bup-admission-photo-signature",
    bn: "বিইউপি (BUP)",
    en: "BUP",
    photo: { width: 300, height: 300, maxKB: 150, format: "jpeg" },
    signature: { width: 300, height: 80, maxKB: 150, format: "jpeg", bg: "white" },
    notes: { bn: ["ছবির ব্যাকগ্রাউন্ড একরঙা; স্বাক্ষরের ব্যাকগ্রাউন্ড সাদা।"], en: ["Solid-colour photo background; white signature background."] },
    source: { url: "https://admission.bup.edu.bd/ApplicationDocs/ApplicationSubmissionProces.pdf", label: "BUP application submission guide (Nov 2025), p. 9", checkedOn: CHECKED },
    keywords: ["bup", "বিইউপি", "professionals", "mirpur"],
  }),

  // ───────────── Visa & abroad ─────────────
  {
    slug: "dv-lottery-photo",
    category: "visa",
    popular: true,
    name: { bn: "ডিভি লটারি ছবি", en: "DV Lottery photo" },
    title: {
      bn: "ডিভি লটারির ছবি — ৬০০×৬০০ পিক্সেল, ২৪০ KB-এর নিচে",
      en: "DV Lottery Photo — 600×600 px, under 240 KB",
    },
    h1: { bn: "ডিভি লটারি (DV) আবেদনের ছবি", en: "DV Lottery (Diversity Visa) entry photo" },
    desc: {
      bn: "আমেরিকার ডিভি লটারির ছবি: বর্গাকার ৬০০×৬০০ পিক্সেল, JPEG, ২৪০ KB-এর বেশি নয়, রঙিন। বিনামূল্যে ফোনেই তৈরি করুন — ছবি আপলোড হয় না।",
      en: "US Diversity Visa lottery photo: square 600×600 px, JPEG, max 240 KB, colour. Make it free on your phone — nothing is uploaded.",
    },
    photo: { width: 600, height: 600, maxKB: 240, format: "jpeg", color: true, range: { min: 600, max: 1200 } },
    notes: {
      bn: [
        "ভুল ছবির কারণে ডিভি আবেদন বাতিল হয় — মাথা সোজা, চোখ খোলা, চশমা ছাড়া ছবি দিন।",
        "ব্যাকগ্রাউন্ড ও মাথার মাপের নিয়ম travel.state.gov-এর ফটো পেজে মিলিয়ে নিন।",
        "travel.state.gov স্বয়ংক্রিয় যাচাই আটকে দেয়, তাই এই সংখ্যাগুলো অফিসিয়াল পেজের সার্চ-স্নিপেট থেকে নেওয়া।",
      ],
      en: [
        "Wrong photos get DV entries disqualified — face straight, eyes open, no glasses.",
        "Check background and head-size rules on the travel.state.gov photo page.",
        "travel.state.gov blocks automated checks, so these numbers were read from search snippets of the official page.",
      ],
    },
    sources: [
      {
        url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
        label: "US Department of State — digital image requirements",
        checkedOn: CHECKED,
        quote: "In JPEG (.jpg) file format · Equal to or less than 240 kB … square aspect ratio … 600x600 pixels in dimension",
      },
    ],
    keywords: ["dv", "ডিভি", "lottery", "লটারি", "diversity visa", "usa", "আমেরিকা", "600x600", "240kb"],
  },
  {
    slug: "us-visa-photo",
    category: "visa",
    name: { bn: "আমেরিকান ভিসা (DS-160)", en: "US visa (DS-160)" },
    title: { bn: "আমেরিকান ভিসার ছবি (DS-160) — ৬০০×৬০০, ২৪০ KB", en: "US Visa Photo (DS-160) — 600×600, 240 KB" },
    h1: { bn: "আমেরিকান ভিসা DS-160 ফর্মের ছবি", en: "US visa DS-160 photo" },
    desc: {
      bn: "US ভিসার DS-160 ফর্মের ডিজিটাল ছবি: বর্গাকার, ৬০০×৬০০ থেকে ১২০০×১২০০ পিক্সেল, JPEG, ২৪০ KB-এর মধ্যে। ফোনেই ফ্রি তৈরি করুন।",
      en: "US visa DS-160 digital photo: square, 600×600 to 1200×1200 px, JPEG, within 240 KB. Make it free on your phone.",
    },
    photo: { width: 600, height: 600, maxKB: 240, format: "jpeg", color: true, range: { min: 600, max: 1200 } },
    notes: {
      bn: ["travel.state.gov স্বয়ংক্রিয় যাচাই আটকে দেয়, তাই সংখ্যাগুলো অফিসিয়াল পেজের সার্চ-স্নিপেট থেকে নেওয়া — জমা দেওয়ার আগে মিলিয়ে নিন।"],
      en: ["travel.state.gov blocks automated checks, so these numbers come from search snippets of the official page — double-check before submitting."],
    },
    sources: [
      {
        url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
        label: "US Department of State — digital image requirements",
        checkedOn: CHECKED,
        quote: "Minimum acceptable dimensions are 600 x 600 pixels. Maximum acceptable dimensions are 1200 x 1200 pixels.",
      },
    ],
    keywords: ["us visa", "ds-160", "ds160", "american visa", "আমেরিকান ভিসা", "usa"],
  },
  {
    slug: "indian-visa-photo",
    category: "visa",
    popular: true,
    name: { bn: "ইন্ডিয়ান ভিসা", en: "Indian visa (from Bangladesh)" },
    title: { bn: "ইন্ডিয়ান ভিসার ছবি — বর্গাকার, ১০–৩০০ KB, সাদা ব্যাকগ্রাউন্ড", en: "Indian Visa Photo from Bangladesh — square, 10–300 KB, white background" },
    h1: { bn: "ইন্ডিয়ান ভিসা আবেদনের ছবি (বাংলাদেশ)", en: "Indian visa application photo (Bangladesh)" },
    desc: {
      bn: "বাংলাদেশ থেকে ইন্ডিয়ান ভিসা আবেদনের ছবি: JPEG, ১০ থেকে ৩০০ KB, প্রস্থ ও উচ্চতা সমান, হালকা বা সাদা ব্যাকগ্রাউন্ড। ফোনেই তৈরি করুন।",
      en: "Indian visa photo for applicants in Bangladesh: JPEG, 10–300 KB, equal width and height, plain light or white background. Make it on your phone.",
    },
    photo: { width: 600, height: 600, minKB: 10, maxKB: 300, format: "jpeg", bg: "white" },
    notes: {
      bn: ["অফিসিয়াল নির্দেশনায় পিক্সেল সংখ্যা নেই, শুধু বর্গাকার হতে হবে; আমরা ৬০০×৬০০ ব্যবহার করি।", "মাথার মাপ ২৫–৩৫ মিমি (মুখ ছবির মাঝখানে, স্পষ্ট)।"],
      en: ["The official rule gives no pixel numbers, only that it must be square; we use 600×600.", "Head size 25–35 mm (face centred and clear)."],
    },
    sources: [
      {
        url: "https://indianvisa-bangladesh.nic.in/visa/",
        label: "Indian Visa Application Center Bangladesh — Photo requirements",
        checkedOn: CHECKED,
        quote: "Format – JPEG… Minimum 10 KB Maximum 300 KB… The height and width of the Photo must be equal… Background should be plain light colored or white background.",
      },
    ],
    keywords: ["indian visa", "ইন্ডিয়ান ভিসা", "ভারতীয় ভিসা", "ivac", "india", "ভারত"],
  },
  {
    slug: "uk-visa-photo",
    category: "visa",
    name: { bn: "ইউকে ভিসা", en: "UK visa" },
    title: { bn: "ইউকে ভিসার ডিজিটাল ছবি — ৬০০×৭৫০ পিক্সেল, ৫০ KB+", en: "UK Visa Digital Photo — 600×750 px, 50 KB+" },
    h1: { bn: "ইউকে ভিসা আবেদনের ডিজিটাল ছবি", en: "UK visa application digital photo" },
    desc: {
      bn: "UK ভিসার ডিজিটাল ছবি: কমপক্ষে ৬০০×৭৫০ পিক্সেল, ৫০ KB থেকে ৬ MB, JPG, রঙিন, হালকা একরঙা ব্যাকগ্রাউন্ড।",
      en: "UK visa digital photo: at least 600×750 px, 50 KB to 6 MB, JPG, colour, plain light background.",
    },
    photo: { width: 600, height: 750, minKB: 50, maxKB: 6000, format: "jpeg", bg: "white-offwhite", color: true },
    sources: [
      {
        url: "https://www.gov.uk/guidance/how-to-take-a-photo-for-a-visa-application-or-permission",
        label: "GOV.UK — How to take a photo for a visa application (12 Feb 2026)",
        checkedOn: CHECKED,
      },
    ],
    keywords: ["uk visa", "ইউকে ভিসা", "london", "britain", "student visa"],
  },
  {
    slug: "canada-visa-photo",
    category: "visa",
    name: { bn: "কানাডা ভিসা (অনলাইন)", en: "Canada visa (online)" },
    title: { bn: "কানাডা অনলাইন আবেদনের ছবি — ৪২০×৫৪০+, ৬০–২৪০ KB", en: "Canada Online Application Photo — 420×540+, 60–240 KB" },
    h1: { bn: "কানাডা (IRCC) অনলাইন আবেদনের ডিজিটাল ছবি", en: "Canada (IRCC) online application digital photo" },
    desc: {
      bn: "কানাডা IRCC অনলাইন আবেদনের ছবি: কমপক্ষে ৪২০×৫৪০ পিক্সেল, JPEG, ৬০ KB-এর কম নয়, আদর্শ ২৪০ KB।",
      en: "Canada IRCC online application photo: at least 420×540 px, JPEG, not less than 60 KB, ideally 240 KB.",
    },
    photo: { width: 840, height: 1080, minKB: 60, maxKB: 240, format: "jpeg", color: true },
    notes: {
      bn: ["কমপক্ষে ৪২০×৫৪০ লাগে; ফাইল ৬০ KB-এর উপরে রাখতে আমরা দ্বিগুণ রেজোলিউশন (৮৪০×১০৮০) দিই।", "নিয়মটি IRCC-এর IEC ওয়ার্ক পারমিট পেজে লেখা; অন্য আবেদনে ভিন্ন হতে পারে।"],
      en: ["Minimum is 420×540; we output double (840×1080) to keep the file above 60 KB.", "Stated on IRCC's IEC work-permit page; other application types may differ."],
    },
    sources: [
      {
        url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/iec/apply-work-permit.html",
        label: "IRCC — IEC: apply for a work permit (modified 2026-12-01)",
        checkedOn: CHECKED,
        quote: "ideally 240 kB… but not less than 60 kB",
      },
    ],
    keywords: ["canada", "কানাডা", "ircc", "visa", "study permit"],
  },

  {
    slug: "china-visa-photo",
    category: "visa",
    name: { bn: "চীনের ভিসা", en: "China visa" },
    title: { bn: "চীনের ভিসার ছবি (ঢাকা) — ৩৫৪×৪৭২, ৪০–১২০ KB", en: "China Visa Photo (Dhaka) — 354×472, 40–120 KB" },
    h1: { bn: "চীনের ভিসা অনলাইন আবেদনের ছবি", en: "China visa online application photo" },
    desc: {
      bn: "ঢাকার চায়নিজ ভিসা সেন্টারের অনলাইন ফর্মের ছবি: সর্বোচ্চ ৩৫৪×৪৭২ পিক্সেল, ৪০–১২০ KB, JPEG, সাদা ব্যাকগ্রাউন্ড।",
      en: "Chinese Visa Application Service Center (Dhaka) online form photo: up to 354×472 px, 40–120 KB, JPEG, white background.",
    },
    photo: { width: 354, height: 472, minKB: 40, maxKB: 120, format: "jpeg", bg: "white" },
    notes: { bn: ["৬ মাসের মধ্যে তোলা ছবি।"], en: ["Photo taken within the last 6 months."] },
    sources: [{ url: "https://bio.visaforchina.cn/DAC4_EN/qianzhengyewu/jichuzhishi/changjianwenti", label: "Chinese Visa Application Service Center Dhaka — FAQ", checkedOn: CHECKED }],
    keywords: ["china", "চীন", "chinese visa", "cova"],
  },
  {
    slug: "saudi-visa-photo",
    category: "visa",
    name: { bn: "সৌদি ভিজিট ই-ভিসা", en: "Saudi visit eVisa" },
    title: { bn: "সৌদি ই-ভিসার ছবি — ২০০×২০০, ৫–১০০ KB, সাদা ব্যাকগ্রাউন্ড", en: "Saudi eVisa Photo — 200×200, 5–100 KB, white background" },
    h1: { bn: "সৌদি আরব ভিজিট ই-ভিসার ছবি", en: "Saudi Arabia visit eVisa photo" },
    desc: {
      bn: "সৌদি ভিজিট ই-ভিসার ছবি: ২০০×২০০ পিক্সেল, ৫–১০০ KB, সাদা ব্যাকগ্রাউন্ড, মুখ ছবির ৭০–৮০%।",
      en: "Saudi visit eVisa photo: 200×200 px, 5–100 KB, white background, face 70–80% of the photo.",
    },
    photo: { width: 200, height: 200, minKB: 5, maxKB: 100, format: "jpeg", bg: "white" },
    notes: { bn: ["মুখ ছবির ৭০–৮০% জুড়ে থাকবে — জুম বাড়িয়ে নিন।"], en: ["The face should fill 70–80% of the photo — zoom in."] },
    sources: [{ url: "https://visa.visitsaudi.com/Home/PhotoSpecifications", label: "Visit Saudi eVisa — photo specifications", checkedOn: CHECKED }],
    keywords: ["saudi", "সৌদি", "evisa", "umrah", "ওমরাহ"],
  },
  {
    slug: "singapore-ica-photo",
    category: "visa",
    name: { bn: "সিঙ্গাপুর (ICA)", en: "Singapore (ICA)" },
    title: { bn: "সিঙ্গাপুর ICA ছবি — হুবহু ৪০০×৫১৪ পিক্সেল", en: "Singapore ICA Photo — exactly 400×514 px" },
    h1: { bn: "সিঙ্গাপুর ICA ই-সার্ভিসের ছবি", en: "Singapore ICA e-Services photo" },
    desc: {
      bn: "সিঙ্গাপুর ICA ই-সার্ভিসের ডিজিটাল ছবি: হুবহু ৪০০×৫১৪ পিক্সেল, JPG/PNG। ফোনেই ঠিক মাপে করুন।",
      en: "Singapore ICA e-Services digital photo: exactly 400×514 px, JPG/PNG. Get the exact size on your phone.",
    },
    photo: { width: 400, height: 514, maxKB: 8000, format: "jpeg", exact: true },
    notes: { bn: ["এটি ICA-র সাধারণ ছবি নির্দেশিকা, নির্দিষ্টভাবে ভিসার জন্য নয়।"], en: ["This is ICA's general photo guideline, not visa-specific."] },
    sources: [{ url: "https://ica.gov.sg/photo-guidelines", label: "ICA Singapore — photo guidelines", checkedOn: CHECKED }],
    keywords: ["singapore", "সিঙ্গাপুর", "ica", "visa"],
  },

  // ───────────── Passport & NID (info pages: no upload) ─────────────
  {
    slug: "e-passport-photo",
    category: "id",
    infoOnly: true,
    name: { bn: "ই-পাসপোর্ট ছবি", en: "e-Passport photo" },
    title: {
      bn: "ই-পাসপোর্টে কি ছবি আপলোড লাগে? — সঠিক তথ্য",
      en: "Does the Bangladesh e-Passport need a photo upload? — the facts",
    },
    h1: { bn: "ই-পাসপোর্টের ছবি: আপলোড লাগে না", en: "e-Passport photo: no upload needed" },
    desc: {
      bn: "বাংলাদেশ ই-পাসপোর্টের ছবি পাসপোর্ট অফিসে ডিজিটাল ক্যামেরায় তোলা হয়। অনলাইনে ছবি আপলোড করতে হয় না। শিশুদের জন্য প্রিন্ট ছবির নিয়ম দেখুন।",
      en: "The Bangladesh e-Passport photo is taken at the passport office with a digital camera; you don't upload one online. See the printed-photo rule for young children.",
    },
    notes: {
      bn: [
        "ছবি পাসপোর্ট অফিসে এনরোলমেন্টের সময় তোলা হয় — অনলাইন ফর্মে ছবি আপলোডের দরকার নেই।",
        "ছোট শিশুদের (ঘোষণা অনুযায়ী ৬ বছরের কম) জন্য 3R সাইজের প্রিন্ট ছবি লাগে। ১৫ বছরের কম আবেদনকারীর ক্ষেত্রে বাবা-মায়ের ছবিও লাগে — বিস্তারিত অফিসিয়াল FAQ দেখুন।",
        "প্রিন্টের জন্য ছবি সাজাতে আমাদের 'ছবি প্রিন্ট শিট' টুল ব্যবহার করতে পারেন।",
      ],
      en: [
        "Your face image is taken at the passport office during enrolment — there's no photo upload in the online form.",
        "Young children (under 6 per the Bangla FAQ; the English page says 5) need a printed 3R photo. Applicants under 15 also need parents' photos — check the official FAQ.",
        "Use our Photo print sheet tool to lay out prints.",
      ],
    },
    sources: [
      {
        url: "https://www.epassport.gov.bd/landing/faqs/4",
        label: "Bangladesh e-Passport FAQ (updated 24 May 2025)",
        checkedOn: CHECKED,
        quote: "The face image for the new passport is taken during the enrolment at the passport office with a digital camera.",
      },
    ],
    keywords: ["passport", "পাসপোর্ট", "e-passport", "ই-পাসপোর্ট", "3r"],
  },
  {
    slug: "nid-photo",
    category: "id",
    infoOnly: true,
    name: { bn: "এনআইডি ছবি সংশোধন", en: "NID photo change" },
    title: {
      bn: "এনআইডি কার্ডের ছবি পরিবর্তন — অনলাইনে আপলোড হয় না",
      en: "NID card photo change — not done by online upload",
    },
    h1: { bn: "এনআইডির ছবি পরিবর্তন: সশরীরে যেতে হয়", en: "NID photo change: done in person" },
    desc: {
      bn: "জাতীয় পরিচয়পত্রের ছবি বা স্বাক্ষর পরিবর্তনে অনলাইনে ছবি আপলোড হয় না; সশরীরে উপস্থিত হয়ে আবেদন করতে হয়। অফিসিয়াল সূত্রসহ তথ্য।",
      en: "Bangladesh NID photo or signature changes are not done by uploading a photo; you apply in person. Facts with the official source.",
    },
    notes: {
      bn: ["নতুন নিবন্ধন ও ছবি পরিবর্তন—দুটোই সশরীরে বায়োমেট্রিক্সসহ হয়।", "অনলাইনে সংশোধনের অন্যান্য কাজে কাগজপত্র স্ক্যান লাগলে আমাদের 'ছবি থেকে PDF' ও 'ডকুমেন্ট স্ক্যানার' টুল কাজে লাগবে।"],
      en: ["New registration and photo changes are both done in person with biometrics.", "If other NID corrections need scanned documents, use our Image to PDF and Document scanner tools."],
    },
    sources: [
      {
        url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-general",
        label: "NID Wing FAQ (services.nidw.gov.bd)",
        checkedOn: CHECKED,
        quote: "নিজে সরাসরি উপস্থিত হয়ে জাতীয় পরিচয় নিবন্ধন অনুবিভাগে আবেদন করতে হবে।",
      },
    ],
    keywords: ["nid", "এনআইডি", "জাতীয় পরিচয়পত্র", "national id", "voter"],
  },
];

export function getPreset(slug: string): Preset | undefined {
  return PRESETS.find((p) => p.slug === slug);
}
