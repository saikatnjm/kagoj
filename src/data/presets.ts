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
  /** Source gives the size in millimetres; px = mm at this DPI, and the DPI is written into the JPEG. */
  mm?: { w: number; h: number; dpi: number };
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
    photo: { ...TELETALK_PHOTO, bg: "white" },
    signature: TELETALK_SIG,
    notes: {
      bn: ["এনটিআরসিএর সার্কুলারে ছবি সাদা ব্যাকগ্রাউন্ডে হতে হবে, এবং আপলোডের পর ছবি আর বদলানো যায় না — 'সাদা ব্যাকগ্রাউন্ড (AI)' চালু করুন।"],
      en: ["NTRCA circulars require a white background, and the photo can't be changed after upload — turn on 'White background (AI)'."],
    },
    sources: [
      TELETALK_HELP,
      {
        url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-ntrca/2026/10/f00c869c-e33a-4ed7-9152-77f95492d6a7.pdf",
        label: "NTRCA 8th recruitment exam 2026 circular (25 Mar 2026)",
        checkedOn: CHECKED,
        quote: "Online আবেদনপত্রে প্রার্থী নিজ স্বাক্ষর (দৈর্ঘ্য ৩০০ × প্রস্থ ৮০) pixel ও সদ্য তোলা স্পষ্ট রঙিন ছবি (সাদা ব্যাকগ্রাউন্ড) (দৈর্ঘ্য ৩০০ × প্রস্থ ৩০০) pixel স্ক্যান করে নির্ধারিত স্থানে সন্নিবেশ (Upload) করবেন।",
      },
    ],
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
    photo: { width: 600, height: 600, format: "jpeg", bg: "white", maxKB: 80 },
    signature: { width: 300, height: 80, format: "jpeg", bg: "white", maxKB: 60 },
    notes: {
      bn: [
        "সার্কুলার: ছবি ও স্বাক্ষরের ব্যাকগ্রাউন্ড অবশ্যই সাদা। পোর্টালের নির্দেশিকা: ছবি ৮০ KB-এর বেশি নয়, পছন্দের মাপ ৬০০×৬০০ পিক্সেল (নির্দেশিকাটি তারিখবিহীন ও পুরোনো)।",
        "স্বাক্ষরের কোনো মাপ প্রকাশিত নেই — আমরা প্রচলিত ৩০০×৮০, ৬০ KB দিই।",
      ],
      en: [
        "Circular: photo and signature backgrounds must be white. Portal guide: photo at most 80 KB, preferred 600×600 px (the guide is undated and older).",
        "No signature size is published — we use the common 300×80, 60 KB.",
      ],
    },
    sources: [
      {
        url: "https://erecruitment.bb.org.bd/career/20261126_bb_90_1795696310.pdf",
        label: "Bangladesh Bank Assistant Director circular, 26 Nov 2026",
        checkedOn: CHECKED,
        quote: "স্বাক্ষর এবং ছবির ব্যাকগ্রাউন্ড অবশ্যই সাদা হতে হবে।",
      },
      {
        url: "https://erecruitment.bb.org.bd/onlineapp/appguidemoti.pdf",
        label: "Bangladesh Bank eRecruitment application guide (undated)",
        checkedOn: CHECKED,
        quote: "Photo size should not exceed 80 Kilobyte. Preferred dimension is 600x600 pixels.",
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
  {
    slug: "army-sainik-photo",
    category: "govt-job",
    popular: true,
    name: { bn: "সেনাবাহিনী সৈনিক নিয়োগ", en: "Army soldier (sainik) recruitment" },
    title: {
      bn: "সেনাবাহিনী সৈনিক নিয়োগ আবেদনের ছবি — ৩০০×৩০০ পিক্সেল, ১০০ KB",
      en: "Bangladesh Army Sainik Application Photo — 300×300 px, 100 KB",
    },
    h1: { bn: "সেনাবাহিনী সৈনিক নিয়োগ আবেদনের ছবি", en: "Bangladesh Army soldier application photo" },
    desc: {
      bn: "sainik.teletalk.com.bd-তে আবেদনের রঙিন ছবি ৩০০×৩০০ পিক্সেল, সর্বোচ্চ ১০০ KB — ফোনেই ঠিক মাপে তৈরি করুন, ফ্রি।",
      en: "Colour photo 300×300 px, max 100 KB, for the sainik.teletalk.com.bd application — make it on your phone, free.",
    },
    photo: { ...TELETALK_PHOTO },
    notes: {
      bn: ["সার্কুলারে শুধু ৩০০×৩০০ পিক্সেল, রঙিন, সর্বোচ্চ ১০০ KB বলা আছে; ফাইল ফরম্যাট লেখা নেই — আমরা JPG দিই, যা টেলিটকের সব ফর্মে চলে।", "স্বাক্ষর আপলোডের কথা সার্কুলারে নেই।"],
      en: ["The circular only says 300×300 px, colour, max 100 KB; no file format is given — we output JPG, which every Teletalk form accepts.", "The circular asks for no signature upload."],
    },
    sources: [
      {
        url: "https://www.army.mil.bd/UserFile/LatestJobCirculation/job-circular-for-soldier-recuritment.pdf",
        label: "Bangladesh Army — soldier recruitment circular 2027 (army.mil.bd, 25 Nov 2026)",
        checkedOn: "2026-12-11",
        quote: "আবেদনের ক্ষেত্রে প্রার্থীর ৩০০x৩০০ (দৈর্ঘ্য ও প্রস্থ) pixel এর রঙিন ছবি আপলোড করতে হবে। ফাইল সাইজ সর্বোচ্চ ১০০ কেবি (kb) এর মধ্যে হবে।",
      },
    ],
    keywords: ["army", "সেনাবাহিনী", "sainik", "সৈনিক", "army job circular", "সেনাবাহিনী নিয়োগ", "army circular 2026", "300x300"],
  },

  // ───────────── Admission ─────────────
  {
    slug: "du-admission-photo",
    category: "admission",
    popular: true,
    name: { bn: "ঢাকা বিশ্ববিদ্যালয় ভর্তি", en: "Dhaka University admission" },
    title: {
      bn: "ঢাবি ভর্তি আবেদনের ছবি — ৪৫০×৬০০ পিক্সেল, ৩০–২০০ KB, সাদা ব্যাকগ্রাউন্ড",
      en: "Dhaka University Admission Photo — 450×600 px, 30–200 KB, white background",
    },
    h1: { bn: "ঢাকা বিশ্ববিদ্যালয় ভর্তি আবেদনের ছবি", en: "Dhaka University admission photo" },
    desc: {
      bn: "ঢাবি স্নাতক ভর্তি আবেদনের ছবি: পোর্টাল ও আবেদন নির্দেশিকা দুটোর নিয়ম মেনে ৪৫০×৬০০ পিক্সেল, ৩০–২০০ KB, JPG, সাদা ব্যাকগ্রাউন্ড। ফোনেই তৈরি করুন।",
      en: "DU undergraduate admission photo meeting both the portal and the guideline: 450×600 px, 30–200 KB, JPG, plain white background. Make it on your phone.",
    },
    photo: { width: 450, height: 600, minKB: 30, maxKB: 200, format: "jpeg", bg: "white" },
    notes: {
      bn: [
        "দুই অফিসিয়াল নিয়ম: পোর্টাল বলে কমপক্ষে ৪৫০×৫৫০ পিক্সেল ও ২০ KB; আবেদন নির্দেশিকা বলে উচ্চতা ৫৪০–৭২০, প্রস্থ ৩৬০–৫৪০ পিক্সেল, ৩০–২০০ KB। ৪৫০×৬০০ পিক্সেল ও ৩০–২০০ KB দুটোই মানে — এই মাপ আমাদের হিসাব, ঢাবির লেখা কোনো একক সংখ্যা নয়।",
        "আনুষ্ঠানিক (formal) পাসপোর্ট সাইজ ছবি, ব্যাকগ্রাউন্ড অবশ্যই সাদা — 'সাদা ব্যাকগ্রাউন্ড (AI)' চালু করুন।",
        "পরীক্ষার পর ছবি কোনোভাবেই বদলানো যায় না — এই ছবিই আইডি কার্ড ও ব্যাংক হিসাবে যায়।",
      ],
      en: [
        "Two official rules: the portal says at least 450×550 px and 20 KB; the guideline says height 540–720, width 360–540 px, 30–200 KB. 450×600 px at 30–200 KB meets both — this size is our calculation, not a single number DU states.",
        "A formal passport-size photo on a plain white background — turn on 'White background (AI)'.",
        "The photo can never be changed after the exam — it is reused for your ID card and bank account.",
      ],
    },
    sources: [
      {
        url: "https://admission.eis.du.ac.bd/en/",
        label: "University of Dhaka admission portal (2026-27)",
        checkedOn: CHECKED,
        quote: "Width minimum 450 px Height minimum 550 px Size minimum 20 KB Type: .jpg or .jpeg Background : Plain White",
      },
      {
        url: "https://admission.eis.du.ac.bd/en/",
        label: "DU 2026-27 application guideline (CAO_100002.pdf, Notices → Common)",
        checkedOn: CHECKED,
        quote: "ছবিটির লম্বায় (৫৪০ থেকে ৭২০ পিক্সেল) ও প্রস্থ (৩৬০ থেকে ৫৪০ পিক্সেল ) এর মধ্যে হতে হবে, ফাইলের ধরণ .jpg অথবা .jpeg হতে হবে, সাইজ ৩০ থেকে ২০০ KB এর মধ্যে।",
      },
    ],
    keywords: ["du", "ঢাবি", "dhaka university", "ঢাকা বিশ্ববিদ্যালয়", "admission", "ভর্তি", "450x550", "450x600"],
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
    slug: "jnu-admission-photo-signature",
    popular: true,
    bn: "জগন্নাথ বিশ্ববিদ্যালয়",
    en: "Jagannath University",
    photo: { width: 300, height: 300, format: "jpeg" },
    notes: {
      bn: [
        "ছবির মাপ ৩০০×৩০০ পিক্সেল লেখা আছে, কিন্তু KB সীমা, ফাইলের ধরন বা ব্যাকগ্রাউন্ডের রং বলা নেই।",
        "আপলোড করা ছবি এইচএসসি প্রবেশপত্র বা রেজিস্ট্রেশন কার্ডের ছবির সাথে আর ক্যামেরায় তোলা লাইভ ছবির সাথে স্বয়ংক্রিয়ভাবে মিলিয়ে দেখা হয়, তাই নিজের সদ্য তোলা স্পষ্ট ছবি দিন। ছবিতে শুধু একজনের মুখ থাকবে।",
        "স্বাক্ষর হালকা রঙের (সাদা) কাগজে কালো বা নীল কালিতে করতে হবে। স্বাক্ষরের পিক্সেল বা KB মাপ বলা নেই।",
      ],
      en: [
        "The photo must be 300×300 px. No KB limit, file type or background colour is stated.",
        "The uploaded photo is matched automatically against the HSC admit/registration card photo and a live camera photo. Use a recent, clear photo of yourself showing one face only.",
        "Sign in black or blue ink on light (white) paper. No pixel or KB size is stated for the signature.",
      ],
    },
    source: {
      url: "https://jnuadmission.com/notices/32/pdf",
      label: "Jagannath University: applicant photo & signature upload guide (2026-27, 24 Nov 2026)",
      checkedOn: "2026-12-14",
      quote: "আবেদনকারীর সদ্য তোলা ছবি (৩০০ × ৩০০ পিক্সেল)।",
    },
    keywords: ["jnu", "jnu admission", "জবি", "জগন্নাথ", "jagannath", "jnuadmission"],
  }),
  admission({
    slug: "ku-admission-photo-signature",
    bn: "খুলনা বিশ্ববিদ্যালয়",
    en: "Khulna University",
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg", exact: true },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: {
      bn: [
        "ছবি ঠিক ৩০০×৩০০ পিক্সেল আর ১০০ KB-এর কম; স্বাক্ষর ৩০০×৮০ পিক্সেল আর ৬০ KB-এর কম।",
        "পোর্টাল JPG/PNG নেয়। ব্যাকগ্রাউন্ডের রং নিয়ে আলাদা কিছু বলা নেই।",
        "এটা খুলনা বিশ্ববিদ্যালয় (খুবি) — কুয়েট আলাদা, তার মাপও আলাদা।",
      ],
      en: [
        "Photo exactly 300×300 px and under 100 KB; signature 300×80 px and under 60 KB.",
        "The portal accepts JPG/PNG. No background colour is stated.",
        "This is Khulna University (KU) — KUET is a different university with its own sizes.",
      ],
    },
    source: { url: "https://admission.ku.ac.bd/", label: "Khulna University admission portal — FAQ (2026-27)", checkedOn: "2026-12-14", quote: "ছবি ঠিক ৩০০×৩০০ পিক্সেল এবং ১০০ কেবির কম হতে হবে। স্বাক্ষর ৩০০×৮০ পিক্সেল এবং ৬০ কেবির কম হতে হবে।" },
    keywords: ["ku", "খুবি", "khulna university", "খুলনা বিশ্ববিদ্যালয়", "ku admission", "300x300", "300x80"],
  }),
  admission({
    slug: "sust-admission-photo",
    bn: "শাবিপ্রবি (SUST)",
    en: "SUST",
    photo: { width: 300, height: 400, maxKB: 100, format: "jpeg" },
    notes: { bn: ["মাপ ২০২৫-২৬ প্রসপেক্টাস থেকে; ২০২৬-২৭ পোর্টালে ছবির মাপ এখনো লেখা নেই, আবেদনের সময় মিলিয়ে নিন। স্বাক্ষরের উল্লেখ নেই।"], en: ["Size from the 2025-26 prospectus; the 2026-27 portal doesn't state a photo size yet, so check it when you apply. No signature mentioned."] },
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


  admission({
    slug: "kuet-admission-photo-signature",
    bn: "কুয়েট",
    en: "KUET",
    photo: { width: 300, height: 300, maxKB: 200, format: "jpeg", color: true },
    signature: { width: 300, height: 80, maxKB: 100, format: "jpeg" },
    notes: { bn: ["সূত্রে মাপ “আনুমানিক” ৩০০×৩০০ ও ৩০০×৮০ পিক্সেল; ঠিক এই মাপে বানানো নিরাপদ।", "রঙিন ছবি; ছবিতে কোনো লেখা থাকবে না। JPG বা PNG।"], en: ["The source says “approximately” 300×300 and 300×80 px; making exactly these sizes is safe.", "Colour photo; no text on the photo. JPG or PNG."] },
    source: { url: "https://admission.kuet.ac.bd/notices/2.Prospectus-Ban.pdf", label: "KUET UG admission prospectus 2026-27 (p4)", checkedOn: CHECKED, quote: "রঙিন ছবি (আনুমানিক 300 × 300 Pixel ও সর্বোচ্চ 200 KB সাইজের) এবং স্বাক্ষর (আনুমানিক 300 × 80 Pixel ও সর্বোচ্চ 100 KB সাইজের)" },
    keywords: ["kuet", "কুয়েট", "khulna", "খুলনা প্রকৌশল"],
  }),
  admission({
    slug: "butex-admission-photo-signature",
    bn: "বুটেক্স (টেক্সটাইল বিশ্ববিদ্যালয়)",
    en: "BUTEX (Textile University)",
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg", color: true },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: { bn: ["সাদা-কালো ছবি গ্রহণযোগ্য নয়।", "পরীক্ষার ফি দেওয়ার পর but.teletalk.com.bd-তে ছবি আপলোড হয়।"], en: ["Black-and-white photos are not accepted.", "Photos are uploaded on but.teletalk.com.bd after paying the exam fee."] },
    source: { url: "https://www.butex.edu.bd/wp-content/uploads/2026/11/20261119_%E0%A6%AD%E0%A6%B0%E0%A7%8D%E0%A6%A4%E0%A6%BF-%E0%A6%AC%E0%A6%BF%E0%A6%9C%E0%A7%8D%E0%A6%9E%E0%A6%AA%E0%A7%8D%E0%A6%A4%E0%A6%BF.pdf", label: "BUTEX admission circular, 19 Nov 2026 (p3)", checkedOn: CHECKED, quote: "আবেদনকারীর ছবি (দৈর্ঘ্য × প্রস্থ) 300 × 300 pixel এবং ফাইল সাইজ সর্বোচ্চ 100 KB হতে হবে। সাদা কালো ছবি গ্রহণযোগ্য নয়।" },
    keywords: ["butex", "বুটেক্স", "textile", "টেক্সটাইল"],
  }),
  admission({
    slug: "afmc-admission-photo-signature",
    bn: "আর্মড ফোর্সেস মেডিকেল কলেজ (AFMC)",
    en: "Armed Forces Medical College (AFMC)",
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg" },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: { bn: ["সাম্প্রতিক ছবি, jpg/jpeg; সাইজ ১০০ KB-এর কম (স্বাক্ষর ৬০ KB-এর কম)।"], en: ["Recent photo, jpg/jpeg; under 100 KB (signature under 60 KB)."] },
    source: { url: "https://afmc.edu.bd/upload/FileUpload/1796546139.pdf", label: "Prospectus of AFMC-29 (Session 2026-2027)", checkedOn: CHECKED, quote: "(a) Photo: Recent (size: 300/300 Pixel & less than 100 kb in jpg/jpeg format). (b) Signature: Recent (size: 300/80 Pixel & less than 60 kb …" },
    keywords: ["afmc", "armed forces medical", "আর্মড ফোর্সেস", "এএফএমসি"],
  }),
  admission({
    slug: "bou-admission-photo-signature",
    bn: "বাংলাদেশ উন্মুক্ত বিশ্ববিদ্যালয় (BOU)",
    en: "Bangladesh Open University (BOU)",
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg" },
    signature: { width: 300, height: 100, maxKB: 100, format: "jpeg" },
    notes: { bn: ["স্বাক্ষর ৩০০×১০০ পিক্সেল (অন্য ফর্মের মতো ৩০০×৮০ নয়)।", "শুধু JPG।"], en: ["The signature is 300×100 px (not 300×80 like most forms).", "JPG only."] },
    source: { url: "https://osapsnew.bou.ac.bd/applicant/registrationForm/850", label: "BOU online admission form (2026-27 intakes)", checkedOn: CHECKED, quote: "Must be in JPG format / Must be 300x300 pixel / Size not more than 100 KB … Must be 300x100 pixel / Size not more than 100 KB" },
    keywords: ["bou", "open university", "উন্মুক্ত বিশ্ববিদ্যালয়", "বাউবি"],
  }),
  admission({
    slug: "iau-fazil-honours-photo-signature",
    bn: "ইসলামি আরবি বিশ্ববিদ্যালয় ফাজিল (অনার্স)",
    en: "Islamic Arabic University Fazil (Hons)",
    photo: { width: 300, height: 300, maxKB: 100, format: "jpeg", color: true },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: { bn: ["২০২৫-২৬ সেশনের নির্দেশিকা অনুযায়ী; নতুন নির্দেশিকা এলে মিলিয়ে নিন।"], en: ["Per the 2025-26 guideline; check again when the new one is published."] },
    source: { url: "http://iau.edu.bd/wp-content/uploads/2026/01/admhon.pdf", label: "IAU Fazil (Hons) admission guideline, 28 Dec 2025 (p7)", checkedOn: CHECKED, quote: "ছবির মাপ ৩০০*৩০০ Pixels, Image Type- jpg এবং maximum file size-100kb হতে হবে।" },
    keywords: ["iau", "islamic arabic", "ইসলামি আরবি", "fazil", "ফাজিল", "মাদ্রাসা"],
  }),
  admission({
    slug: "bmu-maritime-admission-photo-signature",
    bn: "বাংলাদেশ মেরিটাইম ইউনিভার্সিটি",
    en: "Bangladesh Maritime University",
    photo: { width: 300, height: 380, maxKB: 100, format: "jpeg" },
    signature: { width: 300, height: 80, maxKB: 100, format: "jpeg" },
    notes: { bn: ["ছবি বর্গাকার নয় — ৩০০×৩৮০ পিক্সেল। JPG/PNG।", "স্বাক্ষর ৩০০×৮০ (অথবা ৩০০×১২০)। মাপগুলো অফিসিয়াল ম্যানুয়ালের স্ক্রিনশট থেকে।"], en: ["The photo is not square — 300×380 px. JPG/PNG.", "Signature 300×80 (or 300×120). Read from a screenshot in the official manual."] },
    source: { url: "https://applyonline.bmu.edu.bd/ApplicationDocs/howtoapply.pdf", label: "BMU online application manual (p11)", checkedOn: CHECKED, quote: "Format: JPG/PNG | Max Size: 100KB | Dimensions: 300 x 380 pixels" },
    keywords: ["bmu", "maritime", "মেরিটাইম"],
  }),
  {
    slug: "marine-cadet-admission-signature",
    category: "admission",
    name: { bn: "মেরিন ক্যাডেট ভর্তি (স্বাক্ষর)", en: "Marine cadet admission (signature)" },
    title: { bn: "মেরিন ক্যাডেট ভর্তি আবেদনের স্বাক্ষর — ৩০০×৮০ পিক্সেল, ৬০ KB", en: "Marine Cadet Admission Signature — 300×80 px, 60 KB" },
    h1: { bn: "মেরিন একাডেমি ক্যাডেট ভর্তির স্বাক্ষর", en: "Marine Academy cadet admission signature" },
    desc: {
      bn: "বাংলাদেশ মেরিন একাডেমি ক্যাডেট (নটিক্যাল/ইঞ্জিনিয়ারিং) ভর্তির স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB। ছবি আপলোড নয় — অ্যাপে লাইভ তোলা হয়।",
      en: "Bangladesh Marine Academy cadet (nautical/engineering) admission signature: 300×80 px, max 60 KB. No photo upload — it's taken live in the app.",
    },
    signature: { width: 300, height: 80, maxKB: 60, format: "jpeg" },
    notes: { bn: ["ছবি “Cadet FaceID” মোবাইল অ্যাপে লাইভ তোলা হয়, ফাইল আপলোড নয়।"], en: ["The photo is captured live in the “Cadet FaceID” mobile app, not uploaded."] },
    sources: [{ url: "https://doscadet.solutionart.net/media/circular/application-guideline.pdf", label: "Marine cadet application guideline (linked from macademy.gov.bd)", checkedOn: CHECKED, quote: "Upload a clear signature photo with dimensions 300×80 pixels and a maximum size of 60 KB." }],
    keywords: ["marine cadet", "মেরিন ক্যাডেট", "marine academy", "মেরিন একাডেমি"],
  },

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

  {
    slug: "japan-visa-photo",
    category: "visa",
    name: { bn: "জাপান ভিসা", en: "Japan visa" },
    title: { bn: "জাপান ভিসার ছবি — ৪৫×৩৫ মিমি (৩০০ DPI)", en: "Japan Visa Photo — 45×35 mm (300 DPI)" },
    h1: { bn: "জাপান ভিসার ছবি", en: "Japan visa photo" },
    desc: { bn: "জাপান ভিসার আবেদনের ছবি ৪৫×৩৫ মিমি, সাদা বা এক রঙের ব্যাকগ্রাউন্ড — প্রিন্টের জন্য ঠিক মাপে তৈরি করুন, ফ্রি।", en: "Japan visa photo 45×35 mm on a white or single-colour background — make it print-ready, free." },
    photo: { width: 413, height: 531, format: "jpeg", mm: { w: 35, h: 45, dpi: 300 }, bg: "white" },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09e7\u09e9\u00d7\u09eb\u09e9\u09e7 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "\u09b8\u09be\u09a6\u09be \u09ac\u09be \u098f\u0995 \u09b0\u0999\u09c7\u09b0 \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u099b\u09be\u09af\u09bc\u09be \u099b\u09be\u09a1\u09bc\u09be; \u09ae\u09be\u09a5\u09be \u09e9\u09ea\u00b1\u09e8 \u09ae\u09bf\u09ae\u09bf; \u09ec \u09ae\u09be\u09b8\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09a4\u09cb\u09b2\u09be\u0964 \u099b\u09ac\u09bf \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09c7 \u09ab\u09b0\u09cd\u09ae\u09c7 \u09b2\u09be\u0997\u09be\u09a4\u09c7 \u09b9\u09af\u09bc\u0964"], en: ["The source gives millimetres (35\u00d745 mm). We make 413\u00d7531 px at 300 DPI and write the DPI into the file, so it prints at exactly 35\u00d745 mm.", "White or single-colour background without shadows; head 34\u00b12 mm; taken within 6 months. The photo is printed and glued to the form."] },
    sources: [{ url: "https://www.mofa.go.jp/files/000124525.pdf", label: "MOFA Japan visa application form (photo box)", checkedOn: CHECKED, quote: '45mm ×35mm or 2in x 1.4in' }],
    keywords: ["japan", "\u099c\u09be\u09aa\u09be\u09a8", "japan visa", "\u099c\u09be\u09aa\u09be\u09a8 \u09ad\u09bf\u09b8\u09be"],
  },
  {
    slug: "korea-visa-photo",
    category: "visa",
    name: { bn: "দক্ষিণ কোরিয়া ভিসা", en: "South Korea visa" },
    title: { bn: "দক্ষিণ কোরিয়া ভিসার ছবি — ৩.৫×৪.৫ সেমি", en: "South Korea Visa Photo — 3.5×4.5 cm" },
    h1: { bn: "দক্ষিণ কোরিয়া ভিসার ছবি", en: "South Korea visa photo" },
    desc: { bn: "ঢাকার কোরিয়ান দূতাবাসের নিয়মে ভিসার ছবি ৩.৫×৪.৫ সেমি, প্রাকৃতিক রঙ — ঠিক মাপে তৈরি করুন।", en: "Korean embassy (Dhaka) visa photo: 3.5×4.5 cm, natural colour — make it at the right size." },
    photo: { width: 413, height: 531, format: "jpeg", mm: { w: 35, h: 45, dpi: 300 } },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09e7\u09e9\u00d7\u09eb\u09e9\u09e7 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "\u09aa\u09cd\u09b0\u09be\u0995\u09c3\u09a4\u09bf\u0995 \u09b0\u0999\u09c7\u09b0 \u099b\u09ac\u09bf\u0964"], en: ["The source gives millimetres (35\u00d745 mm). We make 413\u00d7531 px at 300 DPI and write the DPI into the file, so it prints at exactly 35\u00d745 mm.", "Natural-colour photo."] },
    sources: [{ url: "https://bgd.mofa.go.kr/bd-en/brd/m_2124/view.do?seq=760059", label: "Embassy of the Republic of Korea in Bangladesh — visa requirements", checkedOn: CHECKED, quote: 'digital photograph (in natural color, size: 3.5cm x 4.5cm)' }],
    keywords: ["korea", "\u0995\u09cb\u09b0\u09bf\u09af\u09bc\u09be", "korea visa", "\u0995\u09cb\u09b0\u09bf\u09af\u09bc\u09be \u09ad\u09bf\u09b8\u09be"],
  },
  {
    slug: "topik-photo",
    category: "visa",
    name: { bn: "টপিক (TOPIK) পরীক্ষা", en: "TOPIK exam" },
    title: { bn: "টপিক (TOPIK) পরীক্ষার ছবি — ৩.৫×৪.৫ সেমি, ২০০ KB", en: "TOPIK Exam Photo — 3.5×4.5 cm, 200 KB" },
    h1: { bn: "টপিক (TOPIK) পরীক্ষার ছবি", en: "TOPIK exam photo" },
    desc: { bn: "কোরিয়ান ভাষা পরীক্ষা TOPIK-এর ছবি: ৩.৫×৪.৫ সেমি, JPG, ২০০ KB-এর মধ্যে, সাদা ব্যাকগ্রাউন্ড।", en: "TOPIK (Korean language test) photo: 3.5×4.5 cm, JPG, within 200 KB, white background." },
    photo: { width: 413, height: 531, format: "jpeg", mm: { w: 35, h: 45, dpi: 300 }, maxKB: 200, bg: "white" },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09e7\u09e9\u00d7\u09eb\u09e9\u09e7 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "JPG/JPEG, \u09e8\u09e6\u09e6 KB-\u098f\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7, \u09b8\u09be\u09a6\u09be \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u09b8\u09be\u09ae\u09a8\u09c7 \u09a4\u09be\u0995\u09be\u09a8\u09cb, \u09ec \u09ae\u09be\u09b8\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09a4\u09cb\u09b2\u09be\u0964", "\u098f\u099f\u09bf \u09b8\u09be\u09a7\u09be\u09b0\u09a3 TOPIK-\u098f\u09b0 \u099c\u09a8\u09cd\u09af \u2014 EPS-TOPIK \u09a8\u09af\u09bc\u0964"], en: ["The source gives millimetres (35\u00d745 mm). We make 413\u00d7531 px at 300 DPI and write the DPI into the file, so it prints at exactly 35\u00d745 mm.", "JPG/JPEG within 200 KB, white background, facing forward, taken within 6 months.", "This is for the regular TOPIK \u2014 not EPS-TOPIK."] },
    sources: [{ url: "https://110.go.kr/data/counselView.do?num=A01_660243", label: "Korean government Q&A — NIIED TOPIK team (18 Dec 2024)", checkedOn: CHECKED, quote: '가로 3.5cm X 세로 4.5cm, 200kb 이내의 jpg, jpeg 파일만 등록이 가능합니다.' }],
    keywords: ["topik", "\u099f\u09aa\u09bf\u0995", "korean test", "\u0995\u09cb\u09b0\u09bf\u09af\u09bc\u09be\u09a8"],
  },
  {
    slug: "germany-visa-photo",
    category: "visa",
    name: { bn: "জার্মানি ভিসা", en: "Germany visa" },
    title: { bn: "জার্মানি ভিসার ছবি — ৩৫×৪৫ মিমি, সাদা ব্যাকগ্রাউন্ড", en: "Germany Visa Photo — 35×45 mm, white background" },
    h1: { bn: "জার্মানি ভিসার ছবি", en: "Germany visa photo" },
    desc: { bn: "ঢাকার জার্মান দূতাবাসের নিয়মে বায়োমেট্রিক ছবি ৩৫×৪৫ মিমি, সাদা ব্যাকগ্রাউন্ড, মুখ ৭০–৮০% — ঠিক মাপে তৈরি করুন।", en: "German Embassy Dhaka biometric photo: 35×45 mm, white background, face 70–80% — make it at the right size." },
    photo: { width: 413, height: 531, format: "jpeg", mm: { w: 35, h: 45, dpi: 300 }, bg: "white" },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09e7\u09e9\u00d7\u09eb\u09e9\u09e7 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09e9\u09eb\u00d7\u09ea\u09eb \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "\u09b8\u09be\u09a6\u09be \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u09ae\u09c1\u0996 \u099b\u09ac\u09bf\u09b0 \u09ed\u09e6\u2013\u09ee\u09e6%\u0964"], en: ["The source gives millimetres (35\u00d745 mm). We make 413\u00d7531 px at 300 DPI and write the DPI into the file, so it prints at exactly 35\u00d745 mm.", "White background, face covering 70\u201380% of the photo."] },
    sources: [{ url: "https://dhaka.diplo.de/bd-en/service/2688226-2688226", label: "German Embassy Dhaka — visa info sheet (2026)", checkedOn: CHECKED, quote: 'One recent biometric passport sized photograph (35x45mm, white background, 70% - 80% face coverage)' }],
    keywords: ["germany", "\u099c\u09be\u09b0\u09cd\u09ae\u09be\u09a8\u09bf", "schengen", "\u09b6\u09c7\u09a8\u099c\u09c7\u09a8", "german visa"],
  },
  {
    slug: "italy-visa-photo",
    category: "visa",
    name: { bn: "ইতালি ভিসা", en: "Italy visa" },
    title: { bn: "ইতালি ভিসার ছবি — ৩.৫×৪.০ সেমি, সাদা ব্যাকগ্রাউন্ড", en: "Italy Visa Photo — 3.5×4.0 cm, white background" },
    h1: { bn: "ইতালি ভিসার ছবি", en: "Italy visa photo" },
    desc: { bn: "ঢাকার ইতালীয় দূতাবাসের চেকলিস্ট অনুযায়ী ভিসার ছবি ৩.৫×৪.০ সেমি, রঙিন, সাদা ব্যাকগ্রাউন্ড।", en: "Italian Embassy Dhaka checklist: visa photo 3.5×4.0 cm, colour, white background." },
    photo: { width: 413, height: 472, format: "jpeg", mm: { w: 35, h: 40, dpi: 300 }, bg: "white" },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09e9\u09eb\u00d7\u09ea\u09e6 \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09e7\u09e9\u00d7\u09ea\u09ed\u09e8 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09e9\u09eb\u00d7\u09ea\u09e6 \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "\u09a2\u09be\u0995\u09be\u09b0 \u0987\u09a4\u09be\u09b2\u09c0\u09af\u09bc \u09a6\u09c2\u09a4\u09be\u09ac\u09be\u09b8 \u09e9.\u09eb\u00d7\u09ea.\u09e6 \u09b8\u09c7\u09ae\u09bf \u09b2\u09bf\u0996\u09c7\u099b\u09c7 (\u09b8\u09be\u09a7\u09be\u09b0\u09a3 \u09e9\u09eb\u00d7\u09ea\u09eb \u09a8\u09af\u09bc) \u2014 \u09a4\u09be\u0987 \u098f\u0987 \u09ae\u09be\u09aa\u0964 \u09b0\u0999\u09bf\u09a8, \u09b8\u09be\u09a6\u09be \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u09ec \u09ae\u09be\u09b8\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09a4\u09cb\u09b2\u09be\u0964"], en: ["The source gives millimetres (35\u00d740 mm). We make 413\u00d7472 px at 300 DPI and write the DPI into the file, so it prints at exactly 35\u00d740 mm.", "The Italian Embassy in Dhaka writes 3.5\u00d74.0 cm (not the usual 35\u00d745), so we use that. Colour, white background, within 6 months."] },
    sources: [{ url: "https://ambdhaka.esteri.it/wp-content/uploads/2026/07/Turism.pdf", label: "Embassy of Italy in Dhaka — tourism visa checklist (2026)", checkedOn: CHECKED, quote: 'Photos must be ICAO format (3.5 x4.0 cm, color photo with white background, taken within the last 6 months).' }],
    keywords: ["italy", "\u0987\u09a4\u09be\u09b2\u09bf", "schengen", "\u09b6\u09c7\u09a8\u099c\u09c7\u09a8", "italy visa"],
  },
  {
    slug: "malaysia-evisa-photo",
    category: "visa",
    name: { bn: "মালয়েশিয়া ই-ভিসা", en: "Malaysia eVISA" },
    title: { bn: "মালয়েশিয়া ই-ভিসার ছবি — ৩৫×৫০ মিমি", en: "Malaysia eVISA Photo — 35×50 mm" },
    h1: { bn: "মালয়েশিয়া ই-ভিসার ছবি", en: "Malaysia eVISA photo" },
    desc: { bn: "মালয়েশিয়া ই-ভিসা/MyVisa-র নতুন নিয়মে ছবি ৩৫×৫০ মিমি, সাদা বা নীল ব্যাকগ্রাউন্ড, মাথা ৩০–৩৫ মিমি।", en: "Malaysia eVISA/MyVisa photo (new rules): 35×50 mm, white or blue background, head 30–35 mm." },
    photo: { width: 413, height: 591, format: "jpeg", mm: { w: 35, h: 50, dpi: 300 }, bg: "white" },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09e9\u09eb\u00d7\u09eb\u09e6 \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09e7\u09e9\u00d7\u09eb\u09ef\u09e7 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09e9\u09eb\u00d7\u09eb\u09e6 \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "\u09b8\u09be\u09a6\u09be \u09ac\u09be \u09a8\u09c0\u09b2 \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u09ae\u09be\u09a5\u09be (\u099a\u09c1\u09b2 \u09a5\u09c7\u0995\u09c7 \u09a5\u09c1\u09a4\u09a8\u09bf) \u09e9\u09e6\u2013\u09e9\u09eb \u09ae\u09bf\u09ae\u09bf, \u0995\u09cb\u09a8\u09cb \u09ac\u09b0\u09cd\u09a1\u09be\u09b0 \u09a8\u09af\u09bc\u0964", "\u0985\u09a8\u09b2\u09be\u0987\u09a8 \u0986\u09aa\u09b2\u09cb\u09a1\u09c7\u09b0 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2/KB \u09b8\u09c0\u09ae\u09be \u09b2\u0997\u0987\u09a8\u09c7\u09b0 \u09aa\u09c7\u099b\u09a8\u09c7 \u2014 \u099c\u09be\u09a8\u09be \u09a8\u09c7\u0987\u0964"], en: ["The source gives millimetres (35\u00d750 mm). We make 413\u00d7591 px at 300 DPI and write the DPI into the file, so it prints at exactly 35\u00d750 mm.", "White or blue background, head (crown to chin) 30\u201335 mm, no border.", "The online upload's px/KB limit is behind a login \u2014 unknown."] },
    sources: [{ url: "https://www.mdec.my/api/media/file/evisa_photo_requirements.pdf", label: "MDEC — updated eVISA/MyVisa photo requirements (23 July 2026)", checkedOn: CHECKED, quote: '50 mm / 35 mm / 30 - 35 mm / White/blue background / No border / frame' }],
    keywords: ["malaysia", "\u09ae\u09be\u09b2\u09af\u09bc\u09c7\u09b6\u09bf\u09af\u09bc\u09be", "evisa", "malaysia visa"],
  },
  {
    slug: "malaysia-student-visa-photo",
    category: "visa",
    name: { bn: "মালয়েশিয়া স্টুডেন্ট ভিসা (EMGS)", en: "Malaysia student visa (EMGS)" },
    title: { bn: "মালয়েশিয়া স্টুডেন্ট ভিসার ছবি (EMGS) — ২১৭×২৮০, ২৫ KB", en: "Malaysia Student Visa Photo (EMGS) — 217×280 px, 25 KB" },
    h1: { bn: "মালয়েশিয়া স্টুডেন্ট ভিসার (EMGS) ছবি", en: "Malaysia student visa (EMGS) photo" },
    desc: { bn: "মালয়েশিয়ায় পড়তে যাওয়া শিক্ষার্থীদের EMGS আবেদনের ছবি: সর্বোচ্চ ২১৭×২৮০ পিক্সেল, ২৫ KB, সাদা ব্যাকগ্রাউন্ড, JPG — ফোনেই তৈরি করুন।", en: "EMGS application photo for students going to Malaysia: max 217×280 px, 25 KB, white background, JPG — make it on your phone." },
    photo: { width: 217, height: 280, maxKB: 25, format: "jpeg", bg: "white" },
    notes: { bn: ["\u09b8\u09b0\u09cd\u09ac\u09cb\u099a\u09cd\u099a \u09e8\u09e7\u09ed\u00d7\u09e8\u09ee\u09e6 \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u0993 \u09b8\u09b0\u09cd\u09ac\u09cb\u099a\u09cd\u099a \u09e8\u09eb KB \u2014 \u0996\u09c1\u09ac \u099b\u09cb\u099f \u09b8\u09c0\u09ae\u09be, \u09a4\u09be\u0987 \u0995\u09cb\u09af\u09bc\u09be\u09b2\u09bf\u099f\u09bf \u098f\u0995\u099f\u09c1 \u0995\u09ae \u09b9\u09a4\u09c7 \u09aa\u09be\u09b0\u09c7\u0964", "\u09b8\u09be\u09a6\u09be \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u09b6\u09c1\u09a7\u09c1 JPG\u0964 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u099b\u09ac\u09bf \u09eb\u09e6 \u09ae\u09bf\u09ae\u09bf \u0989\u0981\u099a\u09c1 \u00d7 \u09e9\u09eb \u09ae\u09bf\u09ae\u09bf \u099a\u0993\u09a1\u09bc\u09be\u0964"], en: ["Max 217\u00d7280 px and max 25 KB \u2014 a very small limit, so quality may drop a little.", "White background, JPG only. Printed photos are 50 mm high \u00d7 35 mm wide."] },
    sources: [{ url: "https://visa.educationmalaysia.gov.my/guidelines/online-photo-checker", label: "EMGS online photo checker (Education Malaysia Global Services)", checkedOn: CHECKED, quote: 'Maximum photo width: 217 px. Maximum photo height: 280 px. Maximum file size: 25 KB.' }],
    keywords: ["emgs", "malaysia student", "\u09ae\u09be\u09b2\u09af\u09bc\u09c7\u09b6\u09bf\u09af\u09bc\u09be \u09b8\u09cd\u099f\u09c1\u09a1\u09c7\u09a8\u09cd\u099f", "student visa", "\u09b8\u09cd\u099f\u09c1\u09a1\u09c7\u09a8\u09cd\u099f \u09ad\u09bf\u09b8\u09be"],
  },
  {
    slug: "vietnam-evisa-photo",
    category: "visa",
    name: { bn: "ভিয়েতনাম ই-ভিসা", en: "Vietnam e-Visa" },
    title: { bn: "ভিয়েতনাম ই-ভিসার ছবি — ৪×৬ সেমি, ২ MB", en: "Vietnam e-Visa Photo — 4×6 cm, under 2 MB" },
    h1: { bn: "ভিয়েতনাম ই-ভিসার ছবি", en: "Vietnam e-Visa photo" },
    desc: { bn: "ভিয়েতনাম ই-ভিসার ছবি ৪×৬ সেমি, JPG, ২ MB-এর কম, সাদা ব্যাকগ্রাউন্ড — ঠিক মাপে তৈরি করুন।", en: "Vietnam e-Visa photo: 4×6 cm, JPG, under 2 MB, white background — make it at the right size." },
    photo: { width: 472, height: 709, format: "jpeg", mm: { w: 40, h: 60, dpi: 300 }, maxKB: 2000, bg: "white" },
    notes: { bn: ["\u09b8\u09c2\u09a4\u09cd\u09b0\u09c7 \u09ae\u09be\u09aa \u09ae\u09bf\u09b2\u09bf\u09ae\u09bf\u099f\u09be\u09b0\u09c7 (\u09ea\u09e6\u00d7\u09ec\u09e6 \u09ae\u09bf\u09ae\u09bf)\u0964 \u0986\u09ae\u09b0\u09be \u09e9\u09e6\u09e6 DPI-\u09a4\u09c7 \u09ea\u09ed\u09e8\u00d7\u09ed\u09e6\u09ef \u09aa\u09bf\u0995\u09cd\u09b8\u09c7\u09b2 \u09ac\u09be\u09a8\u09be\u0987 \u098f\u09ac\u0982 DPI \u09ab\u09be\u0987\u09b2\u09c7 \u09b2\u09bf\u0996\u09c7 \u09a6\u09bf\u0987 \u2014 \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f \u0995\u09b0\u09b2\u09c7 \u09a0\u09bf\u0995 \u09ea\u09e6\u00d7\u09ec\u09e6 \u09ae\u09bf\u09ae\u09bf \u09b9\u09ac\u09c7\u0964", "JPG/JPEG, \u09e8 MB-\u098f\u09b0 \u0995\u09ae, \u09b8\u09be\u09a6\u09be \u09ac\u09cd\u09af\u09be\u0995\u0997\u09cd\u09b0\u09be\u0989\u09a8\u09cd\u09a1, \u09b8\u09be\u09ae\u09a8\u09c7 \u09a4\u09be\u0995\u09be\u09a8\u09cb, \u099f\u09c1\u09aa\u09bf/\u099a\u09b6\u09ae\u09be \u099b\u09be\u09a1\u09bc\u09be\u0964"], en: ["The source gives millimetres (40\u00d760 mm). We make 472\u00d7709 px at 300 DPI and write the DPI into the file, so it prints at exactly 40\u00d760 mm.", "JPG/JPEG under 2 MB, white background, facing forward, no hat or glasses."] },
    sources: [{ url: "https://evisa.gov.vn/instruction", label: "Vietnam National e-Visa portal — instructions", checkedOn: CHECKED, quote: 'photo must be a recent 4x6 cm image in JPG or JPEG format, with a file size of less than 2MB' }],
    keywords: ["vietnam", "\u09ad\u09bf\u09af\u09bc\u09c7\u09a4\u09a8\u09be\u09ae", "evisa", "vietnam visa"],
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
