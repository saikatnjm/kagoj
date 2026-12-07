// Category hub pages: one table with every form's photo/signature spec (great for broad searches like
// "সরকারি চাকরির ছবির সাইজ"). The rows are generated from PRESETS, so they never drift.
import type { L10n } from "@/lib/i18n";
import type { Category } from "./presets";

export type Hub = {
  slug: string;
  category: Category;
  icon: string;
  name: L10n;
  title: L10n;
  h1: L10n;
  desc: L10n;
  intro: L10n;
  faq: { q: L10n; a: L10n }[];
  keywords: string[];
};

export const HUBS: Hub[] = [
  {
    slug: "govt-job-photo-signature-size",
    category: "govt-job",
    icon: "🏛️",
    name: { bn: "সরকারি চাকরির ছবি ও স্বাক্ষরের সাইজ", en: "Govt job photo & signature sizes" },
    title: { bn: "সরকারি চাকরির আবেদনে ছবি ও স্বাক্ষরের সাইজ — সব ফর্মের তালিকা (২০২৬)", en: "Bangladesh Govt Job Photo & Signature Sizes — every form (2026)" },
    h1: { bn: "সরকারি চাকরির আবেদনে ছবি ও স্বাক্ষরের মাপ — এক তালিকায়", en: "Photo and signature sizes for government job applications — one table" },
    desc: {
      bn: "টেলিটক, বিসিএস, এনটিআরসিএ, প্রাথমিক শিক্ষক, পুলিশ, বাংলাদেশ ব্যাংক — প্রতিটি আবেদনের ছবি ও স্বাক্ষরের পিক্সেল ও KB সীমা, অফিসিয়াল সূত্রসহ। এক ক্লিকে ঠিক মাপে বানান।",
      en: "Teletalk, BCS, NTRCA, primary teacher, police, Bangladesh Bank — pixel and KB limits for every application's photo and signature, with official sources. Make them in one click.",
    },
    intro: {
      bn: "বেশিরভাগ সরকারি চাকরির আবেদন টেলিটকের মাধ্যমে হয়: ছবি ৩০০×৩০০ পিক্সেল (১০০ KB-এর নিচে) ও স্বাক্ষর ৩০০×৮০ পিক্সেল (৬০ KB-এর নিচে)। তবে কিছু প্রতিষ্ঠানের নিয়ম আলাদা — নিচের তালিকায় দেখুন, তারপর ফর্মের নাম চাপুন।",
      en: "Most government job applications go through Teletalk: photo 300×300 px (under 100 KB) and signature 300×80 px (under 60 KB). Some employers differ — check the table, then tap the form.",
    },
    faq: [
      {
        q: { bn: "সরকারি চাকরির ছবির সাইজ কত?", en: "What is the photo size for government jobs?" },
        a: { bn: "টেলিটকের সাধারণ নিয়মে ৩০০×৩০০ পিক্সেল, ১০০ KB-এর নিচে, রঙিন ছবি। বিসিএসে ঠিক ৩০০×৩০০ — কম বা বেশি নয়।", en: "Teletalk's standard rule: 300×300 px, under 100 KB, in colour. BCS requires exactly 300×300 — no more, no less." },
      },
      {
        q: { bn: "স্বাক্ষরের সাইজ কত?", en: "What is the signature size?" },
        a: { bn: "সাধারণত ৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB। সাদা কাগজে কালো কালিতে সই করে ছবি তুলুন।", en: "Usually 300×80 px, max 60 KB. Sign in black ink on white paper and photograph it." },
      },
    ],
    keywords: ["সরকারি চাকরি", "govt job", "ছবির সাইজ", "photo size", "signature size", "স্বাক্ষরের সাইজ", "teletalk", "টেলিটক"],
  },
  {
    slug: "admission-photo-signature-size",
    category: "admission",
    icon: "🎓",
    name: { bn: "ভর্তি পরীক্ষার ছবি ও স্বাক্ষরের সাইজ", en: "Admission photo & signature sizes" },
    title: { bn: "বিশ্ববিদ্যালয় ভর্তি আবেদনে ছবি ও স্বাক্ষরের সাইজ — ঢাবি, গুচ্ছ, মেডিকেল, বুয়েট (২০২৬)", en: "University Admission Photo & Signature Sizes — DU, GST, Medical, BUET (2026)" },
    h1: { bn: "ভর্তি আবেদনের ছবি ও স্বাক্ষরের মাপ — সব বিশ্ববিদ্যালয় এক তালিকায়", en: "Admission application photo and signature sizes — every university in one table" },
    desc: {
      bn: "ঢাকা বিশ্ববিদ্যালয়, গুচ্ছ (GST), মেডিকেল, জাতীয় বিশ্ববিদ্যালয়, রাবি, জাবি, চবি, বুয়েট, কৃষি গুচ্ছ — প্রতিটি ভর্তি আবেদনের ছবি ও স্বাক্ষরের মাপ ও KB, সূত্রসহ।",
      en: "Dhaka University, GST cluster, medical, National University, RU, JU, CU, BUET, agri cluster — photo and signature size and KB for each admission form, with sources.",
    },
    intro: {
      bn: "প্রতিটি বিশ্ববিদ্যালয়ের ভর্তি আবেদনে ছবির মাপ আলাদা — কোথাও ৩০০×৩০০, কোথাও ৪৫০×৫৫০ বা ৩০০×৪০০। কিছু জায়গায় সাদা ব্যাকগ্রাউন্ড বাধ্যতামূলক। নিচের তালিকা প্রতি বছরের সার্কুলার থেকে যাচাই করা।",
      en: "Each university uses different photo sizes — 300×300 here, 450×550 or 300×400 there — and some require a white background. The table is checked against each year's circular.",
    },
    faq: [
      {
        q: { bn: "ঢাকা বিশ্ববিদ্যালয় ভর্তির ছবির সাইজ কত?", en: "What photo size does Dhaka University admission need?" },
        a: { bn: "তালিকায় ঢাবির সারি দেখুন — মাপ, KB ও ব্যাকগ্রাউন্ডের নিয়ম সূত্রসহ দেওয়া আছে, এবং এক ক্লিকে ঠিক মাপে বানাতে পারবেন।", en: "See the DU row in the table — size, KB and background rule with the source, and you can make it in one click." },
      },
    ],
    keywords: ["ভর্তি", "admission", "university", "বিশ্ববিদ্যালয়", "ছবির সাইজ", "photo size", "গুচ্ছ", "ঢাবি"],
  },
  {
    slug: "visa-photo-size",
    category: "visa",
    icon: "✈️",
    name: { bn: "ভিসা ও ডিভি লটারির ছবির সাইজ", en: "Visa & DV lottery photo sizes" },
    title: { bn: "ভিসার ছবির সাইজ — আমেরিকা, ডিভি, ভারত, ইউকে, কানাডা, চীন, সৌদি (পিক্সেল ও KB)", en: "Visa Photo Sizes — US, DV, India, UK, Canada, China, Saudi (pixels & KB)" },
    h1: { bn: "বিভিন্ন দেশের ভিসা ও ডিভি লটারির ছবির মাপ", en: "Visa and DV lottery photo sizes by country" },
    desc: {
      bn: "ডিভি লটারি, আমেরিকান ভিসা, ভারতীয় ভিসা, ইউকে, কানাডা, চীন, সৌদি ও সিঙ্গাপুরের অনলাইন আবেদনের ছবির পিক্সেল ও KB — দূতাবাস/অফিসিয়াল সূত্রসহ।",
      en: "Pixel and KB rules for online photos for the DV lottery, US, Indian, UK, Canadian, Chinese, Saudi and Singapore visas — with embassy/official sources.",
    },
    intro: {
      bn: "ভিসার ছবিতে সাধারণত সাদা বা হালকা ব্যাকগ্রাউন্ড, সামনে তাকানো মুখ ও নির্দিষ্ট পিক্সেল লাগে। ডিভি লটারির ছবি ভুল হলে আবেদন বাতিল হয় — তাই অফিসিয়াল নিয়ম মিলিয়ে নিন।",
      en: "Visa photos usually need a white or light background, a front-facing face and exact pixels. A wrong DV lottery photo disqualifies the entry — so match the official rules.",
    },
    faq: [
      {
        q: { bn: "ডিভি লটারির ছবির সাইজ কত?", en: "What is the DV lottery photo size?" },
        a: { bn: "৬০০×৬০০ পিক্সেল (৬০০ থেকে ১২০০ পর্যন্ত বর্গাকার), JPEG, সর্বোচ্চ ২৪০ KB — তালিকায় সূত্রসহ দেখুন।", en: "600×600 px (square, 600 to 1200), JPEG, max 240 KB — see the table for the source." },
      },
    ],
    keywords: ["visa", "ভিসা", "dv lottery", "ডিভি", "visa photo", "ভিসার ছবি", "us visa", "indian visa"],
  },
];

export function getHub(slug: string): Hub | undefined {
  return HUBS.find((h) => h.slug === slug);
}
