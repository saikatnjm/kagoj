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
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
