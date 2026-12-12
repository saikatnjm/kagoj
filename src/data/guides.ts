// How-to guides for common Bangladeshi paperwork. RULE: every fact comes from an official page read on
// the date in `sources` (research notes: side-session-notes/…/docs-guides.md). Fees only where the
// official page is dated. Steps are paraphrased; exact wording is quoted in `sources[].quote`.
import type { L10n } from "@/lib/i18n";
import type { Source } from "./presets";

export type GuideList = { h: L10n; ordered?: boolean; items: L10n[] };
export type GuideUpload = { what: L10n; spec: L10n; tool?: string };
export type GuideFee = { item: L10n; fee: L10n };
export type Guide = {
  slug: string;
  icon: string;
  name: L10n;
  title: L10n;
  h1: L10n;
  desc: L10n;
  portal: { url: string; label: string };
  intro: L10n;
  lists: GuideList[];
  uploads?: GuideUpload[];
  fees?: { rows: GuideFee[]; note: L10n };
  tools: string[];
  faq?: { q: L10n; a: L10n }[];
  sources: Source[];
  keywords: string[];
};

const C = "2026-12-07";
const L = (bn: string, en: string): L10n => ({ bn, en });

export const GUIDES: Guide[] = [
  {
    slug: "e-passport-guide",
    icon: "🛂",
    name: L("ই-পাসপোর্ট আবেদন ও নবায়ন", "e-Passport: apply & renew"),
    title: L("ই-পাসপোর্ট আবেদনের নিয়ম, কাগজপত্র ও ফি ২০২৬ — অফিসিয়াল তথ্যসহ", "e-Passport Bangladesh 2026: how to apply, documents and fees (official)"),
    h1: L("ই-পাসপোর্ট: আবেদনের ধাপ, প্রয়োজনীয় কাগজ ও ফি", "e-Passport: steps, documents and fees"),
    desc: L(
      "নতুন ই-পাসপোর্ট ও রি-ইস্যুর ৫টি ধাপ, বয়স অনুযায়ী এনআইডি/জন্মনিবন্ধন নিয়ম, প্রয়োজনীয় কাগজপত্র ও সর্বশেষ ফি — epassport.gov.bd থেকে যাচাই করা।",
      "The 5 steps for a new e-Passport or re-issue, NID/birth-certificate rules by age, documents to bring and current fees — checked on epassport.gov.bd.",
    ),
    portal: { url: "https://www.epassport.gov.bd/", label: "epassport.gov.bd" },
    intro: L(
      "ই-পাসপোর্টের আবেদন অনলাইনে হয়, তবে ছবি ও আঙুলের ছাপ পাসপোর্ট অফিসেই নেওয়া হয় — তাই অনলাইন ফর্মে কোনো ছবি আপলোড বা সত্যায়ন লাগে না।",
      "You apply online, but the photo and fingerprints are taken at the passport office — so the online form needs no photo upload and no attestation.",
    ),
    lists: [
      {
        h: L("আবেদনের ৫টি ধাপ", "The 5 steps"),
        ordered: true,
        items: [
          L("আপনার এলাকায় ই-পাসপোর্ট চালু আছে কিনা দেখে নিন।", "Check that e-Passport is available in your area."),
          L("epassport.gov.bd-তে অনলাইনে আবেদন ফর্ম পূরণ করুন।", "Fill in the application online at epassport.gov.bd."),
          L("ফি দিন — অনলাইনে (A-Challan, DGePay, ShurjoPay) বা ব্যাংকে A-Challan-এ।", "Pay the fee — online (A-Challan, DGePay, ShurjoPay) or at a bank via A-Challan."),
          L("নির্ধারিত দিনে পাসপোর্ট অফিসে গিয়ে ছবি ও বায়োমেট্রিক দিন।", "Visit the passport office on your date for photo and biometrics."),
          L("পাসপোর্ট অফিস থেকে ই-পাসপোর্ট সংগ্রহ করুন (এনআইডিসহ প্রতিনিধিও নিতে পারেন)।", "Collect the e-Passport (an authorised representative with their NID can collect it)."),
        ],
      },
      {
        h: L("কোন পরিচয়পত্র লাগবে (বয়স অনুযায়ী)", "Which ID you need (by age)"),
        items: [
          L("১৮ বছরের নিচে: অনলাইন জন্মনিবন্ধন সনদ (ইংরেজি ভার্সন)। মেয়াদ ৫ বছর, ৪৮ পৃষ্ঠা।", "Under 18: online birth registration certificate (English version). Valid 5 years, 48 pages."),
          L("১৮–২০ বছর: এনআইডি অথবা অনলাইন জন্মনিবন্ধন সনদ (ইংরেজি)।", "18–20: NID or online birth certificate (English)."),
          L("২০ বছরের বেশি: এনআইডি আবশ্যক।", "Over 20: NID is required."),
        ],
      },
      {
        h: L("অফিসে যা নিয়ে যাবেন", "What to bring to the office"),
        items: [
          L("অনলাইনে পূরণ করা আবেদনের প্রিন্ট (পিডিএফ)।", "Printout of the online application (PDF)."),
          L("অফলাইনে ফি দিলে চালানের রশিদ।", "Fee challan receipt if paid offline."),
          L("অনলাইন জন্মনিবন্ধন সনদ (ইংরেজি) মূল ও ফটোকপি / এনআইডি মূল ও ফটোকপি।", "Online birth certificate (English) or NID — original and photocopy."),
          L("বর্তমান ঠিকানার প্রমাণ: চাকরি/ছাত্র আইডি বা গ্যাস/বিদ্যুৎ/পানি/টেলিফোন বিলের মূল কপি।", "Proof of present address: job/student ID or a gas/electricity/water/phone bill (original)."),
          L("রি-ইস্যুতে মূল পাসপোর্ট ও ফটোকপি; হারালে থানার জিডির মূল কপি।", "For re-issue: original passport and photocopy; if lost, the original police GD."),
          L("অপ্রাপ্তবয়স্কের ক্ষেত্রে বাবা/মায়ের এনআইডির কপি; ০৬ বছরের নিচে ধূসর ব্যাকগ্রাউন্ডের 3R সাইজের ল্যাব প্রিন্ট ছবি।", "For minors: parents' NID copies; under 6: a 3R-size lab-printed photo on a grey background."),
          L("বৈবাহিক অবস্থা বদলালে বিবাহ সনদ/কাবিননামার কপি।", "If marital status changed: marriage certificate/kabinnama copy."),
          L("ছবি তোলার দিন সাদা নয়, রঙিন পোশাক পরে যান।", "Wear coloured (not white) clothes for the photo."),
        ],
      },
    ],
    fees: {
      rows: [
        { item: L("৪৮ পৃষ্ঠা, ৫ বছর", "48 pages, 5 years"), fee: L("রেগুলার ৪,০২৫ · এক্সপ্রেস ৬,৩২৫ · সুপার এক্সপ্রেস ৮,৬২৫ টাকা", "Regular 4,025 · Express 6,325 · Super express 8,625 Tk") },
        { item: L("৪৮ পৃষ্ঠা, ১০ বছর", "48 pages, 10 years"), fee: L("রেগুলার ৫,৭৫০ · এক্সপ্রেস ৮,০৫০ · সুপার এক্সপ্রেস ১০,৩৫০ টাকা", "Regular 5,750 · Express 8,050 · Super express 10,350 Tk") },
        { item: L("৬৪ পৃষ্ঠা, ৫ বছর", "64 pages, 5 years"), fee: L("রেগুলার ৬,৩২৫ · এক্সপ্রেস ৮,৬২৫ · সুপার এক্সপ্রেস ১২,০৭৫ টাকা", "Regular 6,325 · Express 8,625 · Super express 12,075 Tk") },
        { item: L("৬৪ পৃষ্ঠা, ১০ বছর", "64 pages, 10 years"), fee: L("রেগুলার ৮,০৫০ · এক্সপ্রেস ১০,৩৫০ · সুপার এক্সপ্রেস ১৩,৮০০ টাকা", "Regular 8,050 · Express 10,350 · Super express 13,800 Tk") },
      ],
      note: L(
        "দেশের ভেতরে, ১৫% ভ্যাটসহ। ডেলিভারি: রেগুলার ১৫ কর্মদিবস, এক্সপ্রেস ৭, সুপার এক্সপ্রেস ২ কর্মদিবস। সূত্র পাতা হালনাগাদ: ১২ জুলাই ২০২৬ — আবেদনের আগে অফিসিয়াল পাতায় মিলিয়ে নিন।",
        "Inside Bangladesh, incl. 15% VAT. Delivery: regular 15 working days, express 7, super express 2. Source page updated 12 July 2026 — re-check before applying.",
      ),
    },
    tools: ["image-to-pdf", "pdf-merge", "document-scanner", "passport-photo-print"],
    faq: [
      {
        q: L("ই-পাসপোর্ট ফর্মে ছবি লাগে?", "Does the e-Passport form need a photo?"),
        a: L("না। ছবি পাসপোর্ট অফিসে তোলা হয়; ফর্মে ছবি সংযোজন বা সত্যায়ন লাগে না। শুধু ০৬ বছরের কম বয়সী শিশুর জন্য 3R সাইজের ধূসর ব্যাকগ্রাউন্ডের ল্যাব প্রিন্ট ছবি জমা দিতে হয়।", "No. The photo is taken at the passport office; no photo or attestation on the form. Only children under 6 need a 3R grey-background lab print."),
      },
      {
        q: L("কাগজপত্র সত্যায়ন করতে হবে?", "Do documents need attestation?"),
        a: L("না — ই-পাসপোর্ট আবেদনে কোনো কাগজপত্র সত্যায়ন করতে হয় না।", "No — e-Passport applications need no attested documents."),
      },
    ],
    sources: [
      { url: "https://www.epassport.gov.bd/instructions/five-step-to-your-epassport", label: "e-Passport: 5 steps (updated 3 June 2026)", checkedOn: C, quote: "Step 4: Visit your Passport Office for biometric enrolment" },
      { url: "https://www.epassport.gov.bd/instructions/instructions", label: "e-Passport: instructions (updated 3 August 2026)", checkedOn: C, quote: "ই-পাসপোর্ট ফরমে কোন ছবি সংযোজন এবং তা সত্যায়নের প্রয়োজন হবে না।" },
      { url: "https://www.epassport.gov.bd/landing/notices/160", label: "e-Passport: documents checklist (updated 21 October 2024)", checkedOn: C, quote: "ধূসর ব্যাকগ্রাউন্ডের 3R সাইজের ফটো (০৬ বছরের নিচে শিশুদের ক্ষেত্রে)।" },
      { url: "https://www.epassport.gov.bd/instructions/passport-fees", label: "e-Passport: fees (updated 12 July 2026)", checkedOn: C, quote: "e-Passport with 48 pages and 5 years validity — Regular delivery: TK 4,025" },
    ],
    keywords: ["passport", "পাসপোর্ট", "e-passport", "ই-পাসপোর্ট", "passport fee", "passport renew", "পাসপোর্ট ফি", "রি-ইস্যু"],
  },
  {
    slug: "nid-correction-guide",
    icon: "🪪",
    name: L("এনআইডি: নতুন, সংশোধন ও হারানো", "NID: new, correction, lost"),
    title: L("এনআইডি সংশোধন, নতুন নিবন্ধন ও হারানো কার্ড তোলার নিয়ম — অফিসিয়াল তথ্য", "NID correction, new registration and lost card — official steps"),
    h1: L("জাতীয় পরিচয়পত্র: নতুন নিবন্ধন, তথ্য সংশোধন ও হারানো কার্ড", "National ID: new registration, correction and lost card"),
    desc: L(
      "এনআইডির নতুন নিবন্ধন, ভুল তথ্য সংশোধন (জন্ম তারিখ, ঠিকানা, রক্তের গ্রুপ) ও হারানো কার্ড রিইস্যুর ধাপ ও কাগজপত্র — নির্বাচন কমিশনের services.nidw.gov.bd থেকে।",
      "Steps and documents for NID registration, correcting details (date of birth, address, blood group) and re-issuing a lost card — from the Election Commission's services.nidw.gov.bd.",
    ),
    portal: { url: "https://services.nidw.gov.bd/nid-pub/", label: "services.nidw.gov.bd" },
    intro: L(
      "যাদের এনআইডি আছে তারা অনলাইনে সংশোধন বা ডুপ্লিকেট কপির আবেদন করতে পারেন; যাদের নেই তারা নতুন নিবন্ধন করবেন। হেল্পলাইন ১০৫।",
      "If you have an NID you can apply online for corrections or a duplicate; if not, register as new. Helpline 105.",
    ),
    lists: [
      {
        h: L("নতুন নিবন্ধন", "New registration"),
        ordered: true,
        items: [
          L("অনলাইনে তিন ধাপে ফর্ম পূরণ করুন: ব্যক্তিগত তথ্য, অন্যান্য তথ্য, ঠিকানা।", "Fill the form online in three parts: personal info, other info, addresses."),
          L("পিডিএফ তৈরি করে প্রিন্ট নিন এবং কাগজপত্রসহ নিকটস্থ নির্বাচন অফিসে জমা দিন।", "Generate the PDF, print it and submit it with documents at your election office."),
          L("নির্ধারিত দিনে উপজেলা/থানা নির্বাচন অফিসে বায়োমেট্রিক দিন।", "Give biometrics at the upazila/thana election office on your scheduled date."),
        ],
      },
      {
        h: L("নতুন নিবন্ধনে যে কাগজ লাগে", "Documents for new registration"),
        items: [
          L("অনলাইনে পূরণ করা ফর্মের প্রিন্ট।", "Printout of the online form."),
          L("বয়সের প্রমাণ: এসএসসি সনদ / জন্মনিবন্ধন / পাসপোর্ট, ড্রাইভিং লাইসেন্স বা টিআইএন।", "Proof of age: SSC certificate / birth registration / passport, driving licence or TIN."),
          L("ঠিকানার প্রমাণ: ইউটিলিটি বিল / বাড়ি ভাড়ার রশিদ / হোল্ডিং ট্যাক্স রশিদ।", "Proof of address: utility bill / rent receipt / holding tax receipt."),
          L("প্রযোজ্য হলে নাগরিকত্ব সনদ এবং বাবা, মা, স্বামী/স্ত্রীর এনআইডির কপি।", "If applicable: citizenship certificate and NID copies of parents/spouse."),
        ],
      },
      {
        h: L("তথ্য সংশোধন", "Correcting details"),
        items: [
          L("অনলাইনে বা নির্বাচন অফিসে আবেদন করুন এবং পক্ষে উপযুক্ত কাগজ সংযুক্ত করুন।", "Apply online or at an election office and attach supporting documents."),
          L("জন্ম তারিখ: এসএসসি বা সমমানের সনদের সত্যায়িত ফটোকপি।", "Date of birth: attested copy of the SSC or equivalent certificate."),
          L("ঠিকানা: বাড়ির দলিল / বিল / ভাড়ার চুক্তি বা রশিদের সত্যায়িত কপি।", "Address: attested copy of deed / utility bill / rental agreement or receipt."),
          L("রক্তের গ্রুপ: ডায়াগনস্টিক রিপোর্ট।", "Blood group: a diagnostic report."),
          L("এক তথ্য একবারই সংশোধন করা যায়; স্বাক্ষরও একবারই বদলানো যায়। ছবি বদলাতে নিজে উপস্থিত হতে হয়।", "Each detail can be corrected only once; the signature can be changed only once. Photo changes need you in person."),
          L("সংশোধনে ফি লাগে — পরিমাণ পোর্টালের ফি ক্যালকুলেটরে দেখুন।", "Corrections have a fee — see the portal's fee calculator."),
        ],
      },
      {
        h: L("কার্ড হারালে", "If the card is lost"),
        ordered: true,
        items: [
          L("অনলাইনে রিইস্যুর আবেদন করুন।", "Apply online for a re-issue."),
          L("অনুমোদন হলে মোবাইল/ইমেইলে বার্তা আসবে।", "You'll get an SMS/email when approved."),
          L("অনলাইন থেকে এনআইডির কপি ডাউনলোড করে নিন — চাইলে কাগজের “এনআইডি প্রিন্ট” টুলে এক পাতায় সামনে-পেছনে প্রিন্ট করুন।", "Download the NID copy online — then print front and back on one page with Kagoj's NID print tool."),
          L("হারানো কার্ড আগে তুলতে হবে, তারপর সংশোধনের আবেদন করা যাবে।", "Re-issue the lost card first; corrections come after."),
        ],
      },
    ],
    tools: ["nid-card-print", "document-scanner", "compress-image", "nid-watermark"],
    sources: [
      { url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-register", label: "NID Wing FAQ: registration", checkedOn: C, quote: "পিডিএফ ফাইল তৈরি করে সেটি প্রিন্ট করে প্রয়োজনীয় কাগজপত্র সহ নিকটস্থ নির্বাচন অফিসে জমা দিন" },
      { url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-correction", label: "NID Wing FAQ: correction", checkedOn: C, quote: "এসএসসি বা সমমানের পরীক্ষার সনদের সত্যায়িত ফটোকপি আবেদনের সাথে জমা দিতে হবে।" },
      { url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-lost", label: "NID Wing FAQ: lost card", checkedOn: C, quote: "এরপর অনলাইন থেকে আপনার এনআইডি কার্ড এর কপি ডাউনলোড করে নিন।" },
      { url: "https://services.nidw.gov.bd/nid-pub/fees", label: "NID fee calculator", checkedOn: C },
    ],
    keywords: ["nid", "এনআইডি", "nid correction", "এনআইডি সংশোধন", "nid sonshodhon", "nid lost", "এনআইডি হারানো", "জাতীয় পরিচয়পত্র"],
  },
  {
    slug: "birth-registration-guide",
    icon: "👶",
    name: L("জন্মনিবন্ধন আবেদন ও সংশোধন", "Birth registration & correction"),
    title: L("অনলাইনে জন্মনিবন্ধন ও সংশোধনের নিয়ম, ফি এবং ছবি আপলোডের মাপ (২ MB)", "Online birth registration & correction: steps, fees, 2 MB upload rule"),
    h1: L("অনলাইন জন্মনিবন্ধন: আবেদন, সংশোধন, ফি ও আপলোডের নিয়ম", "Online birth registration: apply, correct, fees and upload rules"),
    desc: L(
      "bdris.gov.bd-তে জন্মনিবন্ধনের আবেদন — কোন তথ্য ও কাগজ লাগে, প্রমাণপত্র JPG/PNG ও ২ MB-এর নিচে, ফি কত। রেজিস্ট্রার জেনারেলের অফিসিয়াল ম্যানুয়াল থেকে।",
      "Apply for birth registration on bdris.gov.bd — what details and proofs you need, uploads as JPG/PNG under 2 MB, and the fees. From the Registrar General's official manual.",
    ),
    portal: { url: "https://bdris.gov.bd/", label: "bdris.gov.bd" },
    intro: L(
      "আবেদন অনলাইনে, তারপর আবেদনের কপি ও মূল কাগজ নিয়ে ইউনিয়ন/পৌরসভা/সিটি কর্পোরেশন অফিসে যেতে হয়। সাবমিটের পর আর এডিট করা যায় না — তাই আগে সব মিলিয়ে নিন।",
      "Apply online, then take the application copy and originals to your union/municipality/city corporation office. You can't edit after submitting — double-check first.",
    ),
    lists: [
      {
        h: L("আবেদনের আগে প্রস্তুত রাখুন", "Have these ready"),
        items: [
          L("তিনটি ঠিকানা: জন্মস্থান, স্থায়ী ও বর্তমান — ইউনিয়ন/পৌরসভা, ওয়ার্ড, ডাকঘর, গ্রাম/মহল্লা, বাসা ও সড়ক।", "Three addresses: birthplace, permanent and present — union/municipality, ward, post office, village, house and road."),
          L("২০১৩ সালের পর জন্ম হলে বাবা-মায়ের জন্মনিবন্ধন নম্বর আবশ্যক।", "If born after 2013, the parents' birth registration numbers are required."),
          L("জন্ম তারিখ, জন্মস্থান ও স্থায়ী ঠিকানার প্রমাণ (যেমন এমবিবিএস চিকিৎসকের প্রত্যয়ন, পিইসি/জেএসসি/এসএসসি সনদ, কর রশিদ, দলিল)।", "Proof of date of birth, birthplace and permanent address (e.g. an MBBS doctor's certificate, PEC/JSC/SSC certificate, tax receipt, deed)."),
          L("বাংলাদেশে থাকলে ওটিপির জন্য মোবাইল নম্বর।", "A mobile number for the OTP (inside Bangladesh)."),
        ],
      },
      {
        h: L("ধাপ", "Steps"),
        ordered: true,
        items: [
          L("bdris.gov.bd-তে “জন্ম নিবন্ধন আবেদন” খুলে ফর্ম পূরণ করুন। নামে ডট (.), হাইফেন (-), কোলন (:) দেবেন না — যেমন MD. নয়, MD।", "Open “Birth registration application” on bdris.gov.bd and fill it in. Don't use dots, hyphens or colons in names — write MD, not MD."),
          L("প্রমাণপত্রগুলো ছবি হিসেবে (JPG/JPEG/PNG, প্রতিটি ২ MB-এর নিচে) আপলোড করুন।", "Upload proofs as images (JPG/JPEG/PNG, each under 2 MB)."),
          L("সব যাচাই করে সাবমিট করুন এবং আবেদনের কপি প্রিন্ট করুন।", "Review and submit, then print the application."),
          L("আবেদন কপি ও কাগজপত্র নিয়ে নিবন্ধক অফিসে (ইউনিয়ন/পৌরসভা/সিটি কর্পোরেশন) যোগাযোগ করুন।", "Take the copy and documents to the registrar office (union/municipality/city corporation)."),
        ],
      },
      {
        h: L("সংশোধন", "Correction"),
        items: [
          L("bdris.gov.bd/br/correction-এ আবেদন করুন, প্রমাণ সংযুক্ত করুন, তারপর নিবন্ধক অফিসে যোগাযোগ করুন।", "Apply at bdris.gov.bd/br/correction, attach proof, then contact the registrar office."),
        ],
      },
    ],
    uploads: [{ what: L("প্রমাণপত্রের ছবি", "Proof documents"), spec: L("JPG/JPEG/PNG, প্রতিটি সর্বোচ্চ ২ MB", "JPG/JPEG/PNG, max 2 MB each"), tool: "compress-image-to-2mb" }],
    fees: {
      rows: [
        { item: L("জন্মের ৪৫ দিনের মধ্যে নিবন্ধন", "Registration within 45 days of birth"), fee: L("বিনা ফিসে", "Free") },
        { item: L("৪৫ দিন থেকে ৫ বছর", "45 days to 5 years"), fee: L("২৫ টাকা", "25 Tk") },
        { item: L("৫ বছরের পর", "After 5 years"), fee: L("৫০ টাকা", "50 Tk") },
        { item: L("জন্ম তারিখ সংশোধন", "Date-of-birth correction"), fee: L("১০০ টাকা", "100 Tk") },
        { item: L("নাম, বাবা-মায়ের নাম, ঠিকানা ইত্যাদি সংশোধন", "Correcting name, parents' names, address etc."), fee: L("৫০ টাকা", "50 Tk") },
        { item: L("সনদের নকল (বাংলা ও ইংরেজি)", "Duplicate certificate (Bangla & English)"), fee: L("৫০ টাকা", "50 Tk") },
      ],
      note: L(
        "রেজিস্ট্রার জেনারেলের অফিস প্রকাশিত ২০১৮ সালের বিধিমালা (গেজেট, ৮ মার্চ ২০১৮) অনুযায়ী। ২০২৬ সালে আইনে সংশোধন হয়েছে, তাই ফি বদলে থাকতে পারে — অফিসে মিলিয়ে নিন।",
        "Per the 2018 rules (gazette, 8 March 2018) as published by the Registrar General's office. The law was amended in 2026, so fees may have changed — check at the office.",
      ),
    },
    tools: ["compress-image-to-2mb", "pdf-to-image", "document-scanner", "age-calculator"],
    faq: [
      {
        q: L("জন্মনিবন্ধনে কোন ফরম্যাটে ফাইল আপলোড করতে হয়?", "What file format does birth registration accept?"),
        a: L("শুধু ছবি — JPG, JPEG বা PNG, প্রতিটি ২ মেগাবাইটের নিচে। পিডিএফ থাকলে আগে “পিডিএফ থেকে JPG” টুলে ছবি করে নিন।", "Images only — JPG, JPEG or PNG, each under 2 MB. If you have a PDF, convert it with the PDF-to-JPG tool first."),
      },
    ],
    sources: [
      { url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/d8fe4c39-548a-444f-806b-6e844a4a8238.pdf", label: "ORG BDR: জন্ম নিবন্ধনকরণ প্রক্রিয়া (manual)", checkedOn: C, quote: "শুধুমাত্র ইমেজ ফাইল (.jpg, .jpeg, .png) আপলোড করা যাবে। (প্রতিটি ফাইলের জন্য সর্বোচ্চ ফাইল সাইজ 2 মেগা বাইট)" },
      { url: "https://orgbdr.gov.bd/pages/static-pages/69cf48059d736d71f1a34c8c", label: "ORG BDR: জন্ম ও মৃত্যু নিবন্ধনের ফিসমূহ", checkedOn: C, quote: "জন্ম তারিখ সংশোধনের জন্য আবেদন ফি — ১০০/- টাকা" },
    ],
    keywords: ["birth certificate", "জন্ম নিবন্ধন", "জন্মনিবন্ধন", "birth registration", "bdris", "জন্ম নিবন্ধন সংশোধন", "jonmo nibondhon"],
  },
  {
    slug: "driving-licence-guide",
    icon: "🚗",
    name: L("ড্রাইভিং লাইসেন্স আবেদন", "Driving licence application"),
    title: L("ড্রাইভিং লাইসেন্স করার নিয়ম ২০২৬ — কাগজপত্র, ছবি ১৫০ KB, ফি (BRTA)", "Driving licence Bangladesh 2026 — documents, 150 KB photo, fees (BRTA)"),
    h1: L("ড্রাইভিং লাইসেন্স: যোগ্যতা, আপলোডের মাপ, ধাপ ও ফি", "Driving licence: eligibility, upload sizes, steps and fees"),
    desc: L(
      "বিআরটিএ সার্ভিস পোর্টালে লার্নার ও স্মার্ট কার্ড লাইসেন্সের আবেদন: ছবি সর্বোচ্চ ১৫০ KB, অন্যান্য কাগজ ৬০০ KB, ফি ও ধাপ — brta.gov.bd থেকে যাচাই করা।",
      "Learner and smart-card licence on the BRTA Service Portal: photo max 150 KB, other documents 600 KB, fees and steps — checked on brta.gov.bd.",
    ),
    portal: { url: "https://bsp.brta.gov.bd/", label: "bsp.brta.gov.bd" },
    intro: L(
      "আগে শিক্ষানবিশ (লার্নার) লাইসেন্স, তারপর পরীক্ষা দিয়ে স্মার্ট কার্ড। ফি শুধু অনলাইনে দেওয়া যায়, ব্যাংক কাউন্টারে নয়।",
      "First a learner licence, then the test and the smart card. Fees are online only — not at bank counters.",
    ),
    lists: [
      {
        h: L("যোগ্যতা", "Eligibility"),
        items: [
          L("ন্যূনতম শিক্ষাগত যোগ্যতা ৮ম শ্রেণি পাস।", "Minimum education: class 8 pass."),
          L("অপেশাদার: কমপক্ষে ১৮ বছর; পেশাদার: কমপক্ষে ২১ বছর।", "Non-professional: at least 18; professional: at least 21."),
          L("আগে লার্নার লাইসেন্স নিতে হবে।", "A learner licence comes first."),
        ],
      },
      {
        h: L("ধাপ", "Steps"),
        ordered: true,
        items: [
          L("এনআইডি দিয়ে বিআরটিএ সার্ভিস পোর্টালে অ্যাকাউন্ট খুলুন এবং লার্নারের আবেদন করুন।", "Create a BRTA Service Portal account with your NID and apply for a learner licence."),
          L("নির্ধারিত দিনে লার্নার ও কাগজপত্র নিয়ে পরীক্ষা কেন্দ্রে যান, বায়োমেট্রিক দিন।", "On the test date, bring the learner licence and documents, give biometrics."),
          L("এক কর্মদিবসের মধ্যে ফল অনলাইনে ও এসএমএসে আসবে।", "Results come online and by SMS within one working day."),
          L("পাস/ফেল সিলসহ লার্নার স্ক্যান করে আপলোড করুন (পেশাদারে ডোপ টেস্ট রিপোর্টও)।", "Upload the learner licence scan with the pass/fail seal (professional: also the dope test report)."),
          L("অস্থায়ী স্লিপ প্রিন্ট করে রাখুন; স্মার্ট কার্ড পরে।", "Print and keep the temporary slip; the smart card follows."),
        ],
      },
    ],
    uploads: [
      { what: L("আবেদনকারীর ছবি", "Applicant photo"), spec: L("সর্বোচ্চ ১৫০ KB (পিক্সেল মাপ উল্লেখ নেই)", "Max 150 KB (no pixel size stated)"), tool: "compress-image-to-150kb" },
      { what: L("মেডিকেল সার্টিফিকেট (রেজিস্টার্ড ডাক্তার)", "Medical certificate (registered doctor)"), spec: L("সর্বোচ্চ ৬০০ KB", "Max 600 KB"), tool: "compress-pdf-to-600kb" },
      { what: L("এনআইডির স্ক্যান কপি", "NID scan"), spec: L("সর্বোচ্চ ৬০০ KB", "Max 600 KB"), tool: "compress-image-to-600kb" },
      { what: L("ইউটিলিটি বিল (ঠিকানা ভিন্ন হলে)", "Utility bill (if address differs)"), spec: L("সর্বোচ্চ ৬০০ KB", "Max 600 KB"), tool: "compress-image-to-600kb" },
      { what: L("শিক্ষাগত যোগ্যতার সনদ", "Education certificate"), spec: L("সর্বোচ্চ ৬০০ KB", "Max 600 KB"), tool: "compress-pdf-to-600kb" },
    ],
    fees: {
      rows: [
        { item: L("লার্নার, ১ ক্যাটাগরি (যেমন শুধু কার)", "Learner, 1 category (e.g. car only)"), fee: L("৫১৮ টাকা", "518 Tk") },
        { item: L("লার্নার, ২ ক্যাটাগরি (যেমন কার ও মোটরসাইকেল)", "Learner, 2 categories (e.g. car and motorcycle)"), fee: L("৭৪৮ টাকা", "748 Tk") },
        { item: L("স্মার্ট কার্ড, অপেশাদার (১০ বছর)", "Smart card, non-professional (10 years)"), fee: L("৪,৪৯৭ টাকা", "4,497 Tk") },
        { item: L("স্মার্ট কার্ড, পেশাদার (৫ বছর)", "Smart card, professional (5 years)"), fee: L("২,৭৭২ টাকা", "2,772 Tk") },
        { item: L("ডাকে কার্ড পাঠাতে", "Card by post"), fee: L("অতিরিক্ত ৬০ টাকা", "60 Tk extra") },
      ],
      note: L("সূত্র পাতা হালনাগাদ: ৩০ জুন ২০২৬। নবায়নের ফি বিআরটিএর ফি ক্যালকুলেটরে দেখুন।", "Source page updated 30 June 2026. For renewal fees use BRTA's fee calculator."),
    },
    tools: ["compress-image-to-150kb", "compress-pdf-to-600kb", "document-scanner", "image-to-pdf"],
    faq: [
      {
        q: L("ড্রাইভিং লাইসেন্সের ছবির সাইজ কত?", "What photo size does the driving licence need?"),
        a: L("বিআরটিএ বলেছে ছবি সর্বোচ্চ ১৫০ কে.বি; পিক্সেল মাপ উল্লেখ নেই। অন্য কাগজের স্ক্যান সর্বোচ্চ ৬০০ কে.বি।", "BRTA says the photo must be at most 150 KB; no pixel size is given. Other document scans: at most 600 KB."),
      },
      {
        q: L("পুলিশ ভেরিফিকেশন লাগে?", "Is police verification needed?"),
        a: L("বর্তমানে ড্রাইভিং লাইসেন্সে পুলিশ ভেরিফিকেশন প্রতিবেদন প্রযোজ্য নয়।", "Police verification is currently not required for a driving licence."),
      },
    ],
    sources: [
      { url: "https://brta.gov.bd/pages/static-pages/6922e0e7933eb65569e2919e", label: "BRTA: ড্রাইভিং লাইসেন্স পাওয়ার প্রক্রিয়া (updated 30 June 2026)", checkedOn: C, quote: "আবেদনকারীর ছবি (সর্বোচ্চ ১৫০ কে.বি);" },
      { url: "https://bsp.brta.gov.bd/feeCalculator", label: "BRTA fee calculator", checkedOn: C },
    ],
    keywords: ["driving licence", "driving license", "ড্রাইভিং লাইসেন্স", "brta", "বিআরটিএ", "learner", "লার্নার", "150kb", "600kb"],
  },
  {
    slug: "police-clearance-guide",
    icon: "👮",
    name: L("পুলিশ ক্লিয়ারেন্স সার্টিফিকেট", "Police clearance certificate"),
    title: L("পুলিশ ক্লিয়ারেন্স অনলাইনে আবেদনের নিয়ম ও কাগজপত্র — অফিসিয়াল", "Police Clearance Certificate online — steps & documents (official)"),
    h1: L("পুলিশ ক্লিয়ারেন্স সার্টিফিকেট (PCC): শর্ত, কাগজ ও ধাপ", "Police Clearance Certificate (PCC): conditions, documents and steps"),
    desc: L(
      "বিদেশ যাওয়ার জন্য অনলাইনে পুলিশ ক্লিয়ারেন্সের আবেদন — পাসপোর্টের শর্ত, প্রয়োজনীয় স্ক্যান কপি, ৬টি ধাপ ও স্ট্যাটাস জানার উপায়। pcc.police.gov.bd থেকে।",
      "Applying online for a police clearance to go abroad — passport conditions, scans needed, the 6 steps and how to check status. From pcc.police.gov.bd.",
    ),
    portal: { url: "https://pcc.police.gov.bd/", label: "pcc.police.gov.bd" },
    intro: L(
      "অনলাইন পিসিসি মূলত বিদেশগামীদের জন্য। দেশের ভেতরের চাকরির জন্য জেলা ডিএসবি বা সিটি এসবি অফিসে যোগাযোগ করতে বলা হয়েছে।",
      "The online PCC is mainly for going abroad. For jobs inside Bangladesh, contact the district DSB or city SB office.",
    ),
    lists: [
      {
        h: L("শর্ত", "Conditions"),
        items: [
          L("পাসপোর্টের মেয়াদ কমপক্ষে ৩ মাস থাকতে হবে।", "Your passport must have at least 3 months' validity."),
          L("পাসপোর্টে লেখা স্থায়ী বা জরুরি ঠিকানার একটিকে বর্তমান ঠিকানা দিতে হবে এবং সেখানকার বাসিন্দা হতে হবে।", "Use the permanent or emergency address in your passport as the present address, and live there."),
          L("ঠিকানা ছাড়া এমআরপি হলে এনআইডি/জন্মনিবন্ধন/কাউন্সিলরের সনদের ফটোকপি ১ম শ্রেণির গেজেটেড কর্মকর্তা দ্বারা সত্যায়িত করে দিতে হবে।", "For an MRP without an address, submit an NID/birth certificate/councillor certificate copy attested by a first-class gazetted officer."),
          L("বিদেশ থেকে ইস্যু হওয়া পাসপোর্টে সর্বশেষ অ্যারাইভাল সিলের পাতার স্ক্যান আপলোড করতে হবে।", "For passports issued abroad, upload a scan of the page with the latest arrival seal."),
          L("প্রবাসীর পক্ষে অন্য কেউ সংগ্রহ করলে অনুমতিপত্র (Authorization Letter) আপলোড করতে হবে।", "If someone collects it for an expatriate, upload an authorization letter."),
        ],
      },
      {
        h: L("ধাপ", "Steps"),
        ordered: true,
        items: [
          L("ওয়েবসাইটে নিবন্ধন করুন — নিজের বা অন্যের পক্ষে আবেদন করা যায়।", "Register on the website — you can apply for yourself or someone else."),
          L("লগইন করে Apply মেনুতে ফর্ম পূরণ করুন।", "Log in and fill in the form under Apply."),
          L("প্রথম ধাপে ব্যক্তিগত তথ্য, দ্বিতীয় ধাপে বর্তমান ও স্থায়ী ঠিকানা দিন।", "Step 1: personal details; step 2: present and permanent address."),
          L("তৃতীয় ধাপে কাগজপত্রের স্ক্যান কপি আপলোড করুন (সত্যায়িত পাসপোর্টের তথ্য পাতা ইত্যাদি)।", "Step 3: upload scans (attested passport info page etc.)."),
          L("চতুর্থ ধাপে সাবমিট — এরপর আর পরিবর্তন করা যায় না।", "Step 4: submit — no changes after this."),
          L("চালানে ফি দিন এবং নির্দেশনা অনুসরণ করুন। স্ট্যাটাস: PCC S <নম্বর> লিখে 26969-এ এসএমএস।", "Pay by challan and follow the instructions. Status: SMS PCC S <number> to 26969."),
        ],
      },
    ],
    tools: ["document-scanner", "image-to-pdf", "compress-pdf", "authorization-letter"],
    sources: [
      { url: "https://pcc.police.gov.bd/", label: "Online Police Clearance (Bangladesh Police)", checkedOn: C, quote: "আবেদনকারীর কমপক্ষে ৩ মাস মেয়াদ সম্পন্ন পাসপোর্ট থাকতে হবে।" },
    ],
    keywords: ["police clearance", "পুলিশ ক্লিয়ারেন্স", "pcc", "police clearance online"],
  },
  {
    slug: "e-return-guide",
    icon: "🧾",
    name: L("অনলাইনে আয়কর রিটার্ন (ই-রিটার্ন)", "Income tax e-return"),
    title: L("অনলাইনে আয়কর রিটার্ন জমার নিয়ম ২০২৬-২৭ — রেজিস্ট্রেশন, কারা বাধ্য (NBR)", "Online income tax return 2026-27 — registration and who must file (NBR)"),
    h1: L("ই-রিটার্ন: রেজিস্ট্রেশন ও অনলাইনে রিটার্ন জমা", "e-Return: registration and filing online"),
    desc: L(
      "এনবিআরের etaxnbr.gov.bd-তে ই-রিটার্ন রেজিস্ট্রেশন (টিআইএন + নিজের নামে নিবন্ধিত সিম), পাসওয়ার্ডের নিয়ম, কোনো ডকুমেন্ট আপলোড লাগে না এবং কারা অনলাইনে জমা দিতে বাধ্য।",
      "Registering on NBR's etaxnbr.gov.bd (TIN + a SIM registered in your name), password rules, no document uploads, and who must file online.",
    ),
    portal: { url: "https://etaxnbr.gov.bd/", label: "etaxnbr.gov.bd" },
    intro: L(
      "২০২৬-২৭ কর বছরে সকল স্বাভাবিক ব্যক্তি করদাতার অনলাইনে রিটার্ন দাখিল বাধ্যতামূলক (৬৫+ বছর, বিশেষ চাহিদাসম্পন্ন, প্রবাসী ও মৃত করদাতার প্রতিনিধি ছাড়া)। ল্যাপটপ বা ডেস্কটপে করুন।",
      "For tax year 2026-27, online filing is mandatory for all individual taxpayers (except 65+, persons with disabilities, Bangladeshis abroad, and representatives of deceased taxpayers). Use a laptop or desktop.",
    ),
    lists: [
      {
        h: L("রেজিস্ট্রেশন", "Registration"),
        ordered: true,
        items: [
          L("আপনার টিআইএন এবং আপনার এনআইডিতে নিবন্ধিত সিমের মোবাইল নম্বর লাগবে (যাচাই: *16001# ডায়াল)।", "You need your TIN and a mobile number on a SIM registered to your NID (check by dialling *16001#)."),
          L("etaxnbr.gov.bd-তে “I am not registered yet” চাপুন, টিআইএন ও মোবাইল দিয়ে Verify করুন।", "On etaxnbr.gov.bd click “I am not registered yet”, enter TIN and mobile, then Verify."),
          L("মোবাইলে আসা ৬ সংখ্যার ওটিপি দিন, পাসওয়ার্ড সেট করে Register চাপুন।", "Enter the 6-digit OTP, set a password and click Register."),
          L("পাসওয়ার্ড কমপক্ষে ৮ অক্ষর — বড় হাতের, ছোট হাতের অক্ষর, সংখ্যা ও বিশেষ চিহ্ন থাকতে হবে।", "Password: at least 8 characters with upper case, lower case, a digit and a special character."),
        ],
      },
      {
        h: L("জানা দরকার", "Good to know"),
        items: [
          L("এ বছর অনলাইন রিটার্নে কোনো ডকুমেন্ট আপলোড করতে হবে না।", "No documents need to be uploaded for this year's online return."),
          L("রিটার্ন জমার প্রমাণ হিসেবে Acknowledgement slip ও টিআইএন সার্টিফিকেট ডাউনলোড করা যায়।", "You can download the acknowledgement slip and TIN certificate."),
          L("এনবিআরের পিডিএফ থেকে বাংলা কপি করলে ভাঙা লেখা আসতে পারে — কাগজের Bijoy→ইউনিকোড টুলে ঠিক করুন।", "Bangla copied from NBR PDFs can come out garbled — fix it with Kagoj's Bijoy→Unicode tool."),
        ],
      },
    ],
    tools: ["pdf-merge", "taka-in-words", "bijoy-to-unicode", "image-to-pdf"],
    sources: [
      { url: "https://nbr.gov.bd/uploads/news-scroller/FAQ_e-Return_-_2026.pdf", label: "NBR: FAQ e-Return 2026", checkedOn: C, quote: "এই বছরে অনলাইন রিটার্ন দাখিলে কোনো ডকুমেন্টস upload করতে হবে না।" },
    ],
    keywords: ["e-return", "ই-রিটার্ন", "income tax", "আয়কর রিটার্ন", "tax return", "nbr", "tin", "টিআইএন"],
  },
  {
    slug: "e-namjari-guide",
    icon: "🏡",
    name: L("জমির নামজারি ও খতিয়ান", "Land mutation & khatian"),
    title: L("অনলাইনে নামজারি (ই-মিউটেশন) ও খতিয়ানের কপি তোলার নিয়ম — কাগজপত্র", "e-Namjari (land mutation) and khatian copy online — documents"),
    h1: L("ই-নামজারি ও খতিয়ান (পর্চা): প্রয়োজনীয় কাগজ ও ধাপ", "e-Namjari & khatian (porcha): documents and steps"),
    desc: L(
      "জমির নামজারির আবেদনে কোন কাগজ লাগে, কত দিনে হয়, কেন বাতিল হয় এবং অনলাইনে খতিয়ানের সার্টিফাইড কপি তোলার ৬টি ধাপ — ভূমি মন্ত্রণালয়ের অফিসিয়াল পোর্টাল থেকে।",
      "Documents for land mutation, how long it takes, why applications are rejected, and the 6 steps to order a certified khatian copy online — from the Ministry of Land's portals.",
    ),
    portal: { url: "https://mutation.land.gov.bd/", label: "mutation.land.gov.bd" },
    intro: L(
      "বৈধভাবে জমির মালিক হলে সরকারি রেকর্ডে নিজের নামে হালনাগাদ করাকে মিউটেশন বা নামজারি বলে। সাধারণ ক্ষেত্রে সময় লাগে ২৮ কার্যদিবস। ভূমি হেল্পলাইন ১৬১২২।",
      "Mutation (namjari) updates the government record to your name after you legally acquire land. Normally 28 working days. Land helpline 16122.",
    ),
    lists: [
      {
        h: L("নামজারিতে যে কাগজ লাগে", "Documents for mutation"),
        items: [
          L("অনলাইনে পূরণ করা স্বাক্ষরিত আবেদন।", "Signed online application."),
          L("আবেদনকারীর ১ কপি পাসপোর্ট সাইজ ছবি (একাধিক হলে প্রত্যেকের)।", "One passport-size photo of each applicant."),
          L("পরিচয়পত্রের সত্যায়িত কপি (এনআইডি/জন্মনিবন্ধন/পাসপোর্ট/ড্রাইভিং লাইসেন্স)।", "Attested ID copy (NID/birth certificate/passport/driving licence)."),
          L("সংশ্লিষ্ট খতিয়ানের ফটোকপি বা সার্টিফাইড কপি।", "Photocopy or certified copy of the relevant khatian."),
          L("হালনাগাদ ভূমি উন্নয়ন কর পরিশোধের দাখিলা।", "Receipt (dakhila) of up-to-date land development tax."),
          L("সর্বশেষ জরিপের পর থেকে বায়া দলিলের কপি (প্রযোজ্য ক্ষেত্রে)।", "Copies of chain deeds since the last survey (if applicable)."),
          L("উত্তরাধিকারে পেলে তিন মাসের মধ্যে ইস্যু হওয়া ওয়ারিশ সনদ।", "If inherited: a heirship certificate issued within three months."),
        ],
      },
      {
        h: L("বাতিল হওয়ার সাধারণ কারণ", "Common rejection reasons"),
        items: [L("সংযুক্ত খতিয়ান অস্পষ্ট এবং ভূমি উন্নয়ন কর পরিশোধ না করা — তাই পরিষ্কার স্ক্যান দিন।", "An unclear khatian scan and unpaid land tax — so upload a clean scan.")],
      },
      {
        h: L("খতিয়ানের সার্টিফাইড কপি (dlrms.land.gov.bd)", "Certified khatian copy (dlrms.land.gov.bd)"),
        ordered: true,
        items: [
          L("খতিয়ান অনুসন্ধান করুন।", "Search for the khatian."),
          L("কার্টে যোগ করুন।", "Add it to the cart."),
          L("আবেদন ফর্ম পূরণ করে চেকআউট করুন।", "Fill in the form and check out."),
          L("অনলাইনে ফি দিন।", "Pay online."),
          L("ডিসি অফিস খতিয়ান প্রস্তুত করবে।", "The DC office prepares the khatian."),
          L("ডাক বিভাগের মাধ্যমে খতিয়ান পাবেন।", "It arrives by post."),
        ],
      },
    ],
    tools: ["document-scanner", "compress-pdf", "pdf-merge", "land-measurement-calculator", "passport-photo-print"],
    sources: [
      { url: "https://mutation.land.gov.bd/query", label: "e-Namjari FAQ (Ministry of Land)", checkedOn: C, quote: "আবেদনে সংযুক্ত খতিয়ান অষ্পষ্ট ও ভূমি উন্নয়ন কর পরিশোধ না করা ।" },
      { url: "https://dlrms.land.gov.bd/", label: "DLRMS: ভূমি রেকর্ড ও ম্যাপ", checkedOn: C, quote: "ধাপ ৫ ডিসি অফিস কর্তৃক খতিয়ান প্রস্তুত" },
    ],
    keywords: ["namjari", "নামজারি", "mutation", "মিউটেশন", "khatian", "খতিয়ান", "porcha", "পর্চা", "জমি"],
  },
  {
    slug: "certificate-attestation-guide",
    icon: "🎓",
    name: L("সনদ সত্যায়ন ও অ্যাপোস্টিল (MOFA)", "Certificate attestation & apostille (MOFA)"),
    title: L("পররাষ্ট্র মন্ত্রণালয়ে সনদ সত্যায়ন ও অ্যাপোস্টিল — অনলাইনে mygov.bd-তে, ফি", "MOFA certificate attestation & apostille online via mygov.bd — fees"),
    h1: L("বিদেশে পাঠানোর জন্য সনদ সত্যায়ন ও অ্যাপোস্টিল", "Attesting certificates and apostille for use abroad"),
    desc: L(
      "পররাষ্ট্র মন্ত্রণালয়ের সত্যায়ন/অ্যাপোস্টিল এখন mygov.bd-তে অনলাইনে: সনদ JPEG/JPG/PNG হিসেবে আপলোড, শিক্ষা সনদ প্রতি পৃষ্ঠা ২০০ টাকা, ৫ কর্মদিবস। সেবা প্রদান প্রতিশ্রুতি থেকে।",
      "MOFA attestation/apostille is now online on mygov.bd: upload certificates as JPEG/JPG/PNG, education certificates 200 Tk per page, 5 working days. From MOFA's citizen charter.",
    ),
    portal: { url: "https://www.mygov.bd/", label: "mygov.bd" },
    intro: L(
      "পররাষ্ট্র মন্ত্রণালয়ের সেবা প্রদান প্রতিশ্রুতি অনুযায়ী আবেদন mygov.bd-তে অ্যাকাউন্ট খুলে করতে হয়। সনদ শুধু ছবি ফরম্যাটে (JPEG, JPG বা PNG) আপলোড হয়।",
      "Per MOFA's citizen charter you apply by creating an account on mygov.bd. Certificates are uploaded as images only (JPEG, JPG or PNG).",
    ),
    lists: [
      {
        h: L("ধাপ", "Steps"),
        ordered: true,
        items: [
          L("mygov.bd-তে রেজিস্ট্রেশন করে অ্যাকাউন্ট খুলুন।", "Register on mygov.bd."),
          L("সনদের ধরন অনুযায়ী আবেদনের অপশন বাছুন।", "Choose the option for your certificate type."),
          L("ফর্ম পূরণ করে সনদ JPEG/JPG/PNG হিসেবে আপলোড করুন (পিডিএফ থাকলে আগে ছবিতে রূপান্তর করুন)।", "Fill the form and upload the certificate as JPEG/JPG/PNG (convert PDFs to images first)."),
          L("অ্যাপোস্টিল ইস্যু হলে এসএমএস আসবে; মাইগভ অ্যাকাউন্ট থেকে ডাউনলোড করুন।", "You'll get an SMS when the apostille is issued; download it from your MyGov account."),
        ],
      },
      {
        h: L("জানা দরকার", "Good to know"),
        items: [
          L("শিক্ষা সনদ (বোর্ড/বিশ্ববিদ্যালয়/স্কুল/কলেজ/মাদ্রাসা): মূল বা সাময়িক সনদের স্ক্যান কপি।", "Education certificates (board/university/school/college/madrasa): scan of the original or provisional certificate."),
          L("এনআইডি, জন্মসনদ, চারিত্রিক সনদ, বিবাহ সনদ ইত্যাদির ক্ষেত্রে আগে নোটারি করা স্ক্যান কপি লাগে।", "NID, birth certificate, character certificate, marriage certificate etc. need a notarised scan first."),
        ],
      },
    ],
    uploads: [{ what: L("সনদের স্ক্যান", "Certificate scan"), spec: L("JPEG, JPG বা PNG (সাইজ সীমা উল্লেখ নেই)", "JPEG, JPG or PNG (no size limit stated)"), tool: "pdf-to-image" }],
    fees: {
      rows: [{ item: L("শিক্ষা সনদ সত্যায়ন", "Education certificate attestation"), fee: L("প্রতি পৃষ্ঠা ২০০ টাকা (অনলাইনে), ৫ কর্মদিবস", "200 Tk per page (online), 5 working days") }],
      note: L("সূত্র: পররাষ্ট্র মন্ত্রণালয়ের সেবা প্রদান প্রতিশ্রুতি, পাতা হালনাগাদ ২৫ নভেম্বর ২০২৬। অনেক অন্য সনদ বিনামূল্যে।", "Source: MOFA citizen charter, page updated 25 November 2026. Many other documents are free."),
    },
    tools: ["pdf-to-image", "document-scanner", "compress-image", "image-converter"],
    sources: [
      { url: "https://mofa.gov.bd/pages/static-pages/694032e335ce18e1c0563e71", label: "MOFA: সেবা প্রদান প্রতিশ্রুতি (updated 25 Nov 2026)", checkedOn: C, quote: "কাঙ্ক্ষিত সনদপত্র নির্ধারিত ফরম্যাটে (JPEG, JPG বা PNG) সংযুক্তি হিসেবে আপলোড করতে হবে।" },
    ],
    keywords: ["attestation", "সত্যায়ন", "apostille", "অ্যাপোস্টিল", "mofa", "পররাষ্ট্র মন্ত্রণালয়", "certificate attestation", "mygov"],
  },
  {
    slug: "kb-mb-explained",
    icon: "📏",
    name: L("KB, MB ও পিক্সেল — সহজ ব্যাখ্যা", "KB, MB and pixels explained"),
    title: L("কত KB-তে ১ MB? KB, MB ও পিক্সেল সহজ বাংলায় — ফর্মের ছবির জন্য", "How many KB in 1 MB? KB, MB and pixels explained for form uploads"),
    h1: L("KB, MB ও পিক্সেল — অনলাইন ফর্মের জন্য যা জানা দরকার", "KB, MB and pixels — what online forms mean"),
    desc: L(
      "ফর্মে “১০০ KB-এর নিচে” বা “৩০০×৩০০ পিক্সেল” মানে কী, কত KB-তে ১ MB, ফাইলের সাইজ কীভাবে দেখবেন ও কমাবেন — সহজ ভাষায়।",
      "What “under 100 KB” or “300×300 pixels” means on a form, how many KB make 1 MB, and how to check and reduce file size — in plain words.",
    ),
    portal: { url: "https://kagoj.pages.dev/", label: "Kagoj" },
    intro: L(
      "KB/MB হলো ফাইলের ওজন (কত জায়গা নেয়), আর পিক্সেল হলো ছবির মাপ (চওড়া × উঁচু)। ফর্ম সাধারণত দুটোই বলে দেয়, এবং দুটোই মানতে হয়।",
      "KB/MB is a file's weight (how much space it takes); pixels are the picture's size (width × height). Forms usually state both, and both must be met.",
    ),
    lists: [
      {
        h: L("মূল কথা", "The basics"),
        items: [
          L("১ MB = ১০০০ KB (অনেক জায়গায় ১০২৪ KB ধরা হয়; নিরাপদ থাকতে ১০০০ ধরে হিসাব করুন)।", "1 MB = 1000 KB (some systems use 1024; to be safe, count 1000)."),
          L("“১০০ KB-এর নিচে” মানে ফাইলের সাইজ ১০০ KB বা কম — ৯৮ KB চলবে, ১০২ KB চলবে না।", "“Under 100 KB” means 100 KB or less — 98 KB is fine, 102 KB is not."),
          L("“৩০০×৩০০ পিক্সেল” মানে চওড়া ৩০০ ও উঁচু ৩০০ বিন্দু — প্রথম সংখ্যা প্রস্থ, দ্বিতীয়টি উচ্চতা।", "“300×300 pixels” means 300 dots wide and 300 tall — first width, then height."),
          L("পিক্সেল কমালে KB-ও কমে; কোয়ালিটি কমালেও KB কমে। কাগজ দুটো মিলিয়ে সবচেয়ে ভালো ছবি দেয়।", "Fewer pixels means fewer KB; lower quality also means fewer KB. Kagoj balances both for the best-looking file."),
          L("মিলিমিটারে মাপ (যেমন ৩৫×৪৫ মিমি) প্রিন্টের জন্য; ৩০০ DPI-তে ৩৫×৪৫ মিমি = ৪১৩×৫৩১ পিক্সেল।", "Millimetre sizes (e.g. 35×45 mm) are for print; at 300 DPI, 35×45 mm = 413×531 px."),
        ],
      },
      {
        h: L("ফাইলের সাইজ কীভাবে দেখবেন", "How to check a file's size"),
        items: [
          L("অ্যান্ড্রয়েড: গ্যালারি/ফাইলসে ছবি খুলে ⋮ → Details/Info।", "Android: open the photo in Gallery/Files → ⋮ → Details/Info."),
          L("আইফোন: ফটোসে ছবি খুলে ⓘ বোতাম।", "iPhone: open the photo in Photos and tap ⓘ."),
          L("কম্পিউটার: ফাইলে রাইট-ক্লিক → Properties (Windows) বা Get Info (Mac)।", "Computer: right-click → Properties (Windows) or Get Info (Mac)."),
          L("কাগজের প্রতিটি টুল ফলাফলের সাইজ KB-তে দেখায় এবং সীমার মধ্যে হলে সবুজ টিক দেয়।", "Every Kagoj tool shows the result size in KB and a green tick when it's within the limit."),
        ],
      },
    ],
    tools: ["compress-image", "photo-signature-resize", "compress-pdf", "resize-image-in-mm"],
    faq: [
      { q: L("১ MB সমান কত KB?", "How many KB in 1 MB?"), a: L("১০০০ KB (কিছু সিস্টেমে ১০২৪ KB)। ফর্মের সীমা মানতে ১০০০ ধরে হিসাব করা নিরাপদ।", "1000 KB (1024 on some systems). Counting 1000 is the safe choice for form limits.") },
      { q: L("২০০ KB কি ১ MB-এর চেয়ে ছোট?", "Is 200 KB smaller than 1 MB?"), a: L("হ্যাঁ, ১ MB প্রায় ১০০০ KB, তাই ২০০ KB তার পাঁচ ভাগের এক ভাগ।", "Yes — 1 MB is about 1000 KB, so 200 KB is a fifth of it.") },
    ],
    sources: [],
    keywords: ["kb", "mb", "কত kb", "1 mb koto kb", "pixel", "পিক্সেল", "file size", "ফাইল সাইজ"],
  },
  {
      slug: "passport-size-photo-size-bangladesh",
      icon: "📏",
      name: L("পাসপোর্ট সাইজ ছবির মাপ", "Passport-size photo size"),
      title: L(
        "পাসপোর্ট সাইজ ছবির মাপ কত? মিমি, পিক্সেল ও ইঞ্চিতে — বাংলাদেশ ২০২৬ (অফিসিয়াল সূত্রসহ)",
        "Passport-size photo size in Bangladesh: mm, pixels and inches (2026, official sources)",
      ),
      h1: L("পাসপোর্ট সাইজ ছবির মাপ: কোন ফর্মে কত মিমি বা কত পিক্সেল", "Passport-size photo size: how many mm or pixels each form wants"),
      desc: L(
        "এমআরপি ফর্মের ৫৫×৪৫ মিমি ছবি, শিশুর ই-পাসপোর্টের ৩R ছবি, বিসিএস ও টেলিটক ফর্মের ৩০০×৩০০ পিক্সেল — অফিসিয়াল কাগজ থেকে মাপ, আর মিমি থেকে পিক্সেল বের করার সহজ হিসাব।",
        "The 55×45 mm MRP form photo, the 3R photo for a child's e-Passport, the 300×300 px photo on BCS and Teletalk forms — sizes from official papers, plus the simple maths to turn mm into pixels.",
      ),
      portal: { url: "https://dip.gov.bd/", label: "dip.gov.bd" },
      intro: L(
        "“পাসপোর্ট সাইজ” বললে সবাই একই মাপ বোঝায় না। কাগজে লাগানোর ছবি মাপা হয় মিলিমিটারে, আর অনলাইন ফর্মের ছবি মাপা হয় পিক্সেল ও KB-তে। তাই যে ফর্ম পূরণ করছেন, তার বিজ্ঞপ্তিতে লেখা মাপটাই আসল — নিচে অফিসিয়াল কাগজ থেকে কয়েকটি উদাহরণ দেওয়া হলো।",
        "“Passport size” does not mean one fixed size. Photos glued on paper are measured in millimetres; photos uploaded to online forms are measured in pixels and KB. The size written in your form's own notice is the one that counts — below are examples taken from official papers.",
      ),
      lists: [
        {
          h: L("কাগজে লাগানোর ছবি (মিলিমিটারে)", "Printed photos (in millimetres)"),
          items: [
            L(
              "এমআরপি পাসপোর্ট আবেদন ফর্ম (ডি.আই.পি ফরম-১): আবেদনকারীর একটি রঙিন ছবি, মাপ ৫৫ × ৪৫ মিমি। আঠা দিয়ে লাগিয়ে ছবির ওপর সত্যায়ন করতে হয়।",
              "MRP passport application form (DIP Form-1): one colour photo of the applicant, 55 × 45 mm, glued on and attested across the photo.",
            ),
            L(
              "একই ফর্মে ১৫ বছরের কম বয়সী আবেদনকারীর বাবা ও মায়ের একটি করে রঙিন ছবি লাগে, মাপ ৩০ × ২৫ মিমি।",
              "On the same form, an applicant under 15 also needs one colour photo each of the father and mother, 30 × 25 mm.",
            ),
            L(
              "এই এমআরপি ফর্মের পিডিএফটি ২০১০ সালের, তবে এখনও dip.gov.bd-তে দেওয়া আছে। ই-পাসপোর্টে বড়দের ছবি আবেদনের দিন বায়োমেট্রিকের সময় তোলা হয়, তাই আলাদা ছবি জমা দিতে হয় না।",
              "This MRP form PDF dates from 2010 but is still linked on dip.gov.bd. For the e-Passport, adults are photographed during biometric enrolment, so no separate photo is submitted.",
            ),
            L(
              "ই-পাসপোর্ট, ৬ বছর পর্যন্ত শিশু (লন্ডন হাইকমিশনের নিয়ম): ৩R মাপের ল্যাবে প্রিন্ট করা ছবি — ৮৯ × ১২৭ মিমি (৩.৫ × ৫ ইঞ্চি), সাদা ব্যাকগ্রাউন্ড, ২ কপি, ৩ মাসের বেশি পুরোনো নয়।",
              "e-Passport, children up to 6 (London High Commission rule): a 3R lab-printed photo — 89 × 127 mm (3.5 × 5 in), white background, 2 copies, not older than 3 months.",
            ),
            L(
              "দেশের পাসপোর্ট অফিসে শিশুর ছবির ব্যাকগ্রাউন্ড কোন রঙের হবে, তা epassport.gov.bd-র কাগজপত্রের তালিকায় মিলিয়ে নিন — আমরা এবার পোর্টালটি খুলতে পারিনি।",
              "For a child's photo at a passport office inside Bangladesh, check the background colour in the documents list on epassport.gov.bd — the portal was down when we checked.",
            ),
          ],
        },
        {
          h: L("অনলাইন ফর্মের ছবি (পিক্সেলে)", "Online form photos (in pixels)"),
          items: [
            L(
              "৫১তম বিসিএস (বিশেষ) পরীক্ষা-২০২৬ (পিএসসি): ছবি ঠিক ৩০০ × ৩০০ পিক্সেল, ১০০ KB-এর বেশি নয়, রঙিন, সানগ্লাস ছাড়া, ৩ মাসের মধ্যে তোলা।",
              "51st BCS (Special) Exam 2026 (PSC): photo exactly 300 × 300 px, at most 100 KB, in colour, no sunglasses, taken within 3 months.",
            ),
            L(
              "একই বিজ্ঞপ্তিতে স্বাক্ষর ঠিক ৩০০ × ৮০ পিক্সেল, ৬০ KB-এর বেশি নয়।",
              "The same circular wants the signature at exactly 300 × 80 px, at most 60 KB.",
            ),
            L(
              "প্রাথমিক শিক্ষা অধিদপ্তরের (টেলিটক) আবেদন নির্দেশিকা: ছবি ৩০০ × ৩০০ পিক্সেল, স্বাক্ষর ৩০০ × ৮০ পিক্সেল।",
              "Directorate of Primary Education (Teletalk) application instructions: photo 300 × 300 px, signature 300 × 80 px.",
            ),
            L(
              "জিএসটি গুচ্ছ ভর্তি ২০২৬-২৭: সাদা ব্যাকগ্রাউন্ডে সদ্য তোলা ৩০০ × ৩০০ পিক্সেলের রঙিন jpg ছবি, ১০০ KB-এর বেশি নয়। দুই কান দেখা যেতে হবে, মুখ থাকবে ছবির উচ্চতার দুই-তৃতীয়াংশ জুড়ে, স্কুল-কলেজের ইউনিফর্ম চলবে না।",
              "GST cluster admission 2026-27: a recent 300 × 300 px colour jpg on a white background, at most 100 KB. Both ears visible, face filling two-thirds of the photo's height, no school/college uniform.",
            ),
            L(
              "সব ফর্মের মাপ এক নয় — প্রতিটি বিজ্ঞপ্তি আলাদা করে পড়ুন। কাগজের প্রিসেট তালিকায় আরও অনেক ফর্মের মাপ সূত্রসহ দেওয়া আছে।",
              "Forms differ — read each notice separately. Kagoj's preset list has sizes for many more forms, each with its source.",
            ),
          ],
        },
        {
          h: L("মিমি, সেমি, ইঞ্চি ও পিক্সেলের হিসাব", "Converting mm, cm, inches and pixels"),
          items: [
            L("১ ইঞ্চি = ২.৫৪ সেমি = ২৫.৪ মিমি।", "1 inch = 2.54 cm = 25.4 mm."),
            L(
              "DPI মানে প্রতি ইঞ্চিতে কতগুলো পিক্সেল (বিন্দু) ছাপা হবে। নিচের সব হিসাব ৩০০ DPI ধরে করা — প্রিন্টার অন্য DPI-তে ছাপলে পিক্সেলের সংখ্যাও বদলাবে।",
              "DPI means how many pixels (dots) are printed per inch. The sums below assume 300 DPI — at a different DPI the pixel counts change.",
            ),
            L(
              "সূত্র: পিক্সেল = মিমি ÷ ২৫.৪ × DPI। উল্টোটা: মিমি = পিক্সেল ÷ DPI × ২৫.৪।",
              "Formula: pixels = mm ÷ 25.4 × DPI. The other way: mm = pixels ÷ DPI × 25.4.",
            ),
            L(
              "৫৫ × ৪৫ মিমি (লম্বায় ৫৫, চওড়ায় ৪৫ ধরে) ৩০০ DPI-তে: চওড়া ৪৫ ÷ ২৫.৪ × ৩০০ ≈ ৫৩১, উঁচু ৫৫ ÷ ২৫.৪ × ৩০০ ≈ ৬৫০ — মানে প্রায় ৫৩১ × ৬৫০ পিক্সেল।",
              "55 × 45 mm (taking 55 as height, 45 as width) at 300 DPI: width 45 ÷ 25.4 × 300 ≈ 531, height 55 ÷ 25.4 × 300 ≈ 650 — about 531 × 650 px.",
            ),
            L(
              "৩০ × ২৫ মিমি ৩০০ DPI-তে প্রায় ২৯৫ × ৩৫৪ পিক্সেল (চওড়া × উঁচু)।",
              "30 × 25 mm at 300 DPI is about 295 × 354 px (width × height).",
            ),
            L(
              "৩R (৩.৫ × ৫ ইঞ্চি) ৩০০ DPI-তে: ৩.৫ × ৩০০ = ১০৫০ আর ৫ × ৩০০ = ১৫০০, মানে ১০৫০ × ১৫০০ পিক্সেল।",
              "3R (3.5 × 5 in) at 300 DPI: 3.5 × 300 = 1050 and 5 × 300 = 1500, so 1050 × 1500 px.",
            ),
            L(
              "উল্টো দিকে: ৩০০ × ৩০০ পিক্সেলের ছবি ৩০০ DPI-তে প্রিন্ট করলে হয় মাত্র ১ × ১ ইঞ্চি (২৫.৪ মিমি)। তাই অনলাইনের ছোট ছবি প্রিন্টে দিলে ঝাপসা বা ছোট আসে — প্রিন্টের জন্য মূল বড় ছবি রাখুন।",
              "The other way round: a 300 × 300 px photo printed at 300 DPI is only 1 × 1 inch (25.4 mm). So a small upload photo prints small or blurry — keep the original large photo for printing.",
            ),
            L(
              "অনলাইন ফর্ম DPI দেখে না, দেখে শুধু পিক্সেল আর KB। DPI কাজে লাগে কেবল প্রিন্টের সময়।",
              "Online forms ignore DPI; they only check pixels and KB. DPI matters only when printing.",
            ),
          ],
        },
        {
          h: L("সঠিক মাপের ছবি বানানোর ধাপ", "Steps to make a photo the right size"),
          ordered: true,
          items: [
            L("বিজ্ঞপ্তি বা ফর্মে লেখা মাপ (পিক্সেল বা মিমি), সর্বোচ্চ KB আর ব্যাকগ্রাউন্ডের রং খুঁজে নিন।", "Find the size (pixels or mm), maximum KB and background colour in the notice or form."),
            L("ভালো আলোয়, সোজা তাকিয়ে, সাদামাটা দেয়ালের সামনে ছবি তুলুন।", "Take the photo in good light, looking straight ahead, in front of a plain wall."),
            L("সাদা ব্যাকগ্রাউন্ড লাগলে “ছবির ব্যাকগ্রাউন্ড সাদা” টুল ব্যবহার করুন।", "If a white background is needed, use the photo-background-white tool."),
            L("পিক্সেলে মাপ লাগলে ছবি-স্বাক্ষর রিসাইজ টুল, মিমিতে লাগলে মিমিতে রিসাইজ টুল ব্যবহার করুন।", "For pixel sizes use the photo & signature resizer; for mm sizes use resize-in-mm."),
            L("ফাইল সীমার চেয়ে বড় হলে কম্প্রেস করে KB কমান।", "If the file is over the limit, compress it to bring the KB down."),
            L("কাগজে লাগানোর জন্য পাসপোর্ট ছবি প্রিন্ট শিটে এক পাতায় কয়েক কপি সাজিয়ে প্রিন্ট করুন।", "For paper forms, arrange several copies on one sheet with the passport photo print tool."),
          ],
        },
      ],
      uploads: [
        { what: L("বিসিএস (পিএসসি) ছবি", "BCS (PSC) photo"), spec: L("৩০০ × ৩০০ পিক্সেল, সর্বোচ্চ ১০০ KB", "300 × 300 px, max 100 KB"), tool: "photo-signature-resize" },
        { what: L("বিসিএস (পিএসসি) স্বাক্ষর", "BCS (PSC) signature"), spec: L("৩০০ × ৮০ পিক্সেল, সর্বোচ্চ ৬০ KB", "300 × 80 px, max 60 KB"), tool: "photo-signature-resize" },
        { what: L("জিএসটি ভর্তি ছবি", "GST admission photo"), spec: L("৩০০ × ৩০০ পিক্সেল, jpg, সাদা ব্যাকগ্রাউন্ড, সর্বোচ্চ ১০০ KB", "300 × 300 px, jpg, white background, max 100 KB"), tool: "photo-background-white" },
        { what: L("এমআরপি ফর্মের ছবি (প্রিন্ট)", "MRP form photo (print)"), spec: L("৫৫ × ৪৫ মিমি, রঙিন", "55 × 45 mm, colour"), tool: "resize-image-in-mm" },
        { what: L("শিশুর ই-পাসপোর্ট ছবি (লন্ডন হাইকমিশন)", "Child's e-Passport photo (London High Commission)"), spec: L("৩R: ৮৯ × ১২৭ মিমি, ল্যাব প্রিন্ট, সাদা ব্যাকগ্রাউন্ড", "3R: 89 × 127 mm, lab print, white background"), tool: "resize-image-in-mm" },
      ],
      tools: ["photo-signature-resize", "resize-image-in-mm", "photo-background-white", "compress-image", "passport-photo-print"],
      faq: [
        {
          q: L("পাসপোর্ট সাইজ ছবির মাপ কত?", "What is the passport-size photo size?"),
          a: L(
            "একটাই নির্দিষ্ট মাপ নেই — ফর্ম অনুযায়ী বদলায়। dip.gov.bd-র এমআরপি ফর্মে ৫৫ × ৪৫ মিমি লেখা, আর বিসিএস, প্রাথমিক শিক্ষা বা জিএসটি-র মতো অনলাইন ফর্মে ৩০০ × ৩০০ পিক্সেল চাওয়া হয়। আপনার ফর্মের বিজ্ঞপ্তিতে যা লেখা, সেটাই মানুন।",
            "There is no single size — it depends on the form. The MRP form on dip.gov.bd says 55 × 45 mm, while online forms such as BCS, Primary Education and GST ask for 300 × 300 px. Follow what your form's notice says.",
          ),
        },
        {
          q: L("৩০০ × ৩০০ পিক্সেল ছবি কত সেমি?", "How many cm is a 300 × 300 px photo?"),
          a: L(
            "এটা DPI-র ওপর নির্ভর করে। ৩০০ DPI-তে প্রিন্ট করলে ১ × ১ ইঞ্চি, মানে ২.৫৪ × ২.৫৪ সেমি। অনলাইনে জমা দিতে সেমি নিয়ে ভাবতে হয় না — শুধু পিক্সেল আর KB ঠিক রাখুন।",
            "It depends on DPI. Printed at 300 DPI it is 1 × 1 inch, i.e. 2.54 × 2.54 cm. For online upload, cm doesn't matter — just get the pixels and KB right.",
          ),
        },
        {
          q: L("৫৫ × ৪৫ মিমি ছবি কত পিক্সেল?", "How many pixels is a 55 × 45 mm photo?"),
          a: L(
            "৩০০ DPI ধরে প্রায় ৫৩১ পিক্সেল চওড়া আর ৬৫০ পিক্সেল উঁচু (৪৫ ÷ ২৫.৪ × ৩০০ এবং ৫৫ ÷ ২৫.৪ × ৩০০)।",
            "At 300 DPI, about 531 px wide and 650 px tall (45 ÷ 25.4 × 300 and 55 ÷ 25.4 × 300).",
          ),
        },
        {
          q: L("৩R সাইজ ছবি কত বড়?", "How big is a 3R photo?"),
          a: L(
            "লন্ডন হাইকমিশনের ই-পাসপোর্ট পাতায় ৩R মানে ৮৯ × ১২৭ মিমি (৩.৫ × ৫ ইঞ্চি)। ৩০০ DPI-তে এটা ১০৫০ × ১৫০০ পিক্সেল।",
            "The London High Commission's e-Passport page gives 3R as 89 × 127 mm (3.5 × 5 in). At 300 DPI that is 1050 × 1500 px.",
          ),
        },
        {
          q: L("ই-পাসপোর্টের জন্য কি ছবি নিয়ে যেতে হয়?", "Do I need to bring a photo for the e-Passport?"),
          a: L(
            "বড়দের ছবি আবেদনের দিন অফিসেই তোলা হয়। লন্ডন হাইকমিশন বলছে, হালকা রঙের পোশাকে (সাদা, আকাশি, ছাই) ছবি তোলা আটকে যেতে পারে, তাই গাঢ় রঙের পোশাক পরুন। ৬ বছর পর্যন্ত শিশুর জন্য ৩R ল্যাব প্রিন্ট ছবি নিতে হয়। দেশের অফিসের নিয়ম epassport.gov.bd-তে মিলিয়ে নিন।",
            "Adults are photographed at the office on the day. The London High Commission says light-coloured clothes (white, sky, ash) can cause the photo capture to be refused, so wear a darker colour. Children up to 6 need a 3R lab-printed photo. Check the rules for offices in Bangladesh on epassport.gov.bd.",
          ),
        },
      ],
      sources: [
        {
          url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/f1c1fc93aa8c4a9187d59bde1537c641.pdf",
          label: "Department of Immigration & Passports — MRP application form (DIP Form-1, PDF linked from dip.gov.bd)",
          checkedOn: "2026-12-12",
          quote: "আবেদনকারীর একটি রঙিন ৫৫ × ৪৫ মিঃমিঃ আকারের ছবি আঠা দিয়ে লাগানোর পর সত্যায়ন করতে হবে",
        },
        {
          url: "https://bhclondon.org.uk/e-passport-application",
          label: "Bangladesh High Commission, London — e-Passport application",
          checkedOn: "2026-12-12",
          quote: "3R: 89 × 127 mm (3.5 in × 5 in) size lab printed white background photo",
        },
        {
          url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bpsc/2026/8/4b70ae19-3f03-409c-8367-8ba77a8f1468.pdf",
          label: "Bangladesh Public Service Commission — 51st BCS (Special) Exam 2026 circular, 24 Sep 2026",
          checkedOn: "2026-12-12",
          quote: "300 × 300 (দৈর্ঘ্য × প্রস্থ) pixel এর কম বা বেশি নয় এবং File Size 100 KB এর বেশি নয়",
        },
        {
          url: "http://dpe.teletalk.com.bd/docs/DPE-Application-Instructions.pdf",
          label: "Directorate of Primary Education — online application instructions (Teletalk)",
          checkedOn: "2026-12-12",
          quote: "প্রার্থীর ছবি সাইজ (300 x 300 Pixel) এবং স্বাক্ষর সাইজ (300 x 80 Pixel)",
        },
        {
          url: "https://gstadmission.ac.bd/site/photo-guideline",
          label: "GST cluster admission 2026-27 — photo & selfie guideline",
          checkedOn: "2026-12-12",
          quote: "সাদা ব্যাকগ্রাউন্ডের সদ্য তোলা ৩০০×৩০০ পিক্সেল সাইজের স্পষ্ট (Studio Quality) রঙ্গিন jpg ফরমেটের ছবি (সাইজ ১০০KB এর বেশী নয়)",
        },
      ],
      keywords: [
        "passport size photo size",
        "passport size photo size in bangladesh",
        "পাসপোর্ট সাইজ ছবির মাপ",
        "পাসপোর্ট সাইজ ছবি কত পিক্সেল",
        "passport size chobir map koto",
        "passport size photo size in cm",
        "e passport photo size bangladesh",
        "300x300 pixel photo",
        "55x45 mm photo",
        "3R photo size",
        "ছবির সাইজ কত হবে",
        "mm to pixel",
      ],
    },
  {
      slug: "teletalk-job-apply-guide",
      icon: "📲",
      name: L("টেলিটকে সরকারি চাকরির আবেদন", "Govt job application on Teletalk"),
      title: L(
        "টেলিটকে সরকারি চাকরির আবেদনের নিয়ম: ছবি-স্বাক্ষরের সাইজ, SMS-এ ফি জমা ও User ID উদ্ধার",
        "Teletalk govt job apply: photo & signature size, SMS fee payment, User ID recovery (official)",
      ),
      h1: L("টেলিটক (teletalk.com.bd) দিয়ে সরকারি চাকরির আবেদন — ধাপে ধাপে", "Applying for Bangladesh govt jobs through Teletalk — step by step"),
      desc: L(
        "টেলিটকের সাইটে অনলাইন ফর্ম পূরণ, ছবি ৩০০×৩০০ পিক্সেল (১০০ KB) ও স্বাক্ষর ৩০০×৮০ পিক্সেল (৬০ KB), দুইটি SMS-এ ১৬২২২ নম্বরে ফি জমা, প্রবেশপত্র ডাউনলোড আর হারানো User ID/পাসওয়ার্ড ফেরত পাওয়ার নিয়ম — টেলিটকের অফিসিয়াল পাতা ও বিজ্ঞপ্তি থেকে।",
        "Filling the online form on a Teletalk job site, photo 300×300 px (100 KB) and signature 300×80 px (60 KB), paying the fee with two SMS to 16222, downloading the admit card and recovering a lost User ID/password — from official Teletalk pages and circulars.",
      ),
      portal: { url: "https://alljobs.teletalk.com.bd/", label: "alljobs.teletalk.com.bd" },
      intro: L(
        "বেশিরভাগ সরকারি চাকরির আবেদন টেলিটকের মাধ্যমে হয়। প্রতিটি প্রতিষ্ঠানের আলাদা ঠিকানা থাকে, যেমন dpe.teletalk.com.bd বা bpsc.teletalk.com.bd — সঠিক ঠিকানা বিজ্ঞপ্তিতেই লেখা থাকে। নিয়ম প্রায় একই: অনলাইনে ফর্ম, তারপর টেলিটক প্রিপেইড সিম থেকে SMS-এ ফি। তবে SMS-এর কোড, ফি আর শেষ তারিখ প্রতিটি বিজ্ঞপ্তিতে আলাদা, তাই আবেদনের আগে বিজ্ঞপ্তিটা ভালো করে পড়ে নিন।",
        "Most Bangladesh government job applications go through Teletalk. Each organisation has its own address, such as dpe.teletalk.com.bd or bpsc.teletalk.com.bd — the exact one is printed in the circular. The process is nearly the same everywhere: an online form, then the fee by SMS from a Teletalk prepaid SIM. But the SMS code, the fee and the deadline differ in every circular, so read the circular carefully before you apply.",
      ),
      lists: [
        {
          h: L("আবেদনের ধাপ", "Steps to apply"),
          ordered: true,
          items: [
            L("বিজ্ঞপ্তিতে দেওয়া টেলিটকের ওয়েব ঠিকানায় যান এবং Application Form লিংকে ক্লিক করে পদ বেছে নিন।", "Open the Teletalk web address given in the circular, click Application Form and choose the post."),
            L("প্রথমে শিক্ষাগত যোগ্যতা যাচাই হয় (এসএসসি/এইচএসসি/ডিগ্রির তথ্য)। যোগ্য হলে তবেই পুরো ফর্ম খুলবে।", "First your qualification is verified (SSC/HSC/degree details). Only if you qualify does the full form open."),
            L("সব তথ্য লিখুন, ছবি ও স্বাক্ষর আপলোড করুন। কিছু তথ্য আগে থেকেই পূরণ করা থাকে, সেগুলো বদলানো যায় না।", "Fill in your details and upload the photo and signature. Some fields come pre-filled and cannot be changed."),
            L("Preview ভালো করে দেখুন, তারপর Submit করুন।", "Check the preview carefully, then submit."),
            L("Applicant's Copy ডাউনলোড বা প্রিন্ট করে রাখুন — এতে আপনার User ID আর ফি দেওয়ার নির্দেশনা থাকে।", "Download or print the Applicant's Copy — it shows your User ID and the fee payment instructions."),
            L("টেলিটক প্রিপেইড নম্বর থেকে দুইটি SMS পাঠিয়ে ফি জমা দিন (নিচে দেখুন)। ফি জমা হলেই আবেদন চূড়ান্তভাবে গৃহীত হয়।", "Pay the fee with two SMS from a Teletalk prepaid number (see below). The application is final only after the fee is paid."),
            L("ফি জমার পর কনফার্মেশন SMS-এ User ID ও পাসওয়ার্ড আসে — এটা যত্ন করে রেখে দিন। এগুলো দিয়ে আবার Applicant's Copy নামানো যায়।", "After payment a confirmation SMS gives your User ID and password — keep it safe. You can re-download the Applicant's Copy with them."),
            L("পরীক্ষার তারিখ, আসন বিন্যাস ও প্রবেশপত্রের খবর ফর্মে দেওয়া মোবাইলে SMS-এ এবং ওয়েবসাইটে জানানো হয়। তখন সাইটের Admit Card মেনুতে User ID ও পাসওয়ার্ড দিয়ে প্রবেশপত্র ডাউনলোড করুন।", "Exam date, seat plan and admit card news come by SMS to the mobile in your form and on the website. Then download the admit card from the site's Admit Card menu with your User ID and password."),
          ],
        },
        {
          h: L("SMS-এ ফি জমার নিয়ম (দুইটি SMS)", "Paying the fee by SMS (two messages)"),
          ordered: true,
          items: [
            L("প্রথম SMS: ORG<space>User ID লিখে 16222 নম্বরে পাঠান। যেমন BPSC-র বিজ্ঞপ্তিতে: BPSC NCRPQBCR send to 16222।", "1st SMS: type ORG<space>User ID and send to 16222. Example from a BPSC circular: BPSC NCRPQBCR send to 16222."),
            L("ফিরতি SMS-এ আপনার নাম, কত টাকা ফি কাটা হবে আর একটি PIN নম্বর আসবে।", "The reply shows your name, how much fee will be charged and a PIN number."),
            L("দ্বিতীয় SMS: ORG<space>Yes<space>PIN লিখে 16222 নম্বরে পাঠান। যেমন: BPSC yes (৮ সংখ্যার PIN) send to 16222।", "2nd SMS: type ORG<space>Yes<space>PIN and send to 16222. Example: BPSC yes (8-digit PIN) send to 16222."),
            L("টাকা কাটা হলে Congratulations লেখা SMS আসবে, তাতে User ID ও Password থাকবে।", "When the fee is taken you get a \"Congratulations\" SMS with your User ID and password."),
            L("ORG মানে সংস্থার কোড, যা বিজ্ঞপ্তিতে দেওয়া থাকে। এটা সবসময় সাইটের নামের মতো হয় না — যেমন প্রাথমিক শিক্ষা অধিদপ্তরের (DPE) এক নিয়োগে কোড ছিল DPER।", "ORG is the organisation code printed in the circular. It is not always the same as the site name — for one Directorate of Primary Education (DPE) recruitment the code was DPER."),
            L("SMS পাঠাতে হবে যেকোনো টেলিটক প্রিপেইড নম্বর থেকে। সাইটের Payment Status মেনুতে User ID দিয়ে ফি জমা হয়েছে কিনা দেখা যায়।", "Send from any Teletalk prepaid number. You can check the Payment Status menu on the site with your User ID."),
          ],
        },
        {
          h: L("User ID বা পাসওয়ার্ড হারালে", "Lost User ID or password"),
          items: [
            L("User ID দিয়ে: ORG<space>Help<space>User<space>User ID লিখে 16222-এ পাঠান। যেমন: MOFA HELP USER ABCDEF।", "Using the User ID: send ORG<space>Help<space>User<space>User ID to 16222. Example: MOFA HELP USER ABCDEF."),
            L("PIN দিয়ে: ORG<space>Help<space>PIN<space>PIN No লিখে 16222-এ পাঠান। যেমন: MOFA HELP PIN 12345678।", "Using the PIN: send ORG<space>Help<space>PIN<space>PIN No to 16222. Example: MOFA HELP PIN 12345678."),
            L("বিপিএসসি-র বিজ্ঞপ্তিতে আলাদা নিয়ম ছিল: BPSC<space>HELP<space>SSC Board<space>SSC Roll<space>SSC Year লিখে 16222-এ পাঠান।", "A BPSC circular used a different format: BPSC<space>HELP<space>SSC Board<space>SSC Roll<space>SSC Year, sent to 16222."),
            L("SMS ছাড়াও সাইটের Recover User মেনু থেকে ফেরত পাওয়া যায়। DPE-র সাইটে পাসওয়ার্ডের জন্য User ID, মোবাইল ও জন্মতারিখ, আর User ID-র জন্য নাম, মোবাইল, জন্মতারিখ ও পদের নাম চাওয়া হয়।", "You can also use the Recover User menu on the site. On the DPE site, password recovery asks for User ID, mobile and date of birth; User ID recovery asks for name, mobile, date of birth and post name."),
          ],
        },
        {
          h: L("কিছু জরুরি কথা", "Good to know"),
          items: [
            L("শেষ দিনের অপেক্ষা করবেন না — শেষ দিনে ইন্টারনেটের চাপে ফর্ম পূরণে সমস্যা হতে পারে।", "Do not wait for the last day — heavy traffic can make the form hard to fill."),
            L("Preview-তে ভুল বা অসম্পূর্ণ তথ্য দেখলে সঠিক তথ্য দিয়ে নতুন করে আরেকটি ফর্ম পূরণ করতে বলা হয়েছে।", "If the preview shows wrong or missing information, you are told to fill a fresh form with the correct details."),
            L("সাহায্য দরকার হলে টেলিটক নম্বর থেকে ১২১-এ কল করে ৮ তারপর ১ চাপুন; অন্য অপারেটর থেকে 01500121121। ইমেইল: alljobs.query@teletalk.com.bd (Subject-এ সংস্থার নাম লিখুন)।", "For help, call 121 from a Teletalk number then press 8 and 1; from other operators call 01500121121. Email alljobs.query@teletalk.com.bd (put the organisation name in the subject)."),
            L("ইমেইলে প্রশ্ন করলে পদের নাম, User ID আর যোগাযোগের নম্বর লিখে দিন।", "When emailing, include the post name, your User ID and a contact number."),
          ],
        },
      ],
      uploads: [
        {
          what: L("ছবি", "Photo"),
          spec: L("৩০০×৩০০ পিক্সেল, সর্বোচ্চ ১০০ KB, অবশ্যই রঙিন। সাদা-কালো বা গ্রেস্কেল ছবি নেওয়া হয় না।", "300×300 px, max 100 KB, must be in colour. Black-and-white or greyscale photos are not accepted."),
          tool: "photo-signature-resize",
        },
        {
          what: L("স্বাক্ষর", "Signature"),
          spec: L("৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB। বিপিএসসি-র বিজ্ঞপ্তি অনুযায়ী মাপ ঠিক না হলে আবেদন বাতিল হতে পারে।", "300×80 px, max 60 KB. Per a BPSC circular, a signature of the wrong size can get the application rejected."),
          tool: "photo-signature-resize",
        },
      ],
      tools: ["photo-signature-resize", "compress-image", "document-scanner", "image-to-pdf"],
      faq: [
        {
          q: L("গ্রামীণফোন বা অন্য সিম থেকে কি ফি দেওয়া যায়?", "Can I pay the fee from Grameenphone or another operator?"),
          a: L("না। বিজ্ঞপ্তিগুলোতে টেলিটকের প্রিপেইড নম্বর থেকে SMS করে ফি দিতে বলা হয়। নিজের টেলিটক সিম না থাকলে অন্য কারো টেলিটক প্রিপেইড নম্বর থেকেও SMS পাঠানো যায়।", "No. The circulars say to pay by SMS from a Teletalk prepaid number. If you do not have one, you can send the SMS from someone else's Teletalk prepaid number."),
        },
        {
          q: L("টেলিটকে ছবি আর স্বাক্ষরের সাইজ কত?", "What photo and signature size does Teletalk need?"),
          a: L("ছবি ৩০০×৩০০ পিক্সেল ও সর্বোচ্চ ১০০ KB, স্বাক্ষর ৩০০×৮০ পিক্সেল ও সর্বোচ্চ ৬০ KB। ছবি রঙিন হতে হবে। Kagoj-এর ছবি-স্বাক্ষর রিসাইজ টুল দিয়ে ব্রাউজারেই ঠিক মাপে বানিয়ে নিতে পারেন।", "Photo 300×300 px and up to 100 KB; signature 300×80 px and up to 60 KB. The photo must be in colour. Kagoj's photo-signature resize tool makes both in your browser."),
        },
        {
          q: L("ফর্ম সাবমিট করলেই কি আবেদন হয়ে যায়?", "Is my application done once I submit the form?"),
          a: L("না। ফি জমা দেওয়ার পরই আবেদন চূড়ান্তভাবে গৃহীত হয়। ফি জমার শেষ সময় বিজ্ঞপ্তিতে লেখা থাকে, সেটা পার হতে দেবেন না।", "No. The application is final only after the fee is paid. The fee deadline is in the circular — do not miss it."),
        },
        {
          q: L("User ID বা পাসওয়ার্ড ভুলে গেলে কী করব?", "What if I forget my User ID or password?"),
          a: L("ORG Help User <User ID> অথবা ORG Help PIN <PIN> লিখে 16222-এ SMS করুন, অথবা সাইটের Recover User মেনু ব্যবহার করুন। বিপিএসসি-র ক্ষেত্রে এসএসসি বোর্ড, রোল ও পাসের সাল দিয়ে SMS করার নিয়মও আছে — বিজ্ঞপ্তি দেখে নিন।", "SMS ORG Help User <User ID> or ORG Help PIN <PIN> to 16222, or use the Recover User menu on the site. BPSC also allows recovery with SSC board, roll and year — check the circular."),
        },
        {
          q: L("প্রবেশপত্র কোথায় পাব?", "Where do I get the admit card?"),
          a: L("যে সাইটে আবেদন করেছেন, সেখানকার Admit Card মেনুতে User ID ও পাসওয়ার্ড দিয়ে ডাউনলোড করবেন। কবে পাওয়া যাবে তা SMS ও ওয়েবসাইটে জানানো হয়।", "From the Admit Card menu of the same site, using your User ID and password. When it opens is announced by SMS and on the website."),
        },
        {
          q: L("আবেদনে সমস্যা হলে কার সাথে যোগাযোগ করব?", "Who do I contact if something goes wrong?"),
          a: L("টেলিটক নম্বর থেকে ১২১-এ কল করুন (তারপর ৮, তারপর ১), অন্য অপারেটর থেকে 01500121121। অথবা alljobs.query@teletalk.com.bd-তে ইমেইল করুন, Subject-এ সংস্থার নাম দিন।", "Call 121 from a Teletalk number (then 8, then 1), or 01500121121 from other operators. Or email alljobs.query@teletalk.com.bd with the organisation name in the subject."),
        },
      ],
      sources: [
        { url: "http://dpe.teletalk.com.bd/docs/DPE-Application-Instructions.pdf", label: "DPE application instructions (Teletalk-hosted PDF)", checkedOn: "2026-12-12", quote: "1st SMS: DPER<space>user ID & send to 16222" },
        { url: "https://alljobs.teletalk.com.bd/media/bpsc_1_dYQmZQ4.pdf", label: "BPSC non-cadre circular, September 2022 (on alljobs.teletalk.com.bd)", checkedOn: "2026-12-12", quote: "If password is lost, please type BPSC<Space> HELP<Space> SSC Board<Space> SSC Roll<Space>SSC Year and Send to 16222." },
        { url: "https://alljobs.teletalk.com.bd/media/MOFA_Circular_Final.pdf", label: "Ministry of Foreign Affairs circular (on alljobs.teletalk.com.bd)", checkedOn: "2026-12-12", quote: "Example: MOFA HELP USER ABCDEF" },
        { url: "http://police.teletalk.com.bd/trc/validator.php", label: "Teletalk photo & signature validator (Bangladesh Police TRC)", checkedOn: "2026-12-12", quote: "Signature must be 300 X 80 pixel (width X height) and file size not more than 60 KB." },
        { url: "http://dpe.teletalk.com.bd/help.php", label: "DPE Teletalk help page", checkedOn: "2026-12-12", quote: "Call 121 from any Teletalk mobile number [call 121 first then press 8 then press 1" },
        { url: "http://dpe.teletalk.com.bd/recover.php", label: "DPE Teletalk Recover User page", checkedOn: "2026-12-12", quote: "For any inconvenience, please send email to alljobs.query@teletalk.com.bd" },
      ],
      keywords: [
        "teletalk job apply",
        "টেলিটক চাকরির আবেদন",
        "teletalk sms payment",
        "টেলিটকে আবেদন ফি জমার নিয়ম",
        "16222 sms format",
        "teletalk photo size 300x300",
        "signature size 300x80 teletalk",
        "teletalk user id password recovery",
        "টেলিটক পাসওয়ার্ড ভুলে গেলে",
        "teletalk admit card download",
        "প্রবেশপত্র ডাউনলোড",
        "alljobs teletalk",
        "সরকারি চাকরির আবেদন অনলাইনে",
        "teletalk e kivabe apply korbo",
      ],
    },
  {
      slug: "smart-nid-card-guide",
      icon: "🪪",
      name: L("স্মার্ট এনআইডি কার্ড: হারালে, নষ্ট হলে ও অনলাইন কপি", "Smart NID card: lost, damaged and online copy"),
      title: L(
        "স্মার্ট এনআইডি কার্ড হারালে করণীয়: রিইস্যু ফি, জিডি ও অনলাইন কপি ডাউনলোড — অফিসিয়াল তথ্য",
        "Smart NID card Bangladesh: lost card re-issue fee, GD and online copy download (official)",
      ),
      h1: L("স্মার্ট এনআইডি কার্ড: কোথায় পাবেন, হারালে রিইস্যু ও অনলাইন কপি", "Smart NID card: where to collect, re-issue if lost, and the online copy"),
      desc: L(
        "এনআইডি কার্ড হারালে বা নষ্ট হলে জিডি, অনলাইনে রিইস্যুর আবেদন, প্রথম/দ্বিতীয়/পরের বারের ফি, কার্ড কোথা থেকে তুলবেন আর অনলাইন কপি ডাউনলোডের ধাপ — নির্বাচন কমিশনের services.nidw.gov.bd থেকে যাচাই করা।",
        "If your NID card is lost or damaged: the GD, applying online for a re-issue, fees for the first/second/later time, where to collect the card and how to download the online copy — checked on the Election Commission's services.nidw.gov.bd.",
      ),
      portal: { url: "https://services.nidw.gov.bd/nid-pub/", label: "services.nidw.gov.bd" },
      intro: L(
        "কার্ড হারালে বা নষ্ট হলে আগে থানায় জিডি করুন, তারপর অনলাইনে রিইস্যুর আবেদন দিন। অনুমোদন হলে মোবাইল বা ইমেইলে বার্তা আসে, তখন অনলাইন থেকেই কার্ডের কপি নামানো যায়। তথ্য ভুল থাকলে সেটা আলাদা কাজ — সংশোধনের জন্য আমাদের এনআইডি সংশোধন গাইড দেখুন। হেল্পলাইন ১০৫ বা +৮৮ ০১৭০৮-৫০১২৬১ (রবি–বৃহস্পতি, সকাল ৯টা–বিকাল ৫টা)।",
        "If the card is lost or damaged, file a GD at a police station first, then apply online for a re-issue. When it is approved you get an SMS or email, and you can download the card copy online. Wrong details are a separate job — for corrections see our NID correction guide. Helpline 105 or +88 01708-501261 (Sun–Thu, 9 am–5 pm).",
      ),
      lists: [
        {
          h: L("কার্ড কোথায় পাবেন (বিতরণ)", "Where to get your card (distribution)"),
          items: [
            L(
              "যে এলাকায় ভোটার হয়েছেন, সেই এলাকার উপজেলা/থানা নির্বাচন অফিস থেকে কার্ড তুলতে পারবেন; অথবা অনলাইন থেকে কপি ডাউনলোড করতে পারবেন।",
              "Collect the card from the upazila/thana election office of the area where you registered as a voter — or download a copy online.",
            ),
            L(
              "২০০৭/২০০৮ বা ২০০৯/২০১০ সালে ভোটার হয়ে কার্ড না তুলে থাকলে উপজেলা/থানা নির্বাচন অফিসে খোঁজ নিন; সেখানে না পেলে অনলাইনে রিইস্যুর আবেদন করুন।",
              "Registered in 2007/2008 or 2009/2010 but never collected the card? Ask at the upazila/thana election office; if it isn't there, apply online for a re-issue.",
            ),
            L(
              "আপনার কার্ড অন্য কেউ তুলতে পারবে কিনা — অফিসিয়াল উত্তরে শুধু অনলাইন থেকে ডাউনলোডের কথা বলা আছে।",
              "Can someone else collect your card? The official answer only says you can download it online.",
            ),
            L(
              "আপনার এলাকায় স্মার্ট কার্ড কবে দেওয়া হবে বা কার্ড তৈরি হয়েছে কিনা — হালনাগাদ তথ্যের জন্য ১০৫ নম্বরে ফোন করুন বা আপনার উপজেলা/থানা নির্বাচন অফিসে জিজ্ঞেস করুন।",
              "When smart cards will be handed out in your area, or whether yours is ready — call 105 or ask your upazila/thana election office for the latest.",
            ),
          ],
        },
        {
          h: L("কার্ড হারালে বা নষ্ট হলে: রিইস্যুর ধাপ", "Lost or damaged card: re-issue steps"),
          ordered: true,
          items: [
            L(
              "যেকোনো থানায় জিডি (সাধারণ ডায়েরি) করুন। জিডিতে এনআইডি নম্বর বা ভোটার নম্বর লিখতে হবে। ভোটার নম্বর/ফর্ম নম্বর জানা না থাকলে জেলা/উপজেলা/থানা নির্বাচন অফিস থেকে জেনে নিন।",
              "File a GD (general diary) at any police station, mentioning your NID number or voter number. If you don't know your voter/form number, get it from the district/upazila/thana election office.",
            ),
            L(
              "services.nidw.gov.bd-তে অ্যাকাউন্টে লগইন করুন (অ্যাকাউন্ট না থাকলে নিচের “অনলাইন কপি” অংশ দেখে আগে রেজিস্টার করুন)।",
              "Log in to your account on services.nidw.gov.bd (no account yet? register first — see the “online copy” section below).",
            ),
            L(
              "“হারানো/নষ্ট কার্ড পুনর্মুদ্রণ” অর্থাৎ রিইস্যুর আবেদন করুন, সাধারণ না জরুরি তা বেছে নিন এবং ফি দিন।",
              "Apply for “re-print of a lost/damaged card” (re-issue), choose regular or urgent, and pay the fee.",
            ),
            L(
              "আবেদনের অবস্থা অ্যাকাউন্ট থেকেই দেখা যায়। অনুমোদন হলে মোবাইল বা ইমেইলে বার্তা আসবে।",
              "You can see the application status from your account. When approved, you'll get an SMS or email.",
            ),
            L(
              "এরপর অনলাইন থেকে কার্ডের কপি ডাউনলোড করুন — কাগজের “এনআইডি প্রিন্ট” টুলে এক পাতায় সামনে-পেছনে প্রিন্ট করে নিতে পারেন।",
              "Then download the card copy online — you can print front and back on one page with Kagoj's NID print tool.",
            ),
          ],
        },
        {
          h: L("অফিসে কাগজের ফর্মে (ফরম-৬) আবেদন করলে যা লাগবে", "If you apply on paper at the office (Form-6)"),
          items: [
            L(
              "পূরণ করা ফরম-৬ — services.nidw.gov.bd-এর “ডাউনলোড” মেনুতে “হারানো অথবা চুরি হওয়া আইডি কার্ড উত্তোলনের আবেদন ফর্ম” নামে পাবেন।",
              "A filled Form-6 — on services.nidw.gov.bd under “Download” as the application form for a lost or stolen ID card.",
            ),
            L("থানার জিডির কপি।", "A copy of the police GD."),
            L("হারানো বা নষ্ট কার্ডের ফটোকপি (যদি থাকে)।", "A photocopy of the lost or damaged card (if you have one)."),
            L("জন্মনিবন্ধন সনদের কপি।", "A copy of your birth registration certificate."),
            L(
              "ফর্মে স্বাক্ষর কমিশনের ডাটাবেজে থাকা আপনার স্বাক্ষরের সাথে মিলতে হবে। ১৮ বছরের কম হলে বাবা/মা/অভিভাবক সই করবেন এবং তাঁর এনআইডির কপি দেবেন।",
              "Your signature on the form must match the one in the Commission's database. Under 18: a parent/guardian signs and attaches a copy of their NID.",
            ),
          ],
        },
        {
          h: L("অনলাইন কপি ডাউনলোডের ধাপ", "How to download the online copy"),
          ordered: true,
          items: [
            L(
              "services.nidw.gov.bd/nid-pub-এ “রেজিস্টার করুন” চাপুন। এনআইডি নম্বর বা ফর্ম নম্বর, জন্ম তারিখ আর ছবির কোড (ক্যাপচা) দিন।",
              "On services.nidw.gov.bd/nid-pub click “Register”. Enter your NID number or form number, date of birth and the captcha code.",
            ),
            L(
              "কার্ডের তথ্য ও ঠিকানাসহ চাওয়া তথ্য পূরণ করুন, তারপর মোবাইল বা ইমেইলে আসা অ্যাক্টিভেশন কোড দিন। প্রবাসীরা কোড শুধু ইমেইলে পাবেন।",
              "Fill in your card details and the other information asked (including address), then enter the activation code sent to your mobile or email. Applicants abroad get the code by email only.",
            ),
            L(
              "মোবাইলে “NID Wallet” অ্যাপ নামিয়ে মুখমণ্ডল যাচাই (Face Verification) করে প্রোফাইলে লগইন করুন।",
              "Install the “NID Wallet” app on your phone and log in to your profile with face verification.",
            ),
            L(
              "লগইন করে “ডাউনলোড” মেনু থেকে কার্ডের কপি নামিয়ে নিন। প্রিন্ট বা অন্য কোথাও জমা দেওয়ার আগে কাগজের টুলে ওয়াটারমার্ক দিয়ে নিতে পারেন।",
              "After logging in, download the card copy from the “Download” menu. Before printing or submitting it somewhere, you can add a watermark with Kagoj's tool.",
            ),
          ],
        },
      ],
      fees: {
        rows: [
          { item: L("হারানো/নষ্ট কার্ড — প্রথমবার", "Lost/damaged card — first time"), fee: L("সাধারণ ২০০ · জরুরি ৩০০ টাকা", "Regular 200 · Urgent 300 Tk") },
          { item: L("হারানো/নষ্ট কার্ড — দ্বিতীয়বার", "Lost/damaged card — second time"), fee: L("সাধারণ ৩০০ · জরুরি ৫০০ টাকা", "Regular 300 · Urgent 500 Tk") },
          { item: L("হারানো/নষ্ট কার্ড — পরের যেকোনো বার", "Lost/damaged card — any later time"), fee: L("সাধারণ ৫০০ · জরুরি ১,০০০ টাকা", "Regular 500 · Urgent 1,000 Tk") },
        ],
        note: L(
          "এই ফির উপর ১৫% ভ্যাট আলাদা দিতে হয়। সাধারণ = ৩০ কার্যদিবস, জরুরি = ৭ কার্যদিবস। সূত্র: নির্বাচন কমিশনের বিজ্ঞপ্তি, কার্যকর ০১ সেপ্টেম্বর ২০১৫, যা services.nidw.gov.bd-এর ফি পাতায় দেওয়া আছে। বিজ্ঞপ্তিতে ট্রেজারি চালান বা পে-অর্ডারে ফি দেওয়ার কথা আছে; অনলাইনে আবেদন করলে পোর্টালে যে পেমেন্ট অপশন দেখায় সেটি মানুন। আবেদনের আগে পোর্টালের ফি ক্যালকুলেটরে মোট টাকা মিলিয়ে নিন।",
          "15% VAT is charged on top of these fees. Regular = 30 working days, urgent = 7 working days. Source: Election Commission notice effective 1 September 2015, shown on the services.nidw.gov.bd fees page. The notice mentions payment by treasury challan or pay order; if you apply online, follow the payment options the portal shows. Check the total in the portal's fee calculator before applying.",
        ),
      },
      tools: ["nid-card-print", "nid-watermark", "document-scanner", "image-to-pdf", "photo-signature-resize"],
      faq: [
        {
          q: L("এনআইডি কার্ড হারালে কি জিডি করতেই হবে?", "Do I need a GD if my NID card is lost?"),
          a: L(
            "হ্যাঁ। কমিশনের নিয়মে এনআইডি নম্বর বা ভোটার নম্বর উল্লেখ করে যেকোনো থানায় জিডি করতে হয়, আর আবেদনের সাথে জিডির কপি দিতে হয়। কার্ড নষ্ট হলেও একই নিয়ম।",
            "Yes. Under the Commission's rules you file a GD at any police station mentioning your NID or voter number, and attach the GD copy to the application. The same applies to a damaged card.",
          ),
        },
        {
          q: L("এনআইডি রিইস্যু ফি কত?", "How much is the NID re-issue fee?"),
          a: L(
            "প্রথমবার সাধারণ ২০০ টাকা (৩০ কার্যদিবস) বা জরুরি ৩০০ টাকা (৭ কার্যদিবস); দ্বিতীয়বার ৩০০/৫০০ টাকা; পরের যেকোনো বার ৫০০/১,০০০ টাকা — সাথে ১৫% ভ্যাট। পোর্টালের ফি ক্যালকুলেটরে মিলিয়ে নিন।",
            "First time: regular 200 Tk (30 working days) or urgent 300 Tk (7 working days); second time 300/500 Tk; any later time 500/1,000 Tk — plus 15% VAT. Confirm with the portal's fee calculator.",
          ),
        },
        {
          q: L("হারানো কার্ড তোলা আর তথ্য সংশোধন কি একসাথে করা যায়?", "Can I re-issue a lost card and correct details at the same time?"),
          a: L(
            "না। আগে হারানো কার্ড তুলতে হবে, তারপর সংশোধনের আবেদন। সংশোধনের নিয়মের জন্য আমাদের এনআইডি সংশোধন গাইড দেখুন।",
            "No. Re-issue the lost card first, then apply for corrections. For corrections see our NID correction guide.",
          ),
        },
        {
          q: L("কারো এনআইডি নম্বর ১৩ ডিজিট, কারো ১৭ ডিজিট কেন?", "Why do some NID numbers have 13 digits and others 17?"),
          a: L(
            "অফিসিয়াল উত্তর অনুযায়ী ২০০৮-এর পরে যত কার্ড প্রিন্ট বা নতুন করে তৈরি হচ্ছে, সেগুলোর নম্বর ১৭ ডিজিটের।",
            "According to the official FAQ, cards printed or re-made after 2008 have 17-digit numbers.",
          ),
        },
        {
          q: L("বিদেশে থাকলে অ্যাক্টিভেশন কোড কীভাবে পাব?", "I live abroad — how do I get the activation code?"),
          a: L(
            "প্রবাসী বাংলাদেশি হিসেবে আবেদন করলে যাচাইকরণ কোড ও বার্তা শুধু ইমেইলে পাঠানো হয়। কার্ড অন্য কেউ তুলবে কিনা জানতে চাইলে অফিসিয়াল উত্তর হলো — অনলাইন থেকে ডাউনলোড করুন।",
            "If you apply as an expatriate Bangladeshi, verification codes and messages are sent by email only. On whether someone else can collect your card, the official answer is to download it online.",
          ),
        },
      ],
      sources: [
        { url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-lost", label: "NID Wing FAQ: lost card", checkedOn: "2026-12-12", quote: "অনলাইনে পুনরায় মুদ্রণের (রিইস্যু) জন্য আবেদন করুন।" },
        { url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-register", label: "NID Wing FAQ: NID and registration", checkedOn: "2026-12-12", quote: "যে এলাকায় ভোটার রেজিস্ট্রেশন করেছেন সেই এলাকার উপজেলা/থানা নির্বাচন অফিস থেকে আইডি কার্ড সংগ্রহ করা যাবে।" },
        { url: "https://services.nidw.gov.bd/nid-pub/faq?tab=faq-general", label: "NID Wing FAQ: general instructions", checkedOn: "2026-12-12", quote: "এনআইডি ওয়ালেট অ্যাপটি ডাউনলোড করুন এবং মুখমণ্ডল যাচাই (Face Verification) করে আপনার প্রোফাইলে লগইন করুন" },
        { url: "https://services.nidw.gov.bd/nid-pub/fees", label: "NID fee page — EC fee notice effective 1 September 2015", checkedOn: "2026-12-12", quote: "জাতীয় পরিচয়পত্র নম্বর বা ভোটার নম্বর উল্লেখ করে যে কোন থানায় জিডি করতে হবে" },
        { url: "https://services.nidw.gov.bd/resources/forms/New_Lost_Form.pdf", label: "Form-6: application for a new NID after loss or damage (PDF)", checkedOn: "2026-12-12", quote: "আবেদনপত্রের সহিত সাধারণ ডায়েরির (জি,ডি) কপি সংযুক্ত করিতে হইবে।" },
        { url: "https://services.nidw.gov.bd/nid-pub/", label: "NID Application System home", checkedOn: "2026-12-12", quote: "অ্যাকাউন্ট রেজিস্টার করে ডাউনলোড অপশন থেকে জাতীয় পরিচয়পত্রের কপি সংগ্রহ করতে পারবেন।" },
        { url: "https://services.nidw.gov.bd/nid-pub/claim-account", label: "NID account registration", checkedOn: "2026-12-12", quote: "জাতীয় পরিচয়পত্র নম্বর অথবা ফর্ম নম্বর এবং জন্ম তারিখ দিয়ে রেজিস্টার করতে পারবেন।" },
      ],
      keywords: [
        "smart card status",
        "স্মার্ট কার্ড স্ট্যাটাস",
        "smart nid card",
        "স্মার্ট এনআইডি কার্ড",
        "স্মার্ট কার্ড বিতরণ",
        "nid card hariye gele koronio",
        "এনআইডি কার্ড হারিয়ে গেলে করণীয়",
        "nid reissue fee",
        "এনআইডি রিইস্যু ফি",
        "nid card download",
        "এনআইডি কার্ড ডাউনলোড",
        "nid wallet",
        "nid online copy",
        "smart card kobe pabo",
      ],
    },
  {
      slug: "ssc-hsc-certificate-guide",
      icon: "📜",
      name: L("এসএসসি/এইচএসসি সনদ: তোলা, দ্বিনকল ও সংশোধন", "SSC/HSC certificate: collect, duplicate & correction"),
      title: L(
        "এসএসসি/এইচএসসি মূল সনদ ও নম্বরপত্র তোলা, হারালে দ্বিনকল এবং নাম-বয়স সংশোধনের নিয়ম — অফিসিয়াল",
        "SSC/HSC certificate & marksheet: collect, apply for a duplicate if lost, name/age correction (official)",
      ),
      h1: L("এসএসসি/এইচএসসি সনদ ও একাডেমিক ট্রান্সক্রিপ্ট: তোলা, দ্বিনকল ও সংশোধন", "SSC/HSC certificate and academic transcript: collecting, duplicates and corrections"),
      desc: L(
        "মূল সনদ ও নম্বরপত্র কোথা থেকে পাবেন, হারালে জিডি ও পত্রিকার বিজ্ঞাপন দিয়ে দ্বিনকলের আবেদন, নাম ও বয়স সংশোধনের কাগজপত্র ও ফি — শিক্ষা বোর্ডের অফিসিয়াল সিটিজেন্‌স চার্টার ও অনলাইন ফর্ম থেকে।",
        "Where the original certificate and transcript come from, how to apply for a duplicate with a GD and newspaper notice, and the documents and fees for name/age correction — from education boards' official citizen's charter and online forms.",
      ),
      portal: { url: "https://www.barisalboard.gov.bd/", label: "barisalboard.gov.bd (উদাহরণ / example)" },
      intro: L(
        "প্রতিটি শিক্ষা বোর্ডের নিজস্ব ওয়েবসাইট, অনলাইন ফর্ম ও ফি আছে, আর নিয়মও বোর্ডভেদে কিছুটা আলাদা। এখানে বরিশাল ও সিলেট বোর্ডের অফিসিয়াল তথ্য উদাহরণ হিসেবে দেওয়া হলো — আবেদনের আগে নিজের বোর্ডের সাইটে মিলিয়ে নিন। দুই বোর্ডেই দ্বিনকলের আবেদন হয় নিজের স্কুল/কলেজের মাধ্যমে, অনলাইনে।",
        "Each education board has its own website, online forms and fees, and the rules differ a little between boards. The official details below are from the Barishal and Sylhet boards as examples — check your own board's site before applying. At both boards, duplicate applications go online through your own school/college.",
      ),
      lists: [
        {
          h: L("মূল সনদ ও একাডেমিক ট্রান্সক্রিপ্ট (নম্বরপত্র) পাওয়া", "Getting the original certificate and academic transcript (marksheet)"),
          items: [
            L(
              "বোর্ড মূল সনদ ও ট্রান্সক্রিপ্ট ছাপিয়ে কেন্দ্র অনুযায়ী ভাগ করে; প্রতিটি কেন্দ্র বোর্ডে এসে সেগুলো নিয়ে যায়। তাই নিজের পরীক্ষা কেন্দ্র বা প্রতিষ্ঠানে খোঁজ নিন।",
              "The board prints the certificates and transcripts and sorts them by exam centre; each centre collects them from the board. So ask at your exam centre or institution.",
            ),
            L(
              "বরিশাল বোর্ডের চার্টার অনুযায়ী মূল সনদ ও ট্রান্সক্রিপ্ট বিনামূল্যে দেওয়া হয়, ফল প্রকাশের ৬০ দিনের মধ্যে।",
              "Per the Barishal board charter, the original certificate and transcript are free and issued within 60 days of the result.",
            ),
            L(
              "ট্রান্সক্রিপ্ট হাতে পেয়ে ভুল বা অভিযোগ থাকলে দেরি করবেন না — বরিশাল বোর্ডের ২০২৬ এসএসসির নোটিশে গ্রহণের ৭ দিনের মধ্যে পরীক্ষা নিয়ন্ত্রক বরাবর আবেদন করতে বলা হয়েছে।",
              "If the transcript has an error, act quickly — Barishal's SSC 2026 notice asks for a complaint to the Controller of Examinations within 7 days of receiving it.",
            ),
            L(
              "মূল সনদ আসার আগেই দরকার হলে সাময়িক সনদ নেওয়া যায়। বরিশাল বোর্ডে লাগে আবেদনের কপি, প্রবেশপত্র ও রেজিস্ট্রেশন কার্ডের কপি।",
              "If you need it before the original arrives, you can get a provisional certificate. Barishal asks for the application copy plus copies of the admit card and registration card.",
            ),
          ],
        },
        {
          h: L("সনদ/নম্বরপত্র হারালে বা নষ্ট হলে: দ্বিনকলের ধাপ", "Lost or damaged: steps for a duplicate"),
          ordered: true,
          items: [
            L("থানায় জিডি (সাধারণ ডায়েরি) করুন এবং জিডির কপি রাখুন।", "File a GD (general diary) at the police station and keep a copy."),
            L("একটি দৈনিক পত্রিকায় হারানোর বিজ্ঞপ্তি দিন এবং পত্রিকার কপি রাখুন — বরিশাল বোর্ড এটি চায়।", "Publish a lost notice in a daily newspaper and keep the clipping — the Barishal board requires it."),
            L("হারানো বা নষ্ট সনদ, নম্বরপত্র বা প্রবেশপত্রের ফটোকপি থাকলে সেটিও স্ক্যান করে রাখুন।", "If you have a photocopy of the lost/damaged certificate, marksheet or admit card, scan it too."),
            L(
              "নিজের স্কুল/কলেজের মাধ্যমে বোর্ডের অনলাইন ফর্মে আবেদন করুন এবং এই কাগজগুলো সংযুক্ত করুন। ফর্মে সনদ, ট্রান্সক্রিপ্ট, প্রবেশপত্র বা রেজিস্ট্রেশন কার্ড — যেটা দরকার বেছে নিন।",
              "Apply on the board's online form through your school/college and attach these papers. In the form, pick what you need — certificate, transcript, admit card or registration card.",
            ),
            L(
              "সিলেট বোর্ডে: প্রতিষ্ঠান আবেদন \"Forward\" করলে মোবাইলে এসএমএস আসে; আবেদনের সর্বশেষ অবস্থা থেকে সোনালী স্লিপ প্রিন্ট করে সোনালী ব্যাংকে ফি জমা দিন।",
              "At the Sylhet board: once your institution forwards the application you get an SMS; print the Sonali slip from the application status page and pay at Sonali Bank.",
            ),
            L("বোর্ড আবেদন নিষ্পত্তি করলে এসএমএস আসবে; তখন বোর্ডের সংশ্লিষ্ট শাখা থেকে নতুন কপি সংগ্রহ করুন।", "When the board settles the application you get an SMS; then collect the new copy from the board's branch."),
            L("দ্বিনকলও হারালে ত্রি-নকল বা চৌ-নকলের জন্য একইভাবে আবেদন করা যায়।", "If the duplicate is also lost, you can apply for a triplicate or quadruplicate the same way."),
          ],
        },
        {
          h: L("নাম ও বয়স সংশোধন", "Name and age (date of birth) correction"),
          items: [
            L(
              "সিলেট বোর্ডের ফর্মে প্রমাণসহ শুধু আক্ষরিক (বানানগত) সংশোধন চাওয়া যায় — নিজের নাম, বাবার নাম ও মায়ের নাম।",
              "The Sylhet board form allows only spelling (literal) corrections, with proof — your own, your father's and your mother's name.",
            ),
            L(
              "বরিশাল বোর্ডে আবেদন হয় নিজের শিক্ষা প্রতিষ্ঠানের মাধ্যমে অনলাইনে। বোর্ড কাগজপত্র যাচাই করে সংশোধন কমিটির সভায় তোলে; দরকার হলে আবেদনকারীর সাক্ষাৎকার নেয়।",
              "At Barishal you apply online through your institution. The board checks the papers and puts them before the correction committee; it may interview the applicant if needed.",
            ),
            L(
              "বরিশাল বোর্ডে যেসব প্রমাণ দেওয়া যায়: ভর্তি রেজিস্টারের সত্যায়িত কপি, জেএসসি/এসএসসি/এইচএসসির প্রবেশপত্র, রেজিস্ট্রেশন কার্ড, সনদ, ট্রান্সক্রিপ্ট, প্রাথমিক শিক্ষা সমাপনী সনদ, জন্মনিবন্ধন, টিকা কার্ড, বাবা-মায়ের সনদ, জাতীয় পরিচয়পত্র ইত্যাদি (যেটা প্রযোজ্য)।",
              "Proof accepted at Barishal (as applicable): attested copy of the admission register, JSC/SSC/HSC admit card, registration card, certificate, transcript, primary completion certificate, birth registration, vaccination card, parents' certificates, NID and other records.",
            ),
            L("বরিশাল বোর্ডে বয়স সংশোধনের আবেদন করতে হয় পরীক্ষার ফল প্রকাশের ৫ বছরের মধ্যে।", "At Barishal, an age correction must be applied for within 5 years of the result."),
            L(
              "সিলেট বোর্ডে সর্বশেষ যে পরীক্ষায় পাশ করেছেন তার তথ্য দিয়ে আবেদন করতে হয়। ৭ দিনের মধ্যে ব্যাংকে ফি না দিলে আবেদন নিজে থেকেই বাতিল হয়; আর জমার ১০ দিনের মধ্যে কাগজপত্রের ১ সেট প্রিন্ট বোর্ডের সচিব বরাবর পাঠাতে হয়।",
              "At Sylhet you apply using your latest passed exam. If the fee isn't paid at the bank within 7 days the application is cancelled automatically; and within 10 days of submitting you must send one printed set of documents to the board's Secretary.",
            ),
            L(
              "সংশোধন অনুমোদনের পর নতুন (ফ্রেশ) সনদ ও নম্বরপত্রের জন্য আলাদা আবেদন ও ফি লাগে, এবং যেটার ফ্রেশ কপি চান তার মূল কপি ফেরত দিতে হয়।",
              "After the correction is approved, fresh certificates/marksheets need a separate application and fee, and you must hand back the original of whatever you want reissued.",
            ),
          ],
        },
      ],
      uploads: [
        { what: L("থানার জিডির কপি", "Police GD copy"), spec: L("স্পষ্ট স্ক্যান; ফাইলের ধরন ও সাইজ বোর্ডের ফর্মে দেখে নিন", "Clear scan; check the file type and size on your board's form"), tool: "document-scanner" },
        { what: L("দৈনিক পত্রিকার হারানো বিজ্ঞপ্তির কপি", "Newspaper lost-notice clipping"), spec: L("পত্রিকার নাম ও তারিখ যেন পড়া যায়", "Newspaper name and date must be readable"), tool: "document-scanner" },
        { what: L("হারানো/নষ্ট সনদ বা নম্বরপত্রের ফটোকপি (থাকলে)", "Photocopy of the lost/damaged certificate or marksheet (if any)"), spec: L("স্পষ্ট স্ক্যান; সাইজ বেশি হলে ছোট করে নিন", "Clear scan; shrink it if the file is too big"), tool: "compress-image" },
        { what: L("বিদেশগামীদের সনদ/ট্রান্সক্রিপ্ট সত্যায়নের কপি (মাইগভ)", "Certificate/transcript copy for attestation (myGov)"), spec: L("JPEG, JPG বা PNG; সর্বোচ্চ ১ মেগাবাইট", "JPEG, JPG or PNG; max 1 MB"), tool: "compress-image" },
      ],
      fees: {
        rows: [
          { item: L("মূল সনদ ও একাডেমিক ট্রান্সক্রিপ্ট", "Original certificate & academic transcript"), fee: L("বিনামূল্যে", "Free") },
          { item: L("দ্বিনকল/ত্রি-নকল/চৌ-নকল সনদ, নম্বরপত্র ও প্রবেশপত্র", "Duplicate/triplicate/quadruplicate certificate, marksheet & admit card"), fee: L("প্রতি আবেদন ১,০০০ টাকা", "1,000 Tk per application") },
          { item: L("নাম সংশোধন (নিজ, বাবা, মায়ের নাম)", "Name correction (own, father's, mother's)"), fee: L("প্রতি পরীক্ষা ১,০০০ টাকা", "1,000 Tk per exam") },
          { item: L("বয়স সংশোধন", "Age correction"), fee: L("প্রতি পরীক্ষা ১,০০০ টাকা", "1,000 Tk per exam") },
          { item: L("সংশোধনের পর ফ্রেশ সনদ/নম্বরপত্র/প্রবেশপত্র", "Fresh certificate/marksheet/admit card after correction"), fee: L("প্রতি আবেদন ১,০০০ টাকা", "1,000 Tk per application") },
          { item: L("সাময়িক সনদ", "Provisional certificate"), fee: L("প্রতি আবেদন ১,০০০ টাকা", "1,000 Tk per application") },
          { item: L("সনদ ও নম্বরপত্র যাচাই", "Certificate & marksheet verification"), fee: L("প্রতি আবেদন ৫০০ টাকা", "500 Tk per application") },
          { item: L("বিদেশগামীদের এসএসসি সনদ/ট্রান্সক্রিপ্ট সত্যায়ন (মাইগভ)", "SSC certificate/transcript attestation for going abroad (myGov)"), fee: L("প্রতি পৃষ্ঠা ২০০ টাকা; ৫ কর্মদিবস", "200 Tk per page; 5 working days") },
        ],
        note: L(
          "সত্যায়ন বাদে সব ফি বরিশাল বোর্ডের সিটিজেন্‌স চার্টার (২০২৪ সালের ফাইল) থেকে; ফি সোনালী ব্যাংকের গেটওয়েতে জমা নেওয়া হয়। অন্য বোর্ডের ফি আলাদা হতে পারে — আবেদনের আগে নিজের বোর্ডের সাইটে মিলিয়ে নিন।",
          "All fees except attestation are from the Barishal board's Citizen's Charter (2024 file), paid via the Sonali Bank gateway. Other boards may charge differently — re-check on your own board's site before applying.",
        ),
      },
      tools: ["document-scanner", "compress-image", "image-to-pdf", "compress-pdf", "application-letter"],
      faq: [
        {
          q: L("সার্টিফিকেট হারালে কি জিডি আর পত্রিকায় বিজ্ঞাপন দুটোই লাগবে?", "If my certificate is lost, do I need both a GD and a newspaper notice?"),
          a: L(
            "বরিশাল বোর্ডে হ্যাঁ — হারানো কাগজের ফটোকপি, থানার জিডির কপি আর দৈনিক পত্রিকার বিজ্ঞাপনের কপি অনলাইন আবেদনের সাথে সংযুক্ত করতে হয়। অন্য বোর্ডের নিয়ম তাদের সাইটে দেখে নিন।",
            "At Barishal, yes — attach a photocopy of the lost document, the police GD copy and the daily newspaper notice to the online application. Check other boards' rules on their sites.",
          ),
        },
        {
          q: L("নিজে সরাসরি বোর্ডে দ্বিনকলের আবেদন করা যায়?", "Can I apply for a duplicate directly at the board?"),
          a: L(
            "বরিশাল ও সিলেট বোর্ডে আবেদন হয় নিজের শিক্ষা প্রতিষ্ঠানের মাধ্যমে অনলাইনে। সিলেটে আপনি ফর্ম জমা দিলে তা প্রতিষ্ঠানের প্যানেলে যায়, প্রতিষ্ঠান Forward করলে তবেই ফি দেওয়ার এসএমএস আসে।",
            "At Barishal and Sylhet you apply online through your own institution. At Sylhet your form goes to the institution's panel, and only after the institution forwards it do you get the SMS to pay.",
          ),
        },
        {
          q: L("দ্বিনকল বা সংশোধনের ফি কীভাবে দেব?", "How do I pay the duplicate or correction fee?"),
          a: L(
            "বরিশাল বোর্ডে সোনালী ব্যাংকের গেটওয়েতে। সিলেট বোর্ডে সোনালী সেবার স্লিপ প্রিন্ট করে সোনালী ব্যাংকে জমা দিতে হয়; নাম/বয়স সংশোধনে ৭ দিনের মধ্যে না দিলে আবেদন বাতিল হয়ে যায়।",
            "At Barishal, through the Sonali Bank gateway. At Sylhet, print the Sonali Seba slip and pay at Sonali Bank; for name/age correction the application is cancelled if not paid within 7 days.",
          ),
        },
        {
          q: L("সনদে নাম পুরোপুরি বদলানো যায়?", "Can I change my name completely on the certificate?"),
          a: L(
            "সিলেট বোর্ডের অনলাইন ফর্মে বলা আছে, প্রমাণসাপেক্ষে শুধু আক্ষরিক (বানানগত) সংশোধনের আবেদন করা যাবে। বরিশাল বোর্ডের চার্টার অনুযায়ী সিদ্ধান্ত হয় নাম ও বয়স সংশোধন কমিটির সভায়।",
            "The Sylhet board's online form says only literal (spelling) corrections may be requested, with proof. Per the Barishal board charter, the name and age correction committee decides.",
          ),
        },
        {
          q: L("বিদেশে পড়তে যাব — সনদ সত্যায়ন কোথায় করব?", "I'm going abroad to study — where do I get certificates attested?"),
          a: L(
            "যশোর ও সিলেট বোর্ডের সাইট থেকে মাইগভের (mygov.bd) অনলাইন সত্যায়ন সেবায় লিংক দেওয়া আছে। এসএসসির জন্য ফি প্রতি পৃষ্ঠা ২০০ টাকা, সময় ৫ কর্মদিবস; ফাইল JPEG/JPG/PNG, সর্বোচ্চ ১ মেগাবাইট। এপোস্টিল পদ্ধতিতে সত্যায়িত সনদ আবার নোটারি করতে হয় না।",
            "The Jashore and Sylhet board sites link to myGov's (mygov.bd) online attestation service. For SSC the fee is 200 Tk per page, 5 working days; files JPEG/JPG/PNG, max 1 MB. Certificates attested by apostille need no further notarisation.",
          ),
        },
        {
          q: L("পাবলিক পরীক্ষার রেজাল্ট কোথায় দেখব?", "Where do I check public exam results?"),
          a: L(
            "যশোর বোর্ডের ওয়েবসাইটে \"Public Exam Result\" লিংকটি educationboardresults.gov.bd-তে নিয়ে যায়। নিজের বোর্ডের সাইটের রেজাল্ট লিংক ব্যবহার করুন।",
            "On the Jashore board website, the \"Public Exam Result\" link points to educationboardresults.gov.bd. Use the result link on your own board's site.",
          ),
        },
      ],
      sources: [
        { url: "https://www.barisalboard.gov.bd/webroot/newsorder/Chitizencharter2024.pdf", label: "Barishal Education Board: Citizen's Charter (2024 file)", checkedOn: "2026-12-12", quote: "যে সনদ, নম্বরপত্র ও প্রবেশপত্র হারিয়ে বা বিনষ্ট হয়ে গেছে তার ফটোকপি, থানার জিডির কপি, দৈনিক পত্রিকার বিজ্ঞাপনের কপি" },
        { url: "https://www.barisalboard.gov.bd/webroot/newscorner/dcontroller-1166441694376.pdf", label: "Barishal Education Board: SSC 2026 academic transcript distribution notice (29/11/2026)", checkedOn: "2026-12-12", quote: "কেন্দ্র সচিব অথবা তাঁর প্রতিনিধিকে নমুনা স্বাক্ষর সত্যায়িতসহ বোর্ডে উপস্থিত হয়ে একাডেমিক ট্রান্সক্রিপ্ট গ্রহণ করার জন্য বলা হলো।" },
        { url: "http://application.sylhetboard.gov.bd/index.php/document", label: "Sylhet Education Board: online form for fresh/duplicate documents", checkedOn: "2026-12-12", quote: "প্রতিষ্ঠান \"Forward\" করলে আবেদনকারীর মোবাইলে সোনালী সেবার মাধ্যমে আবেদনের ফি জমা দেওয়ার জন্য একটি এসএমএস পাঠানো হবে।" },
        { url: "http://application.sylhetboard.gov.bd/index.php/nameage/index/1", label: "Sylhet Education Board: online name correction form", checkedOn: "2026-12-12", quote: "আবেদনকারী প্রমান সাপেক্ষে শুধুমা্ত্র আক্ষরিক (নিজ নাম, পিতা ও মাতার নাম) পরিবর্তনের জন্য আবেদন করুন।" },
        { url: "https://www.mygov.bd/services/info?id=BDGS-1722229346", label: "myGov: SSC certificate/transcript attestation for students going abroad", checkedOn: "2026-12-12", quote: "প্রতি পৃষ্ঠা ২০০ টাকা" },
        { url: "https://www.jessoreboard.gov.bd/", label: "Jashore Education Board: home page (result & service links)", checkedOn: "2026-12-12", quote: "Public Exam Result" },
      ],
      keywords: [
        "এসএসসি সার্টিফিকেট উত্তোলন",
        "সার্টিফিকেট হারিয়ে গেলে করণীয়",
        "দ্বিনকল সনদ আবেদন",
        "duplicate ssc certificate bangladesh",
        "hsc marksheet duplicate",
        "lost ssc certificate",
        "ssc certificate tolar niyom",
        "academic transcript",
        "শিক্ষা বোর্ড নাম সংশোধন",
        "বয়স সংশোধন শিক্ষা বোর্ড",
        "ssc certificate name correction",
        "certificate correction fee",
        "সনদ সংশোধন ফি",
        "board certificate duplicate fee",
      ],
    },
  {
      slug: "bmet-registration-guide",
      icon: "🌏",
      name: L("বিএমইটি নিবন্ধন, ছাড়পত্র ও স্মার্ট কার্ড", "BMET registration, clearance & smart card"),
      title: L(
        "বিএমইটি রেজিস্ট্রেশন ও স্মার্ট কার্ড ২০২৬ — বিদেশে কাজে যাওয়ার নিয়ম, কাগজ ও ফি (অফিসিয়াল)",
        "BMET registration & smart card 2026: going abroad for work — steps, documents and fees (official)",
      ),
      h1: L("বিএমইটি নিবন্ধন, বহির্গমন ছাড়পত্র ও স্মার্ট কার্ড: ধাপ, কাগজ ও ফি", "BMET registration, emigration clearance and smart card: steps, documents and fees"),
      desc: L(
        "কাজের ভিসায় বিদেশ যেতে বিএমইটি-তে অনলাইন নিবন্ধন, ৩ দিনের প্রাক-বহির্গমন প্রশিক্ষণ, বহির্গমন ছাড়পত্রের কাগজপত্র ও ফি — bmet.gov.bd-এর সিটিজেন চার্টার ও প্রবাসী কল্যাণ মন্ত্রণালয় থেকে যাচাই করা।",
        "Going abroad on a work visa: BMET online registration, the 3-day pre-departure orientation, emigration clearance documents and fees — checked against BMET's citizen charter and the Expatriates' Welfare ministry.",
      ),
      portal: { url: "https://employee.oep.gov.bd/", label: "employee.oep.gov.bd (BMET)" },
      intro: L(
        "কাজ নিয়ে বিদেশ যেতে হলে আগে বিএমইটি (জনশক্তি, কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো)-র ডাটাবেসে নাম নিবন্ধন করতে হয়, তারপর ভিসা পেলে বহির্গমন ছাড়পত্র ও স্মার্ট কার্ড নিতে হয়। বিমানবন্দরের প্রবাসী কল্যাণ ডেস্ক বিএমইটির দেওয়া স্মার্ট কার্ড যাচাই করে। নিবন্ধন এখন অনলাইনে করা যায়; নিজ জেলার জনশক্তি অফিসেও (ডেমো) করা যায়।",
        "To work abroad you first register in the database of BMET (Bureau of Manpower, Employment and Training); once you have a visa you get emigration clearance and the BMET smart card. The Probashi Kallyan Desk at the airport checks the BMET smart card. Registration can be done online, or at your district manpower office (DEMO).",
      ),
      lists: [
        {
          h: L("শুরু থেকে শেষ: ধাপগুলো", "Start to finish: the steps"),
          ordered: true,
          items: [
            L("আগে পাসপোর্ট করুন। পাসপোর্ট হাতে পেলে বিএমইটি-তে নিবন্ধন করুন।", "Get your passport first. Once you have it, register with BMET."),
            L(
              "অনলাইনে নিবন্ধন: employee.oep.gov.bd-তে এনআইডি অনুযায়ী ইংরেজিতে নাম, মোবাইল নম্বর, এনআইডি নম্বর, জন্মতারিখ, বিভাগ ও জেলা দিন। চাইলে নিজ জেলার জনশক্তি অফিসে (ডেমো) গিয়েও নিবন্ধন করা যায়।",
              "Register online at employee.oep.gov.bd with your name in English (as on the NID), mobile number, NID number, date of birth, division and district. You can also register at your district manpower office (DEMO).",
            ),
            L(
              "নিবন্ধনের পর অ্যাকাউন্ট খুলতে লাগে মোবাইল নম্বর, পাসপোর্ট নম্বর ও পাসপোর্ট ইস্যুর তারিখ; পরে মোবাইলে ওটিপি দিয়ে লগইন করা যায়।",
              "After registering, opening an account needs your mobile number, passport number and passport issue date; you can then log in with an OTP on your mobile.",
            ),
            L(
              "শুধু সরকার অনুমোদিত বৈধ রিক্রুটিং এজেন্সির মাধ্যমে যান। এজেন্সির তালিকা বিএমইটি-র সাইট থেকে (raims.oep.gov.bd/agencies) মিলিয়ে নিন।",
              "Go only through a government-licensed recruiting agency. Check the agency list linked from BMET's site (raims.oep.gov.bd/agencies).",
            ),
            L("অনুমোদিত মেডিকেল সেন্টারে স্বাস্থ্য পরীক্ষা করান।", "Do your medical check at an approved medical centre."),
            L("চুক্তিপত্র ভালো করে পড়ে ও বুঝে তারপর সই করুন।", "Read and understand the employment contract before you sign it."),
            L("সংশ্লিষ্ট ডেমো অফিসে আঙুলের ছাপ (ফিঙ্গারপ্রিন্ট) দিন।", "Give your fingerprints at the relevant DEMO office."),
            L("যাওয়ার আগে ৩ দিনের প্রাক-বহির্গমন প্রশিক্ষণে (PDO) অংশ নিন।", "Attend the 3-day pre-departure orientation (PDO) before you leave."),
            L("যাওয়ার আগে একটি ব্যাংক হিসাব খুলুন।", "Open a bank account before you go."),
            L(
              "বহির্গমন ছাড়পত্র ও বিএমইটির স্মার্ট কার্ড নিন — এজেন্সির ভিসা হলে এজেন্সি আবেদন করে; নিজে ভিসা জোগাড় করলে নিজেই বিএমইটি-র বহির্গমন শাখায় আবেদন করবেন।",
              "Get the emigration clearance and BMET smart card — for an agency visa the agency applies; if you arranged the visa yourself, you apply at BMET's emigration branch.",
            ),
          ],
        },
        {
          h: L("ছাড়পত্রের কাগজ: রিক্রুটিং এজেন্সির মাধ্যমে (একক/দলীয় ভিসা)", "Clearance documents: through a recruiting agency (single/group visa)"),
          ordered: true,
          items: [
            L("রিক্রুটিং এজেন্সির আবেদনপত্র।", "The recruiting agency's application."),
            L("ভিসার কপি।", "Copy of the visa."),
            L("চাকরির চুক্তিপত্রের সত্যায়িত ফটোকপি (যেখানে প্রযোজ্য)।", "Attested photocopy of the employment contract (where applicable)."),
            L("কর্মীর নাম নিবন্ধন পত্রের (রেজিস্ট্রেশন কার্ড) সত্যায়িত ফটোকপি।", "Attested photocopy of the worker's registration card."),
            L("কর্মীর চাকরির নিশ্চয়তা স্বীকার করে এজেন্সির ৩০০ টাকার নন-জুডিশিয়াল স্ট্যাম্পে অঙ্গীকারনামা।", "The agency's undertaking on a Tk 300 non-judicial stamp confirming the worker's job."),
            L("নারী গৃহকর্মী হলে বয়স ২৫–৪৫ বছরের প্রমাণ এবং বৈধ অভিভাবকের অনাপত্তিপত্র।", "For women going as domestic workers: proof of age 25–45 and a no-objection letter from a legal guardian."),
            L("ওয়েজ আর্নার্স কল্যাণ তহবিলে জমা দেওয়া পে-অর্ডারের মূল কপি (কল্যাণ ফি ও স্মার্ট কার্ড ফি)।", "Original pay order deposited to the Wage Earners' Welfare fund (welfare fee and smart card fee)."),
            L("সরকারি কোষাগারে নির্ধারিত কোডে জমা দেওয়া উৎস আয়করের চালানের মূল কপি।", "Original challan for source income tax paid to the government treasury under the set code."),
          ],
        },
        {
          h: L("ছাড়পত্রের কাগজ: নিজে ভিসা জোগাড় করলে (ব্যক্তিগত উদ্যোগে)", "Clearance documents: if you arranged the visa yourself"),
          ordered: true,
          items: [
            L("বিদেশগামী কর্মীর আবেদনপত্র।", "The worker's application."),
            L("ভিসার কপি।", "Copy of the visa."),
            L("চাকরির চুক্তিপত্র (যদি থাকে)।", "Employment contract (if any)."),
            L("কর্মীর নিবন্ধন পত্রের সত্যায়িত কপি।", "Attested copy of the worker's registration card."),
            L("৩০০ টাকার নন-জুডিশিয়াল স্ট্যাম্পে অঙ্গীকারনামা।", "An undertaking on a Tk 300 non-judicial stamp."),
            L("ওয়েজ আর্নার্স কল্যাণ তহবিলে জমা দেওয়া পে-অর্ডারের মূল কপি (কল্যাণ ফি ও বীমা ফি)।", "Original pay order deposited to the Wage Earners' Welfare fund (welfare fee and insurance fee)."),
            L("জমা দেবেন বিএমইটি-র বহির্গমন শাখায়; কাগজ ঠিক থাকলে ৩ কর্মদিবসে ছাড়পত্র দেওয়ার কথা।", "Submit at BMET's emigration branch; if the papers are in order, clearance is due within 3 working days."),
          ],
        },
        {
          h: L("প্রাক-বহির্গমন প্রশিক্ষণে (PDO) কী শেখানো হয়", "What the pre-departure orientation (PDO) covers"),
          items: [
            L("বিদেশ যেতে কোথায় যোগাযোগ করবেন, আর যাওয়ার আগে কী প্রস্তুতি লাগে।", "Where to go for help, and how to prepare before leaving."),
            L("দালাল বা আদম ব্যবসায়ীর প্রতারণা থেকে কীভাবে বাঁচবেন।", "How to avoid being cheated by brokers and middlemen."),
            L("কীভাবে বৈধ উপায়ে কম খরচে বিদেশ যাওয়া যায়।", "How to migrate legally at low cost."),
            L("যাত্রাপথে কী কী করতে হবে, আর পৌঁছে কী করবেন।", "What to do on the journey and after you arrive."),
            L("দেশে পাঠানো টাকা কোথায়, কীভাবে বিনিয়োগ করবেন।", "Where and how to invest the money you send home."),
            L("বিদেশে বাংলাদেশ দূতাবাস কী কী সেবা দেয়।", "What services the Bangladesh embassy abroad provides."),
          ],
        },
        {
          h: L("যাওয়ার আগে আরও যা করে রাখবেন", "Before you leave, also"),
          items: [
            L("সব কাগজপত্রের ৩ সেট ফটোকপি করে রাখুন — স্ক্যান করে ফোনে বা ইমেইলে একটি পিডিএফ রাখাও কাজে দেয়।", "Make 3 sets of photocopies of all your papers — keeping a scanned PDF on your phone or email also helps."),
            L("গন্তব্য দেশের ভাষা ও কাজের দক্ষতা শিখতে বিএমইটি-র কারিগরি প্রশিক্ষণ কেন্দ্রে (টিটিসি) কোর্স আছে।", "BMET's technical training centres (TTCs) run language and skills courses for your destination."),
            L("চাকরির ভিসা আসল কিনা বিএমইটি-র মাধ্যমে বিনামূল্যে যাচাই করে নিন।", "Check that your work visa is genuine through BMET, free of charge."),
          ],
        },
      ],
      fees: {
        rows: [
          { item: L("কল্যাণ ফি + বীমা প্রিমিয়াম", "Welfare fee + insurance premium"), fee: L("৩,৫০০ + ১,০০০ = মোট ৪,৫০০ টাকা (ওয়েজ আর্নার্স কল্যাণ তহবিলে পে-অর্ডার)", "3,500 + 1,000 = 4,500 Tk total (pay order to the Wage Earners' Welfare fund)") },
          { item: L("ইমিগ্রেশন ক্লিয়ারেন্স ফি (এজেন্সির মাধ্যমে, একক ও দলীয়)", "Emigration clearance fee (via agency, single and group)"), fee: L("কর্মীপ্রতি ২৫০ টাকা", "250 Tk per worker") },
          { item: L("স্মার্ট সার্টিফিকেট ফি (ব্যক্তিগত উদ্যোগে ভিসা)", "Smart certificate fee (self-arranged visa)"), fee: L("২৫০ টাকা", "250 Tk") },
          { item: L("উৎস আয়কর — একক ভিসা", "Source income tax — single visa"), fee: L("অসত্যায়িত ভিসা ৪০০ · সত্যায়িত ভিসা ২৫০ · শুধু সৌদি আরবের ভিসা ৫০০ টাকা", "Unattested visa 400 · attested visa 250 · Saudi Arabia visa only 500 Tk") },
          { item: L("উৎস আয়কর — দলীয় ভিসা", "Source income tax — group visa"), fee: L("দক্ষ কর্মী ১,২০০ · অদক্ষ কর্মী ৮০০ টাকা", "Skilled worker 1,200 · unskilled worker 800 Tk") },
          { item: L("চাকরির ভিসা যাচাই", "Work visa verification"), fee: L("বিনামূল্যে", "Free") },
        ],
        note: L(
          "বিএমইটি-র সিটিজেন চার্টার অনুযায়ী (পাতা হালনাগাদ: ৩০ সেপ্টেম্বর ২০২৬)। সেবা দেওয়ার সময়সীমা ৩ কর্মদিবস। এগুলো সরকারি ফি — রিক্রুটিং এজেন্সির খরচ আলাদা। ফি বদলাতে পারে, টাকা জমার আগে বিএমইটি বা ১৬১৩৫ নম্বরে জেনে নিন।",
          "From BMET's citizen charter (page updated 30 September 2026). Service time: 3 working days. These are government fees only — recruiting agency costs are separate. Fees can change; confirm with BMET or 16135 before paying.",
        ),
      },
      tools: ["document-scanner", "image-to-pdf", "compress-pdf", "age-calculator"],
      faq: [
        {
          q: L("বিএমইটি রেজিস্ট্রেশন কি অনলাইনে করা যায়?", "Can I do BMET registration online?"),
          a: L(
            "হ্যাঁ। বিএমইটি-র সাইটের \"বিদেশ গমনেচ্ছু কর্মীদের নিবন্ধন\" লিংক থেকে employee.oep.gov.bd-তে গিয়ে এনআইডির তথ্য দিয়ে নিবন্ধন করা যায়। চাইলে নিজ জেলার জনশক্তি অফিসেও (ডেমো) করা যায়।",
            "Yes. BMET's \"registration of aspiring migrant workers\" link takes you to employee.oep.gov.bd, where you register with your NID details. You can also register at your district manpower office (DEMO).",
          ),
        },
        {
          q: L("প্রাক-বহির্গমন প্রশিক্ষণ (PDO) কত দিনের?", "How long is the pre-departure orientation (PDO)?"),
          a: L("৩ দিনের। বিদেশ যাওয়ার আগে এতে অংশ নিতে বলা হয়েছে।", "3 days. You are asked to attend it before going abroad."),
        },
        {
          q: L("নিজে ভিসা জোগাড় করেছি — ছাড়পত্র কীভাবে নেব?", "I arranged my own visa — how do I get clearance?"),
          a: L(
            "নিজের আবেদন, ভিসার কপি, চুক্তিপত্র (থাকলে), নিবন্ধন পত্রের সত্যায়িত কপি, ৩০০ টাকার স্ট্যাম্পে অঙ্গীকারনামা আর কল্যাণ তহবিলের পে-অর্ডার নিয়ে বিএমইটি-র বহির্গমন শাখায় জমা দিন। কাগজ ঠিক থাকলে ৩ কর্মদিবসে ছাড়পত্র দেওয়ার কথা।",
            "Submit your application, visa copy, contract (if any), attested copy of your registration card, an undertaking on a Tk 300 stamp and the welfare-fund pay order at BMET's emigration branch. If the papers are in order, clearance is due within 3 working days.",
          ),
        },
        {
          q: L("বিমানবন্দরে স্মার্ট কার্ড কে দেখে?", "Who checks the smart card at the airport?"),
          a: L(
            "ঢাকা, চট্টগ্রাম ও সিলেট আন্তর্জাতিক বিমানবন্দরের প্রবাসী কল্যাণ ডেস্ক কাজের ভিসায় যাওয়া কর্মীদের বিএমইটি-র স্মার্ট কার্ড যাচাই করে।",
            "The Probashi Kallyan Desk at Dhaka, Chattogram and Sylhet international airports verifies the BMET smart card of workers leaving on employment visas.",
          ),
        },
        {
          q: L("ভিসা আসল কিনা কীভাবে বুঝব?", "How do I check if my visa is genuine?"),
          a: L(
            "সৌদি আরব, কাতার, বাহরাইন, সিঙ্গাপুর ও সংযুক্ত আরব আমিরাতের চাকরির ভিসা বিএমইটি অনলাইনে বিনামূল্যে যাচাই করে; এর জন্য অ্যাপ স্টোর ও গুগল প্লে স্টোরে অ্যাপও আছে বলে সিটিজেন চার্টারে বলা আছে।",
            "BMET verifies work visas for Saudi Arabia, Qatar, Bahrain, Singapore and the UAE online for free; its citizen charter says an app is also available on the Apple and Google Play stores.",
          ),
        },
        {
          q: L("সমস্যায় পড়লে কোথায় ফোন করব?", "Who do I call if I have a problem?"),
          a: L(
            "প্রবাসী কল্যাণ মন্ত্রণালয়ের প্রবাসবন্ধু কল সেন্টার: ১৬১৩৫ (টোল ফ্রি)। বিদেশ থেকে: +৮৮ ০৯৬১০ ১০২ ০৩০।",
            "The ministry's Probashbandhu call centre: 16135 (toll free). From abroad: +88 09610 102 030.",
          ),
        },
      ],
      sources: [
        { url: "https://bmet.gov.bd/pages/static-pages/6922dcb6933eb65569e11a42", label: "BMET citizen charter — emigration services and fees (page updated 30 September 2026)", checkedOn: "2026-12-12", quote: "কল্যাণ ফি এবং বীমা প্রিমিয়াম (৩৫০০+১০০০) ফি বাবদ মোট ৪৫০০/- টাকা।" },
        { url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bmet/2026/8/65cae7ff-a58f-426d-b90c-d524620b8cbc.pdf", label: "BMET citizen charter (PDF) — clearance fee", checkedOn: "2026-12-12", quote: "ইমিগ্রেশন ক্লিয়ারেন্স ফি (একক ও দলীয় বর্হিগমন) : কর্মী প্রতি -২৫০/- টাকা" },
        { url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bmet/2026/8/65cae7ff-a58f-426d-b90c-d524620b8cbc.pdf", label: "BMET citizen charter (PDF) — visa verification", checkedOn: "2026-12-12", quote: "সৌদি আরব, কাতার, বাহরাইন, সিঙ্গাপুর ও সংযুক্ত আরব আমিরাতের ভিসা অনলাইনের মাধ্যমে যাচাই করা হয়।" },
        { url: "https://probashi.gov.bd/pages/static-pages/6940329335ce18e1c055ecde", label: "Ministry of Expatriates' Welfare: preparation before going abroad for work (updated 1 May 2025)", checkedOn: "2026-12-12", quote: "বিদেশ যাওয়ার পূর্বে ৩ দিনের প্রাক বর্হিগমন প্রশিক্ষণে অংশ নিন। (TVC)" },
        { url: "https://probashi.gov.bd/pages/static-pages/6940329335ce18e1c055ecde", label: "Ministry of Expatriates' Welfare: registration at DEMO", checkedOn: "2026-12-12", quote: "পাসপোর্ট পাবার পর আপনার নিজ জেলার জোন DEMO তে গিয়ে নিবন্ধন করুন।" },
        { url: "https://bmet.gov.bd/", label: "BMET home — e-services menu", checkedOn: "2026-12-12", quote: "বিদেশ গমনেচ্ছু কর্মীদের নিবন্ধন" },
        { url: "https://employee.oep.gov.bd/employee/registration", label: "BMET worker registration form (OEP)", checkedOn: "2026-12-12", quote: "আপনার নাম ইংরেজিতে (জাতীয় পরিচয়পত্র অনুযায়ী)" },
        { url: "https://employee.oep.gov.bd/employee/pre-registered", label: "BMET worker account sign-up (OEP)", checkedOn: "2026-12-12", quote: "এই প্রক্রিয়া সম্পূর্ণ করতে হলে আপনাকে আমাদের বিএমইটি ডাটাবেসে নিবন্ধিত হতে হবে।" },
        { url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bmet/2024/12/0e1c0f0b17994beeaba032de92b8cfd2.pdf", label: "BMET: objectives of pre-departure training (PDF)", checkedOn: "2026-12-12", quote: "আদম ব্যবসায়ীর প্রতারণা হতে সাবধান থাকার উপায়" },
        { url: "https://probashi.gov.bd/", label: "Ministry of Expatriates' Welfare — Probashbandhu call centre", checkedOn: "2026-12-12", quote: "16135 (টোল ফ্রি )" },
      ],
      keywords: [
        "bmet registration",
        "বিএমইটি রেজিস্ট্রেশন",
        "bmet registration online",
        "bmet smart card",
        "বিএমইটি স্মার্ট কার্ড",
        "ম্যানপাওয়ার কার্ড",
        "manpower card bd",
        "বহির্গমন ছাড়পত্র",
        "emigration clearance bangladesh",
        "প্রাক বহির্গমন প্রশিক্ষণ",
        "pdo training bmet",
        "bmet clearance fee",
        "বিদেশ যাওয়ার নিয়ম",
        "bidesh jawar registration",
      ],
    },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
