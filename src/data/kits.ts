// Application kits: one compact page per institution/service that says what to have ready and puts the
// tools to prepare every file on the same page. RULE: facts only from official sources in `sources`
// (research notes: side-session-notes/…/kits-phase1.md). A kit upgrades an existing preset or guide page
// in place (same URL), so search ranking is kept.
import type { L10n } from "@/lib/i18n";
import type { Source } from "./presets";
import type { GuideFee } from "./guides";

export type KitTool =
  | { kind: "preset" } // the page's own photo/signature preset tool
  | { kind: "tool"; slug: string; title: L10n; why: L10n; params?: Record<string, string | number | boolean> };

export type Kit = {
  slug: string;
  title?: L10n;
  h1?: L10n;
  desc?: L10n;
  session: L10n;
  /** application window (ISO dates, inclusive) — drives a live open/closed badge */
  window?: { opens?: string; closes?: string };
  summary: L10n;
  portal: { url: string; label: string };
  dates?: { label: L10n; value: L10n }[];
  eligibility?: L10n[];
  haveReady: { id: string; text: L10n; note?: L10n; tool?: number }[];
  tools: KitTool[];
  steps: L10n[];
  warnings?: L10n[];
  fees?: { rows: GuideFee[]; note: L10n };
  sources: Source[];
  faq?: { q: L10n; a: L10n }[];
  keywords?: string[];
};

const C = "2026-12-07";
const L = (bn: string, en: string): L10n => ({ bn, en });

export const KITS: Kit[] = [
  {
    slug: "e-passport-guide",
    title: L("ই-পাসপোর্ট আবেদন কিট ২০২৬ — কী কী লাগবে, ফি, কাগজ স্ক্যান ও প্রিন্ট এক জায়গায়", "e-Passport Application Kit 2026 — what you need, fees, scan & print in one place"),
    desc: L(
      "ই-পাসপোর্ট আবেদনের সম্পূর্ণ কিট: কোন কাগজ লাগবে তার চেকলিস্ট, ২০২৬-এর ফি, ধাপ — আর এনআইডি/জন্মসনদ/বিল স্ক্যান করে এক পিডিএফ ও এনআইডি প্রিন্ট করার টুল, সব এক পাতায়।",
      "Complete e-Passport kit: checklist of documents, 2026 fees, steps — plus tools to scan your NID/birth certificate/bills into one PDF and print your NID, all on one page.",
    ),
    session: L("ফি তালিকা হালনাগাদ: ১২ জুলাই ২০২৬", "Fees updated: 12 July 2026"),
    summary: L(
      "অনলাইনে আবেদন করে ফি দিন, তারপর পাসপোর্ট অফিসে গিয়ে ছবি ও আঙুলের ছাপ দিন। অনলাইন ফর্মে ছবি বা সত্যায়ন লাগে না — শুধু কাগজের মূল ও ফটোকপি নিয়ে যেতে হয়।",
      "Apply and pay online, then give your photo and fingerprints at the passport office. The online form needs no photo or attestation — just bring originals and photocopies.",
    ),
    portal: { url: "https://www.epassport.gov.bd/", label: "epassport.gov.bd" },
    dates: [
      { label: L("রেগুলার ডেলিভারি", "Regular delivery"), value: L("১৫ কর্মদিবস", "15 working days") },
      { label: L("এক্সপ্রেস ডেলিভারি", "Express delivery"), value: L("৭ কর্মদিবস", "7 working days") },
      { label: L("সুপার এক্সপ্রেস", "Super express"), value: L("২ কর্মদিবস", "2 working days") },
    ],
    haveReady: [
      { id: "form", text: L("অনলাইনে পূরণ করা আবেদনের প্রিন্ট (পিডিএফ)", "Printout of the online application (PDF)") },
      { id: "id", text: L("এনআইডি (২০ বছরের বেশি) বা অনলাইন জন্মনিবন্ধন সনদ — ইংরেজি ভার্সন (১৮-এর নিচে)", "NID (over 20) or online birth certificate — English version (under 18)"), note: L("মূল ও ফটোকপি", "Original and photocopy"), tool: 0 },
      { id: "addr", text: L("বর্তমান ঠিকানার প্রমাণ: চাকরি/ছাত্র আইডি বা গ্যাস/বিদ্যুৎ/পানি/টেলিফোন বিল", "Proof of present address: job/student ID or a gas/electricity/water/phone bill"), tool: 0 },
      { id: "fee", text: L("ফি — অনলাইনে (A-Challan, DGePay, ShurjoPay) বা ব্যাংকে চালান; অফলাইনে দিলে রশিদ", "Fee — online (A-Challan, DGePay, ShurjoPay) or bank challan; bring the receipt if paid offline") },
      { id: "old", text: L("রি-ইস্যু: মূল পাসপোর্ট ও ফটোকপি · হারালে থানার জিডির মূল কপি", "Re-issue: original passport and photocopy · if lost: the original police GD"), tool: 1 },
      { id: "minor", text: L("অপ্রাপ্তবয়স্ক (এনআইডি নেই): বাবা বা মায়ের এনআইডি নম্বর ও কপি · ০৬ বছরের নিচে: ধূসর ব্যাকগ্রাউন্ডের 3R ল্যাব প্রিন্ট ছবি", "Minors without NID: a parent's NID number and copy · under 6: a 3R grey-background lab-printed photo"), tool: 2 },
      { id: "marriage", text: L("প্রযোজ্য হলে বিবাহ সনদ/নিকাহনামা; বিবাহ বিচ্ছেদে তালাকনামা", "If applicable: marriage certificate/nikahnama; for divorce, the talaqnama"), tool: 1 },
      { id: "noc", text: L("সরকারি চাকরিজীবী: জিও/এনওসি/পিআরএল আদেশ (ইস্যুকারীর ওয়েবসাইটে আপলোড থাকতে হবে)", "Government employees: GO/NOC/PRL order (must also be on the issuer's website)"), tool: 1 },
    ],
    tools: [
      { kind: "tool", slug: "document-scanner", title: L("এনআইডি, জন্মসনদ ও বিল স্ক্যান করুন", "Scan your NID, birth certificate and bills"), why: L("ফোনের ক্যামেরায় ছবি তুলুন — কোণা ঠিক করে পরিষ্কার পিডিএফ হবে, ফটোকপির দোকানে প্রিন্ট করতে সুবিধা।", "Photograph them with your phone — corners are straightened into a clean PDF that's easy to print at a photocopy shop.") },
      { kind: "tool", slug: "image-to-pdf", title: L("সব কাগজ এক পিডিএফে", "All documents in one PDF"), why: L("পুরোনো পাসপোর্ট, জিডি, কাবিননামার ছবি এক ফাইলে A4 পিডিএফ করুন।", "Put photos of your old passport, GD or kabinnama into one A4 PDF.") },
      { kind: "tool", slug: "nid-card-print", title: L("এনআইডির সামনে-পেছনে এক পাতায় প্রিন্ট", "Print NID front and back on one page"), why: L("ঠিক আসল মাপে (৮৫.৬×৫৪ মিমি) A4-এ — বাবা/মায়ের এনআইডির কপির জন্যও।", "At actual size (85.6×54 mm) on A4 — also for parents' NID copies.") },
    ],
    steps: [
      L("আপনার এলাকায় ই-পাসপোর্ট চালু আছে কিনা দেখে epassport.gov.bd-তে অনলাইনে ফর্ম পূরণ করুন।", "Check e-Passport is available in your area, then fill the form online at epassport.gov.bd."),
      L("ফি দিন — অনলাইনে বা ব্যাংকে A-Challan-এ।", "Pay the fee — online or at a bank via A-Challan."),
      L("আবেদনের প্রিন্ট ও কাগজপত্র (মূল + ফটোকপি) নিয়ে নির্ধারিত দিনে পাসপোর্ট অফিসে ছবি ও বায়োমেট্রিক দিন।", "On your date, bring the printout and documents (originals + copies) to the passport office for photo and biometrics."),
      L("এসএমএস পেলে পাসপোর্ট অফিস থেকে সংগ্রহ করুন — এনআইডিসহ প্রতিনিধিও নিতে পারেন।", "Collect it when you get the SMS — an authorised representative with their NID can collect it too."),
    ],
    warnings: [
      L("ফর্ম এনআইডি বা জন্মনিবন্ধন সনদ (ইংরেজি) অনুযায়ী হুবহু পূরণ করুন — তথ্যে গড়মিল থাকলে অঙ্গীকারনামা লাগে।", "Fill the form exactly as on your NID or birth certificate (English) — mismatches need a signed undertaking."),
      L("ছবি তোলার দিন সাদা নয়, রঙিন পোশাক পরে যান।", "Wear coloured (not white) clothes for the photo."),
      L("পাসপোর্ট হারালে বা চুরি হলে আগে নিকটস্থ থানায় জিডি করুন; নতুন আবেদনে পুরোনো পাসপোর্টের ফটোকপি ও জিডির কপি দিন।", "If your passport is lost or stolen, file a GD first; apply again with a photocopy of the old passport and the GD copy."),
      L("প্রতারণা থেকে সাবধান: অফিসিয়াল এসএমএস শুধু “EPASSPORTBD” নাম থেকে আসে এবং কখনো লিংক থাকে না। তথ্য সংশোধনে কোনো টাকা লাগে না।", "Beware of fraud: official SMS comes only from “EPASSPORTBD” and never contains links. Correcting information never costs money."),
    ],
    fees: {
      rows: [
        { item: L("৪৮ পৃষ্ঠা, ৫ বছর", "48 pages, 5 years"), fee: L("রেগুলার ৪,০২৫ · এক্সপ্রেস ৬,৩২৫ · সুপার এক্সপ্রেস ৮,৬২৫ টাকা", "Regular 4,025 · Express 6,325 · Super express 8,625 Tk") },
        { item: L("৪৮ পৃষ্ঠা, ১০ বছর", "48 pages, 10 years"), fee: L("রেগুলার ৫,৭৫০ · এক্সপ্রেস ৮,০৫০ · সুপার এক্সপ্রেস ১০,৩৫০ টাকা", "Regular 5,750 · Express 8,050 · Super express 10,350 Tk") },
        { item: L("৬৪ পৃষ্ঠা, ৫ বছর", "64 pages, 5 years"), fee: L("রেগুলার ৬,৩২৫ · এক্সপ্রেস ৮,৬২৫ · সুপার এক্সপ্রেস ১২,০৭৫ টাকা", "Regular 6,325 · Express 8,625 · Super express 12,075 Tk") },
        { item: L("৬৪ পৃষ্ঠা, ১০ বছর", "64 pages, 10 years"), fee: L("রেগুলার ৮,০৫০ · এক্সপ্রেস ১০,৩৫০ · সুপার এক্সপ্রেস ১৩,৮০০ টাকা", "Regular 8,050 · Express 10,350 · Super express 13,800 Tk") },
      ],
      note: L("দেশের ভেতরে, ১৫% ভ্যাটসহ। ১৮ বছরের নিচে সব পাসপোর্ট ৫ বছর মেয়াদি, ৪৮ পৃষ্ঠা। এনওসি/পিআরএলধারী সরকারি চাকরিজীবী রেগুলার ফিতে এক্সপ্রেস ও এক্সপ্রেস ফিতে সুপার এক্সপ্রেস সেবা পান। সূত্র পাতা হালনাগাদ: ১২ জুলাই ২০২৬।", "Inside Bangladesh, incl. 15% VAT. All passports under 18 are 5-year, 48-page. Government employees with NOC/PRL get Express at the Regular fee and Super Express at the Express fee. Source page updated 12 July 2026."),
    },
    sources: [
      { url: "https://www.epassport.gov.bd/instructions/instructions", label: "e-Passport: instructions (updated 7 December 2026)", checkedOn: C, quote: "অপ্রাপ্ত বয়স্ক (১৮ বছরের কম) আবেদনকারী যার জাতীয় পরিচয়পত্র (NID) নাই, তার পিতা অথবা মাতার জাতীয় পরিচয়পত্র (NID) নম্বর অবশ্যই উল্লেখ করতে হবে।" },
      { url: "https://www.epassport.gov.bd/landing/notices/194", label: "e-Passport: fraud notice (8 July 2026)", checkedOn: C, quote: "Official e-Passport SMS messages are sent only from the sender name \"EPASSPORTBD\"." },
    ],
    keywords: ["passport", "পাসপোর্ট", "e-passport", "ই-পাসপোর্ট"],
  },
  {
    slug: "du-admission-photo",
    title: L("ঢাকা বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭ কিট — যোগ্যতা, কী লাগবে, ছবির মাপ, পরীক্ষার তারিখ", "Dhaka University Admission 2026-27 Kit — eligibility, what you need, photo size, exam dates"),
    h1: L("ঢাকা বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Dhaka University admission 2026-27: everything in one place"),
    desc: L(
      "ঢাবি ২০২৬-২৭ ভর্তি: ইউনিটভিত্তিক ন্যূনতম জিপিএ, লগইনে যা লাগবে, ছবির সঠিক মাপ (৪৫০×৬০০, ৩০–২০০ KB, সাদা), কোটার কাগজ ৪০০ KB, পরীক্ষার তারিখ ও ধাপ — আর ছবি তৈরির টুল এই পাতাতেই।",
      "DU 2026-27 admission: minimum GPA by unit, what the login needs, the right photo size (450×600, 30–200 KB, white), quota documents under 400 KB, exam dates and steps — with the photo tool on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-11", closes: "2026-11-28" },
    summary: L(
      "এসএসসি ২০২১–২০২৪ এবং এইচএসসি ২০২৬ পাস শিক্ষার্থীরা admission.eis.du.ac.bd-তে আবেদন করেছে। এখন নিজের ইউনিটের সময়ে প্রবেশপত্র ডাউনলোড করে পরীক্ষা দিন। পরের বছরের জন্য পুরো প্রক্রিয়া নিচে রইল।",
      "Students with SSC 2021–2024 and HSC 2026 applied on admission.eis.du.ac.bd. Now download your admit card in your unit's window and sit the exam. The full process is below for next year too.",
    ),
    portal: { url: "https://admission.eis.du.ac.bd/", label: "admission.eis.du.ac.bd" },
    dates: [
      { label: L("বিজ্ঞান ইউনিট পরীক্ষা", "Science unit exam"), value: L("১২ ডিসেম্বর ২০২৬, ১১:০০", "12 Dec 2026, 11:00") },
      { label: L("কলা, আইন ও সামাজিক বিজ্ঞান", "Arts, Law & Social Science"), value: L("১৯ ডিসেম্বর ২০২৬, ১১:০০", "19 Dec 2026, 11:00") },
      { label: L("চারুকলা", "Fine Arts"), value: L("২২ ডিসেম্বর ২০২৬, ১১:০০", "22 Dec 2026, 11:00") },
      { label: L("ব্যবসায় শিক্ষা", "Business Studies"), value: L("২৬ ডিসেম্বর ২০২৬, ১১:০০", "26 Dec 2026, 11:00") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২১–২০২৪ এবং এইচএসসি/সমমান ২০২৬ সালে পাস।", "SSC/equivalent passed 2021–2024 and HSC/equivalent passed 2026."),
      L("বিজ্ঞান ইউনিট: দুই পরীক্ষার জিপিএ যোগফল ন্যূনতম ৮.০ (আলাদাভাবে ৩.৫); মানবিক/ব্যবসায় থেকে ৭.৫ (৩.০)।", "Science unit: SSC+HSC GPA total at least 8.0 (3.5 each); from Humanities/Commerce 7.5 (3.0 each)."),
      L("কলা/আইন/সামাজিক বিজ্ঞান ও ব্যবসায় শিক্ষা: নিজ শাখা থেকে ৭.৫ (৩.০); বিজ্ঞান থেকে ৮.০ (৩.৫)।", "Arts/Law/Social Science and Business: own stream 7.5 (3.0 each); from Science 8.0 (3.5 each)."),
      L("চারুকলা: যেকোনো শাখা থেকে ৬.৫ (৩.০)।", "Fine Arts: any stream, 6.5 (3.0 each)."),
      L("ও/এ লেভেল: আগে “সমমান নিবন্ধন” লগইনে গ্রেড ও মার্কশিট আপলোড করতে হয়।", "O/A Level: register first through the “Equivalence Login” with grade and mark sheets."),
    ],
    haveReady: [
      { id: "login", text: L("লগইনের তথ্য: এইচএসসি রোল, বোর্ড, পাসের সাল ও এসএসসি রোল", "Login details: HSC roll, board, pass year and SSC roll") },
      { id: "mobile", text: L("নিজের মোবাইল নম্বর ও ইমেইল", "Your own mobile number and email"), note: L("এসএমএস যায় ১৬৩২১-এ — ৭ অক্ষরের অস্থায়ী পাসওয়ার্ড আসে", "The SMS goes to 16321 and returns a 7-character temporary password") },
      { id: "photo", text: L("আনুষ্ঠানিক রঙিন ছবি, সাদা ব্যাকগ্রাউন্ড — ৪৫০×৬০০ পিক্সেল, ৩০–২০০ KB, JPG", "Formal colour photo, white background — 450×600 px, 30–200 KB, JPG"), tool: 0 },
      { id: "quota", text: L("কোটা থাকলে তার প্রমাণপত্র — সর্বোচ্চ ৪০০ KB, PDF/JPG/PNG", "Quota proof if any — max 400 KB, PDF/JPG/PNG"), tool: 1 },
      { id: "parents", text: L("বাবা-মায়ের এনআইডি নম্বর (ঐচ্ছিক) ও পেশা, বর্তমান ঠিকানা, পরীক্ষাকেন্দ্রের বিভাগ", "Parents' NID numbers (optional) and occupation, present address, exam-centre division") },
      { id: "fee", text: L("ফি: অনলাইনে SSLCommerz (কার্ড/মোবাইল ব্যাংকিং) বা সোনালী, অগ্রণী, জনতা, রূপালী ব্যাংকে পে-স্লিপ", "Fee: online via SSLCommerz (card/mobile banking) or a pay slip at Sonali, Agrani, Janata or Rupali bank"), note: L("চারুকলা ইউনিট ১,৪০০ টাকা; অন্য ইউনিটের ফি অফিসিয়াল সূত্রে পাইনি", "Fine Arts unit Tk 1,400; we found no official amount for other units") },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "compress-image", title: L("কোটার প্রমাণপত্র ৪০০ KB-এর নিচে", "Quota proof under 400 KB"), why: L("ছবি হলে এখানে ৪০০ KB-এর নিচে আনুন; পিডিএফ হলে “পিডিএফ ছোট করুন” ব্যবহার করুন।", "If it's a photo, bring it under 400 KB here; for a PDF use “Compress PDF”."), params: { kb: 400 } },
    ],
    steps: [
      L("admission.eis.du.ac.bd-তে Login চাপুন — এইচএসসি রোল, বোর্ড, পাসের সাল ও এসএসসি রোল দিন।", "Click Login on admission.eis.du.ac.bd — enter HSC roll, board, pass year and SSC roll."),
      L("নাম, বাবা-মায়ের নাম, জন্মতারিখ, ফল ও যোগ্য ইউনিট মিলিয়ে Confirm করুন; ভুল থাকলে হেল্পলাইনে যোগাযোগ করুন।", "Check name, parents' names, date of birth, results and eligible units, then Confirm; contact the helpline if anything is wrong."),
      L("ভাষা, ঠিকানা, মোবাইল, ইমেইল, কোটা (প্রমাণসহ) পূরণ করুন।", "Fill in language, address, mobile, email and quota (with proof)."),
      L("ছবি আপলোড করে “ছবি নিশ্চিত করুন” চাপুন।", "Upload the photo and click “ছবি নিশ্চিত করুন” (confirm photo)."),
      L("দেখানো কোড এসএমএস করুন ১৬৩২১-এ; পাওয়া পাসওয়ার্ড দিয়ে নিবন্ধন শেষ করুন।", "SMS the shown code to 16321 and finish registration with the password you receive."),
      L("আবার লগইন করে প্রতিটি ইউনিটে “আবেদন” করুন, কেন্দ্র বাছুন ও ফি দিন; Pay Receipt ডাউনলোড করুন।", "Log in again, click “আবেদন” for each unit, choose a centre, pay, and download the Pay Receipt."),
      L("নিজ ইউনিটের সময়ে প্রবেশপত্র ডাউনলোড করুন।", "Download the admit card in your unit's window."),
    ],
    warnings: [
      L("ছবি পরীক্ষার পর কোনোভাবেই বদলানো যায় না — এটি আইডি কার্ড, ভর্তি কাগজ ও ব্যাংক হিসাবে যায়। অনানুষ্ঠানিক ছবি দিলে ব্যাংক হিসাব খুলতে সমস্যা হতে পারে।", "The photo can never be changed after the exam — it goes on your ID card, admission papers and bank account. An informal photo can cause problems opening the bank account."),
      L("ফি দেওয়ার পর তা অন্য নিবন্ধনে নেওয়া বা ফেরত দেওয়া যায় না।", "A paid fee can't be moved to another registration or refunded."),
      L("অনলাইন পেমেন্ট না দেখালে আবার টাকা দেবেন না — “Payment Recovery” মেনুতে SSLCommerz ট্রানজেকশন আইডি দিন।", "If an online payment doesn't show, don't pay again — use “Payment Recovery” with the SSLCommerz transaction ID."),
      L("নিজের মোবাইল নম্বর দিন এবং নিজে আবেদন করুন — দোকান বা অন্যের ভুলে আগে অনেকে পরীক্ষা দিতে পারেনি।", "Use your own mobile number and apply yourself — in past years many missed the exam because of mistakes by shops or agents."),
      L("ঢাবি ফেসবুক, হোয়াটসঅ্যাপ ইত্যাদিতে ভর্তির খবর দেয় না — শুধু admission.eis.du.ac.bd দেখুন।", "DU doesn't post admission news on Facebook, WhatsApp etc. — use only admission.eis.du.ac.bd."),
    ],
    fees: {
      rows: [{ item: L("চারুকলা ইউনিট", "Fine Arts unit"), fee: L("১,৪০০ টাকা", "Tk 1,400") }],
      note: L("অন্য ইউনিটের ফি ঢাবির কোনো অফিসিয়াল লেখায় পাইনি, তাই দেখাচ্ছি না — পোর্টালে আবেদনের সময় দেখুন।", "We found no official amount for the other units, so none is shown — check on the portal when applying."),
    },
    sources: [
      { url: "https://admission.eis.du.ac.bd/en/", label: "DU 2026-27 admission circular (CAO_100001.pdf, 11 Nov 2026)", checkedOn: C, quote: "২০২১ সন থেকে ২০২৪ সন পর্যন্ত মাধ্যমিক বা সমমান এবং ২০২৬ সনের উচ্চ মাধ্যমিক বা সমমানের পরীক্ষায় উত্তীর্ণ ছাত্র-ছাত্রীদের মধ্যে যারা … নির্ধারিত শর্ত পূরণ করে কেবল তারাই … আবেদন করতে পারবে।" },
      { url: "https://admission.eis.du.ac.bd/bn/", label: "DU application guideline (CAO_100002.pdf)", checkedOn: C, quote: "আপলোডকৃত ফাইলের সাইজ সর্বোচ্চ ৪০০ কিলোবাইট এবং ফাইল ফরম্যাট (PDF,JPG,PNG) হতে হবে" },
      { url: "https://admission.eis.du.ac.bd/", label: "DU Fine Arts guideline (FRT_100008.pdf)", checkedOn: C, quote: "ফরম জমা দেওয়ার আগে আবেদনকারী সর্বমোট ১,৪০০/- (এক হাজার চার শত) টাকা মাত্র" },
    ],
    keywords: ["du admission", "ঢাবি ভর্তি", "ঢাকা বিশ্ববিদ্যালয় ভর্তি", "du admission 2026", "du unit"],
  },
  {
    slug: "gst-admission-photo",
    title: L("গুচ্ছ (GST) ভর্তি ২০২৬-২৭ কিট — আবেদনের তারিখ, যোগ্যতা, ছবি ও সেলফির নিয়ম", "GST Cluster Admission 2026-27 Kit — dates, eligibility, photo & selfie rules"),
    h1: L("গুচ্ছ (GST) ভর্তি ২০২৬-২৭: আবেদনের আগে যা জানা দরকার", "GST cluster admission 2026-27: what to know before applying"),
    desc: L(
      "জিএসটি গুচ্ছ ভর্তি ২০২৬-২৭: আবেদন ১৫ ডিসেম্বর ২০২৬ – ১৫ জানুয়ারি ২০২৭, ইউনিটভিত্তিক জিপিএ, ছবি ৩০০×৩০০ সাদা ব্যাকগ্রাউন্ড ১০০ KB, লাইভ সেলফি, পরীক্ষার তারিখ — ছবির টুল এই পাতাতেই।",
      "GST cluster admission 2026-27: apply 15 Dec 2026 – 15 Jan 2027, GPA by unit, photo 300×300 white background 100 KB, live selfie, exam dates — photo tool on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-15", closes: "2027-01-15" },
    summary: L(
      "২৩টি বিশ্ববিদ্যালয়ের সমন্বিত ভর্তি। আবেদন gstadmission.ac.bd-তে — একটি ছবি আপলোড ও একটি লাইভ সেলফি লাগবে। ছবি এখনই ঠিক মাপে তৈরি করে রাখুন। ২০২৬-২৭ এর প্রসপেক্টাস ও ফি এখনো প্রকাশ হয়নি।",
      "Combined admission for 23 universities. Apply on gstadmission.ac.bd — you'll upload one photo and take a live selfie. Prepare the photo now. The 2026-27 prospectus and fee are not published yet.",
    ),
    portal: { url: "https://gstadmission.ac.bd/", label: "gstadmission.ac.bd" },
    dates: [
      { label: L("আবেদন", "Applications"), value: L("১৫ ডিসেম্বর ২০২৬ – ১৫ জানুয়ারি ২০২৭", "15 Dec 2026 – 15 Jan 2027") },
      { label: L("C ইউনিট (বাণিজ্য)", "Unit C (Commerce)"), value: L("১৯ মার্চ ২০২৭, ১১:০০", "19 Mar 2027, 11:00") },
      { label: L("B ইউনিট (মানবিক)", "Unit B (Humanities)"), value: L("২০ মার্চ ২০২৭, ১১:০০", "20 Mar 2027, 11:00") },
      { label: L("A ইউনিট (বিজ্ঞান)", "Unit A (Science)"), value: L("২৭ মার্চ ২০২৭, ১১:০০", "27 Mar 2027, 11:00") },
    ],
    eligibility: [
      L("A (বিজ্ঞান): এসএসসি ও এইচএসসি দুটিতেই ন্যূনতম জিপিএ ৩.০০, মোট ৬.৫০ (৪র্থ বিষয়সহ)।", "A (Science): at least GPA 3.00 in each of SSC and HSC, total 6.50 (4th subject included)."),
      L("B (মানবিক) ও C (বাণিজ্য): প্রতিটিতে ন্যূনতম ২.৭৫, মোট ৬.০০।", "B (Humanities) and C (Commerce): at least 2.75 in each, total 6.00."),
      L("জিসিই: ৫ বিষয়ে IGCSE (কমপক্ষে ৩টিতে B) ও ৩ বিষয়ে IAL (কমপক্ষে ২টিতে B); মার্কশিট আপলোড করে সমমান কমিটির অনুমোদন লাগবে।", "GCE: 5 IGCSE subjects (at least 3 Bs) and 3 IAL subjects (at least 2 Bs); upload mark sheets for the equivalence committee."),
      L("কোন সালের এসএসসি/এইচএসসি চলবে তা ২০২৬-২৭ এর জন্য এখনো প্রকাশ হয়নি।", "The allowed SSC/HSC years for 2026-27 are not published yet."),
    ],
    haveReady: [
      { id: "photo", text: L("রঙিন স্টুডিও-মানের ছবি: ৩০০×৩০০ পিক্সেল, JPG, ১০০ KB-এর মধ্যে, সাদা ব্যাকগ্রাউন্ড", "Colour studio-quality photo: 300×300 px, JPG, within 100 KB, white background"), note: L("দুই কান দেখা যাবে, মুখ ছবির উচ্চতার প্রায় ২/৩; স্কুল-কলেজ ইউনিফর্ম বা এডিট করা ছবি নয়", "Both ears visible, face about 2/3 of the height; no uniform, no edited photos"), tool: 0 },
      { id: "selfie", text: L("ভালো আলোয় লাইভ সেলফি দেওয়ার জন্য ফোন/ক্যামেরা", "A phone/camera for the live selfie in good light"), note: L("ছবি ও সেলফি বায়োমেট্রিক যাচাইয়ে মেলানো হয়", "Photo and selfie are matched for biometric checks") },
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, রেজিস্ট্রেশন, বোর্ড ও সাল (প্রত্যাশিত)", "SSC and HSC roll, registration, board and year (expected)"), note: L("২০২৬-২৭ এর আবেদন নির্দেশিকা প্রকাশ হলে মিলিয়ে নিন", "Check once the 2026-27 guideline is published") },
      { id: "gce", text: L("জিসিই হলে IGCSE ও IAL মার্কশিট", "GCE applicants: IGCSE and IAL mark sheets"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "document-scanner", title: L("জিসিই মার্কশিট স্ক্যান", "Scan GCE mark sheets"), why: L("ফোনের ক্যামেরায় পরিষ্কার স্ক্যান — জিসিই আবেদনকারীদের জন্য।", "A clean scan with your phone camera — for GCE applicants.") },
    ],
    steps: [
      L("ছবির নির্দেশনা মেনে ছবি তৈরি করুন (উপরের টুলে, সাদা ব্যাকগ্রাউন্ড চালু রেখে)।", "Prepare the photo to the guideline (with the tool above, white background on)."),
      L("১৫ ডিসেম্বর ২০২৬ – ১৫ জানুয়ারি ২০২৭ এর মধ্যে gstadmission.ac.bd-তে আবেদন করুন।", "Apply on gstadmission.ac.bd between 15 Dec 2026 and 15 Jan 2027."),
      L("ভালো আলোয়, মুখ ও দুই কান দেখিয়ে লাইভ সেলফি দিন।", "Take the live selfie in good light, face and both ears visible."),
      L("পোর্টালের নির্দেশনা অনুযায়ী ফি দিন।", "Pay the fee as the portal instructs."),
    ],
    warnings: [
      L("ছবি ও সেলফির যাচাইয়ে কোনো অসংগতি পেলে আবেদন বাতিল হবে।", "Any mismatch in the photo/selfie verification cancels the application."),
      L("ব্যস্ত/নকশাদার ব্যাকগ্রাউন্ড, সানগ্লাস বা পাশ ফিরে তোলা ছবি চলবে না।", "No busy or patterned background, sunglasses, or face turned sideways."),
      L("ইউনিফর্ম পরা বা সফটওয়্যারে এডিট করা ছবি গ্রহণযোগ্য নয়।", "Uniform photos and software-edited photos are not accepted."),
    ],
    sources: [
      { url: "https://gstadmission.ac.bd/", label: "GST admission home page (2026-27 notice)", checkedOn: C, quote: "আবেদনের সময়সূচি: 15-12-2026 তারিখ (মঙ্গলবার) দুপুর 12:00 টা হতে 15-01-2027 (শুক্রবার) রাত 11:59 মিনিট পর্যন্ত।" },
      { url: "https://gstadmission.ac.bd/site/gst-universities", label: "GST: participating universities (2026-27)", checkedOn: C },
    ],
    faq: [
      {
        q: L("গুচ্ছের আবেদন ফি কত?", "What is the GST application fee?"),
        a: L("২০২৬-২৭ এর ফি এখনো অফিসিয়ালি প্রকাশ হয়নি। প্রকাশ হলে এই পাতায় যোগ করা হবে।", "The 2026-27 fee has not been published officially yet. It will be added here when it is."),
      },
    ],
    keywords: ["gst admission", "গুচ্ছ ভর্তি", "guccho", "gst 2026"],
  },
  {
    slug: "medical-admission-photo-signature",
    title: L("মেডিকেল (MBBS/BDS) ভর্তি ২০২৬-২৭ কিট — যোগ্যতা, কী লাগবে, ছবি-স্বাক্ষর, ফি ও তারিখ", "MBBS/BDS Admission 2026-27 Kit — eligibility, what you need, photo & signature, fee, dates"),
    h1: L("মেডিকেল ভর্তি (MBBS/BDS) ২০২৬-২৭: সব এক জায়গায়", "MBBS/BDS admission 2026-27: everything in one place"),
    desc: L(
      "এমবিবিএস/বিডিএস ২০২৬-২৭: যোগ্যতা (জিপিএ ৮.৫০, জীববিজ্ঞান ৩.৫০), প্রবেশপত্র ১৪–১৭ ডিসেম্বর, পরীক্ষা ১৮ ডিসেম্বর, ফি ১,০০০ টাকা টেলিটক প্রি-পেইডে, ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০ — টুল এই পাতাতেই।",
      "MBBS/BDS 2026-27: eligibility (GPA 8.50, Biology 3.50), admit cards 14–17 Dec, exam 18 Dec, fee Tk 1,000 via Teletalk prepaid, photo 300×300 and signature 300×80 — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-25", closes: "2026-12-03" },
    summary: L(
      "সরকারি ও বেসরকারি মেডিকেল-ডেন্টালের সমন্বিত ভর্তি পরীক্ষা, স্বাস্থ্য শিক্ষা অধিদপ্তরের অধীনে। আবেদন শেষ; এখন প্রবেশপত্র রঙিন প্রিন্ট করে পরীক্ষা দিন।",
      "The combined admission test for government and private medical and dental colleges, run by DGME. Applications are closed; print your admit card in colour and sit the exam.",
    ),
    portal: { url: "https://dgme.teletalk.com.bd/mbbs/", label: "dgme.teletalk.com.bd" },
    dates: [
      { label: L("প্রবেশপত্র ডাউনলোড ও রঙিন প্রিন্ট", "Admit card download & colour print"), value: L("১৪–১৭ ডিসেম্বর ২০২৬", "14–17 Dec 2026") },
      { label: L("ভর্তি পরীক্ষা", "Admission test"), value: L("১৮ ডিসেম্বর ২০২৬, সকাল ১০:০০–১১:১৫", "18 Dec 2026, 10:00–11:15") },
    ],
    eligibility: [
      L("এইচএসসি/এ লেভেল/সমমান ২০২৫ বা ২০২৬ সালে পাস; ২০২৩-এর আগে এসএসসি পাস হলে অযোগ্য।", "HSC/A Level/equivalent passed in 2025 or 2026; SSC before 2023 is not eligible."),
      L("এসএসসি ও এইচএসসি দুটোই বিজ্ঞানে; এইচএসসিতে জীববিজ্ঞান, পদার্থ ও রসায়ন।", "SSC and HSC in science; HSC with Biology, Physics and Chemistry."),
      L("দুই পরীক্ষার মোট জিপিএ কমপক্ষে ৮.৫০ এবং এইচএসসি জীববিজ্ঞানে কমপক্ষে ৩.৫০ (উপজাতি/পার্বত্য কোটায় ৮.০০ ও ৩.০০)।", "Total GPA at least 8.50 and HSC Biology at least 3.50 (tribal/hill quota 8.00 and 3.00)."),
      L("পরীক্ষায় পাস নম্বর ৪০; ২০২৫-এ এইচএসসি পাস হলে মেধা স্কোর থেকে ৩ নম্বর কাটা যায়।", "Pass mark 40; HSC passed in 2025 loses 3 marks from the merit score."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, রেজিস্ট্রেশন নম্বর, বোর্ড ও সাল", "SSC and HSC roll, registration number, board and year") },
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল, JPG, ১০০ KB-এর বেশি নয় ও স্ক্যান করা স্বাক্ষর ৩০০×৮০ পিক্সেল", "Colour photo 300×300 px, JPG, max 100 KB and scanned signature 300×80 px"), tool: 0 },
      { id: "colleges", text: L("সব সরকারি মেডিকেল কলেজ ও ডেন্টাল ইউনিটের পছন্দক্রম আগে থেকে লিখে রাখা", "Your order of preference for all government medical colleges and dental units, written down beforehand") },
      { id: "address", text: L("বর্তমান ও স্থায়ী ঠিকানা ইংরেজিতে (জেলা, থানা, পোস্ট কোড), প্রশ্নের ভাষা, নিজ জেলা, বাবা-মায়ের বার্ষিক আয়", "Present and permanent address in English (district, thana, post code), question language, home district, parents' yearly income") },
      { id: "mobile", text: L("পুরো প্রক্রিয়ায় চালু থাকবে এমন ১১ সংখ্যার মোবাইল ও একটি বিকল্প নম্বর", "An 11-digit mobile that stays on throughout, plus a second number") },
      { id: "teletalk", text: L("ফি ১,০০০ টাকা দেওয়ার জন্য টেলিটক প্রি-পেইড নম্বর", "A Teletalk prepaid number to pay the Tk 1,000 fee") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("dgme.teletalk.com.bd-তে সার্কুলার পড়ে জাতীয় শিক্ষাক্রম বা জিসিই ফর্ম বাছুন।", "Read the circular on dgme.teletalk.com.bd and choose the national-curriculum or GCE form."),
      L("আবেদনের ধরন (MBBS ও BDS / শুধু MBBS / শুধু BDS) বেছে এসএসসি-এইচএসসির তথ্য দিন।", "Choose the application type (both / MBBS only / BDS only) and enter SSC/HSC details."),
      L("কোটা, ভাষা, জেলা, আয়, ঠিকানা, মোবাইল দিন এবং সব সরকারি কলেজ পছন্দক্রমে সাজান।", "Fill quota, language, district, income, addresses, mobiles, and order all government colleges."),
      L("ছবি ও স্বাক্ষর আপলোড করে Declaration-এ টিক দিয়ে Submit করুন; User ID লিখে রাখুন ও পাতা প্রিন্ট করুন।", "Upload photo and signature, tick Declaration, Submit; note the User ID and print the page."),
      L("টেলিটক প্রি-পেইড থেকে ১৬২২২-এ দুটি এসএমএসে ১,০০০ টাকা দিন ও সর্বোচ্চ ৪টি কেন্দ্র কোড বাছুন।", "Pay Tk 1,000 by two Teletalk prepaid SMSs to 16222 and choose up to 4 centre codes."),
      L("১৪–১৭ ডিসেম্বর প্রবেশপত্র রঙিন প্রিন্ট করুন; পরীক্ষায় বলপেন, প্রবেশপত্র ও এইচএসসি রেজিস্ট্রেশন কার্ড নিয়ে যান।", "Print the admit card in colour on 14–17 Dec; bring a ballpoint pen, the admit card and your HSC registration card."),
    ],
    warnings: [
      L("টাকা জমা দেওয়ার পর ছবি বা স্বাক্ষর আর বদলানো যায় না — ভুল থাকলে টাকা দেওয়ার আগেই নতুন ফর্ম পূরণ করুন।", "After paying, the photo and signature can't be changed — if something is wrong, fill a new form before paying."),
      L("টাকা দেওয়ার পর আবেদনের ধরন বদলানো যায় না; কলেজের পছন্দক্রম সর্বোচ্চ দুইবার বদলানো যায়।", "The application type can't change after payment; the college order can change at most twice."),
      L("প্রবেশপত্রে ছবির জলছাপ থাকে, তাই রঙিন প্রিন্ট বাধ্যতামূলক।", "The admit card has a photo watermark, so it must be printed in colour."),
      L("একজন একটিই আবেদন করতে পারবে; আগের ভর্তি গোপন করলে বাতিল ও আইনি ব্যবস্থা।", "Only one application per person; hiding a previous admission means cancellation and legal action."),
      L("পরীক্ষার হলে মোবাইল, ঘড়ি, ক্যালকুলেটর বা কোনো ডিজিটাল ডিভাইস নিষিদ্ধ।", "Phones, watches, calculators and any digital devices are banned in the exam hall."),
    ],
    fees: {
      rows: [{ item: L("আবেদন ফি", "Application fee"), fee: L("১,০০০ টাকা — শুধু টেলিটক প্রি-পেইড এসএমএসে (১৬২২২)", "Tk 1,000 — Teletalk prepaid SMS only (16222)") }],
      note: L("সূত্র: স্বাস্থ্য শিক্ষা অধিদপ্তরের অনলাইন আবেদন নির্দেশিকা, ২৫ নভেম্বর ২০২৬।", "Source: DGME online application instructions, 25 November 2026."),
    },
    sources: [
      { url: "https://dgme.teletalk.com.bd/mbbs/docs/instructions.pdf", label: "DGME: MBBS/BDS 2026-27 online application instructions (25 Nov 2026)", checkedOn: C, quote: "দুটি পরীক্ষায় মোট জিপিএ কমপক্ষে 8.50 হতে হবে। এইচএসসি /‘এ’ লেভেল/সমমান পরীক্ষায় জীব বিজ্ঞান বিষয়ে জিপিএ 3.50 এর কম থাকলে আবেদনের যোগ্য বলে বিবেচিত হবেন না।" },
    ],
    keywords: ["medical admission", "মেডিকেল ভর্তি", "mbbs admission", "এমবিবিএস", "bds", "dgme"],
  },
  {
    slug: "bcs-photo-signature",
    title: L("বিসিএস আবেদন কিট — ছবি ৩০০×৩০০, স্বাক্ষর ৩০০×৮০, ফি ২০৫ টাকা, ধাপ ও সতর্কতা", "BCS Application Kit — photo 300×300, signature 300×80, Tk 205 fee, steps & warnings"),
    h1: L("বিসিএস আবেদন: যা লাগবে ও ছবি-স্বাক্ষর এক জায়গায়", "BCS application: what you need, photo and signature in one place"),
    desc: L(
      "বিসিএস অনলাইন আবেদন (BPSC Form-1): ছবি ঠিক ৩০০×৩০০ পিক্সেল ১০০ KB, স্বাক্ষর ঠিক ৩০০×৮০ পিক্সেল ৬০ KB, ফি ২০৫ টাকা টেলিটক প্রি-পেইডে, বয়সসীমা, ধাপ ও যে ভুলে আবেদন বাতিল হয় — সর্বশেষ সার্কুলার অনুযায়ী।",
      "BCS online application (BPSC Form-1): photo exactly 300×300 px 100 KB, signature exactly 300×80 px 60 KB, Tk 205 fee via Teletalk prepaid, age limit, steps and the mistakes that cancel an application — per the latest circular.",
    ),
    session: L("সর্বশেষ সার্কুলার: ৫১তম বিসিএস (বিশেষ)", "Latest circular: 51st BCS (Special)"),
    window: { opens: "2026-10-01", closes: "2026-10-25" },
    summary: L(
      "সর্বশেষ সার্কুলার ৫১তম বিসিএস (বিশেষ) — শুধু স্বাস্থ্য ক্যাডারের ডাক্তার ও ডেন্টাল সার্জনদের জন্য; আবেদন শেষ। সাধারণ ৫২তম বিসিএসের সার্কুলার এখনো bpsc.gov.bd-তে আসেনি। ছবি-স্বাক্ষর ও ফি-র নিয়ম সাধারণত সব বিসিএসে একই, তাই এখনই ছবি তৈরি রাখতে পারেন।",
      "The latest circular is the 51st BCS (Special) — health-cadre doctors and dental surgeons only; applications are closed. The general 52nd BCS circular isn't on bpsc.gov.bd yet. Photo, signature and fee rules are usually the same in every BCS, so you can prepare your photo now.",
    ),
    portal: { url: "http://bpsc.teletalk.com.bd", label: "bpsc.teletalk.com.bd" },
    dates: [
      { label: L("৫১তম (বিশেষ) MCQ পরীক্ষা", "51st (Special) MCQ exam"), value: L("১১ ডিসেম্বর ২০২৬, ১০:০০–১২:০০", "11 Dec 2026, 10:00–12:00") },
      { label: L("৫২তম (সাধারণ) সার্কুলার", "52nd (general) circular"), value: L("এখনো প্রকাশ হয়নি", "Not published yet") },
    ],
    eligibility: [
      L("৫১তম (বিশেষ): ০১.০৯.২০২৬ তারিখে বয়স ২১–৩২ বছর; এমবিবিএস বা বিডিএস।", "51st (Special): age 21–32 on 01.09.2026; MBBS or BDS."),
      L("বাংলাদেশের নাগরিক; সরকারি/স্বায়ত্তশাসিত চাকরিজীবীদের নিয়োগকারী কর্তৃপক্ষের অনুমতি লাগবে।", "Bangladeshi citizen; government/autonomous employees need their appointing authority's permission."),
      L("বয়সের প্রমাণ হিসেবে এফিডেভিট গ্রহণযোগ্য নয়।", "An affidavit is not accepted as proof of age."),
    ],
    haveReady: [
      { id: "photo", text: L("রঙিন ছবি ঠিক ৩০০×৩০০ পিক্সেল (কম-বেশি নয়), ১০০ KB-এর বেশি নয়, ৩ মাসের মধ্যে তোলা, সানগ্লাস ছাড়া", "Colour photo exactly 300×300 px (no more, no less), max 100 KB, taken within 3 months, no sunglasses"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ঠিক ৩০০×৮০ পিক্সেল, ৬০ KB-এর বেশি নয়", "Signature exactly 300×80 px, max 60 KB"), tool: 0 },
      { id: "ssc", text: L("এসএসসির বোর্ড, রোল ও সাল (পাসওয়ার্ড উদ্ধারে লাগে)", "SSC board, roll and year (used for password recovery)") },
      { id: "chest", text: L("বুকের মাপ সেন্টিমিটারে (অনলাইন ফর্মে লাগে)", "Chest measurement in cm (asked on the online form)") },
      { id: "teletalk", text: L("ফি দেওয়ার জন্য টেলিটক প্রি-পেইড নম্বর", "A Teletalk prepaid number for the fee") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("bpsc.gov.bd-তে সার্কুলার পড়ুন।", "Read the circular on bpsc.gov.bd."),
      L("bpsc.teletalk.com.bd-তে BPSC Form-1 (পার্ট ১–৩) পূরণ করুন।", "Fill BPSC Form-1 (parts 1–3) on bpsc.teletalk.com.bd."),
      L("Application Preview-তে ছবি ও স্বাক্ষর আপলোড করে Submit করুন — User ID ও Applicant's Copy পাবেন।", "Upload photo and signature on the Application Preview and Submit — you get a User ID and the Applicant's Copy."),
      L("প্রিন্ট মিলিয়ে দেখুন; সংশোধন শুধু ফি দেওয়ার আগে।", "Check the printout; corrections are possible only before paying."),
      L("টেলিটক প্রি-পেইড থেকে ১৬২২২-এ দুটি এসএমএসে ফি দিন (BCS <User ID>, তারপর BCS YES <PIN>)।", "Pay by two Teletalk prepaid SMSs to 16222 (BCS <User ID>, then BCS YES <PIN>)."),
      L("পিএসসি খুললে User ID ও পাসওয়ার্ড দিয়ে প্রবেশপত্র ডাউনলোড করুন।", "Download the admit card with your User ID and password when BPSC opens it."),
    ],
    warnings: [
      L("ফি জমার পর আর কোনো সংশোধনের সুযোগ নেই।", "No corrections at all after the fee is paid."),
      L("Applicant's Copy-তে স্বাক্ষর না এলে আবেদন বাতিল হবে।", "If the signature doesn't print on the Applicant's Copy, the application is cancelled."),
      L("নাম, রেজিস্ট্রেশন নম্বর বা জন্মতারিখে ভুল পরে আর সংশোধন করা যায় না — প্রার্থিতা বাতিল হয়।", "Errors in name, registration number or date of birth can't be fixed later and cancel the candidacy."),
      L("একাধিক আবেদন বা মিথ্যা তথ্য দিলে প্রার্থিতা বাতিল; শেষ দিনের অপেক্ষা না করে আগে আবেদন করুন।", "More than one application or false information cancels the candidacy; apply early, not on the last day."),
    ],
    fees: {
      rows: [
        { item: L("পরীক্ষার ফি + ডেটা ভেরিফিকেশন চার্জ", "Exam fee + data-verification charge"), fee: L("২০০ + ৫ = ২০৫ টাকা", "200 + 5 = Tk 205") },
        { item: L("ক্ষুদ্র নৃ-গোষ্ঠী, প্রতিবন্ধী ও তৃতীয় লিঙ্গ", "Ethnic minority, disabled and third-gender candidates"), fee: L("৫০ + ৫ = ৫৫ টাকা", "50 + 5 = Tk 55") },
      ],
      note: L("৫১তম বিসিএস (বিশেষ) সার্কুলার, ২৪ সেপ্টেম্বর ২০২৬ অনুযায়ী। অন্য কেউ ৫৫ টাকা দিলে আবেদন বাতিল হয়।", "Per the 51st BCS (Special) circular, 24 September 2026. Anyone else paying Tk 55 has the application cancelled."),
    },
    sources: [
      { url: "https://bpsc.gov.bd/pages/psc-exams/6ab4f1d2a5bee3786104b263", label: "BPSC: 51st BCS (Special) circular (24 Sep 2026)", checkedOn: C, quote: "পরীক্ষার ফি ২০০/- (দুইশত) টাকা এবং শিক্ষা বোর্ড কর্তৃক নির্ধারিত ডেটা ভেরিফিকেশন চার্জ, ভ্যাট-আইটিসহ ৫/- (পাঁচ) টাকা জমা দিবেন।" },
      { url: "https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-bpsc/2026/11/e03250c3-df19-4e62-a9b8-c93005e48bea.pdf", label: "BPSC: 51st BCS (Special) MCQ press release (7 Dec 2026)", checkedOn: C, quote: "আগামী ১১.১২.২০২৬ তারিখ, শুক্রবার সকাল ১০.০০ টা হতে দুপুর ১২.০০ টা পর্যন্ত অনুষ্ঠেয় ৫১তম বি.সি.এস. (বিশেষ) পরীক্ষা-২০২৬ এর লিখিত পরীক্ষা (MCQ Type)" },
    ],
    keywords: ["bcs", "বিসিএস", "bcs application", "বিসিএস আবেদন", "bpsc form", "52nd bcs", "৫২তম বিসিএস"],
  },
  {
    slug: "ru-admission-photo",
    title: L("রাজশাহী বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭ কিট — ছবি ৩০০×৪০০, সেলফি, ফি, পরীক্ষার তারিখ", "Rajshahi University Admission 2026-27 Kit — 300×400 photo, selfie, fees, exam dates"),
    h1: L("রাজশাহী বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Rajshahi University admission 2026-27: everything in one place"),
    desc: L(
      "রাবি ২০২৬-২৭ ভর্তি: ছবি ৩০০×৪০০ সাদা ব্যাকগ্রাউন্ড ১০০ KB, RU Admission অ্যাপে সেলফি, ছবি Reject হলে ২০ ডিসেম্বর পর্যন্ত ফ্রি বদল, ফি, ইউনিটভিত্তিক পরীক্ষার তারিখ — ছবির টুল এই পাতাতেই।",
      "RU 2026-27 admission: photo 300×400 white background 100 KB, selfie in the RU Admission app, free photo replacement until 20 Dec if rejected, fees, exam dates by unit — photo tool on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-15", closes: "2026-11-30" },
    summary: L(
      "আবেদন শেষ। ৮ ডিসেম্বর থেকে ছবি ও সেলফির Accept/Reject দেখা যাবে — Reject হলে ২০ ডিসেম্বর সন্ধ্যা ৬টার মধ্যে বিনা জরিমানায় বদলান, নইলে প্রবেশপত্র পাবেন না। নতুন ছবি নিচের টুলে ঠিক মাপে বানান।",
      "Applications are closed. From 8 Dec you can see whether your photo and selfie were accepted — if rejected, replace them free by 20 Dec, 6 PM, or you won't get an admit card. Make a correct new photo with the tool below.",
    ),
    portal: { url: "https://admission.ru.ac.bd/", label: "admission.ru.ac.bd" },
    dates: [
      { label: L("ছবি/সেলফি ফ্রি বদল", "Free photo/selfie replacement"), value: L("৮–২০ ডিসেম্বর ২০২৬, সন্ধ্যা ৬টা", "8–20 Dec 2026, 6 PM") },
      { label: L("B ইউনিট (ব্যবসায়)", "Unit B (Business)"), value: L("১২ ফেব্রুয়ারি ২০২৭", "12 Feb 2027") },
      { label: L("C ইউনিট (বিজ্ঞান)", "Unit C (Science)"), value: L("১৩ ফেব্রুয়ারি ২০২৭", "13 Feb 2027") },
      { label: L("A ইউনিট (মানবিক)", "Unit A (Humanities)"), value: L("২০ ফেব্রুয়ারি ২০২৭", "20 Feb 2027") },
    ],
    eligibility: [
      L("এইচএসসি/সমমান ২০২৫ বা ২০২৬ সালে পাস (এসএসসির সালের সীমা উল্লেখ নেই)।", "HSC/equivalent passed in 2025 or 2026 (no SSC year limit stated)."),
      L("বিজ্ঞান: দুই পরীক্ষায় ন্যূনতম ৩.৫০ করে, মোট ৭.৫০ · মানবিক ও ব্যবসায়: ৩.০০ করে, মোট ৬.৫০ (৪র্থ বিষয়সহ)।", "Science: at least 3.50 in each, total 7.50 · Humanities and Business: 3.00 each, total 6.50 (4th subject included)."),
      L("তিন শাখার শিক্ষার্থীই A, B, C তিন ইউনিটে আবেদন করতে পারে।", "Students from all three streams can apply to units A, B and C."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, বোর্ড ও পাসের সাল", "SSC and HSC roll, board and pass year") },
      { id: "mobile", text: L("ওটিপির জন্য নিজের বা অভিভাবকের মোবাইল (একই নম্বর একাধিক প্রার্থী ব্যবহার করতে পারবে না)", "Your own or a guardian's mobile for the OTP (one number per applicant)") },
      { id: "photo", text: L("রঙিন ছবি ৩০০×৪০০ পিক্সেল, JPG, ১০০ KB-এর মধ্যে, সাদা ব্যাকগ্রাউন্ড, বর্ডার নয়", "Colour photo 300×400 px, JPG, within 100 KB, white background, no border"), note: L("দুই কান দেখা যাবে, মুখ ছবির উচ্চতার ২/৩; ইউনিফর্ম বা এডিট করা ছবি নয়", "Both ears visible, face 2/3 of the height; no uniform, no edits"), tool: 0 },
      { id: "selfie", text: L("সেলফির জন্য অ্যান্ড্রয়েড ফোন — “RU Admission” অ্যাপ (আইফোনে চলে না)", "An Android phone for the selfie — the “RU Admission” app (not on iPhone)") },
      { id: "quota", text: L("কোটা থাকলে প্রমাণপত্র — একটি JPG/PDF, সর্বোচ্চ ১ MB", "Quota proof if any — one JPG/PDF, max 1 MB"), tool: 1 },
      { id: "pay", text: L("ফি দেওয়ার জন্য বিকাশ বা রকেট (রকেটে ১২ ডিজিটের নম্বর)", "bKash or Rocket for the fee (Rocket needs the 12-digit number)") },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "compress-image-to-1mb", title: L("কোটার প্রমাণপত্র ১ MB-এর নিচে", "Quota proof under 1 MB"), why: L("ছবি হলে এখানে ১ MB-এর নিচে আনুন; পিডিএফ হলে “পিডিএফ ছোট করুন” ব্যবহার করুন।", "If it's a photo, bring it under 1 MB here; for a PDF use “Compress PDF”.") },
    ],
    steps: [
      L("admission.ru.ac.bd-তে Register চেপে এইচএসসি ও এসএসসির রোল, বোর্ড, সাল দিন।", "Click Register on admission.ru.ac.bd and enter HSC and SSC roll, board and year."),
      L("মোবাইলে ওটিপি যাচাই করুন — ইউজারনেম ও পাসওয়ার্ড এসএমএসে আসবে।", "Verify the OTP on your mobile — username and password arrive by SMS."),
      L("লগইন করে ছবি (৩০০×৪০০, ≤১০০ KB) আপলোড করুন; ভাষা ও কোটা দিন।", "Log in, upload the photo (300×400, ≤100 KB), choose language and quota."),
      L("“RU Admission” অ্যাপে সেলফি তুলুন।", "Take the selfie in the “RU Admission” app."),
      L("প্রতি ইউনিটে Apply Now → পরীক্ষার অঞ্চল → বিকাশ বা রকেটে ফি; পেমেন্ট স্লিপ ডাউনলোড করুন।", "For each unit: Apply Now → exam zone → pay by bKash or Rocket; download the payment slip."),
      L("৮ ডিসেম্বর থেকে ছবি/সেলফির স্ট্যাটাস দেখুন; প্রবেশপত্র ঘোষণা হলে ডাউনলোড করুন।", "Check photo/selfie status from 8 Dec; download the admit card when announced."),
    ],
    warnings: [
      L("ছবি বা সেলফি Rejected থাকলে প্রবেশপত্র দেওয়া হবে না।", "If your photo or selfie stays Rejected, you won't get an admit card."),
      L("ভর্তির পর ছবি আর বদলানো যায় না — এটিই আইডি কার্ডসহ পুরো বিশ্ববিদ্যালয় জীবনে ব্যবহার হয়।", "The photo can't be changed after admission — it's used for your ID card and all university records."),
      L("ভুল করে একাধিকবার টাকা দিলে ফেরত দেওয়া হয় না; ২ ঘণ্টায় পেমেন্ট না দেখালে Complaint Box-এ এসএমএসসহ জানান।", "Duplicate payments aren't refunded; if a payment doesn't show within 2 hours, complain in the Complaint Box with the SMS."),
      L("পরীক্ষায় প্রতি ভুল উত্তরে ০.২৫ কাটা যায়, পাস নম্বর ৪০।", "Each wrong answer costs 0.25 marks; the pass mark is 40."),
    ],
    fees: {
      rows: [
        { item: L("A ইউনিট (কলা, আইন, সামাজিক বিজ্ঞান, চারুকলা, আইইআর)", "Unit A (Arts, Law, Social Science, Fine Arts, IER)"), fee: L("১,৩২০ টাকা", "Tk 1,320") },
        { item: L("B ইউনিট (ব্যবসায় শিক্ষা, আইবিএ)", "Unit B (Business Studies, IBA)"), fee: L("১,১০০ টাকা", "Tk 1,100") },
        { item: L("C ইউনিট (বিজ্ঞান, প্রকৌশল, কৃষি ইত্যাদি)", "Unit C (Science, Engineering, Agriculture etc.)"), fee: L("১,৩২০ টাকা", "Tk 1,320") },
      ],
      note: L("১০% সার্ভিস চার্জসহ; শুধু ওয়েবসাইটে বিকাশ বা রকেটে।", "Including 10% service charge; website only, by bKash or Rocket."),
    },
    sources: [
      { url: "https://admission.ru.ac.bd/", label: "RU admission home page (2026-27)", checkedOn: C, quote: "আগামী ০৮/১২/২০২৬ তারিখে আবেদনকৃত সকল প্রার্থীর ছবি ও সেলফির Accept/Reject স্ট্যাটাস প্রকাশ করা হবে।" },
      { url: "https://admission.ru.ac.bd/student/payment-instructions", label: "RU payment instructions", checkedOn: C, quote: "Unit - A … 1320.00 Unit - B … 1100.00 Unit - C … 1320.00" },
      { url: "https://admission.ru.ac.bd/student/faq", label: "RU admission FAQ", checkedOn: C, quote: "গুরুত্বপূর্ণ: \"RU Admission\" অ্যাপটি iPhone এ ব্যবহার উপযোগী নয়।" },
    ],
    keywords: ["ru admission", "রাবি ভর্তি", "রাজশাহী বিশ্ববিদ্যালয় ভর্তি", "ru admission 2026"],
  },
  {
    slug: "jnu-admission-photo-signature",
    title: L("জগন্নাথ বিশ্ববিদ্যালয় (জবি) ভর্তি ২০২৬-২৭ কিট: প্রবেশপত্র ১৮ ডিসেম্বর থেকে, পরীক্ষা ১ জানুয়ারি থেকে, ছবি-স্বাক্ষর", "Jagannath University (JnU) Admission 2026-27 Kit: admit cards from 18 Dec, tests from 1 Jan, photo & signature"),
    h1: L("জগন্নাথ বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Jagannath University admission 2026-27: everything in one place"),
    desc: L(
      "জবি ২০২৬-২৭ স্নাতক (সম্মান) ও বিবিএ ভর্তি: এসএসসি ২০২৩/২০২৪ ও এইচএসসি ২০২৬, ইউনিটভিত্তিক জিপিএ, ছবি ৩০০×৩০০ পিক্সেল, ফি ১,২১২/১,৫১৫ টাকা, প্রবেশপত্র ১৮–২৫ ডিসেম্বর, পরীক্ষা ১–২৩ জানুয়ারি। টুল এই পাতাতেই।",
      "JnU 2026-27 Honours & BBA admission: SSC 2023/2024 and HSC 2026, GPA by unit, photo 300×300 px, fee Tk 1,212/1,515, admit cards 18–25 Dec, tests 1–23 Jan. Tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-25", closes: "2026-12-10" },
    summary: L(
      "জবি এবার গুচ্ছে নেই, নিজেরাই ৫টি ইউনিটে (A–E) পরীক্ষা নিচ্ছে। আবেদন jnuadmission.com-এ। ছবি আপলোডের সময় এইচএসসি প্রবেশপত্রের ছবি আর ক্যামেরার লাইভ ছবির সাথে মুখ মিলিয়ে দেখা হয়।",
      "JnU is not in the GST cluster this year; it runs its own tests in 5 units (A–E). Apply on jnuadmission.com. During photo upload your face is matched against your HSC admit card photo and a live camera photo.",
    ),
    portal: { url: "https://jnuadmission.com/", label: "jnuadmission.com" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("২৫ নভেম্বর দুপুর ১২টা – ১০ ডিসেম্বর ২০২৬ রাত ১১:৫৯", "25 Nov 12 PM – 10 Dec 2026, 11:59 PM") },
      { label: L("বাকি ফি জমা (যারা রেজিস্ট্রেশন করেছেন)", "Unpaid fees (registered applicants)"), value: L("১১ ডিসেম্বর ২০২৬ রাত ১১:৫৯ পর্যন্ত", "Until 11 Dec 2026, 11:59 PM") },
      { label: L("প্রবেশপত্র", "Admit card"), value: L("১৮–২৫ ডিসেম্বর ২০২৬", "18–25 Dec 2026") },
      { label: L("A ইউনিট (বিজ্ঞান ও লাইফ অ্যান্ড আর্থ সায়েন্স)", "Unit A (Science, Life & Earth Science)"), value: L("১ জানুয়ারি ২০২৭, সকাল ১০টা–১১টা", "1 Jan 2027, 10–11 AM") },
      { label: L("E ইউনিট (চারুকলা)", "Unit E (Fine Arts)"), value: L("৮ জানুয়ারি ২০২৭, সকাল ১০টা–১১:৩০", "8 Jan 2027, 10–11:30 AM") },
      { label: L("B ইউনিট (কলা ও আইন)", "Unit B (Arts & Law)"), value: L("১৫ জানুয়ারি ২০২৭, সকাল ১০টা–১১টা", "15 Jan 2027, 10–11 AM") },
      { label: L("C ইউনিট (বিজনেস স্টাডিজ)", "Unit C (Business Studies)"), value: L("২২ জানুয়ারি ২০২৭, সকাল ১০টা–১১টা", "22 Jan 2027, 10–11 AM") },
      { label: L("D ইউনিট (সামাজিক বিজ্ঞান)", "Unit D (Social Science)"), value: L("২৩ জানুয়ারি ২০২৭, সকাল ১০টা–১১টা", "23 Jan 2027, 10–11 AM") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা ২০২৪ এবং এইচএসসি/সমমান ২০২৬ সালে পাস।", "SSC/equivalent in 2023 or 2024 and HSC/equivalent in 2026."),
      L("A ইউনিট: শুধু বিজ্ঞান, মাদ্রাসা (বিজ্ঞান) ও ভোকেশনাল (উপযুক্ত বিষয়সহ)। মোট জিপিএ ৭.০০, কোনোটিতে ৩.০০-এর কম নয়।", "Unit A: Science, Madrasa (Science) and Vocational (with suitable subjects) only. Total GPA 7.00, at least 3.00 in each."),
      L("B ও D ইউনিট: সব শাখা, মোট ৬.০০ (৩.০০ করে) · C ইউনিট: সব শাখা, মোট ৬.৫০ (৩.০০ করে) · E ইউনিট: সব শাখা, মোট ৫.৫০ (২.৭৫ করে)।", "Units B and D: all streams, total 6.00 (3.00 each) · Unit C: all streams, total 6.50 (3.00 each) · Unit E: all streams, total 5.50 (2.75 each)."),
      L("সর্বোচ্চ ২ বিষয়ে ফেল করে এইচএসসি সম্পূরক পরীক্ষা ২০২৬ দিচ্ছেন? এসএসসির শর্ত পূরণ হলে আবেদন করা যাবে। কিন্তু পরে ইউনিটের যোগ্যতা পূরণ না হলে আবেদন বাতিল।", "Sitting the HSC supplementary exam 2026 after failing up to 2 subjects? You can apply if you meet the SSC condition. If you later miss the unit's requirement, the application is cancelled."),
      L("A ইউনিটের অনেক বিভাগে এইচএসসির নির্দিষ্ট বিষয়ে গ্রেড লাগে (যেমন সিএসইতে সব বিষয়ে A)। নির্দেশিকা দেখুন।", "Many Unit A departments need HSC subject grades (e.g. A in all subjects for CSE). See the guide."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, বোর্ড ও পাসের সাল (মার্কশিটে যেমন আছে)", "SSC and HSC roll, board and passing year (as on the marksheet)") },
      { id: "mobile", text: L("নিজের চালু মোবাইল নম্বর। পাসওয়ার্ড এসএমএসে আসবে, একটি নম্বরে একটিই আবেদন", "Your own active mobile number. The password comes by SMS, and one number allows one application") },
      { id: "card", text: L("এইচএসসি প্রবেশপত্র বা রেজিস্ট্রেশন কার্ডের স্পষ্ট ছবি", "A clear photo of your HSC admit card or registration card"), note: L("ফোনের ক্যামেরায় সোজা করে পুরো কার্ডের ছবি তুলুন। স্ক্রিনশট বা মেসেঞ্জার থেকে নেওয়া ছবি চলবে না", "Photograph the whole card straight with your phone camera. Screenshots or images saved from Messenger are not accepted") },
      { id: "photo", text: L("সদ্য তোলা ছবি ৩০০×৩০০ পিক্সেল, শুধু একজনের স্পষ্ট মুখ", "Recent photo, 300×300 px, one clear face only"), note: L("KB সীমা বা ব্যাকগ্রাউন্ড বলা নেই", "No KB limit or background is stated"), tool: 0 },
      { id: "sig", text: L("সাদা কাগজে কালো বা নীল কালিতে স্পষ্ট স্বাক্ষরের ছবি", "Photo of a clear signature in black or blue ink on white paper"), note: L("পিক্সেল বা KB মাপ বলা নেই", "No pixel or KB size is stated") },
      { id: "camera", text: L("ক্যামেরাসহ ফোন বা কম্পিউটার, ভালো আলো ও ইন্টারনেট (লাইভ ছবির জন্য)", "A phone or computer with a camera, good light and internet (for the live photo)") },
      { id: "pay", text: L("বিকাশ, রকেট বা রূপালী ক্যাশ অ্যাকাউন্ট", "A bKash, Rocket or Rupali Cash account") },
      { id: "hall", text: L("পরীক্ষার দিন: প্রবেশপত্রের প্রিন্ট ও পেমেন্ট স্লিপ", "On exam day: printed admit card and payment slip") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("jnuadmission.com-এ “Click here to Apply” বা “Find & apply” চেপে এসএসসি ও এইচএসসির রোল, বোর্ড ও সাল দিন।", "On jnuadmission.com click “Click here to Apply” or “Find & apply” and enter your SSC/HSC roll, board and year."),
      L("তথ্য মিলিয়ে মোবাইল নম্বর দিয়ে রেজিস্ট্রেশন করুন। পাসওয়ার্ড এসএমএসে আসবে।", "Check your details and register with your mobile number. The password comes by SMS."),
      L("এসএসসি রোল, এইচএসসি রোল ও পাসওয়ার্ড দিয়ে লগইন করুন।", "Log in with your SSC roll, HSC roll and password."),
      L("Photo & Signature ধাপে এইচএসসি কার্ডের ছবি, নিজের ৩০০×৩০০ ছবি, ক্যামেরায় লাইভ ছবি আর স্বাক্ষর দিন। শেষে “VERIFIED” দেখাবে।", "In the Photo & Signature step, upload the HSC card photo, your 300×300 photo, a live camera photo and your signature. It ends with “VERIFIED”."),
      L("ইউনিট বাছুন, প্রশ্ন বাংলা না ইংরেজি ঠিক করুন, তারপর প্রতি ইউনিটের ফি আলাদা করে দিন।", "Choose units, pick Bangla or English questions, then pay each unit's fee separately."),
      L("পেমেন্ট স্লিপ ও আবেদন ফরম ডাউনলোড করে রাখুন। ১৮–২৫ ডিসেম্বরের মধ্যে প্রবেশপত্র নামিয়ে প্রিন্ট করুন।", "Download the payment slip and application form. Download and print the admit card between 18 and 25 Dec."),
    ],
    warnings: [
      L("শুধু PAID লেখা ইউনিটের পরীক্ষাতেই বসা যাবে।", "You can only sit tests for units marked PAID."),
      L("টাকা কেটেছে কিন্তু “অপরিশোধিত” দেখাচ্ছে? ১০ মিনিট অপেক্ষা করুন, তারপর TrxID দিয়ে হেল্প ডেস্কে লিখুন। দ্বিতীয়বার টাকা দেবেন না।", "Money taken but still “unpaid”? Wait 10 minutes, then open a help-desk ticket with the TrxID. Don't pay twice."),
      L("প্রবেশপত্রের ছবির সাথে মুখ না মিললে প্রার্থিতা বাতিল হবে। পরীক্ষাকেন্দ্রে মোবাইল, ঘড়ি ও ক্যালকুলেটর নিষেধ।", "If your face doesn't match the admit card photo, your candidacy is cancelled. Phones, watches and calculators are banned in the exam hall."),
      L("প্রতি ভুল উত্তরে ০.২৫ নম্বর কাটা যায়। B ইউনিটের সংগীত ও নাট্যকলা এবং D ইউনিটের ফিল্ম অ্যান্ড টেলিভিশনে আলাদা ব্যবহারিক পরীক্ষা আছে।", "Each wrong answer costs 0.25. Music and Theatre (Unit B) and Film & Television (Unit D) also have a practical test."),
      L("পিন বা ওটিপি কাউকে বলবেন না। বিশ্ববিদ্যালয় বা হেল্প ডেস্ক কখনো তা চায় না।", "Never share your PIN or OTP. The university and help desk never ask for it."),
    ],
    fees: {
      rows: [
        { item: L("A, B, C, D ইউনিট", "Units A, B, C, D"), fee: L("১,২০০ টাকা + চার্জ = ১,২১২ টাকা (প্রতিটি)", "Tk 1,200 + charge = Tk 1,212 each") },
        { item: L("E ইউনিট", "Unit E"), fee: L("১,৫০০ টাকা + চার্জ = ১,৫১৫ টাকা", "Tk 1,500 + charge = Tk 1,515") },
      ],
      note: L("শুধু বিকাশ, রকেট বা রূপালী ক্যাশে। প্রতি ইউনিটের ফি আলাদা।", "bKash, Rocket or Rupali Cash only. Each unit is paid separately."),
    },
    sources: [
      { url: "https://jnu.ac.bd/assets/notice/9ea6d52bc7a947d600093ba06052e3cc.pdf", label: "Jagannath University admission circular 2026-27 (11 Nov 2026)", checkedOn: "2026-12-14", quote: "আগামী ২৫/১১/২০২৬ তারিখ দুপুর ১২:০০ টা থেকে ১০/১২/২০২৬ তারিখ রাত ১১:৫৯ টা পর্যন্ত" },
      { url: "https://jnuadmission.com/notices/35/pdf", label: "JnU Honours & BBA admission guide 2026-27 (25 Nov 2026)", checkedOn: "2026-12-14", quote: "bKash / Rocket/ Rupali Cash … ১,২১২ টাকা (চার্জসহ) … ১,৫১৫ টাকা (চার্জসহ)" },
      { url: "https://jnuadmission.com/notices/32/pdf", label: "JnU applicant photo & signature upload guide", checkedOn: "2026-12-14", quote: "আবেদনকারীর সদ্য তোলা ছবি (৩০০ × ৩০০ পিক্সেল)।" },
      { url: "https://jnuadmission.com/", label: "JnU admission portal home page (2026-27)", checkedOn: "2026-12-14", quote: "Admit Card Download 18-12-2026 to 25-12-2026" },
    ],
    keywords: ["jnu admission", "জবি ভর্তি", "জগন্নাথ বিশ্ববিদ্যালয় ভর্তি", "jnu admission 2026", "jnuadmission"],
  },
  {
    slug: "ku-admission-photo-signature",
    title: L("খুলনা বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭ কিট — আবেদন ১০ জানুয়ারি পর্যন্ত, ছবি-স্বাক্ষর, ফি", "Khulna University Admission 2026-27 Kit — apply until 10 Jan, photo & signature, fees"),
    h1: L("খুলনা বিশ্ববিদ্যালয় (খুবি) ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Khulna University (KU) admission 2026-27: everything in one place"),
    desc: L(
      "খুবি ২০২৬-২৭ ভর্তি আবেদন চলছে ১০ জানুয়ারি রাত ১১:৫৯ পর্যন্ত: এসএসসি ২০২৩/২৪ ও এইচএসসি ২০২৫/২৬, ইউনিটভিত্তিক জিপিএ, ছবি ৩০০×৩০০ (১০০ KB-এর কম), স্বাক্ষর ৩০০×৮০ (৬০ KB-এর কম), ফি — টুল এই পাতাতেই।",
      "KU 2026-27 applications are open until 10 Jan, 11:59 PM: SSC 2023/24 and HSC 2025/26, GPA by unit, photo 300×300 (under 100 KB), signature 300×80 (under 60 KB), fees — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-10", closes: "2027-01-10" },
    summary: L(
      "চার ইউনিটের ২৯টি ডিসিপ্লিনে ১,১০৯টি আসন (বিকেএসপি আলাদা)। admission.ku.ac.bd-তে আবেদন — মেধাতালিকা হয় শুধু ভর্তি পরীক্ষার নম্বরে, জিপিএ গোনা হয় না। খুবি আর কুয়েট আলাদা বিশ্ববিদ্যালয়।",
      "1,109 seats in 29 disciplines across four units (BKSP seats extra). Apply on admission.ku.ac.bd — the merit list uses test marks only, not GPA. KU and KUET are different universities.",
    ),
    portal: { url: "https://admission.ku.ac.bd/", label: "admission.ku.ac.bd" },
    dates: [
      { label: L("আবেদন ও ফি", "Application & fee"), value: L("১০ ডিসেম্বর ২০২৬ – ১০ জানুয়ারি ২০২৭, রাত ১১:৫৯", "10 Dec 2026 – 10 Jan 2027, 11:59 PM") },
      { label: L("A ও B ইউনিট পরীক্ষা", "Units A & B test"), value: L("৪ ফেব্রুয়ারি ২০২৭ — A সকাল ৯:৩০ (রিপোর্টিং), B বিকেল ২:৩০", "4 Feb 2027 — A 9:30 AM (reporting), B 2:30 PM") },
      { label: L("C ও D ইউনিট পরীক্ষা", "Units C & D test"), value: L("৫ ফেব্রুয়ারি ২০২৭ — D সকাল ১০টা, C দুপুর ১:৩০", "5 Feb 2027 — D 10 AM, C 1:30 PM") },
      { label: L("ফলাফল", "Result"), value: L("২২ ফেব্রুয়ারি ২০২৭", "22 Feb 2027") },
      { label: L("অনলাইনে পছন্দক্রম", "Online choice list"), value: L("২৪–২৬ ফেব্রুয়ারি ২০২৭, রাত ১১:৫৯ পর্যন্ত", "24–26 Feb 2027, until 11:59 PM") },
      { label: L("চূড়ান্ত ফলাফল", "Final result"), value: L("৩ মার্চ ২০২৭", "3 Mar 2027") },
      { label: L("মেধাতালিকা থেকে ভর্তি", "Admission (merit list)"), value: L("২৪–২৫ মার্চ ২০২৭", "24–25 Mar 2027") },
      { label: L("ক্লাস শুরু", "Classes start"), value: L("১৮ জুলাই ২০২৭", "18 Jul 2027") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা ২০২৪ এবং এইচএসসি/সমমান ২০২৫ বা ২০২৬ সালে পাস; বাংলাদেশের নাগরিক হতে হবে।", "SSC/equivalent 2023 or 2024 and HSC/equivalent 2025 or 2026; must be a Bangladeshi citizen."),
      L("A ইউনিট: এসএসসি+এইচএসসি মোট ৮.০০, এইচএসসিতে পদার্থ, রসায়ন ও গণিত থাকতে হবে।", "Unit A: SSC+HSC total 8.00, with Physics, Chemistry and Maths in HSC."),
      L("B ইউনিট: মোট ৮.০০, এইচএসসিতে জীববিজ্ঞান, রসায়ন, গণিত ও পদার্থ — চারটিই লাগবে।", "Unit B: total 8.00, with Biology, Chemistry, Maths and Physics in HSC — all four."),
      L("C ইউনিট: মোট ৭.০০, যেকোনো বিভাগ।", "Unit C: total 7.00, any stream."),
      L("D ইউনিট: যেকোনো বিভাগ, এসএসসি ও এইচএসসি দুটোতেই ন্যূনতম ৩.২৫ আর এইচএসসি ইংরেজিতে ৩.০০।", "Unit D: any stream, at least 3.25 in both SSC and HSC and 3.00 in HSC English."),
      L("ও-লেভেল/এ-লেভেলের শর্ত ইউনিট অনুযায়ী আলাদা — সার্কুলার দেখুন।", "O/A-Level conditions differ by unit — see the circular."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, রেজিস্ট্রেশন নম্বর ও বোর্ড — ফলাফল নিজে থেকেই চলে আসে", "SSC and HSC roll, registration number and board — results are fetched automatically") },
      { id: "mobile", text: L("চালু মোবাইল নম্বর — ইউজারনেম ও পাসওয়ার্ড এসএমএসে আসবে, যত্ন করে রাখুন", "An active mobile number — the username and password come by SMS; keep them safe") },
      { id: "photo", text: L("ছবি ঠিক ৩০০×৩০০ পিক্সেল, ১০০ KB-এর কম (JPG/PNG)", "Photo exactly 300×300 px, under 100 KB (JPG/PNG)"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল, ৬০ KB-এর কম", "Signature 300×80 px, under 60 KB"), tool: 0 },
      { id: "pay", text: L("বিকাশ বা রকেটে ফি — বিল নম্বর লাগবে, ফির ১% বেশি টাকা রাখুন", "Fee via bKash or Rocket — you need the bill number; keep 1% extra for charges"), note: L("পোর্টালের FAQ-তে নগদ ও সোনালী সেবার কথাও আছে", "The portal FAQ also mentions Nagad and Sonali Sheba") },
      { id: "hall", text: L("পরীক্ষার হলে: প্রবেশপত্রের দুই কপি রঙিন প্রিন্ট (A4) — মোবাইলের কপি চলবে না", "For the exam hall: two colour A4 prints of the admit card — a phone copy is not accepted") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("admission.ku.ac.bd-তে Apply চেপে ধাপগুলো পূরণ করুন, শেষে Submit Your Application চাপুন।", "On admission.ku.ac.bd click Apply, fill in the steps and press Submit Your Application."),
      L("এসএমএসে আসা ইউজারনেম ও পাসওয়ার্ড দিয়ে ড্যাশবোর্ডে ঢুকুন; Profile থেকে ছবি ও তথ্য ঠিক করুন।", "Log in to the dashboard with the username and password from the SMS; fix your photo and details under Profile."),
      L("Application মেনু থেকে ইউনিট বাছাই, বাদ বা যোগ করুন।", "Use the Application menu to choose, drop or add units."),
      L("Application Payment থেকে বিল নম্বর নিয়ে প্রতিটি ইউনিটের ফি দিন এবং পেমেন্ট স্লিপ রেখে দিন।", "Take the bill number from Application Payment, pay each unit's fee and keep the payment slip."),
      L("প্রবেশপত্র খুললে ডাউনলোড করে দুই কপি রঙিন প্রিন্ট করুন।", "When admit cards open, download and print two colour copies."),
    ],
    warnings: [
      L("খুলনা বিশ্ববিদ্যালয় আর কুয়েট আলাদা — পোর্টাল, ফি ও শর্ত মিলিয়ে নিন।", "Khulna University and KUET are different — check the portal, fees and rules."),
      L("MCQ-তে ভুল উত্তরে নম্বর কাটে: A ও B-তে ০.২৫, C ও D-তে প্রশ্নের নম্বরের ২৫%।", "Wrong MCQ answers cost marks: 0.25 in A and B, 25% of the question's marks in C and D."),
      L("ফল বের হলে অনলাইনে পছন্দক্রম না দিলে প্রার্থিতা বাতিল; একবার দিলে আর বদলানো যায় না।", "If you don't submit the online choice list after the result, your candidacy is cancelled; once submitted it can't be changed."),
      L("D ইউনিটের পরীক্ষা শুধু খুলনা ও ঢাকা কেন্দ্রে, প্রশ্ন শুধু ইংরেজিতে; মেধাতালিকায় আসতে MCQ ও ইংরেজিতে ৩০% করে লাগবে।", "Unit D sits only in Khulna and Dhaka, questions in English only; the merit list needs 30% in MCQ and in English."),
    ],
    fees: {
      rows: [
        { item: L("A ইউনিট", "Unit A"), fee: L("১,৩০০ টাকা (স্থাপত্যে আরও ২০০ টাকা)", "Tk 1,300 (Architecture: Tk 200 more)") },
        { item: L("B ইউনিট", "Unit B"), fee: L("১,৩০০ টাকা", "Tk 1,300") },
        { item: L("C ইউনিট", "Unit C"), fee: L("১,৩০০ টাকা (ড্রইং অ্যান্ড পেইন্টিং, প্রিন্টমেকিং ও ভাস্কর্যে আরও ২০০ টাকা)", "Tk 1,300 (Drawing & Painting, Printmaking, Sculpture: Tk 200 more)") },
        { item: L("D ইউনিট", "Unit D"), fee: L("১,২০০ টাকা", "Tk 1,200") },
      ],
      note: L("বিকাশ বা রকেটে বিল নম্বর দিয়ে; লেনদেন চার্জের জন্য ফির ১% বেশি রাখুন।", "Via bKash or Rocket with your bill number; keep 1% extra for the transaction charge."),
    },
    sources: [
      { url: "https://ku.ac.bd/", label: "Khulna University home page — admission banner", checkedOn: "2026-12-14", quote: "স্নাতক (সম্মান) প্রথম বর্ষে ভর্তির নিবন্ধনের সময়সীমা ১০ ডিসেম্বর ২০২৬ থেকে ১০ জানুয়ারি ২০২৭ পর্যন্ত।" },
      { url: "https://admission.ku.ac.bd/api/public/circulars/A", label: "KU Unit A admission circular 2026-27", checkedOn: "2026-12-14", quote: "প্রার্থীর এসএসসি/সমমান এবং এইচএসসি/সমমান পরীক্ষায় প্রাপ্ত জিপিএ এর যোগফল ন্যূনতম ৮.০০ হতে হবে।" },
      { url: "https://admission.ku.ac.bd/api/public/circulars/B", label: "KU Unit B admission circular 2026-27", checkedOn: "2026-12-14", quote: "প্রার্থীকে এইচএসসি পরীক্ষায় জীববিজ্ঞান, রসায়ন, গণিত এবং পদার্থবিজ্ঞান থাকতে হবে।" },
      { url: "https://admission.ku.ac.bd/api/public/circulars/C", label: "KU Unit C admission circular 2026-27", checkedOn: "2026-12-14", quote: "২০২৩ অথবা ২০২৪ সালে অনুষ্ঠিত এসএসসি/সমমান এবং ২০২৫ অথবা ২০২৬ সালে অনুষ্ঠিত এইচএসসি/সমমান পরীক্ষায় উত্তীর্ণ" },
      { url: "https://admission.ku.ac.bd/api/public/circulars/D", label: "KU Unit D admission circular 2026-27", checkedOn: "2026-12-14", quote: "উভয় ক্ষেত্রে ন্যূনতম জিপিএ ৩.২৫ এবং এইচএসসি/সমমানের পরীক্ষায় ইংরেজি বিষয়ে ন্যূনতম গ্রেড পয়েন্ট ৩.০০ থাকতে হবে।" },
      { url: "https://admission.ku.ac.bd/#notices", label: "KU admission portal notices — KU/ADM/2026-27/04, test dates and times", checkedOn: "2026-12-14", quote: "A ও B ইউনিটের পরীক্ষা ০৪ ফেব্রুয়ারি, C ও D ইউনিটের পরীক্ষা ০৫ ফেব্রুয়ারি ২০২৭।" },
      { url: "https://admission.ku.ac.bd/fees", label: "KU admission portal — application fees", checkedOn: "2026-12-14", quote: "Pay your application fee for any unit using Rocket or bKash." },
      { url: "https://admission.ku.ac.bd/", label: "KU admission portal — FAQ", checkedOn: "2026-12-14", quote: "ছবি ঠিক ৩০০×৩০০ পিক্সেল এবং ১০০ কেবির কম হতে হবে।" },
    ],
    keywords: ["ku admission", "খুবি ভর্তি", "খুলনা বিশ্ববিদ্যালয় ভর্তি", "khulna university admission 2026"],
  },
  {
    slug: "sust-admission-photo",
    title: L("শাবিপ্রবি (SUST) ভর্তি ২০২৬-২৭ কিট — আবেদন ১৭ ডিসেম্বর–২ জানুয়ারি, যোগ্যতা, ফি", "SUST Admission 2026-27 Kit — apply 17 Dec – 2 Jan, eligibility, fees"),
    h1: L("শাবিপ্রবি ভর্তি ২০২৬-২৭: সব এক জায়গায়", "SUST admission 2026-27: everything in one place"),
    desc: L(
      "শাবিপ্রবি ২০২৬-২৭ ভর্তি: আবেদন ১৭ ডিসেম্বর ২০২৬ থেকে ২ জানুয়ারি ২০২৭ রাত ১১:৫৯, এসএসসি ২০২৩/২০২৪ ও এইচএসসি ২০২৫/২০২৬-এ জিপিএ ৩.০০, A ইউনিট ১৭ জানুয়ারি, B ইউনিট ১৮ জানুয়ারি, ফি ১,২৫০ টাকা।",
      "SUST 2026-27 admission: apply 17 Dec 2026 – 2 Jan 2027, 11:59 PM; GPA 3.00 in SSC 2023/2024 and HSC 2025/2026; Unit A on 17 Jan, Unit B on 18 Jan; fee Tk 1,250.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-17", closes: "2027-01-02" },
    summary: L(
      "দুটি ইউনিটে পরীক্ষা: A ইউনিট (বিজ্ঞান ও প্রকৌশলের বিভাগ, আর্কিটেকচারসহ) আর B ইউনিট (সমাজবিজ্ঞান, ভাষা ও ব্যবসায়)। আবেদন শুধু admission.sust.edu.bd-এ। এবারের ছবির মাপ পোর্টালে এখনো লেখা নেই — আবেদনের সময় যে মাপ চাইবে, নিচের টুলে সেটাই বানিয়ে নিন।",
      "Two test units: Unit A (science and engineering departments, plus Architecture) and Unit B (social sciences, languages and business). Apply only at admission.sust.edu.bd. This year's photo size isn't on the portal yet — make whatever size it asks for with the tool below.",
    ),
    portal: { url: "https://admission.sust.edu.bd/", label: "admission.sust.edu.bd" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("১৭ ডিসেম্বর ২০২৬ – ২ জানুয়ারি ২০২৭, রাত ১১:৫৯", "17 Dec 2026 – 2 Jan 2027, 11:59 PM") },
      { label: L("প্রবেশপত্র ও সিট প্ল্যান", "Admit card & seat plan"), value: L("পরীক্ষার ৭২ ঘণ্টা আগে থেকে (A: ১৪ জানুয়ারি, B: ১৫ জানুয়ারি)", "From 72 hours before the exam (A: 14 Jan, B: 15 Jan)") },
      { label: L("A ইউনিট পরীক্ষা", "Unit A test"), value: L("১৭ জানুয়ারি ২০২৭ (রবিবার), দুপুর ২:৩০–৪:০০", "17 Jan 2027 (Sunday), 2:30–4:00 PM") },
      { label: L("B ইউনিট পরীক্ষা", "Unit B test"), value: L("১৮ জানুয়ারি ২০২৭ (সোমবার), দুপুর ২:৩০–৪:০০", "18 Jan 2027 (Monday), 2:30–4:00 PM") },
    ],
    eligibility: [
      L("এইচএসসি/সমমান ২০২৫ বা ২০২৬ এবং এসএসসি/সমমান ২০২৩ বা ২০২৪ সালে পাস — দুটোতেই জিপিএ কমপক্ষে ৩.০০।", "HSC/equivalent 2025 or 2026 and SSC/equivalent 2023 or 2024 — GPA at least 3.00 in each."),
      L("ডিপ্লোমা-ইন-ইঞ্জিনিয়ারিং পাসদের এসএসসি/সমমান ২০২১ বা ২০২২ সালে হতে হবে।", "Diploma-in-Engineering holders must have passed SSC/equivalent in 2021 or 2022."),
      L("A-Level/IAL (২০২৫ বা ২০২৬): কমপক্ষে ৩টি পাস, একটিতে B · O-Level/IGCSE (২০২৩ বা ২০২৪): কমপক্ষে ৫টি পাস, দুটিতে B।", "A-Level/IAL (2025 or 2026): at least 3 passes with one B · O-Level/IGCSE (2023 or 2024): at least 5 passes with two B."),
      L("A ইউনিট: PHY, CHE, MAT, STA, GEE, OCG, CSE, CEP, IPE, CEE, EEE, FET, PME, MEE, SWE, GEB, BMB, FES; গ্রুপ ২-এ এগুলোর সাথে আর্কিটেকচার (ARC) · B ইউনিট: ANP, ECO, SOC, PSS, PAD, SCW, ENG, BNG, BUS।", "Unit A: PHY, CHE, MAT, STA, GEE, OCG, CSE, CEP, IPE, CEE, EEE, FET, PME, MEE, SWE, GEB, BMB, FES; Group 2 adds Architecture (ARC) to all of these · Unit B: ANP, ECO, SOC, PSS, PAD, SCW, ENG, BNG, BUS."),
      L("কোন শাখা থেকে কোন ইউনিটে আবেদন চলবে, মোট জিপিএ বা বিষয়ভিত্তিক গ্রেডের শর্ত পোর্টালে এখনো লেখা নেই — বিস্তারিত সার্কুলার এলে মিলিয়ে নিন।", "Which HSC stream may sit which unit, any total-GPA or subject-grade rule isn't on the portal yet — check the full circular when it's out."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির বোর্ড, রোল, রেজিস্ট্রেশন নম্বর ও পাসের সাল", "SSC and HSC board, roll, registration number and pass year") },
      { id: "photo", text: L("সাম্প্রতিক রঙিন ছবি — পোর্টাল যে মাপ চাইবে সেই মাপে", "A recent colour photo — at the size the portal asks for"), note: L("গত বছর ছিল ৩০০×৪০০ পিক্সেল, ১০০ KB-এর মধ্যে; এবারের মাপ এখনো প্রকাশ হয়নি", "Last year it was 300×400 px under 100 KB; this year's size isn't published yet"), tool: 0 },
      { id: "centre", text: L("কোন কেন্দ্রে পরীক্ষা দেবেন — ঢাকা কেন্দ্র নিলে প্রতি ইউনিটে ৩০০ টাকা বেশি", "Which exam centre you want — a Dhaka centre costs Tk 300 more per unit") },
      { id: "admit", text: L("পরীক্ষার দিন: প্রবেশপত্র সাদা A4 অফসেট কাগজে রঙিন প্রিন্ট", "On exam day: admit card colour-printed on white A4 offset paper") },
    ],
    tools: [
      { kind: "tool", slug: "photo-signature-resize", title: L("ছবি ঠিক মাপে আনুন", "Resize your photo to the exact size"), why: L("পোর্টাল যে পিক্সেল ও KB চাইবে, সেটি বসিয়ে ফোনেই ছবি বানিয়ে নিন — কিছু আপলোড হয় না।", "Enter the pixels and KB the portal asks for and make the photo on your phone — nothing is uploaded.") },
    ],
    steps: [
      L("admission.sust.edu.bd-এ গিয়ে “Sign Up” চাপুন।", "Go to admission.sust.edu.bd and click “Sign Up”."),
      L("এইচএসসি ও এসএসসির বোর্ড, রোল, রেজিস্ট্রেশন নম্বর ও সাল দিয়ে “Check Info” চাপুন — রেজিস্ট্রেশন তিন ধাপের।", "Enter HSC and SSC board, roll, registration number and year, then click “Check Info” — registration has three steps."),
      L("বাকি ধাপে ইউনিট ও পরীক্ষাকেন্দ্র বেছে ফি দিন; ২ জানুয়ারি রাত ১১:৫৯-এর মধ্যে শেষ করুন।", "In the remaining steps pick your unit(s) and exam centre and pay; finish by 2 Jan, 11:59 PM."),
      L("পরীক্ষার ৭২ ঘণ্টা আগে থেকে সিট প্ল্যান ও প্রবেশপত্র নামিয়ে সাদা A4 অফসেট কাগজে রঙিন প্রিন্ট করুন।", "From 72 hours before the exam, download the seat plan and admit card and colour-print it on white A4 offset paper."),
      L("পরীক্ষার দিন দুপুর ২টার মধ্যে নিজের আসনে বসুন।", "On exam day, be in your seat by 2:00 PM."),
    ],
    warnings: [
      L("আর্কিটেকচার (ARC) চাইলে মূল MCQ পরীক্ষার পর একই রুমে আরও ১ ঘণ্টার ড্রয়িং পরীক্ষা দিতে হবে।", "For Architecture (ARC) there's an extra 1-hour drawing test in the same room right after the MCQ test."),
      L("A-Level/IAL ও ডিপ্লোমাধারীদের সমতার কাগজ equivalence-application@sust.edu-তে ১০ ডিসেম্বর ২০২৬-এর মধ্যে পাঠানোর কথা ছিল — সেই সময় পার হয়ে গেছে।", "A-Level/IAL and diploma holders had to email equivalence papers to equivalence-application@sust.edu by 10 Dec 2026 — that date has passed."),
      L("আবেদন শুধু admission.sust.edu.bd-এ; সাহায্যের জন্য ০১৫৫৫৫৫৫০০২-৪ বা ০১৩৪৭৫৬৬৬৭৮-৯ (সকাল ১০টা–সন্ধ্যা ৬টা), admission@sust.edu।", "Apply only at admission.sust.edu.bd; help: 01555555002-4 or 01347566678-9 (10 AM–6 PM), admission@sust.edu."),
    ],
    fees: {
      rows: [
        { item: L("A ইউনিট (গ্রুপ ১)", "Unit A (Group 1)"), fee: L("১,২৫০ টাকা", "Tk 1,250") },
        { item: L("A ইউনিট (গ্রুপ ২, আর্কিটেকচারসহ)", "Unit A (Group 2, with Architecture)"), fee: L("১,৪০০ টাকা", "Tk 1,400") },
        { item: L("B ইউনিট", "Unit B"), fee: L("১,২৫০ টাকা", "Tk 1,250") },
        { item: L("ঢাকা কেন্দ্রে পরীক্ষা", "Exam centre in Dhaka"), fee: L("প্রতি ইউনিটে আরও ৩০০ টাকা", "Tk 300 more per unit") },
        { item: L("A-Level/IAL আবেদনকারী", "A-Level/IAL applicants"), fee: L("প্রতি ইউনিটে আরও ৫০০ টাকা", "Tk 500 more per unit") },
      ],
      note: L("কোন মাধ্যমে টাকা দেবেন তা পোর্টালের প্রথম পাতায় লেখা নেই — আবেদনের সময় দেখে নিন।", "The portal's front page doesn't say how to pay — check when you apply."),
    },
    sources: [
      { url: "https://admission.sust.edu.bd/", label: "SUST admission portal 2026-27 — important instructions", checkedOn: "2026-12-14", quote: "Apply from 17/12/2026 to 02/01/2027 exclusively at https://admission.sust.edu.bd." },
      { url: "https://admission.sust.edu.bd/", label: "SUST admission portal 2026-27 — eligibility table", checkedOn: "2026-12-14", quote: "HSC (General/Madrasah/Technical) or Equivalent … 2025 or 2026 … GPA 3.00" },
      { url: "https://admission.sust.edu.bd/", label: "SUST admission portal 2026-27 — admit card", checkedOn: "2026-12-14", quote: "Seat plans and admit cards will be available for download starting 72 hours before the exam date." },
      { url: "https://admission.sust.edu.bd/prospectus_eng_2025.pdf", label: "SUST admission prospectus 2025-26 (last year — photo size)", checkedOn: "2026-12-14", quote: "upload a 300x400 pixel photograph (not exceeding 100 KB)" },
    ],
    keywords: ["sust admission", "শাবিপ্রবি ভর্তি", "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় ভর্তি", "sust admission 2026-27", "sylhet"],
  },
  {
    slug: "ju-admission-photo-signature",
    title: L("জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭ কিট — শেষ তারিখ ১৫ ডিসেম্বর, ছবি-স্বাক্ষর, ফি", "Jahangirnagar University Admission 2026-27 Kit — deadline 15 Dec, photo & signature, fees"),
    h1: L("জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Jahangirnagar University admission 2026-27: everything in one place"),
    desc: L(
      "জাবি ২০২৬-২৭ ভর্তি আবেদন চলছে ১৫ ডিসেম্বর রাত ১১:৫৯ পর্যন্ত: এসএসসি ২০২৩+ ও এইচএসসি ২০২৫/২০২৬, ইউনিটভিত্তিক জিপিএ, ছবি ৩০০×৩০০ ১০০ KB, স্বাক্ষর ৩০০×৮০ ৬০ KB, ফি — টুল এই পাতাতেই।",
      "JU 2026-27 applications are open until 15 Dec, 11:59 PM: SSC 2023+ and HSC 2025/2026, GPA by unit, photo 300×300 100 KB, signature 300×80 60 KB, fees — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-22", closes: "2026-12-15" },
    summary: L(
      "৩৭টি বিভাগ/ইনস্টিটিউটে ১,৮৪৮টি আসন। juadmission.org-এ আবেদন — ছবি ও স্বাক্ষর আপলোড না করলে ফি দেওয়ার অপশন খোলে না, তাই আগে নিচের টুলে দুটোই ঠিক মাপে বানান।",
      "1,848 seats in 37 departments/institutes. Apply on juadmission.org — the fee option stays locked until the photo and signature are uploaded, so make both with the tools below first.",
    ),
    portal: { url: "https://juadmission.org/", label: "juadmission.org" },
    dates: [
      { label: L("আবেদন ও ফি", "Application & fee"), value: L("২২ নভেম্বর – ১৫ ডিসেম্বর ২০২৬, রাত ১১:৫৯", "22 Nov – 15 Dec 2026, 11:59 PM") },
      { label: L("প্রবেশপত্র", "Admit card"), value: L("২৫ ডিসেম্বর ২০২৬ থেকে", "From 25 Dec 2026") },
      { label: L("ভর্তি পরীক্ষা (সম্ভাব্য)", "Admission tests (expected)"), value: L("১০–২১ জানুয়ারি ২০২৭", "10–21 Jan 2027") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা পরে এবং এইচএসসি/সমমান ২০২৫ বা ২০২৬ সালে পাস।", "SSC/equivalent 2023 or later and HSC/equivalent 2025 or 2026."),
      L("A ইউনিট: মোট ৭.৫০ (৩.৫০ করে) · D ইউনিট: মোট ৮.০০ (৩.৫০ করে) · C1: মোট ৬.৫০ (৩.০০ করে)।", "Unit A: total 7.50 (3.50 each) · Unit D: total 8.00 (3.50 each) · C1: total 6.50 (3.00 each)."),
      L("B, E ও IBA-JU: বিজ্ঞান ৭.৫০ (৩.৫০), অন্য শাখা ৬.৫০ (৩.০০) · C: মানবিক ৬.৫০ (৩.০০), অন্য শাখা ৭.৫০ (৩.৫০)।", "B, E and IBA-JU: Science 7.50 (3.50), other streams 6.50 (3.00) · C: Humanities 6.50 (3.00), others 7.50 (3.50)."),
      L("কিছু বিভাগে এইচএসসির নির্দিষ্ট বিষয়ে গ্রেড লাগে (যেমন সিএসই ও আইআইটিতে গণিত ও পদার্থে A-) — সার্কুলার দেখুন।", "Some departments need HSC subject grades (e.g. A- in Maths and Physics for CSE and IIT) — see the circular."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল ও রেজিস্ট্রেশন নম্বর, বোর্ড, সাল ও বিভাগ", "SSC and HSC roll and registration numbers, board, year and group") },
      { id: "mobile", text: L("চালু ১১ ডিজিটের মোবাইল (নিজের বা অভিভাবকের) — পাসওয়ার্ড আসবে “JU” নাম থেকে", "An active 11-digit mobile (yours or a guardian's) — the password comes from sender “JU”") },
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল, সর্বোচ্চ ১০০ KB, শুধু JPG", "Colour photo 300×300 px, max 100 KB, JPG only"), tool: 0 },
      { id: "sig", text: L("সাদা কাগজে কালো কালির স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB, JPG", "Black-ink signature on white paper, 300×80 px, max 60 KB, JPG"), tool: 0 },
      { id: "pay", text: L("শিওরক্যাশ (shurjoPay) দিয়ে বিকাশ, নগদ, রকেট, উপায় বা ভিসা/মাস্টারকার্ড", "shurjoPay: bKash, Nagad, Rocket, Upay or Visa/Mastercard") },
      { id: "hall", text: L("পরীক্ষার হলে: প্রবেশপত্র (রঙিন প্রিন্ট), মূল রেজিস্ট্রেশন কার্ড ও বলপেন", "For the exam hall: colour-printed admit card, original registration card and a ballpoint pen"), note: L("সার্কুলারে এসএসসি, নির্দেশনা পাতায় এইচএসসি রেজিস্ট্রেশন কার্ড লেখা — দুটোই সাথে রাখুন", "The circular says SSC and the instruction page says HSC registration card — carry both") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("juadmission.org-এ “নতুন আবেদন” চেপে এসএসসি ও এইচএসসির রোল, রেজিস্ট্রেশন, বোর্ড ও সাল দিন — কোন ইউনিটে আবেদন করা যাবে দেখাবে।", "On juadmission.org click “নতুন আবেদন” and enter SSC/HSC roll, registration, board and year — eligible units are shown."),
      L("মোবাইল নম্বর দিন; “JU” থেকে এসএমএসে পাসওয়ার্ড আসবে।", "Give a mobile number; the password comes by SMS from “JU”."),
      L("লগইন করে ছবি ও স্বাক্ষর আপলোড করুন।", "Log in and upload the photo and signature."),
      L("প্রতি ইউনিটের পাশে “ফি প্রদান করুন” চেপে shurjoPay-এ টাকা দিন এবং মানি রিসিট রাখুন।", "Click “ফি প্রদান করুন” next to each unit, pay via shurjoPay and keep the money receipt."),
      L("২৫ ডিসেম্বর থেকে প্রবেশপত্র ডাউনলোড করে রঙিন প্রিন্ট করুন।", "From 25 Dec download the admit card and print it in colour."),
    ],
    warnings: [
      L("এক ইউনিটের ফি অন্য ইউনিটে নেওয়া বা ফেরত দেওয়া যায় না।", "A fee paid for one unit can't be moved or refunded."),
      L("সময়ের পর ছবি/স্বাক্ষর বদল বা নতুন প্রোফাইল করা যায় না — ফি বাকি থাকলে পরে আর দেওয়া যাবে না।", "After the deadline you can't change the photo/signature or make a new profile — an unpaid fee can't be paid later."),
      L("অফিসিয়াল এসএমএস শুধু “JU” থেকে, ইমেইল শুধু admissionhelp@juniv.edu থেকে।", "Official SMS comes only from “JU”, email only from admissionhelp@juniv.edu."),
      L("পরীক্ষায় প্রতি ভুল উত্তরে ০.২০ কাটা যায়, পাস নম্বর ৪০; বাংলা অংশ ছাড়া সব প্রশ্ন ইংরেজিতে।", "Each wrong answer costs 0.20; pass mark 40; all questions except the Bangla part are in English."),
    ],
    fees: {
      rows: [
        { item: L("A, B, C, D ইউনিট", "Units A, B, C, D"), fee: L("৮০০ + ৯.৬০ = ৮০৯.৬০ টাকা (প্রতিটি)", "800 + 9.60 = Tk 809.60 each") },
        { item: L("E ইউনিট", "Unit E"), fee: L("৭০০ + ৮.৪০ = ৭০৮.৪০ টাকা", "700 + 8.40 = Tk 708.40") },
        { item: L("C1 ও IBA-JU", "C1 and IBA-JU"), fee: L("৬০০ + ৭.২০ = ৬০৭.২০ টাকা (প্রতিটি)", "600 + 7.20 = Tk 607.20 each") },
      ],
      note: L("১.২% চার্জসহ, শুধু অনলাইনে shurjoPay-এর মাধ্যমে।", "Including 1.2% charge, online via shurjoPay only."),
    },
    sources: [
      { url: "https://juadmission.org/", label: "JU admission home page (2026-27)", checkedOn: C, quote: "ভর্তি পরীক্ষায় অংশগ্রহণের ক্ষেত্রে ২০২৩ সাল ও তার পরবর্তী বছরসমূহের মাধ্যমিক/সমমানের পরীক্ষা এবং ২০২৫ ও ২০২৬ সালের উচ্চমাধ্যমিক/সমমানের পরীক্ষায় উত্তীর্ণ শিক্ষার্থীরা আবেদন করতে পারবে" },
      { url: "https://juadmission.org/application-instruction", label: "JU application instructions", checkedOn: C, quote: "ছবি ও স্বাক্ষর আপলোড না করা পর্যন্ত ফি প্রদান অপশন সক্রিয় হবে না।" },
      { url: "https://api.juadmission.org/storage/uploads/2026-2027/circular/notice_1_1795929159993e.pdf", label: "JU revised admission circular 2026-27 (29 Nov 2026)", checkedOn: C, quote: "১. আবেদনের সময়সীমা: ২২ নভেম্বর ২০২৬ তারিখ সকাল ১০:০০ টা থেকে ১৫ ডিসেম্বর ২০২৬ তারিখ রাত ১১:৫৯ টা পর্যন্ত;" },
    ],
    keywords: ["ju admission", "জাবি ভর্তি", "জাহাঙ্গীরনগর ভর্তি", "ju admission 2026"],
  },
  {
    slug: "bup-admission-photo-signature",
    title: L("বিইউপি ভর্তি ২০২৬-২৭ কিট — আবেদন ৫ জানুয়ারি পর্যন্ত, জিপিএ, ছবি-স্বাক্ষর, ফি", "BUP Admission 2026-27 Kit — apply until 5 Jan, GPA, photo & signature, fees"),
    h1: L("বিইউপি (BUP) ভর্তি ২০২৬-২৭: সব এক জায়গায়", "BUP admission 2026-27: everything in one place"),
    desc: L(
      "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস ২০২৬-২৭ স্নাতক ভর্তি: আবেদন ১ ডিসেম্বর – ৫ জানুয়ারি, অনুষদভিত্তিক জিপিএ, ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০ (১৫০ KB), ফি ১,২০০ টাকা, পরীক্ষা শুধু ঢাকায় — টুল এই পাতাতেই।",
      "BUP 2026-27 bachelor's admission: apply 1 Dec – 5 Jan, GPA by faculty, photo 300×300 and signature 300×80 (150 KB), Tk 1,200 fee, tests in Dhaka only — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-01", closes: "2027-01-05" },
    summary: L(
      "admission.bup.edu.bd-এ অনুষদ বেছে আবেদন। এক ফি-তে বিজ্ঞান, প্রকৌশল ও মেডিকেল তিন অনুষদে একসাথে আবেদন হয়। লিখিত পরীক্ষা শুধু ঢাকায়।",
      "Choose faculties and apply on admission.bup.edu.bd. One fee covers the Science, Engineering and Medical faculties together. Written tests are in Dhaka only.",
    ),
    portal: { url: "https://admission.bup.edu.bd/", label: "admission.bup.edu.bd" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("১ ডিসেম্বর ২০২৬ – ৫ জানুয়ারি ২০২৭", "1 Dec 2026 – 5 Jan 2027") },
      { label: L("প্রবেশপত্র", "Admit card"), value: L("১১ জানুয়ারি ২০২৭ থেকে", "From 11 Jan 2027") },
      { label: L("কলা ও সামাজিক বিজ্ঞান (FASS)", "Arts & Social Sciences (FASS)"), value: L("১৬ জানুয়ারি ২০২৭", "16 Jan 2027") },
      { label: L("বিজ্ঞান, প্রকৌশল, মেডিকেল · নিরাপত্তা", "Science, Engineering, Medical · Security"), value: L("২২ জানুয়ারি ২০২৭", "22 Jan 2027") },
      { label: L("ব্যবসায় শিক্ষা (FBS)", "Business Studies (FBS)"), value: L("২৩ জানুয়ারি ২০২৭", "23 Jan 2027") },
    ],
    eligibility: [
      L("এইচএসসি/সমমান ২০২৫ বা ২০২৬ সালে পাস (২০২৬-এর ইমপ্রুভমেন্ট/সাপ্লিমেন্টারিসহ)।", "HSC/equivalent passed 2025 or 2026 (incl. 2026 improvement/supplementary)."),
      L("এসএসসি+এইচএসসি মোট জিপিএ — FASS: বিজ্ঞান/ব্যবসায় ৮.০০, মানবিক ৭.৫০ · FBS: বিজ্ঞান ৮.৫০, ব্যবসায় ৮.০০, মানবিক ৭.৫০ · FSSS: বিজ্ঞান ৮.৫০, অন্য ৮.০০।", "SSC+HSC total GPA — FASS: Science/Business 8.00, Humanities 7.50 · FBS: Science 8.50, Business 8.00, Humanities 7.50 · FSSS: Science 8.50, others 8.00."),
      L("বিজ্ঞান/প্রকৌশল/মেডিকেল: শুধু বিজ্ঞান, মোট ৯.০০; নির্দিষ্ট বিষয়ে A ও এইচএসসি ইংরেজিতে A-।", "Science/Engineering/Medical: Science only, total 9.00; A in specific subjects and A- in HSC English."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির পরীক্ষার ধরন, রোল, রেজিস্ট্রেশন নম্বর, সাল ও বোর্ড", "SSC and HSC exam type, roll, registration number, year and board") },
      { id: "priority", text: L("বিষয়/প্রোগ্রামের পছন্দক্রম, অভিভাবকের তথ্য ও ঠিকানা", "Subject/programme priority, guardian details and address") },
      { id: "photo", text: L("পাসপোর্ট সাইজ ছবি ৩০০×৩০০ পিক্সেল, এক রঙের ব্যাকগ্রাউন্ড, সর্বোচ্চ ১৫০ KB, JPG", "Passport photo 300×300 px, solid background, max 150 KB, JPG"), tool: 0 },
      { id: "sig", text: L("সাদা ব্যাকগ্রাউন্ডে স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ১৫০ KB, JPG", "Signature on white, 300×80 px, max 150 KB, JPG"), tool: 0 },
      { id: "pay", text: L("কার্ড, মোবাইল ওয়ালেট (বিকাশ, রকেট ইত্যাদি) বা ইন্টারনেট ব্যাংকিং", "Card, mobile wallet (bKash, Rocket etc.) or internet banking") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("admission.bup.edu.bd-তে Apply for a Program → Bachelors Programs → অনুষদ বেছে APPLY।", "On admission.bup.edu.bd: Apply for a Program → Bachelors Programs → choose faculties → APPLY."),
      L("এসএসসি ও এইচএসসির তথ্য দিয়ে Verify Information চাপুন।", "Enter SSC and HSC details and click Verify Information."),
      L("মৌলিক তথ্য, বিষয়ের পছন্দক্রম, অভিভাবক ও ঠিকানা পূরণ করুন; ছবি ও স্বাক্ষর আপলোড করুন।", "Fill in basic details, subject priority, guardian and address; upload photo and signature."),
      L("প্রিভিউ দেখে Final Submit করে ফি দিন — ইউজারনেম ও পাসওয়ার্ড মোবাইল ও ইমেইলে আসবে।", "Preview, Final Submit and pay — username and password arrive by SMS and email."),
      L("১১ জানুয়ারি থেকে প্রবেশপত্র ডাউনলোড করুন।", "Download the admit card from 11 Jan."),
    ],
    warnings: [
      L("আবেদন ফি ফেরতযোগ্য নয়; ভুল অনুষদে টাকা দিলে আবার আবেদন করতে হবে।", "The fee is non-refundable; if you paid for the wrong faculty you must apply again."),
      L("শিক্ষাগত তথ্য পরে এডিট করার সুযোগ নেই।", "Education details can't be edited later."),
      L("অসম্পূর্ণ আবেদন বিবেচনা করা হয় না। পরীক্ষায় প্রতি ভুলে ০.৫০ কাটা যায় এবং ইংরেজিতে কমপক্ষে ৪০% লাগে।", "Incomplete applications aren't considered. Each wrong answer costs 0.50 and you need at least 40% in English."),
    ],
    fees: {
      rows: [{ item: L("প্রতি অনুষদ (FST, FET, FMS একসাথে এক ফি)", "Per faculty (FST, FET, FMS share one fee)"), fee: L("১,২০০ টাকা + সার্ভিস চার্জ", "Tk 1,200 + service charge") }],
      note: L("বিইউপি ভর্তি সার্কুলার ২০২৬-২৭, ১৭ নভেম্বর ২০২৬।", "BUP admission circular 2026-27, 17 November 2026."),
    },
    sources: [
      { url: "https://admission.bup.edu.bd/Upload/Notices/BUP%20Admission%20Advertisement%202026-2027.pdf", label: "BUP admission circular 2026-27 (17 Nov 2026)", checkedOn: C, quote: "Online Application Submission: 01 December 2026 to 05 January 2027" },
      { url: "https://admission.bup.edu.bd/ApplicationDocs/ApplicationSubmissionProces.pdf", label: "BUP How To Apply guide (linked from the 2026-27 portal)", checkedOn: C, quote: "Passport size photo on solid background Size: 300×300 pixels Max 150KB (JPEG/JPG)" },
    ],
    keywords: ["bup admission", "বিইউপি ভর্তি", "bup admission 2026", "professionals"],
  },
  {
    slug: "buet-admission-photo-signature",
    title: L("বুয়েট ভর্তি ২০২৬-২৭ কিট — যোগ্যতা, ছবি ৩৫০×৪৫০, স্বাক্ষর ২০ KB, ফি, শেষ তারিখ ৭ জানুয়ারি", "BUET Admission 2026-27 Kit — eligibility, 350×450 photo, 20 KB signature, fees, deadline 7 Jan"),
    h1: L("বুয়েট ভর্তি ২০২৬-২৭: সব এক জায়গায়", "BUET admission 2026-27: everything in one place"),
    desc: L(
      "বুয়েট ২০২৬-২৭ ভর্তি আবেদন ৭ জানুয়ারি বিকাল ৩টা পর্যন্ত: এসএসসি ২০২৩/২৪ জিপিএ ৪.০০, এইচএসসি ২০২৬ জিপিএ ৫ ও উচ্চতর গণিত-পদার্থ-রসায়নে ৫, প্রথম ১০,০০০ জন, ছবি ৩৫০×৪৫০ ১০০ KB, স্বাক্ষর ৩০০×৮০ ২০ KB, ফি — টুল এই পাতাতেই।",
      "BUET 2026-27 applications until 7 Jan, 3 PM: SSC 2023/24 GPA 4.00, HSC 2026 GPA 5 with 5 in Higher Math, Physics and Chemistry, top 10,000, photo 350×450 100 KB, signature 300×80 20 KB, fees — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-01", closes: "2027-01-07" },
    summary: L(
      "আবেদনের পর ছবি ও স্বাক্ষর যাচাই হয় — Rejected হলে আবার আপলোড করতে হয়। সাবমিটের পর কিছুই বদলানো যায় না, তাই আগে নিচের টুলে ছবি (৩৫০×৪৫০, সাদা) ও স্বাক্ষর (৩০০×৮০, ২০ KB) ঠিক মাপে বানান।",
      "After you apply, your photo and signature are checked — if rejected you re-upload. Nothing can change after Submit, so make the photo (350×450, white) and signature (300×80, 20 KB) with the tools below first.",
    ),
    portal: { url: "https://www.buet.ac.bd/web/#/ugAdmission/1", label: "buet.ac.bd · UG admission" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("১ ডিসেম্বর ২০২৬ – ৭ জানুয়ারি ২০২৭, বিকাল ৩টা", "1 Dec 2026 – 7 Jan 2027, 3 PM") },
      { label: L("ফি জমার শেষ", "Fee deadline"), value: L("৮ জানুয়ারি ২০২৭, বিকাল ৩টা", "8 Jan 2027, 3 PM") },
      { label: L("যোগ্য তালিকা (সম্ভাব্য)", "Eligible list (probable)"), value: L("১৬ জানুয়ারি ২০২৭", "16 Jan 2027") },
      { label: L("ভর্তি পরীক্ষা", "Admission test"), value: L("১ ফেব্রুয়ারি ২০২৭", "1 Feb 2027") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা ২০২৪ (বিজ্ঞান, জিপিএ কমপক্ষে ৪.০০) এবং এইচএসসি/সমমান ২০২৬।", "SSC/equivalent 2023 or 2024 (science, GPA at least 4.00) and HSC/equivalent 2026."),
      L("এইচএসসিতে জিপিএ ৫.০০ এবং উচ্চতর গণিত, পদার্থ ও রসায়ন প্রতিটিতে জিপি ৫.০০।", "HSC GPA 5.00 and GP 5.00 in each of Higher Math, Physics and Chemistry."),
      L("তিন বিষয়ের মোট নম্বরে প্রথম ১০,০০০ জন পরীক্ষা দিতে পারবে; আগে বুয়েটে পরীক্ষা দিলে আবেদন করা যাবে না।", "The top 10,000 by total marks in those three subjects may sit; anyone who sat a BUET test before can't apply."),
    ],
    haveReady: [
      { id: "mobile", text: L("ওটিপি পাওয়ার মতো বাংলাদেশি মোবাইল নম্বর (একটি নম্বরে একটি অ্যাকাউন্ট)", "A Bangladesh mobile number for the OTP (one account per number)") },
      { id: "results", text: L("এসএসসি ও এইচএসসির তথ্য — সব তথ্য ইংরেজিতে", "SSC and HSC details — everything in English") },
      { id: "group", text: L("গ্রুপ বাছাই: ক (প্রকৌশল + ইউআরপি) বা খ (প্রকৌশল, ইউআরপি + স্থাপত্য)", "Group: ক (Engineering + URP) or খ (Engineering, URP + Architecture)") },
      { id: "photo", text: L("রঙিন ছবি ৩৫০×৪৫০ পিক্সেল, সর্বোচ্চ ১০০ KB, JPG, সাদা ব্যাকগ্রাউন্ড, ছবিতে কোনো লেখা নয়", "Colour photo 350×450 px, max 100 KB, JPG, white background, no writing on it"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ২০ KB, সাদা ব্যাকগ্রাউন্ড", "Signature 300×80 px, max 20 KB, white background"), tool: 0 },
      { id: "docs", text: L("ফর্মে E/S/R চিহ্ন এলে এসএসসি সনদ ও গ্রেডশিট এবং এইচএসসি গ্রেডশিট পিডিএফ", "If your form is marked E/S/R: SSC certificate and grade sheet, and HSC grade sheet as PDFs"), note: L("এসএসসির সব কাগজ এক পিডিএফে, এইচএসসির সব আরেক পিডিএফে", "All SSC papers in one PDF, all HSC papers in another"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "image-to-pdf", title: L("সনদ ও গ্রেডশিট এক পিডিএফে", "Certificates and grade sheets into one PDF"), why: L("শুধু ফর্মে E/S/R চিহ্ন এলে লাগে — এসএসসির কাগজ এক পিডিএফে, এইচএসসির আরেকটিতে।", "Only needed if your form is marked E/S/R — SSC papers in one PDF, HSC in another.") },
    ],
    steps: [
      L("আবেদন পাতায় Apply Now → মোবাইল নম্বরে রেজিস্টার, ওটিপি যাচাই ও পাসওয়ার্ড সেট করুন।", "On the apply page: Apply Now → register with your mobile, verify the OTP, set a password."),
      L("ইংরেজিতে ফর্ম পূরণ করুন (গ্রুপ, তথ্য, শিক্ষা, অভিভাবক, কোটা) এবং ছবি-স্বাক্ষর আপলোড করুন; সাবমিটের আগে সেভ করে এডিট করা যায়।", "Fill in the form in English (group, details, education, guardian, quota) and upload photo and signature; you can save and edit before submitting."),
      L("প্রিভিউ দেখে Submit করুন — এরপর আর কিছু বদলানো যায় না; Application SL. No. লিখে রাখুন।", "Check the preview and Submit — nothing can change after this; note your Application SL. No."),
      L("Fee Payment-এ ৮ জানুয়ারি বিকাল ৩টার মধ্যে টাকা দিন, স্ট্যাটাসে PAID দেখুন।", "Pay under Fee Payment by 8 Jan, 3 PM, and check the status shows PAID."),
      L("Photo/Signature Status দেখুন — Rejected হলে আবার আপলোড করুন।", "Watch Photo/Signature Status — re-upload if rejected."),
      L("যোগ্য তালিকার পর বিভাগ পছন্দ জমা দিয়ে প্রবেশপত্র ডাউনলোড করে সাদা A4-এ প্রিন্ট করুন।", "After the eligible list, submit department choices, then download the admit card and print it on white A4."),
    ],
    warnings: [
      L("সব ধাপ শেষ না হলে আবেদন চূড়ান্ত হয় না।", "The application isn't final until every step is done."),
      L("সাবমিটের পর বদল সম্ভব নয় — ভুল ঠিক করতে অন্য মোবাইল নম্বরে নতুন অ্যাকাউন্ট খুলে আবার আবেদন করতে হয়।", "No changes after Submit — to fix a mistake you must create a new account with a different mobile number and apply again."),
      L("পরীক্ষা শুরুর ৩০ মিনিট পর প্রবেশ বন্ধ; মোবাইল, স্মার্ট ঘড়ি, জ্যামিতি বক্স, ব্যাগ নিষিদ্ধ — শুধু অনুমোদিত ক্যালকুলেটর।", "Entry closes 30 minutes after the start; phones, smart watches, geometry boxes and bags are banned — approved calculators only."),
    ],
    fees: {
      rows: [
        { item: L("গ্রুপ ক (প্রকৌশল + ইউআরপি)", "Group ক (Engineering + URP)"), fee: L("১,৫০০ টাকা", "Tk 1,500") },
        { item: L("গ্রুপ খ (+ স্থাপত্য)", "Group খ (+ Architecture)"), fee: L("২,০০০ টাকা", "Tk 2,000") },
      ],
      note: L("অফেরতযোগ্য; শুধু ওয়েবসাইটের মোবাইল/অনলাইন ব্যাংকিং চ্যানেলে। ড্রাফট ইউজার গাইডে বিকাশ, নগদ, রকেট, উপায় ও সোনালী ব্যাংকের নাম আছে।", "Non-refundable; only via the website's mobile/online banking channels. The draft user guide names bKash, Nagad, Rocket, Upay and Sonali Bank."),
    },
    sources: [
      { url: "https://www.buet.ac.bd/web/#/ugAdmission/1", label: "BUET UG admission page (2026-27)", checkedOn: C, quote: "The online application process for UG Admission 2026-2027 is now open and will continue until 3:00 PM on 7 January 2027." },
      { url: "https://drive.google.com/file/d/1hwU8dKvyGxbaIUBoKaTA_Zd2lnQ_k5KQ/view", label: "BUET UG admission prospectus 2026-27 (linked from the admission page)", checkedOn: C, quote: "উচ্চতর গণিত, পদার্থবিজ্ঞান ও রসায়ন বিষয়সমূহের প্রতিটিতে জিপি ৫.০০ পেয়ে" },
    ],
    keywords: ["buet admission", "বুয়েট ভর্তি", "buet 2026", "engineering admission"],
  },
  {
    slug: "ruet-admission-photo-signature",
    title: L("রুয়েট ভর্তি ২০২৬-২৭ কিট — আবেদন ১২ ডিসেম্বর থেকে, যোগ্যতা, ফি, ছবি-স্বাক্ষর", "RUET Admission 2026-27 Kit — opens 12 Dec, eligibility, fees, photo & signature"),
    h1: L("রুয়েট ভর্তি ২০২৬-২৭: সব এক জায়গায়", "RUET admission 2026-27: everything in one place"),
    desc: L(
      "রুয়েট ২০২৬-২৭: আবেদন ১২ ডিসেম্বর – ৭ জানুয়ারি, এসএসসি ২০২৩/২৪ জিপিএ ৪.০০, এইচএসসি ২০২৬ উচ্চতর গণিত-পদার্থ-রসায়নে মোট ১৩.০০, প্রথম ১৮,০০০ জন, ফি ১,৫০০/১,৭০০, পরীক্ষা ২৮ জানুয়ারি — টুল এই পাতাতেই।",
      "RUET 2026-27: apply 12 Dec – 7 Jan, SSC 2023/24 GPA 4.00, HSC 2026 Higher Math + Physics + Chemistry total 13.00, top 18,000, fee 1,500/1,700, test 28 Jan — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-12", closes: "2027-01-07" },
    summary: L(
      "এ বছর প্রকৌশল গুচ্ছ নেই — রুয়েট নিজস্ব পরীক্ষা নিচ্ছে। গ্রুপ ক-এর পরীক্ষা রুয়েট বা বুয়েট কেন্দ্রে দেওয়া যাবে।",
      "There's no engineering cluster this year — RUET runs its own test. Group ক can sit at a RUET or BUET centre.",
    ),
    portal: { url: "https://admission.ruet.ac.bd/", label: "admission.ruet.ac.bd" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("১২ ডিসেম্বর ২০২৬ – ৭ জানুয়ারি ২০২৭, বিকাল ৫টা", "12 Dec 2026 – 7 Jan 2027, 5 PM") },
      { label: L("ফি জমার শেষ", "Fee deadline"), value: L("১০ জানুয়ারি ২০২৭, দুপুর ১২টা", "10 Jan 2027, 12 PM") },
      { label: L("প্রবেশপত্র", "Admit card"), value: L("২০ জানুয়ারি ২০২৭ থেকে", "From 20 Jan 2027") },
      { label: L("ভর্তি পরীক্ষা", "Admission test"), value: L("২৮ জানুয়ারি ২০২৭", "28 Jan 2027") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা ২০২৪, জিপিএ কমপক্ষে ৪.০০।", "SSC/equivalent 2023 or 2024, GPA at least 4.00."),
      L("এইচএসসি/সমমান ২০২৬: উচ্চতর গণিত, পদার্থ ও রসায়নে মোট জিপি কমপক্ষে ১৩.০০ এবং প্রতিটিতে ৪.০০।", "HSC/equivalent 2026: Higher Math + Physics + Chemistry total GP at least 13.00, with 4.00 in each."),
      L("তিন বিষয়ের মোট জিপিতে প্রথম ১৮,০০০ জন পরীক্ষা দিতে পারবে।", "The top 18,000 by total GP in those three subjects may sit."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির সাল, বোর্ড ও রোল", "SSC and HSC year, board and roll") },
      { id: "mobile", text: L("মোবাইল নম্বর ও ইমেইল — Application ID ও পাসওয়ার্ড এসএমএস/ইমেইলে আসবে", "Mobile number and email — Application ID and password arrive by SMS/email") },
      { id: "group", text: L("গ্রুপ বাছাই: ক (প্রকৌশল ও ইউআরপি) বা খ (+ স্থাপত্য)", "Group: ক (Engineering & URP) or খ (+ Architecture)") },
      { id: "photo", text: L("ছবি ৩০০×৩৫০ পিক্সেল, সর্বোচ্চ ৭৫ KB", "Photo 300×350 px, max 75 KB"), note: L("রুয়েটের FAQ থেকে — ফর্ম খুললে আপলোড পাতায় মিলিয়ে নিন", "From RUET's FAQ — confirm on the upload step when the form opens"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ২০ KB", "Signature 300×80 px, max 20 KB"), tool: 0 },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("১২ ডিসেম্বর থেকে admission.ruet.ac.bd-তে অনলাইন ফর্ম পূরণ করুন (কাগজের ফর্ম নেই)।", "From 12 Dec, fill the online form at admission.ruet.ac.bd (no paper form)."),
      L("সাবমিট করলে Application ID ও পাসওয়ার্ড পাবেন — সংরক্ষণ করুন।", "On submitting you get an Application ID and password — keep them."),
      L("ড্যাশবোর্ড থেকে SSLCommerz-এ ১০ জানুয়ারি দুপুর ১২টার মধ্যে ফি দিন; ফর্ম ও মানি রিসিট ডাউনলোড করুন।", "Pay via SSLCommerz from the dashboard by 10 Jan, 12 PM; download the form and money receipt."),
      L("যোগ্য তালিকা (১৪ জানুয়ারি) ও সিট প্ল্যান (১৭ জানুয়ারি) দেখুন; ২০ জানুয়ারি থেকে প্রবেশপত্র নিন।", "Check the eligible list (14 Jan) and seat plan (17 Jan); get the admit card from 20 Jan."),
    ],
    warnings: [
      L("ফি দেওয়ার পর গ্রুপ বদলানো যায় না — নতুন আবেদন করে আবার টাকা দিতে হয়।", "The group can't change after paying — you'd need a new application and a new fee."),
      L("একাধিকবার সাবমিট করলে যেটির টাকা দিয়েছেন সেই Application ID রাখুন।", "If you submitted more than once, keep the Application ID you paid for."),
      L("MCQ-তে প্রতি ভুল উত্তরে প্রশ্নের নম্বরের ২৫% কাটা যায়; OMR-এ শুধু কালো বলপেন।", "MCQ deducts 25% of a question's marks per wrong answer; black ballpoint only on the OMR."),
    ],
    fees: {
      rows: [
        { item: L("গ্রুপ ক (প্রকৌশল ও ইউআরপি)", "Group ক (Engineering & URP)"), fee: L("১,৫০০ টাকা + সার্ভিস চার্জ", "Tk 1,500 + service charge") },
        { item: L("গ্রুপ খ (+ স্থাপত্য)", "Group খ (+ Architecture)"), fee: L("১,৭০০ টাকা + সার্ভিস চার্জ", "Tk 1,700 + service charge") },
      ],
      note: L("রুয়েট ভর্তি বিজ্ঞপ্তি ২০২৬-২৭, ২ ডিসেম্বর ২০২৬।", "RUET admission circular 2026-27, 2 December 2026."),
    },
    sources: [
      { url: "https://admission.ruet.ac.bd/notices/uploads/2026/02-12-26_Admission_Notice-2026-27_compressed-1-0ff0db.pdf", label: "RUET admission circular 2026-27 (2 Dec 2026)", checkedOn: C, quote: "উচ্চতর গণিত, পদার্থবিদ্যা ও রসায়ন এই তিন বিষয়ে মোট ন্যূনতম জিপি ১৩.০০ (তেরো)" },
      { url: "https://admission.ruet.ac.bd/faq.php", label: "RUET admission FAQ", checkedOn: C, quote: "The photo should have a resolution of 300x350 pixels (width 300 and height 350) and a size up to 75 KB. The signature should have a resolution of 300x80 pixels (width 300 and height 80) and a size up to 20 KB." },
    ],
    keywords: ["ruet admission", "রুয়েট ভর্তি", "ruet 2026"],
  },
  {
    slug: "kuet-admission-photo-signature",
    title: L("কুয়েট ভর্তি ২০২৬-২৭ কিট — শেষ তারিখ ১০ ডিসেম্বর, যোগ্যতা, ফি, ছবি-স্বাক্ষর", "KUET Admission 2026-27 Kit — deadline 10 Dec, eligibility, fees, photo & signature"),
    h1: L("কুয়েট ভর্তি ২০২৬-২৭: সব এক জায়গায়", "KUET admission 2026-27: everything in one place"),
    desc: L(
      "কুয়েট ২০২৬-২৭: আবেদন ও ফি ১০ ডিসেম্বর বিকাল ৫টা পর্যন্ত, এসএসসি ২০২৩/২৪ জিপিএ ৪.০০, এইচএসসি ২০২৬ গণিত-পদার্থ-রসায়ন-ইংরেজিতে মোট ১৬.০০, সব যোগ্য প্রার্থী পরীক্ষা দিতে পারবে, ফি ১,৫০০/১,৮০০ — টুল এই পাতাতেই।",
      "KUET 2026-27: application and fee until 10 Dec, 5 PM, SSC 2023/24 GPA 4.00, HSC 2026 Math + Physics + Chemistry + English total 16.00, every valid applicant can sit, fee 1,500/1,800 — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-10", closes: "2026-12-10" },
    summary: L(
      "কুয়েটে কোনো শর্টলিস্ট নেই — সব বৈধ আবেদনকারী পরীক্ষা দিতে পারবে। ফি না দিলে আবেদন “Incomplete” থাকে, তাই শেষ সময়ের আগেই টাকা দিন।",
      "KUET has no shortlist — every valid applicant can sit. Without the fee the application stays “Incomplete”, so pay before the deadline.",
    ),
    portal: { url: "https://admission.kuet.ac.bd/", label: "admission.kuet.ac.bd" },
    dates: [
      { label: L("আবেদন ও ফি জমার শেষ", "Application & fee deadline"), value: L("১০ ডিসেম্বর ২০২৬, বিকাল ৫টা", "10 Dec 2026, 5 PM") },
      { label: L("যোগ্য তালিকা", "Eligible list"), value: L("২০ ডিসেম্বর ২০২৬", "20 Dec 2026") },
      { label: L("ভর্তি পরীক্ষা", "Admission test"), value: L("৮ জানুয়ারি ২০২৭, সকাল ৯:৩০", "8 Jan 2027, 9:30 AM") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা ২০২৪, জিপিএ কমপক্ষে ৪.০০; এইচএসসি/সমমান ২০২৬।", "SSC/equivalent 2023 or 2024 with GPA 4.00+; HSC/equivalent 2026."),
      L("এইচএসসিতে গণিত, পদার্থ, রসায়ন ও ইংরেজিতে মোট জিপি কমপক্ষে ১৬.০০; বায়োমেডিকেলে জীববিজ্ঞানে ৪.০০।", "HSC Math + Physics + Chemistry + English total GP at least 16.00; Biomedical also needs Biology 4.00."),
      L("সব বৈধ প্রার্থী পরীক্ষা দিতে পারবে — কোনো শর্টলিস্ট নেই।", "Every valid applicant can sit — no shortlist."),
    ],
    haveReady: [
      { id: "email", text: L("ব্যক্তিগত ইমেইল ও পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর, অক্ষর + সংখ্যা) — ইমেইলে যাচাই কোড আসবে", "A personal email and a password (8+ characters, letters and numbers) — a verification code is emailed") },
      { id: "photo", text: L("রঙিন ছবি প্রায় ৩০০×৩০০ পিক্সেল, সর্বোচ্চ ২০০ KB, JPG/PNG, ছবিতে কোনো লেখা নয়", "Colour photo about 300×300 px, max 200 KB, JPG/PNG, no writing on it"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর প্রায় ৩০০×৮০ পিক্সেল, সর্বোচ্চ ১০০ KB", "Signature about 300×80 px, max 100 KB"), tool: 0 },
      { id: "hall", text: L("পরীক্ষার দিন: মূল এইচএসসি রেজিস্ট্রেশন কার্ড ও প্রবেশপত্রের রঙিন প্রিন্ট", "On exam day: original HSC registration card and a colour print of the admit card") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("admission.kuet.ac.bd-তে Sign up — ইমেইল ও পাসওয়ার্ড দিয়ে কোড যাচাই করুন।", "Sign up on admission.kuet.ac.bd — verify the code sent to your email."),
      L("ফর্ম পূরণ করে ছবি ও স্বাক্ষর আপলোড করুন।", "Fill in the form and upload photo and signature."),
      L("১০ ডিসেম্বর বিকাল ৫টার আগে ফি দিন — স্ট্যাটাস “Application complete” দেখাবে।", "Pay before 10 Dec, 5 PM — the status changes to “Application complete”."),
      L("২০ ডিসেম্বরের যোগ্য তালিকার পর Application No. ও পাসওয়ার্ড দিয়ে প্রবেশপত্র ডাউনলোড করে A4-এ রঙিন প্রিন্ট করুন।", "After the 20 Dec eligible list, download the admit card with your Application No. and password and print it in colour on A4."),
    ],
    warnings: [
      L("পরিশোধিত ফি ফেরতযোগ্য নয়; প্রবেশপত্র ছাড়া পরীক্ষা দেওয়া যাবে না।", "The fee is non-refundable; no admit card, no exam."),
      L("প্রতি ভুল উত্তরে ২৫% কাটা যায়; শুরুর ৩০ মিনিট পর প্রবেশ বন্ধ; সর্বোচ্চ ২টি অনুমোদিত ক্যালকুলেটর।", "25% off per wrong answer; entry closes 30 minutes after the start; at most 2 approved calculators."),
      L("প্রথম বর্ষে হলে সিট দেওয়া হয় না — থাকার ব্যবস্থা নিজেকে করতে হবে।", "No hall seat in first year — arrange your own housing."),
    ],
    fees: {
      rows: [
        { item: L("খুলনা কেন্দ্র", "Khulna centre"), fee: L("১,৫০০ টাকা + সার্ভিস চার্জ", "Tk 1,500 + service charge") },
        { item: L("ঢাকা বা রাজশাহী কেন্দ্র", "Dhaka or Rajshahi centre"), fee: L("১,৮০০ টাকা + সার্ভিস চার্জ", "Tk 1,800 + service charge") },
      ],
      note: L("অফেরতযোগ্য। পেমেন্টের মাধ্যম অফিসিয়াল লেখায় উল্লেখ নেই — পোর্টালে দেখুন।", "Non-refundable. The payment method isn't stated officially — see the portal."),
    },
    sources: [
      { url: "https://admission.kuet.ac.bd/notices/1.UG-Admission-2026-Circular.pdf", label: "KUET UG admission circular 2026-27", checkedOn: C, quote: "আবেদনপত্র ও ফি জমা দেয়ার শেষ সময় — ডিসেম্বর ১০, ২০২৬ খ্রি. বৃহস্পতিবার, বিকাল ৫:০০ ঘটিকা" },
    ],
    keywords: ["kuet admission", "কুয়েট ভর্তি", "kuet 2026"],
  },
  {
    slug: "agri-cluster-admission-photo-signature",
    title: L("কৃষি গুচ্ছ ভর্তি ২০২৬-২৭ কিট — আবেদন ১৫ ডিসেম্বর পর্যন্ত, যোগ্যতা, ফি ১,৬০০, ছবি ৫০ KB", "Agriculture Cluster Admission 2026-27 Kit — apply by 15 Dec, eligibility, Tk 1,600, 50 KB photo"),
    h1: L("কৃষি গুচ্ছ ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Agriculture cluster admission 2026-27: everything in one place"),
    desc: L(
      "৯টি কৃষি বিশ্ববিদ্যালয়ের সমন্বিত ভর্তি ২০২৬-২৭: আবেদন ২৫ নভেম্বর – ১৫ ডিসেম্বর, এসএসসি ২০২২–২৪ ও এইচএসসি ২০২৫/২০২৬ (জিপিএ ৪.০০ করে), ছবি ৩০০×৩০০ ৫০ KB, ফি ১,৬০০, পরীক্ষা ২ জানুয়ারি — টুল এই পাতাতেই।",
      "Combined admission for 9 agricultural universities 2026-27: apply 25 Nov – 15 Dec, SSC 2022–24 and HSC 2025/2026 (GPA 4.00 each), photo 300×300 50 KB, Tk 1,600, test 2 Jan — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-11-25", closes: "2026-12-15" },
    summary: L(
      "বাকৃবি, গাকৃবি, শেকৃবি, পবিপ্রবি, সিভাসু, সিকৃবি, খুকৃবি, হাকৃবি ও কুড়িগ্রাম কৃষি বিশ্ববিদ্যালয় — ৩,৭৯৫ আসন। কেন্দ্র বরাদ্দ হয় পছন্দ ও টাকা দেওয়ার সময় অনুযায়ী, তাই আগে টাকা দিন।",
      "BAU, GAU, SAU, PSTU, CVASU, SAU Sylhet, KAU, HAU and Kurigram AU — 3,795 seats. Exam centres are allotted by preference and payment time, so pay early.",
    ),
    portal: { url: "https://acas.edu.bd/", label: "acas.edu.bd" },
    dates: [
      { label: L("আবেদন ও ফি", "Application & fee"), value: L("২৫ নভেম্বর – ১৫ ডিসেম্বর ২০২৬", "25 Nov – 15 Dec 2026") },
      { label: L("প্রবেশপত্র ও সিট প্ল্যান", "Admit card & seat plan"), value: L("২৭ ডিসেম্বর ২০২৬ থেকে", "From 27 Dec 2026") },
      { label: L("ভর্তি পরীক্ষা", "Admission test"), value: L("২ জানুয়ারি ২০২৭, ১১:০০", "2 Jan 2027, 11:00") },
      { label: L("ফলাফল", "Result"), value: L("৭ জানুয়ারি ২০২৭", "7 Jan 2027") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২২, ২০২৩ বা ২০২৪ এবং এইচএসসি/সমমান ২০২৫ বা ২০২৬ — বিজ্ঞানে জীববিজ্ঞান, রসায়ন, পদার্থ ও গণিতসহ।", "SSC 2022, 2023 or 2024 and HSC 2025 or 2026 — science with Biology, Chemistry, Physics and Math."),
      L("এসএসসি ও এইচএসসি প্রতিটিতে ৪র্থ বিষয়সহ ন্যূনতম জিপিএ ৪.০০।", "Minimum GPA 4.00 in each of SSC and HSC, 4th subject included."),
      L("কোটা: মুক্তিযোদ্ধার সন্তান ৩%, ক্ষুদ্র নৃ-গোষ্ঠী/পার্বত্য ১%, প্রতিবন্ধী ১%।", "Quotas: freedom fighters' children 3%, ethnic/hill 1%, disabled 1%."),
    ],
    haveReady: [
      { id: "results", text: L("প্রাথমিক যোগ্যতা যাচাইয়ের জন্য বোর্ড, রোল ও রেজিস্ট্রেশন নম্বর", "Board, roll and registration number for the eligibility check") },
      { id: "mobile", text: L("নিজের মোবাইল নম্বর ও ইমেইল — পিন, পাসওয়ার্ড ও ওটিপি আসবে (ওটিপি ৫ মিনিট বৈধ)", "Your own mobile and email — PIN, password and OTP arrive there (OTP valid 5 minutes)") },
      { id: "centres", text: L("৯টি পরীক্ষাকেন্দ্রের পছন্দক্রম (১–৯)", "Exam-centre preferences 1–9") },
      { id: "photo", text: L("রঙিন পাসপোর্ট সাইজ ছবি ৩০০×৩০০ পিক্সেল, সর্বোচ্চ ৫০ KB, JPG, এক রঙের ব্যাকগ্রাউন্ড, একজনের মুখ", "Colour passport photo 300×300 px, max 50 KB, JPG, one-colour background, one face"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল", "Signature 300×80 px"), tool: 0 },
      { id: "quota", text: L("কোটা থাকলে প্রমাণপত্র — পিডিএফ, সর্বোচ্চ ২ MB", "Quota proof if any — PDF, max 2 MB"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "image-to-pdf", title: L("কোটার সনদ পিডিএফে (২ MB-এর নিচে)", "Quota certificate as a PDF (under 2 MB)"), why: L("সনদের ছবি থেকে পিডিএফ বানিয়ে সর্বোচ্চ সাইজ ২০০০ KB দিন।", "Turn the certificate photo into a PDF and set the max size to 2000 KB."), params: { kb: 2000 } },
    ],
    steps: [
      L("acas.edu.bd-তে “প্রাথমিক যোগ্যতা যাচাই” — বোর্ড, রোল ও রেজিস্ট্রেশন দিন।", "On acas.edu.bd click “প্রাথমিক যোগ্যতা যাচাই” and enter board, roll and registration."),
      L("যোগ্য হলে নিজের মোবাইল ও ইমেইলে সাইন আপ করুন; পিন ও পাসওয়ার্ড দিয়ে সাইন ইন করে নতুন পাসওয়ার্ড দিন।", "If eligible, sign up with your own mobile and email; sign in with the PIN and password, then set a new password."),
      L("ভাষা, কোটা ও কেন্দ্রের পছন্দক্রম দিন; ছবি ও স্বাক্ষর আপলোড করুন।", "Fill question language, quota and centre preferences; upload photo and signature."),
      L("১৫ ডিসেম্বরের মধ্যে ১,৬০০ টাকা দিন — না দিলে নিবন্ধন বাতিল।", "Pay Tk 1,600 by 15 Dec — otherwise the registration is cancelled."),
      L("২৭ ডিসেম্বর থেকে প্রবেশপত্র ডাউনলোড করুন।", "Download the admit card from 27 Dec."),
    ],
    warnings: [
      L("সঠিক পাসপোর্ট সাইজ ছবি না দিলে ভর্তি পরীক্ষায় অংশ নেওয়া যাবে না।", "Without a correct passport-size photo you can't sit the test."),
      L("কেন্দ্র পূর্ণ হলে বন্ধ হয়ে যায় — আগে টাকা দিলে পছন্দের কেন্দ্র পাওয়ার সম্ভাবনা বেশি।", "Centres close when full — paying early improves your chance of your preferred centre."),
      L("প্রতি ভুল উত্তরে ০.২৫ কাটা যায়; চূড়ান্ত স্কোর ১৫০ (পরীক্ষা ১০০ + এসএসসি ২৫ + এইচএসসি ২৫)।", "0.25 off per wrong answer; final score 150 (test 100 + SSC 25 + HSC 25)."),
      L("ও-লেভেলের শিক্ষার্থী না হলে ও-লেভেল অপশনে আবেদন করবেন না — টাকা ফেরত ছাড়া বাতিল হতে পারে।", "Don't use the O-Level route unless you're an O-Level student — it can be cancelled without refund."),
    ],
    fees: {
      rows: [
        { item: L("আবেদন ফি", "Application fee"), fee: L("১,৬০০ টাকা (ট্রানজেকশন চার্জ আলাদা)", "Tk 1,600 (transaction charge extra)") },
        { item: L("নির্বাচিত হলে ভর্তি নিশ্চিত করতে", "To confirm a place if selected"), fee: L("১০,০০০ টাকা (অফেরতযোগ্য, পরে ভর্তি ফি-তে সমন্বয়)", "Tk 10,000 (non-refundable, adjusted against the admission fee)") },
      ],
      note: L("মোবাইল ব্যাংকিং, অনলাইন ব্যাংকিং, ডেবিট বা ক্রেডিট কার্ডে।", "By mobile banking, online banking, debit or credit card."),
    },
    sources: [
      { url: "https://acas.edu.bd/api/file/download/notice/c7e7fcdb-24bb-41f6-b460-0f2a8fcb0c3e.pdf", label: "Agriculture cluster admission circular 2026-27 (19 Nov 2026)", checkedOn: C, quote: "প্রতিটিতে চতুর্থ বিষয়সহ ন্যূনতম জিপিএ ৪.০০ থাকতে হবে" },
      { url: "https://acas.edu.bd/api/file/download/notice/7aef7a89-d16a-40e3-ab57-5c664142c054.pdf", label: "Agriculture cluster admission guideline 2026-27", checkedOn: C, quote: "আবেদনকারীর সম্প্রতি তোলা পাসপোর্ট সাইজের রঙ্গিন ছবি (JPG Format, সর্বোচ্চ 50 KB) আপলোড করতে হবে" },
    ],
    keywords: ["agri admission", "কৃষি গুচ্ছ ভর্তি", "agriculture cluster", "acas"],
  },
  {
    slug: "butex-admission-photo-signature",
    title: L("বুটেক্স ভর্তি ২০২৬-২৭ কিট — এসএমএসে আবেদন (১০ ডিসেম্বর থেকে), যোগ্যতা, ফি, ছবি-স্বাক্ষর", "BUTEX Admission 2026-27 Kit — apply by SMS (from 10 Dec), eligibility, fees, photo & signature"),
    h1: L("বুটেক্স (টেক্সটাইল) ভর্তি ২০২৬-২৭: সব এক জায়গায়", "BUTEX admission 2026-27: everything in one place"),
    desc: L(
      "বাংলাদেশ টেক্সটাইল বিশ্ববিদ্যালয় ২০২৬-২৭: টেলিটক প্রি-পেইড থেকে ১৬২২২-এ এসএমএসে আবেদন ১০ ডিসেম্বর – ১০ জানুয়ারি, ফি ৩০০ + ১,২০০, যোগ্যতা, ছবি ৩০০×৩০০ ১০০ KB ও স্বাক্ষর ৩০০×৮০ ৬০ KB, পরীক্ষা ২৯ জানুয়ারি — টুল এই পাতাতেই।",
      "BUTEX 2026-27: apply by SMS to 16222 from a Teletalk prepaid SIM, 10 Dec – 10 Jan, fees 300 + 1,200, eligibility, photo 300×300 100 KB and signature 300×80 60 KB, test 29 Jan — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-10", closes: "2027-01-10" },
    summary: L(
      "আবেদন হয় এসএমএসে, ৩০০ টাকা কাটা যায়। শর্টলিস্টে (প্রথম ১৪,০০০) থাকলে আবার এসএমএসে ১,২০০ টাকা দিয়ে but.teletalk.com.bd-তে ছবি ও স্বাক্ষর আপলোড করে প্রবেশপত্র নিতে হয়।",
      "You apply by SMS (Tk 300 deducted). If you make the shortlist (top 14,000), pay Tk 1,200 by SMS again, upload photo and signature on but.teletalk.com.bd, and get the admit card.",
    ),
    portal: { url: "https://www.butex.edu.bd/admissions/", label: "butex.edu.bd · admissions" },
    dates: [
      { label: L("এসএমএসে আবেদন", "Apply by SMS"), value: L("১০ ডিসেম্বর ২০২৬ – ১০ জানুয়ারি ২০২৭", "10 Dec 2026 – 10 Jan 2027") },
      { label: L("যোগ্য তালিকা (সম্ভাব্য)", "Eligible list (probable)"), value: L("১৫ জানুয়ারি ২০২৭", "15 Jan 2027") },
      { label: L("১,২০০ টাকা ফি ও প্রবেশপত্র", "Tk 1,200 fee & admit card"), value: L("১৭–২৪ জানুয়ারি ২০২৭", "17–24 Jan 2027") },
      { label: L("লিখিত পরীক্ষা", "Written test"), value: L("২৯ জানুয়ারি ২০২৭, ১০:০০", "29 Jan 2027, 10:00") },
    ],
    eligibility: [
      L("এসএসসি/সমমান জিপিএ কমপক্ষে ৪.০০ (কোন সাল তা সার্কুলারে নেই)।", "SSC/equivalent GPA at least 4.00 (allowed years not stated)."),
      L("এইচএসসি/সমমান ২০২৬, বিজ্ঞান, জিপিএ ৪.০০; গণিত, পদার্থ, রসায়ন ও ইংরেজিতে মোট ১৬.৫০ এবং প্রতিটিতে ৩.৫০।", "HSC/equivalent 2026, science, GPA 4.00; Math + Physics + Chemistry + English total 16.50 with 3.50 in each."),
      L("তিন বিষয়ের নম্বরে প্রথম ১৪,০০০ জন লিখিত পরীক্ষায়।", "The top 14,000 by those subjects' marks sit the written test."),
    ],
    haveReady: [
      { id: "teletalk", text: L("পর্যাপ্ত ব্যালান্সসহ টেলিটক প্রি-পেইড সিম", "A Teletalk prepaid SIM with enough balance") },
      { id: "results", text: L("এইচএসসি ও এসএসসির বোর্ডের প্রথম ৩ অক্ষর, রোল, সাল ও রেজিস্ট্রেশন নম্বর", "HSC and SSC board (first 3 letters), roll, year and registration number"), note: L("যেমন: BUT DHA 123456 2026 777777 DHA 654321 2024 888888", "e.g. BUT DHA 123456 2026 777777 DHA 654321 2024 888888") },
      { id: "quota", text: L("কোটা থাকলে এসএমএসের শেষে FFQ বা TQ লিখুন — না লিখলে কোটা বিবেচনা হবে না", "For a quota add FFQ or TQ at the end of the SMS — otherwise it isn't considered") },
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল, সর্বোচ্চ ১০০ KB (সাদা-কালো নয়)", "Colour photo 300×300 px, max 100 KB (no black-and-white)"), note: L("শর্টলিস্টে থাকলে প্রবেশপত্রের ধাপে লাগবে", "Needed at the admit-card stage if shortlisted"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB", "Signature 300×80 px, max 60 KB"), tool: 0 },
      { id: "hall", text: L("পরীক্ষার দিন: রঙিন প্রবেশপত্র ও মূল এইচএসসি রেজিস্ট্রেশন কার্ড", "On exam day: colour admit card and original HSC registration card") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("টেলিটক প্রি-পেইড থেকে ১৬২২২-এ পাঠান: BUT <এইচএসসি বোর্ড> <রোল> <সাল> <রেজি.> <এসএসসি বোর্ড> <রোল> <সাল> <রেজি.>", "From Teletalk prepaid, send to 16222: BUT <HSC board> <roll> <year> <reg> <SSC board> <roll> <year> <reg>"),
      L("ফিরতি এসএমএসে পিন আসবে; পাঠান BUT YES <PIN> <যোগাযোগের মোবাইল> — ৩০০ টাকা কাটা যাবে, Receipt ID পাবেন।", "The reply gives a PIN; send BUT YES <PIN> <contact mobile> — Tk 300 is deducted and you get a Receipt ID."),
      L("১৫ জানুয়ারি শর্টলিস্ট দেখুন; থাকলে আবার একই এসএমএস ও BUT YES পাঠিয়ে ১,২০০ টাকা দিন — User ID ও পাসওয়ার্ড পাবেন।", "Check the shortlist on 15 Jan; if listed, send the same SMS and BUT YES again to pay Tk 1,200 — you get a User ID and password."),
      L("but.teletalk.com.bd-তে লগইন করে ছবি ও স্বাক্ষর আপলোড করুন, প্রবেশপত্র রঙিন প্রিন্ট করুন।", "Log in at but.teletalk.com.bd, upload photo and signature, print the admit card in colour."),
    ],
    warnings: [
      L("নিশ্চিতকরণ এসএমএস পাঠালে আবেদন আর প্রত্যাহার করা যায় না।", "Once you send the confirming SMS, the application can't be withdrawn."),
      L("পরীক্ষার হলে মূল এইচএসসি রেজিস্ট্রেশন কার্ড ও ফর্মের ছবি মেলানো হয় — না মিললে উত্তরপত্র বাতিল।", "The original HSC registration card and form photo are checked in the hall — a mismatch cancels the answer script."),
      L("পাসওয়ার্ড হারালে: BUT HELP USER <User ID> · সব হারালে: BUT HELP <বোর্ড> <এইচএসসি রোল> <সাল> — ১৬২২২-এ।", "Lost password: BUT HELP USER <User ID> · lost everything: BUT HELP <board> <HSC roll> <year> — to 16222."),
    ],
    fees: {
      rows: [
        { item: L("আবেদন ফি (প্রথম ধাপ)", "Application fee (first stage)"), fee: L("৩০০ টাকা", "Tk 300") },
        { item: L("লিখিত পরীক্ষার ফি (শর্টলিস্টভুক্ত)", "Written-test fee (shortlisted)"), fee: L("১,২০০ টাকা", "Tk 1,200") },
      ],
      note: L("দুটোই শুধু টেলিটক প্রি-পেইড ব্যালান্স থেকে, ১৬২২২-এ এসএমএসে।", "Both only from a Teletalk prepaid balance by SMS to 16222."),
    },
    sources: [
      { url: "https://www.butex.edu.bd/wp-content/uploads/2026/11/BSC-Admission-notice-2026-27_page-0001.jpg", label: "BUTEX postponement notice (30 Nov 2026)", checkedOn: C, quote: "ভর্তির আবেদন অনিবার্য কারণবশত ০১/১২/২০২৬ তারিখের পরিবর্তে আগামী ১০/১২/২০২৬ তারিখ থেকে শুরু হবে।" },
    ],
    keywords: ["butex admission", "বুটেক্স ভর্তি", "textile admission", "টেক্সটাইল ভর্তি"],
  },
  {
    slug: "afmc-admission-photo-signature",
    title: L("এএফএমসি ভর্তি ২০২৬-২৭ কিট — আবেদন ৪ জানুয়ারি পর্যন্ত, বয়স ২০, জিপিএ ৮.৫০, ফি ১,০০০", "AFMC Admission 2026-27 Kit — apply by 4 Jan, age 20, GPA 8.50, Tk 1,000"),
    h1: L("আর্মড ফোর্সেস মেডিকেল কলেজ (AFMC) ভর্তি ২০২৬-২৭: সব এক জায়গায়", "AFMC admission 2026-27: everything in one place"),
    desc: L(
      "এএফএমসি-২৯ ও আর্মি/নেভি মেডিকেল কলেজ ২০২৬-২৭: আবেদন ২৯ নভেম্বর – ৪ জানুয়ারি, বয়স ১ জুলাই ২০২৬-এ সর্বোচ্চ ২০, অবিবাহিত, জিপিএ ৮.৫০, ছবি ৩০০×৩০০ রঙিন, স্বাক্ষর ৩০০×৮০, ফি ১,০০০ টেলিটকে ২৪ ঘণ্টার মধ্যে — টুল এই পাতাতেই।",
      "AFMC-29 and Army/Navy medical colleges 2026-27: apply 29 Nov – 4 Jan, max age 20 on 1 July 2026, unmarried, GPA 8.50, colour photo 300×300, signature 300×80, Tk 1,000 via Teletalk within 24 hours — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ (AFMC-29)", "Session 2026-27 (AFMC-29)"),
    window: { opens: "2026-11-29", closes: "2027-01-04" },
    summary: L(
      "একই আবেদনে এএফএমসি, ৫টি আর্মি মেডিকেল কলেজ ও নেভি মেডিকেল কলেজ। পোর্টালে ছবি ও স্বাক্ষর যাচাইয়ের ভ্যালিডেটর আছে — রঙিন ছবি বাধ্যতামূলক, মুখ শনাক্তকরণ হয়।",
      "One application covers AFMC, the 5 Army Medical Colleges and the Navy Medical College. The portal has a photo/signature validator — a colour photo is a must, with face recognition.",
    ),
    portal: { url: "https://afmc.teletalk.com.bd", label: "afmc.teletalk.com.bd" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("২৯ নভেম্বর ২০২৬ – ৪ জানুয়ারি ২০২৭, রাত ১১:৫৯", "29 Nov 2026 – 4 Jan 2027, 11:59 PM") },
      { label: L("ফি", "Fee"), value: L("ফর্ম জমার ২৪ ঘণ্টার মধ্যে", "Within 24 hours of submitting") },
      { label: L("প্রবেশপত্র (রঙিন প্রিন্ট)", "Admit card (colour print)"), value: L("১২–১৫ জানুয়ারি ২০২৭", "12–15 Jan 2027") },
      { label: L("লিখিত পরীক্ষা", "Written test"), value: L("১৫ জানুয়ারি ২০২৭, ১০:০০–১১:১৫", "15 Jan 2027, 10:00–11:15") },
    ],
    eligibility: [
      L("জন্মসূত্রে বাংলাদেশি, অবিবাহিত; ১ জুলাই ২০২৬-এ বয়স সর্বোচ্চ ২০ বছর।", "Bangladeshi by birth, unmarried; at most 20 years old on 1 July 2026."),
      L("এইচএসসি ২০২৫ বা ২০২৬; ২০২৩-এর আগে এসএসসি হলে অযোগ্য; বিজ্ঞানে জীববিজ্ঞান, পদার্থ ও রসায়ন।", "HSC 2025 or 2026; SSC before 2023 not eligible; science with Biology, Physics and Chemistry."),
      L("এসএসসি+এইচএসসি মোট জিপিএ ৮.৫০ এবং এইচএসসি জীববিজ্ঞানে ৩.৫০ (উপজাতি/পার্বত্য: ৮.০০ ও ৩.০০)।", "SSC+HSC total GPA 8.50 and HSC Biology 3.50 (tribal/hill: 8.00 and 3.00)."),
      L("শারীরিক মানদণ্ড: দৃষ্টি ৬/৬ (চশমা ±৩.৫ D পর্যন্ত), বর্ণান্ধতা অযোগ্য, ডোপ টেস্ট নেগেটিভ।", "Physical: vision 6/6 (glasses within ±3.5 D), colour blindness disqualifies, negative dope test."),
    ],
    haveReady: [
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, রেজিস্ট্রেশন নম্বর, বোর্ড ও সাল", "SSC and HSC roll, registration number, board and year") },
      { id: "parents", text: L("বাবা-মায়ের সঠিক তথ্য ও কলেজের পছন্দ (এএফএমসি, আর্মি মেডিকেল, নেভি মেডিকেল)", "Correct parent details and college choices (AFMC, Army Medical, Navy Medical)") },
      { id: "centres", text: L("দুটি পরীক্ষাকেন্দ্রের কোড (যেমন ১১১ ঢাকা সেনানিবাস, ১২১ চট্টগ্রাম)", "Two exam-centre codes (e.g. 111 Dhaka Cantonment, 121 Chattogram)") },
      { id: "photo", text: L("সদ্য তোলা রঙিন ছবি ৩০০×৩০০ পিক্সেল, ১০০ KB-এর মধ্যে, .jpg", "Recent colour photo 300×300 px, within 100 KB, .jpg"), note: L("সাদা-কালো/গ্রেস্কেল ছবি বাতিল; মুখ শনাক্তকরণ হয়", "Black-and-white/greyscale is rejected; face recognition is used"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল, ৬০ KB-এর মধ্যে, .jpg", "Signature 300×80 px, within 60 KB, .jpg"), tool: 0 },
      { id: "teletalk", text: L("কমপক্ষে ১,০০০ টাকা ব্যালান্সসহ টেলিটক প্রি-পেইড সিম", "A Teletalk prepaid SIM with at least Tk 1,000") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("afmc.teletalk.com.bd-তে জাতীয় শিক্ষাক্রম বা জিসিই ফর্ম বাছুন; এসএসসি-এইচএসসির তথ্য, বাবা-মা ও কলেজের পছন্দ দিন।", "On afmc.teletalk.com.bd choose the national-curriculum or GCE form; enter SSC/HSC details, parents and college choices."),
      L("ছবি ও স্বাক্ষর আপলোড করুন (পোর্টালের ভ্যালিডেটরে আগে পরীক্ষা করে নিতে পারেন)।", "Upload photo and signature (you can test them first in the portal's validator)."),
      L("Submit করে Student's Copy প্রিন্ট বা সেভ করুন; User ID লিখে রাখুন।", "Submit and print/save the Student's Copy; note your User ID."),
      L("২৪ ঘণ্টার মধ্যে টেলিটক প্রি-পেইড থেকে ১৬২২২-এ AFMC <User ID>, তারপর AFMC YES <PIN> <কেন্দ্র১>,<কেন্দ্র২> পাঠান।", "Within 24 hours, from Teletalk prepaid send AFMC <User ID> to 16222, then AFMC YES <PIN> <centre1>,<centre2>."),
      L("১২–১৫ জানুয়ারি প্রবেশপত্র রঙিন প্রিন্ট করে ১৫ জানুয়ারি সকাল ৯:৩০-এর মধ্যে কেন্দ্রে পৌঁছান।", "Print the admit card in colour on 12–15 Jan and reach the centre by 9:30 AM on 15 Jan."),
    ],
    warnings: [
      L("টাকা দেওয়ার পর কিছু বদলানো যায় না — ভুল থাকলে আবার আবেদন ও আবার টাকা দিতে হয়, শেষ আবেদনটিই গণ্য।", "Nothing can change after paying — to fix a mistake apply and pay again; the last application counts."),
      L("নোটিশে ২৪ ঘণ্টা, প্রসপেক্টাসে ৪৮ ঘণ্টা লেখা — নিরাপদ থাকতে ২৪ ঘণ্টার মধ্যে টাকা দিন।", "The notice says 24 hours and the prospectus 48 — pay within 24 hours to be safe."),
      L("প্রতি ভুল উত্তরে ০.২৫ কাটা যায়; ১০০-তে ৪০-এর কম পেলে মেধাতালিকায় নাম আসবে না।", "0.25 off per wrong answer; below 40 out of 100 you're not on the merit list."),
      L("নির্বাচিত হলে বন্ড সই করতে হয় — মাঝপথে ছাড়লে ক্ষতিপূরণ দিতে হয়।", "Selected cadets sign a bond — leaving midway means paying compensation."),
    ],
    fees: {
      rows: [{ item: L("পরীক্ষার ফি", "Exam fee"), fee: L("১,০০০ টাকা — শুধু টেলিটক প্রি-পেইডে (১৬২২২), অফেরতযোগ্য", "Tk 1,000 — Teletalk prepaid only (16222), non-refundable") }],
      note: L("সূত্র: এএফএমসি ভর্তি বিজ্ঞপ্তি ও নির্দেশনা, নভেম্বর ২০২৬।", "Source: AFMC admission notice and instructions, November 2026."),
    },
    sources: [
      { url: "https://afmc.edu.bd/upload/FileUpload/1796098752.pdf", label: "AFMC admission notice 2026-27", checkedOn: C, quote: "অনলাইনে আবেদনের শেষ তারিখ: 04-01-2027 খ্রি:, সোমবার (রাত 11.59 মি.)" },
      { url: "https://afmc.teletalk.com.bd/validator.php", label: "AFMC portal photo & signature validator", checkedOn: C, quote: "Photo must be 300 X 300 pixel (width X height) and file size not more than 100 KB and Signature must be 300 X 80 pixel (width X height) and file size not more than 60 KB . Colour Photo is a must ." },
    ],
    keywords: ["afmc admission", "এএফএমসি ভর্তি", "army medical", "আর্মি মেডিকেল"],
  },
  {
    slug: "bmu-maritime-admission-photo-signature",
    title: L("মেরিটাইম ইউনিভার্সিটি ভর্তি ২০২৬-২৭ কিট — আবেদন ৫–৩১ ডিসেম্বর, ছবি ৩০০×৩৮০, ফি ৯০০", "Maritime University Admission 2026-27 Kit — apply 5–31 Dec, 300×380 photo, Tk 900"),
    h1: L("বাংলাদেশ মেরিটাইম ইউনিভার্সিটি ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Bangladesh Maritime University admission 2026-27: everything in one place"),
    desc: L(
      "বিএমইউ ২০২৬-২৭ স্নাতক ভর্তি: আবেদন ৫–৩১ ডিসেম্বর, এসএসসি ২০২৩/২৪ ও এইচএসসি ২০২৫/২৬, অনুষদভিত্তিক জিপিএ, ছবি ৩০০×৩৮০ (বর্গাকার নয়) ১০০ KB, স্বাক্ষর ৩০০×৮০, ফি ৯০০, পরীক্ষা ২৯–৩০ জানুয়ারি — টুল এই পাতাতেই।",
      "BMU 2026-27 undergraduate admission: apply 5–31 Dec, SSC 2023/24 and HSC 2025/26, GPA by faculty, photo 300×380 (not square) 100 KB, signature 300×80, Tk 900, tests 29–30 Jan — tools on this page.",
    ),
    session: L("২০২৬-২৭ শিক্ষাবর্ষ", "Session 2026-27"),
    window: { opens: "2026-12-05", closes: "2026-12-31" },
    summary: L(
      "চারটি অনুষদ: আর্থ অ্যান্ড ওশান সায়েন্স, ইঞ্জিনিয়ারিং অ্যান্ড টেকনোলজি, মেরিটাইম গভর্ন্যান্স অ্যান্ড পলিসি, শিপিং অ্যাডমিনিস্ট্রেশন। একাধিক অনুষদে আবেদন করা যায়, প্রতিটির জন্য আলাদা ফি। এখানে ছবি বর্গাকার নয় — ৩০০×৩৮০।",
      "Four faculties: Earth & Ocean Science, Engineering & Technology, Maritime Governance & Policy, Shipping Administration. You can apply to several, paying per faculty. The photo here isn't square — 300×380.",
    ),
    portal: { url: "https://applyonline.bmu.edu.bd", label: "applyonline.bmu.edu.bd" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("৫–৩১ ডিসেম্বর ২০২৬", "5–31 Dec 2026") },
      { label: L("প্রবেশপত্র", "Admit card"), value: L("১৭–২৮ জানুয়ারি ২০২৭", "17–28 Jan 2027") },
      { label: L("আর্থ অ্যান্ড ওশান · ইঞ্জিনিয়ারিং", "Earth & Ocean · Engineering"), value: L("২৯ জানুয়ারি ২০২৭", "29 Jan 2027") },
      { label: L("মেরিটাইম গভর্ন্যান্স · শিপিং", "Maritime Governance · Shipping"), value: L("৩০ জানুয়ারি ২০২৭", "30 Jan 2027") },
    ],
    eligibility: [
      L("এসএসসি/সমমান ২০২৩ বা ২০২৪ এবং এইচএসসি/সমমান ২০২৫ বা ২০২৬।", "SSC/equivalent 2023 or 2024 and HSC/equivalent 2025 or 2026."),
      L("আর্থ অ্যান্ড ওশান ও ইঞ্জিনিয়ারিং: বিজ্ঞান, প্রতিটিতে ৩.৫০, মোট ৭.৫০; নির্দিষ্ট বিষয়ে A/B গ্রেড।", "Earth & Ocean and Engineering: science, 3.50 each, total 7.50; set grades in specific subjects."),
      L("মেরিটাইম আইন (এলএলবি) ও শিপিং (বিবিএ): যেকোনো বিভাগ, প্রতিটিতে ৩.০০, মোট ৭.০০, সব বিষয়ে কমপক্ষে B।", "Maritime Law (LLB) and Shipping (BBA): any stream, 3.00 each, total 7.00, at least B in all subjects."),
    ],
    haveReady: [
      { id: "faculty", text: L("কোন অনুষদ/প্রোগ্রামে আবেদন করবেন এবং পরীক্ষাকেন্দ্র (ঢাকা, চট্টগ্রাম, রংপুর, খুলনা বা রাজশাহী)", "Faculties/programmes to apply for and an exam centre (Dhaka, Chattogram, Rangpur, Khulna or Rajshahi)") },
      { id: "results", text: L("এসএসসি ও এইচএসসির তথ্য, অভিভাবক ও ঠিকানা", "SSC and HSC details, guardian and address") },
      { id: "photo", text: L("সাম্প্রতিক স্পষ্ট ছবি ৩০০×৩৮০ পিক্সেল, সর্বোচ্চ ১০০ KB, JPG/PNG", "Recent clear photo 300×380 px, max 100 KB, JPG/PNG"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ১০০ KB", "Signature 300×80 px, max 100 KB"), tool: 0 },
      { id: "pay", text: L("মোবাইল ব্যাংকিং (নগদ, বিকাশ, রকেট ইত্যাদি) বা ভিসা/মাস্টারকার্ড", "Mobile banking (Nagad, bKash, Rocket etc.) or Visa/Mastercard") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("applyonline.bmu.edu.bd-তে নোটিশ ও নিজ অনুষদের নির্দেশনা পড়ে Apply Now (Undergraduate) চাপুন; অনুষদ ও প্রোগ্রাম বাছুন।", "On applyonline.bmu.edu.bd read the notice and your faculty instruction, click Apply Now (Undergraduate) and pick faculties and programmes."),
      L("প্রাথমিক ফর্মে যোগ্যতা যাচাই করুন — User ID ও পাসওয়ার্ড এসএমএসে আসবে।", "The preliminary form checks eligibility — User ID and password arrive by SMS."),
      L("লগইন করে সব ট্যাব পূরণ ও সেভ করুন (কেন্দ্র, পছন্দক্রম, শিক্ষা, অভিভাবক, ঠিকানা, ছবি-স্বাক্ষর)।", "Log in and complete and save every tab (centre, priorities, education, guardian, address, photo & signature)."),
      L("Review করে Final Submission & Proceed to Payment; Applicant ID লিখে রাখুন ও ফি দিন।", "Review, then Final Submission & Proceed to Payment; note your Applicant ID and pay."),
      L("১৭–২৮ জানুয়ারি প্রবেশপত্র ডাউনলোড করুন।", "Download the admit card on 17–28 Jan."),
    ],
    warnings: [
      L("অনলাইন আবেদনের ছবি ও স্বাক্ষর অবশ্যই স্পষ্ট হতে হবে।", "The photo and signature must be clear."),
      L("পরীক্ষায় প্রতি ভুল উত্তরে ০.২৫ কাটা যায়; মেধা: MCQ ৭০%, এইচএসসি ২০%, এসএসসি ১০%।", "0.25 off per wrong answer; merit: MCQ 70%, HSC 20%, SSC 10%."),
      L("ভর্তির সময় সত্যায়িত সনদ, প্রশংসাপত্র, এইচএসসি প্রবেশপত্র ও এসএসসি রেজিস্ট্রেশন কার্ডের ফটোকপি এবং ৫ কপি পাসপোর্ট সাইজ ছবি লাগবে।", "At final admission you'll need attested certificates, a testimonial, copies of the HSC admit card and SSC registration card, and 5 passport-size photos."),
    ],
    fees: {
      rows: [{ item: L("প্রতি অনুষদ", "Per faculty"), fee: L("৯০০ টাকা (প্রসেসিং ফি সহ)", "Tk 900 (processing fee included)") }],
      note: L("বিএমইউ ভর্তি বিজ্ঞপ্তি ২০২৬-২৭।", "BMU admission circular 2026-27."),
    },
    sources: [
      { url: "https://applyonline.bmu.edu.bd/ApplicationDocs/Admission%20Notice%202025-26.pdf", label: "BMU admission circular 2026-27 (file name says 2025-26; content is 2026-27)", checkedOn: C, quote: "অনলাইনে আবেদনের সময়সীমা : ০৫-৩১ ডিসেম্বর ২০২৬।" },
    ],
    keywords: ["bmu admission", "মেরিটাইম ইউনিভার্সিটি ভর্তি", "maritime university"],
  },
  {
    slug: "marine-cadet-admission-signature",
    title: L("মেরিন ক্যাডেট ভর্তি ২০২৬-২৭ কিট — আবেদন ২৫ ডিসেম্বর পর্যন্ত, যোগ্যতা, স্বাক্ষর ৩০০×৮০, ফি ১,৪০০", "Marine Cadet Admission 2026-27 Kit — apply by 25 Dec, eligibility, 300×80 signature, Tk 1,400"),
    h1: L("মেরিন ক্যাডেট (নটিক্যাল/ইঞ্জিনিয়ারিং) ভর্তি ২০২৬-২৭: সব এক জায়গায়", "Marine cadet (nautical/engineering) admission 2026-27: everything in one place"),
    desc: L(
      "মেরিন একাডেমি ও অনুমোদিত বেসরকারি একাডেমিতে ক্যাডেট ভর্তি ২০২৬-২৭: আবেদন ১৩ নভেম্বর – ২৫ ডিসেম্বর, বয়স সর্বোচ্চ ২২, বিজ্ঞানে জিপিএ ৩.৭৫, উচ্চতা ও দৃষ্টির শর্ত, স্বাক্ষর ৩০০×৮০ ৬০ KB, ফি ১,৪০০ বিকাশে — টুল এই পাতাতেই।",
      "Cadet admission to marine academies 2026-27: apply 13 Nov – 25 Dec, max age 22, science GPA 3.75, height and eyesight rules, signature 300×80 60 KB, Tk 1,400 by bKash — tools on this page.",
    ),
    session: L("২০২৬-২৭ সেশন", "Session 2026-27"),
    window: { opens: "2026-11-13", closes: "2026-12-25" },
    summary: L(
      "নৌপরিবহন অধিদপ্তরের সমন্বিত ভর্তি। ছবি ফাইল আপলোড নয় — “Cadet FaceID” অ্যাপে লাইভ তোলা হয়। স্বাক্ষর ছাড়া আবেদন জমা দেওয়া যায় না, তাই নিচের টুলে আগে স্বাক্ষর বানান।",
      "The Department of Shipping's combined admission. No photo upload — it's taken live in the “Cadet FaceID” app. You can't submit without the signature, so make it with the tool below first.",
    ),
    portal: { url: "https://doscadet.solutionart.net/", label: "doscadet.solutionart.net (via macademy.gov.bd)" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("১৩ নভেম্বর – ২৫ ডিসেম্বর ২০২৬", "13 Nov – 25 Dec 2026") },
      { label: L("লিখিত পরীক্ষা ও প্রবেশপত্র", "Written test & admit card"), value: L("পরে এসএমএসে জানানো হবে", "To be announced by SMS") },
    ],
    eligibility: [
      L("৩১-১০-২০২৬ তারিখে বয়স সর্বোচ্চ ২২ (ছেলে/মেয়ে); অবিবাহিত বাংলাদেশি নাগরিক।", "Max age 22 on 31-10-2026 (male/female); unmarried Bangladeshi citizen."),
      L("এসএসসি ও এইচএসসি বিজ্ঞানে ন্যূনতম জিপিএ ৩.৭৫; এইচএসসিতে পদার্থ ও গণিতে ৬০% বা জিপিএ ৩.৫০, ইংরেজিতে ৫০% (না হলে IELTS ৫.৫)।", "SSC and HSC science with GPA 3.75; HSC Physics and Maths 60% or GPA 3.50, English 50% (otherwise IELTS 5.5)."),
      L("উচ্চতা ছেলে ৫'৪\", মেয়ে ৫'১\"; BMI ১৭–২৫; নটিক্যালে চশমা ছাড়া ৬/৬; বর্ণান্ধ নয়; সাঁতার জানা আবশ্যক।", "Height male 5'4\", female 5'1\"; BMI 17–25; nautical needs 6/6 unaided; not colour-blind; swimming essential."),
    ],
    haveReady: [
      { id: "mobile", text: L("চালু মোবাইল নম্বর — এটিই লগইন এবং সব যোগাযোগ এতে", "An active mobile number — it's your login and all contact goes there") },
      { id: "results", text: L("এসএসসি ও এইচএসসির রোল, বোর্ড, রেজিস্ট্রেশন ও সাল", "SSC and HSC roll, board, registration and year") },
      { id: "choice", text: L("বিভাগের পছন্দ (নটিক্যাল/ইঞ্জিনিয়ারিং), দৃষ্টিশক্তির পাওয়ার ও সব একাডেমির পছন্দক্রম", "Department choice (nautical/engineering), eyesight power range and an order of all academies") },
      { id: "sig", text: L("স্পষ্ট স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB", "A clear signature 300×80 px, max 60 KB"), tool: 0 },
      { id: "faceid", text: L("লাইভ ছবির জন্য স্মার্টফোনে “Cadet FaceID” অ্যাপ", "The “Cadet FaceID” app on a smartphone for the live photo") },
      { id: "ielts", text: L("এইচএসসি ইংরেজিতে ৩.০-এর কম হলে IELTS রেজাল্ট", "IELTS result if HSC English is below 3.0"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "document-scanner", title: L("IELTS/ও-এ লেভেলের কাগজ স্ক্যান", "Scan IELTS / O-A Level documents"), why: L("প্রয়োজন হলে ফোনের ক্যামেরায় পরিষ্কার স্ক্যান করুন।", "If needed, make a clean scan with your phone camera.") },
    ],
    steps: [
      L("পোর্টালে নির্দেশনা পড়ে Apply Now; মোবাইল নম্বর ও পাসওয়ার্ডে রেজিস্টার করুন।", "Read the instructions, click Apply Now, register with your mobile and a password."),
      L("বিকাশে ১,৪০০ টাকা ফি দিন।", "Pay the Tk 1,400 fee by bKash."),
      L("বিভাগ, দৃষ্টিশক্তি, এসএসসি/এইচএসসির ফল ও একাডেমির পছন্দক্রম দিন।", "Enter departments, eyesight range, SSC/HSC results and academy order."),
      L("ব্যক্তিগত তথ্য দিয়ে ৩০০×৮০ স্বাক্ষর আপলোড করুন।", "Fill personal details and upload the 300×80 signature."),
      L("ফোনে “Cadet FaceID” অ্যাপে একই নম্বর-পাসওয়ার্ডে লগইন করে ছবি তুলুন; আবেদনপত্র ডাউনলোড করুন।", "Log in to the “Cadet FaceID” app with the same number and password and take your photo; download the application form."),
    ],
    warnings: [
      L("ভর্তির নিশ্চয়তা দিয়ে কেউ টাকা চাইলে নিশ্চিত জানুন আপনি প্রতারিত হচ্ছেন; যেকোনো সুপারিশ প্রার্থিতা বাতিল করে।", "If anyone asks for money promising admission, you're being cheated; any recommendation disqualifies you."),
      L("আগের ধাপে ফিরে বদল করা যায় না — Next চাপার আগে সব মিলিয়ে নিন।", "You can't go back to change earlier steps — check everything before Next."),
      L("লিখিত পরীক্ষা ১০০ নম্বর (পদার্থ, গণিত, ইংরেজি, সাধারণ জ্ঞান ২৫ করে); পাস ৫০% এবং ইংরেজিতেও আলাদাভাবে ৫০%।", "Written test 100 marks (Physics, Maths, English, GK 25 each); pass 50% and 50% in English separately."),
    ],
    fees: {
      rows: [{ item: L("আবেদন ফি", "Application fee"), fee: L("১,৪০০ টাকা (সব সার্ভিস চার্জসহ, অফেরতযোগ্য, বিকাশে)", "Tk 1,400 (all service charges, non-refundable, by bKash)") }],
      note: L("পরের ধাপের সাইকোমেট্রিক, চোখ ও মেডিকেল পরীক্ষার খরচ প্রার্থীর নিজের।", "Later psychometric, eye and medical test costs are paid by the candidate."),
    },
    sources: [
      { url: "https://macademy.gov.bd/pages/notices/nauticalengineering-cadet-admission-test-2026-2027-z75e09-6af92dccab933af2b0e1a2af", label: "Marine Academy: cadet admission notice 2026-27 (15 Nov 2026)", checkedOn: C, quote: "Nautical/Engineering Cadet Admission Test 2026-2027. For details and registration, pls visit the link: https://doscadet.solutionart.net/" },
      { url: "https://doscadet.solutionart.net/media/circular/circular.jpg", label: "Marine cadet admission circular 2026-27 (same image as on macademy.gov.bd)", checkedOn: C, quote: "আবেদন ফি ১৪০০/- টাকা (সকল সার্ভিস চার্জসহ)" },
    ],
    keywords: ["marine cadet", "মেরিন ক্যাডেট ভর্তি", "marine academy admission"],
  },
  {
    slug: "bou-admission-photo-signature",
    title: L("উন্মুক্ত বিশ্ববিদ্যালয় ভর্তি কিট — এসএসসি, বিএ/বিএসএস, বিএড: তারিখ, ফি, ছবি ৩০০×৩০০, স্বাক্ষর ৩০০×১০০", "Bangladesh Open University Admission Kit — SSC, BA/BSS, B.Ed: dates, fees, photo 300×300, signature 300×100"),
    h1: L("বাংলাদেশ উন্মুক্ত বিশ্ববিদ্যালয় ভর্তি: এসএসসি, বিএ/বিএসএস ও বিএড", "Bangladesh Open University admission: SSC, BA/BSS and B.Ed"),
    desc: L(
      "বাউবি অনলাইন ভর্তি (OSAPS): এসএসসি ৪ মার্চ ২০২৭ পর্যন্ত, বিএ/বিএসএস ১৫ ডিসেম্বর (বিলম্ব ফিসহ), বিএড ৩১ ডিসেম্বর পর্যন্ত; ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×১০০ (১০০ KB, JPG), ফি — টুল এই পাতাতেই।",
      "BOU online admission (OSAPS): SSC until 4 Mar 2027, BA/BSS until 15 Dec (late fee), B.Ed until 31 Dec; photo 300×300 and signature 300×100 (100 KB, JPG), fees — tools on this page.",
    ),
    session: L("এসএসসি · বিএ/বিএসএস · বিএড — ২০২৭ ব্যাচ", "SSC · BA/BSS · B.Ed — 2027 batch"),
    summary: L(
      "সব প্রোগ্রামের আবেদন osapsnew.bou.ac.bd-তে, একই ধরনের ফর্মে। স্বাক্ষর ৩০০×১০০ পিক্সেল — অন্য ফর্মের মতো ৩০০×৮০ নয়। আবেদনের পর প্রিন্ট ও সত্যায়িত সনদ নিয়ে আঞ্চলিক/স্টাডি সেন্টারে জমা দিতে হয়।",
      "All programmes apply on osapsnew.bou.ac.bd with the same kind of form. The signature is 300×100 px — not 300×80 like other forms. After applying, take the printout and attested certificates to your regional/study centre.",
    ),
    portal: { url: "https://osapsnew.bou.ac.bd", label: "osapsnew.bou.ac.bd" },
    dates: [
      { label: L("এসএসসি (ওপেন স্কুল)", "SSC (Open School)"), value: L("৮ অক্টোবর ২০২৬ – ৪ মার্চ ২০২৭", "8 Oct 2026 – 4 Mar 2027") },
      { label: L("বিএ/বিএসএস (১০০ টাকা বিলম্ব ফিসহ)", "BA/BSS (with Tk 100 late fee)"), value: L("১৫ ডিসেম্বর ২০২৬ পর্যন্ত", "Until 15 Dec 2026") },
      { label: L("বিএড আবেদন", "B.Ed application"), value: L("২০ নভেম্বর – ৩১ ডিসেম্বর ২০২৬", "20 Nov – 31 Dec 2026") },
      { label: L("বিএড ভর্তি পরীক্ষা", "B.Ed admission test"), value: L("২২ জানুয়ারি ২০২৭, বিকাল ৩টা", "22 Jan 2027, 3 PM") },
    ],
    eligibility: [
      L("এসএসসি: জেএসসি/জেডিসি/অষ্টম শ্রেণি পাস, অথবা ০১/০১/২০২৭-এ বয়স কমপক্ষে ১৪ ও বাউবির যোগ্যতা পরীক্ষায় পাস।", "SSC: JSC/JDC/Class 8 pass, or at least 14 on 01/01/2027 and pass BOU's eligibility test."),
      L("বিএ/বিএসএস: এইচএসসি/সমমান পাস।", "BA/BSS: HSC/equivalent pass."),
      L("বিএড: অনুমোদিত বিশ্ববিদ্যালয় থেকে স্নাতক বা সমমান ডিগ্রি; শুধু শর্টলিস্টভুক্তরা পরীক্ষা দিতে পারবে।", "B.Ed: a bachelor's or equivalent degree from an approved university; only shortlisted applicants sit the test."),
    ],
    haveReady: [
      { id: "centre", text: L("আঞ্চলিক কেন্দ্র, উপ-আঞ্চলিক কেন্দ্র ও স্টাডি সেন্টার", "Regional, sub-regional and study centre") },
      { id: "names", text: L("নিজের ও বাবা-মায়ের নাম বাংলা ও ইংরেজিতে — এনআইডি বা অনলাইন জন্মনিবন্ধনের সাথে হুবহু মিল", "Your and your parents' names in Bangla and English — exactly as on the NID or online birth registration") },
      { id: "academic", text: L("শিক্ষাগত তথ্য: ডিগ্রি, বিভাগ, বোর্ড, প্রতিষ্ঠান, রেজিস্ট্রেশন, রোল, ফল ও সাল", "Academic records: degree, group, board, institute, registration, roll, result and year") },
      { id: "photo", text: L("সদ্য তোলা ছবি ৩০০×৩০০ পিক্সেল, JPG, সর্বোচ্চ ১০০ KB", "Recent photo 300×300 px, JPG, max 100 KB"), tool: 0 },
      { id: "sig", text: L("স্ক্যান করা স্বাক্ষর ৩০০×১০০ পিক্সেল, JPG, সর্বোচ্চ ১০০ KB", "Scanned signature 300×100 px, JPG, max 100 KB"), tool: 0 },
      { id: "docs", text: L("প্রিন্ট করা আবেদন, পেমেন্ট স্লিপ, সত্যায়িত সনদ/মার্কশিট ও এনআইডি/জন্মসনদের কপি", "Printed application, payment slip, attested certificates/mark sheets and NID/birth certificate copy"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "document-scanner", title: L("সনদ ও মার্কশিট স্ক্যান করে প্রিন্টের জন্য পিডিএফ", "Scan certificates and mark sheets into a printable PDF"), why: L("সত্যায়নের জন্য ফটোকপি বা প্রিন্ট নিতে পরিষ্কার পিডিএফ বানান।", "Make a clean PDF to print or photocopy for attestation.") },
    ],
    steps: [
      L("osapsnew.bou.ac.bd-তে স্কুল অনুযায়ী প্রোগ্রাম খুঁজে সার্কুলার পড়ুন, Apply Now চাপুন।", "On osapsnew.bou.ac.bd find the programme under its school, read the circular, click Apply Now."),
      L("General ও Personal Information পূরণ করে ছবি ও স্বাক্ষর আপলোড করুন; Academic Information দিয়ে Finish।", "Fill General and Personal Information, upload photo and signature, then Academic Information and Finish."),
      L("এসএমএস/ইমেইলে আসা User ID দিয়ে Proceed to Payment করে টাকা দিন।", "With the User ID from SMS/email, click Proceed to Payment and pay."),
      L("আবেদন ও পেমেন্ট স্লিপ প্রিন্ট করে সত্যায়িত সনদসহ নির্ধারিত সময়ে আঞ্চলিক/স্টাডি সেন্টারে জমা দিন।", "Print the application and payment slip and submit them with attested certificates at the regional/study centre in time."),
    ],
    warnings: [
      L("নাম, বাবা-মায়ের নাম ও জন্মতারিখ এনআইডি বা জন্মনিবন্ধনের সাথে মিলতে হবে; ভুল তথ্যে যেকোনো সময় ভর্তি বাতিল।", "Names and date of birth must match the NID or birth registration; false information cancels admission at any time."),
      L("অনলাইন সমস্যা ১৫ কার্যদিবসের মধ্যে জানাতে হবে; User ID, পাসওয়ার্ড ও ট্রানজেকশন আইডি সংরক্ষণ করুন।", "Report online problems within 15 working days; keep your User ID, password and transaction ID."),
    ],
    fees: {
      rows: [
        { item: L("এসএসসি (ন্যূনতম মোট)", "SSC (minimum total)"), fee: L("৪,৭৪৫ টাকা", "Tk 4,745") },
        { item: L("বিএ/বিএসএস", "BA/BSS"), fee: L("৩,৮৯০ টাকা + বিলম্ব ফি ১০০ (বিকাশ/রকেট)", "Tk 3,890 + Tk 100 late fee (bKash/Rocket)") },
        { item: L("বিএড আবেদন", "B.Ed application"), fee: L("৮০০ টাকা + অনলাইন চার্জ", "Tk 800 + online charge") },
      ],
      note: L("বাউবির সংশ্লিষ্ট প্রোগ্রামের ভর্তি বিজ্ঞপ্তি অনুযায়ী।", "Per BOU's admission circular for each programme."),
    },
    sources: [
      { url: "https://osapsnew.bou.ac.bd/home", label: "BOU OSAPS home (admission windows)", checkedOn: C, quote: "Bachelor of Education Admission open: 20/11/2026 to 31/12/2026" },
      { url: "https://osapsnew.bou.ac.bd/public/storage/programs/23/ba_bss_circular_2027_1787301489053.pdf", label: "BOU BA/BSS circular (2027 batch)", checkedOn: C, quote: "সদ্য তোলা ফটো (300×300 pixel, JPG Format) এবং স্ক্যান করা স্বাক্ষর (300×100 pixel, JPG Format)" },
      { url: "https://bou.ac.bd/upload/notice/admission/1881738639123130.pdf", label: "BOU BA/BSS extension notice (13 Nov 2026)", checkedOn: C, quote: "বর্ধিত ভর্তির তারিখ … ১৫-১২-২০২৬ তারিখ পর্যন্ত।" },
    ],
    keywords: ["bou admission", "উন্মুক্ত বিশ্ববিদ্যালয় ভর্তি", "বাউবি ভর্তি", "open university"],
  },
  {
    slug: "nid-correction-guide",
    title: L("এনআইডি সংশোধন ও নতুন নিবন্ধন কিট — কী কাগজ লাগবে, স্ক্যান ও প্রিন্ট এক জায়গায়", "NID Correction & Registration Kit — documents, scan and print in one place"),
    session: L("নির্বাচন কমিশনের তথ্য, যাচাই ৭ ডিসেম্বর ২০২৬", "Election Commission info, checked 7 Dec 2026"),
    summary: L(
      "নতুন নিবন্ধন, ভুল তথ্য সংশোধন বা হারানো কার্ড — আবেদন services.nidw.gov.bd-তে। প্রমাণের কাগজ পরিষ্কার স্ক্যান করুন; কার্ড পেলে সামনে-পেছনে এক পাতায় প্রিন্ট করুন। হেল্পলাইন ১০৫।",
      "New registration, correcting details or a lost card — apply on services.nidw.gov.bd. Scan your proofs cleanly; once you have the card, print front and back on one page. Helpline 105.",
    ),
    portal: { url: "https://services.nidw.gov.bd/nid-pub/", label: "services.nidw.gov.bd" },
    haveReady: [
      { id: "age", text: L("বয়সের প্রমাণ: এসএসসি সনদ / জন্মনিবন্ধন / পাসপোর্ট, ড্রাইভিং লাইসেন্স বা টিআইএন", "Proof of age: SSC certificate / birth registration / passport, driving licence or TIN"), tool: 0 },
      { id: "addr", text: L("ঠিকানার প্রমাণ: ইউটিলিটি বিল / বাড়ি ভাড়ার রশিদ / হোল্ডিং ট্যাক্স রশিদ", "Proof of address: utility bill / rent receipt / holding tax receipt"), tool: 0 },
      { id: "dob", text: L("জন্মতারিখ সংশোধনে: এসএসসি বা সমমান সনদের সত্যায়িত ফটোকপি", "For date-of-birth correction: attested copy of the SSC or equivalent certificate"), tool: 0 },
      { id: "blood", text: L("রক্তের গ্রুপ সংশোধনে: ডায়াগনস্টিক রিপোর্ট", "For blood group correction: a diagnostic report"), tool: 0 },
      { id: "parents", text: L("প্রযোজ্য হলে বাবা, মা, স্বামী/স্ত্রীর এনআইডির কপি ও নাগরিকত্ব সনদ", "If applicable: NID copies of parents/spouse and a citizenship certificate"), tool: 1 },
      { id: "fee", text: L("সংশোধন/রিইস্যু ফি — পরিমাণ পোর্টালের ফি ক্যালকুলেটরে", "Correction/re-issue fee — amount in the portal's fee calculator") },
    ],
    tools: [
      { kind: "tool", slug: "document-scanner", title: L("প্রমাণের কাগজ স্ক্যান করুন", "Scan your proof documents"), why: L("এসএসসি সনদ, বিল, রিপোর্ট — ফোনে পরিষ্কার স্ক্যান করে পিডিএফ বানান।", "SSC certificate, bills, reports — scan cleanly with your phone into a PDF.") },
      { kind: "tool", slug: "nid-card-print", title: L("এনআইডি সামনে-পেছনে এক পাতায় প্রিন্ট", "Print NID front and back on one page"), why: L("অনলাইন থেকে নামানো কপি বা বাবা-মায়ের এনআইডি আসল মাপে A4-এ।", "Your downloaded copy or parents' NID at actual size on A4.") },
      { kind: "tool", slug: "nid-watermark", title: L("কাউকে কপি দিলে ওয়াটারমার্ক দিন", "Watermark copies you give out"), why: L("“শুধুমাত্র … এর জন্য” লিখে দিলে অন্য কাজে অপব্যবহার কঠিন হয়।", "Writing “for … only” makes misuse much harder.") },
    ],
    steps: [
      L("services.nidw.gov.bd-তে অ্যাকাউন্ট খুলে নতুন নিবন্ধন, সংশোধন বা রিইস্যু বাছুন।", "Create an account on services.nidw.gov.bd and choose new registration, correction or re-issue."),
      L("ফর্ম পূরণ করে প্রমাণপত্র সংযুক্ত করুন; সংশোধনে ফি দিন।", "Fill the form and attach proofs; pay the fee for corrections."),
      L("নতুন নিবন্ধনে পিডিএফ প্রিন্ট করে কাগজসহ নির্বাচন অফিসে জমা দিন ও বায়োমেট্রিক দিন।", "For new registration, print the PDF, submit it with documents at the election office and give biometrics."),
      L("অনুমোদনের এসএমএস/ইমেইল পেলে অনলাইন থেকে এনআইডির কপি ডাউনলোড করুন।", "When the SMS/email arrives, download your NID copy online."),
    ],
    warnings: [
      L("এক তথ্য একবারই সংশোধন করা যায়; স্বাক্ষরও একবারই বদলানো যায়।", "Each detail can be corrected only once; the signature only once."),
      L("ছবি বদলাতে নিজে উপস্থিত হয়ে আবেদন করতে হয়।", "Changing the photo needs you in person."),
      L("কার্ড হারালে আগে রিইস্যু তুলতে হয়, তারপর সংশোধন।", "If the card is lost, re-issue it first; correct details afterwards."),
    ],
    sources: [],
    keywords: ["nid", "এনআইডি সংশোধন", "nid correction"],
  },
  {
    slug: "birth-registration-guide",
    title: L("জন্মনিবন্ধন আবেদন কিট — কাগজের ছবি ২ MB-এর নিচে, ফি, ধাপ এক জায়গায়", "Birth Registration Kit — proofs under 2 MB, fees and steps in one place"),
    session: L("রেজিস্ট্রার জেনারেলের ম্যানুয়াল অনুযায়ী, যাচাই ৭ ডিসেম্বর ২০২৬", "Per the Registrar General's manual, checked 7 Dec 2026"),
    summary: L(
      "bdris.gov.bd-তে প্রমাণপত্র শুধু ছবি হিসেবে (JPG/JPEG/PNG) এবং প্রতিটি ২ MB-এর নিচে আপলোড করতে হয়। পিডিএফ থাকলে আগে ছবি বানান, বড় ছবি ছোট করুন — নিচের টুলেই।",
      "On bdris.gov.bd, proofs must be images (JPG/JPEG/PNG), each under 2 MB. If you have a PDF, convert it to images first and shrink big photos — with the tools below.",
    ),
    portal: { url: "https://bdris.gov.bd/", label: "bdris.gov.bd" },
    haveReady: [
      { id: "addr", text: L("তিনটি ঠিকানা: জন্মস্থান, স্থায়ী ও বর্তমান (ইউনিয়ন/পৌরসভা, ওয়ার্ড, ডাকঘর, গ্রাম, বাসা ও সড়ক)", "Three addresses: birthplace, permanent and present (union/municipality, ward, post office, village, house, road)") },
      { id: "parents", text: L("২০১৩-এর পর জন্ম হলে বাবা-মায়ের জন্মনিবন্ধন নম্বর", "Parents' birth registration numbers if born after 2013") },
      { id: "proof", text: L("জন্ম তারিখ ও ঠিকানার প্রমাণ (যেমন এমবিবিএস চিকিৎসকের প্রত্যয়ন, পিইসি/জেএসসি/এসএসসি সনদ, কর রশিদ)", "Proof of date of birth and address (e.g. MBBS doctor's certificate, PEC/JSC/SSC certificate, tax receipt)"), note: L("ছবি হিসেবে, প্রতিটি ২ MB-এর নিচে", "As images, each under 2 MB"), tool: 0 },
      { id: "pdf", text: L("প্রমাণপত্র পিডিএফে থাকলে ছবিতে রূপান্তর", "Convert proofs from PDF to images if needed"), tool: 1 },
      { id: "mobile", text: L("ওটিপির জন্য মোবাইল নম্বর", "A mobile number for the OTP") },
    ],
    tools: [
      { kind: "tool", slug: "compress-image-to-2mb", title: L("প্রমাণপত্রের ছবি ২ MB-এর নিচে", "Proof images under 2 MB"), why: L("ফোনে তোলা বড় ছবি ভালো কোয়ালিটি রেখে ২ MB-এর নিচে আনুন।", "Bring big phone photos under 2 MB while keeping them readable.") },
      { kind: "tool", slug: "pdf-to-image", title: L("পিডিএফ থেকে JPG", "PDF to JPG"), why: L("পোর্টাল শুধু ছবি নেয় — পিডিএফের প্রতিটি পাতা JPG করুন।", "The portal accepts images only — turn each PDF page into a JPG.") },
      { kind: "tool", slug: "document-scanner", title: L("সনদ বা রশিদ স্ক্যান", "Scan certificates or receipts"), why: L("কোণা সোজা করে পরিষ্কার ছবি পান।", "Get a clean, straightened image.") },
    ],
    steps: [
      L("bdris.gov.bd-তে “জন্ম নিবন্ধন আবেদন” খুলুন; নামে ডট, হাইফেন বা কোলন দেবেন না (MD. নয়, MD)।", "Open “Birth registration application” on bdris.gov.bd; no dots, hyphens or colons in names (MD, not MD.)."),
      L("প্রমাণপত্র JPG/PNG হিসেবে, প্রতিটি ২ MB-এর নিচে আপলোড করুন।", "Upload proofs as JPG/PNG, each under 2 MB."),
      L("সব মিলিয়ে সাবমিট করুন ও আবেদন প্রিন্ট করুন।", "Check everything, submit and print the application."),
      L("আবেদন কপি ও মূল কাগজ নিয়ে ইউনিয়ন/পৌরসভা/সিটি কর্পোরেশন অফিসে যান।", "Take the copy and originals to the union/municipality/city corporation office."),
    ],
    warnings: [L("সাবমিটের পর আবেদন আর এডিট করা যায় না।", "You can't edit the application after submitting.")],
    fees: {
      rows: [
        { item: L("জন্মের ৪৫ দিনের মধ্যে", "Within 45 days of birth"), fee: L("বিনা ফিসে", "Free") },
        { item: L("৪৫ দিন থেকে ৫ বছর", "45 days to 5 years"), fee: L("২৫ টাকা", "25 Tk") },
        { item: L("৫ বছরের পর", "After 5 years"), fee: L("৫০ টাকা", "50 Tk") },
        { item: L("জন্ম তারিখ সংশোধন", "Date-of-birth correction"), fee: L("১০০ টাকা", "100 Tk") },
        { item: L("অন্য তথ্য সংশোধন", "Other corrections"), fee: L("৫০ টাকা", "50 Tk") },
      ],
      note: L("২০১৮ সালের বিধিমালা (গেজেট, ৮ মার্চ ২০১৮) অনুযায়ী; ২০২৬-এ আইন সংশোধন হয়েছে, ফি বদলে থাকতে পারে।", "Per the 2018 rules (gazette, 8 March 2018); the law was amended in 2026, so fees may have changed."),
    },
    sources: [],
    keywords: ["birth certificate", "জন্মনিবন্ধন", "bdris"],
  },
  {
    slug: "driving-licence-guide",
    title: L("ড্রাইভিং লাইসেন্স আবেদন কিট — ছবি ১৫০ KB, কাগজ ৬০০ KB, ফি ও ধাপ এক জায়গায়", "Driving Licence Kit — 150 KB photo, 600 KB documents, fees and steps"),
    session: L("বিআরটিএ পাতা হালনাগাদ: ৩০ জুন ২০২৬", "BRTA page updated: 30 June 2026"),
    summary: L(
      "বিআরটিএ সার্ভিস পোর্টালে ছবি সর্বোচ্চ ১৫০ KB এবং অন্য প্রতিটি কাগজ সর্বোচ্চ ৬০০ KB। নিচের টুলে প্রতিটি ফাইল ঠিক সীমায় এনে “আমার ফাইল” থেকে একসাথে নিন।",
      "On the BRTA Service Portal the photo must be at most 150 KB and each document at most 600 KB. Bring every file within its limit with the tools below and grab them together from “My files”.",
    ),
    portal: { url: "https://bsp.brta.gov.bd/", label: "bsp.brta.gov.bd" },
    eligibility: [
      L("ন্যূনতম শিক্ষাগত যোগ্যতা ৮ম শ্রেণি পাস; অপেশাদার ১৮+, পেশাদার ২১+ বছর।", "At least class 8 pass; non-professional 18+, professional 21+."),
      L("আগে শিক্ষানবিশ (লার্নার) লাইসেন্স লাগবে।", "A learner licence comes first."),
    ],
    haveReady: [
      { id: "photo", text: L("আবেদনকারীর ছবি — সর্বোচ্চ ১৫০ KB (পিক্সেল মাপ উল্লেখ নেই)", "Applicant photo — max 150 KB (no pixel size stated)"), tool: 0 },
      { id: "nid", text: L("এনআইডির স্ক্যান কপি — সর্বোচ্চ ৬০০ KB", "NID scan — max 600 KB"), tool: 1 },
      { id: "medical", text: L("রেজিস্টার্ড ডাক্তারের মেডিকেল সার্টিফিকেট — সর্বোচ্চ ৬০০ KB", "Medical certificate from a registered doctor — max 600 KB"), tool: 2 },
      { id: "bill", text: L("বর্তমান ঠিকানা এনআইডি থেকে ভিন্ন হলে ইউটিলিটি বিল — সর্বোচ্চ ৬০০ KB", "Utility bill if your address differs from the NID — max 600 KB"), tool: 1 },
      { id: "edu", text: L("শিক্ষাগত যোগ্যতার সনদ — সর্বোচ্চ ৬০০ KB", "Education certificate — max 600 KB"), tool: 2 },
    ],
    tools: [
      { kind: "tool", slug: "compress-image-to-150kb", title: L("ছবি ১৫০ KB-এর নিচে", "Photo under 150 KB"), why: L("পাসপোর্ট সাইজ ছবি ভালো কোয়ালিটি রেখে ১৫০ KB-এর নিচে।", "Your passport-size photo under 150 KB, keeping good quality.") },
      { kind: "tool", slug: "compress-image-to-600kb", title: L("এনআইডি ও বিলের ছবি ৬০০ KB-এর নিচে", "NID and bill images under 600 KB"), why: L("স্ক্যান বা ফোনে তোলা ছবি ৬০০ KB-এর নিচে আনুন।", "Bring scans or phone photos under 600 KB.") },
      { kind: "tool", slug: "compress-pdf-to-600kb", title: L("মেডিকেল সার্টিফিকেট ও সনদের পিডিএফ ৬০০ KB-এর নিচে", "Medical certificate and certificate PDFs under 600 KB"), why: L("পিডিএফ বড় হলে ৬০০ KB-এর নিচে আনুন।", "Shrink large PDFs under 600 KB.") },
    ],
    steps: [
      L("এনআইডি দিয়ে বিআরটিএ সার্ভিস পোর্টালে অ্যাকাউন্ট খুলে লার্নারের আবেদন করুন ও অনলাইনে ফি দিন।", "Create a BRTA Service Portal account with your NID, apply for a learner licence and pay online."),
      L("নির্ধারিত দিনে লার্নার ও কাগজ নিয়ে পরীক্ষা কেন্দ্রে যান, বায়োমেট্রিক দিন।", "On your test date bring the learner licence and documents, give biometrics."),
      L("এক কর্মদিবসে ফল আসবে; পাস/ফেল সিলসহ লার্নার স্ক্যান করে আপলোড করুন।", "Results come within one working day; upload the learner licence scan with the pass/fail seal."),
      L("অস্থায়ী স্লিপ প্রিন্ট করে রাখুন; স্মার্ট কার্ড পরে আসবে।", "Print and keep the temporary slip; the smart card follows."),
    ],
    warnings: [
      L("ফি শুধু অনলাইনে — ব্যাংক কাউন্টারে দেওয়ার সুযোগ নেই।", "Fees are online only — not at bank counters."),
      L("বর্তমানে পুলিশ ভেরিফিকেশন লাগে না।", "Police verification is currently not required."),
    ],
    fees: {
      rows: [
        { item: L("লার্নার, ১ ক্যাটাগরি", "Learner, 1 category"), fee: L("৫১৮ টাকা", "518 Tk") },
        { item: L("লার্নার, ২ ক্যাটাগরি", "Learner, 2 categories"), fee: L("৭৪৮ টাকা", "748 Tk") },
        { item: L("স্মার্ট কার্ড, অপেশাদার (১০ বছর)", "Smart card, non-professional (10 years)"), fee: L("৪,৪৯৭ টাকা", "4,497 Tk") },
        { item: L("স্মার্ট কার্ড, পেশাদার (৫ বছর)", "Smart card, professional (5 years)"), fee: L("২,৭৭২ টাকা", "2,772 Tk") },
      ],
      note: L("সূত্র পাতা হালনাগাদ: ৩০ জুন ২০২৬।", "Source page updated 30 June 2026."),
    },
    sources: [],
    keywords: ["driving licence", "ড্রাইভিং লাইসেন্স", "brta"],
  },
  {
    slug: "police-clearance-guide",
    title: L("পুলিশ ক্লিয়ারেন্স আবেদন কিট — পাসপোর্ট পাতা স্ক্যান, অনুমতিপত্র, ধাপ এক জায়গায়", "Police Clearance Kit — scan passport pages, authorization letter, steps"),
    session: L("pcc.police.gov.bd অনুযায়ী, যাচাই ৭ ডিসেম্বর ২০২৬", "Per pcc.police.gov.bd, checked 7 Dec 2026"),
    summary: L(
      "বিদেশ যাওয়ার জন্য অনলাইনে পুলিশ ক্লিয়ারেন্স। আবেদনের তৃতীয় ধাপে কাগজের স্ক্যান কপি আপলোড করতে হয় — পাসপোর্টের তথ্য পাতা পরিষ্কার স্ক্যান করুন; প্রবাসীর পক্ষে অন্য কেউ নিলে অনুমতিপত্র লিখুন।",
      "Online police clearance for going abroad. Step 3 asks for scans — scan your passport info page cleanly; if someone collects it for an expatriate, write an authorization letter.",
    ),
    portal: { url: "https://pcc.police.gov.bd/", label: "pcc.police.gov.bd" },
    haveReady: [
      { id: "passport", text: L("কমপক্ষে ৩ মাস মেয়াদের পাসপোর্ট এবং তথ্য পাতার স্ক্যান (১ম শ্রেণির গেজেটেড কর্মকর্তা দ্বারা সত্যায়িত)", "A passport valid for at least 3 months and a scan of its info page (attested by a first-class gazetted officer)"), tool: 0 },
      { id: "arrival", text: L("বিদেশ থেকে ইস্যু হওয়া পাসপোর্টে সর্বশেষ অ্যারাইভাল সিলের পাতার স্ক্যান", "For passports issued abroad: scan of the page with the latest arrival seal"), tool: 0 },
      { id: "addr", text: L("ঠিকানা ছাড়া এমআরপি হলে এনআইডি/জন্মনিবন্ধন/কাউন্সিলরের সনদের সত্যায়িত কপি", "For an MRP without an address: attested copy of NID/birth certificate/councillor certificate"), tool: 1 },
      { id: "auth", text: L("প্রবাসীর পক্ষে কেউ নিলে অনুমতিপত্র (Authorization Letter)", "An authorization letter if someone collects for an expatriate"), tool: 2 },
    ],
    tools: [
      { kind: "tool", slug: "document-scanner", title: L("পাসপোর্টের পাতা স্ক্যান", "Scan passport pages"), why: L("তথ্য পাতা ও অ্যারাইভাল সিলের পাতা পরিষ্কার স্ক্যান করুন।", "Scan the info page and arrival-seal page cleanly.") },
      { kind: "tool", slug: "compress-pdf", title: L("স্ক্যান পিডিএফ ছোট করুন", "Shrink the scanned PDF"), why: L("আপলোডে সমস্যা হলে পিডিএফের সাইজ কমান।", "If the upload is rejected, reduce the PDF size.") },
      { kind: "tool", slug: "authorization-letter", title: L("অনুমতিপত্র লিখুন", "Write the authorization letter"), why: L("ঘর পূরণ করে প্রিন্ট বা পিডিএফ।", "Fill in and print or save as PDF.") },
    ],
    steps: [
      L("ওয়েবসাইটে নিবন্ধন করুন — নিজের বা অন্যের পক্ষে আবেদন করা যায়।", "Register on the website — for yourself or on someone's behalf."),
      L("Apply মেনুতে ব্যক্তিগত তথ্য, তারপর বর্তমান ও স্থায়ী ঠিকানা দিন।", "Under Apply, enter personal details, then present and permanent address."),
      L("তৃতীয় ধাপে কাগজের স্ক্যান কপি আপলোড করুন; চতুর্থ ধাপে সাবমিট।", "Step 3: upload scans; step 4: submit."),
      L("চালানে ফি দিন; স্ট্যাটাস জানতে PCC S <নম্বর> লিখে 26969-এ এসএমএস।", "Pay by challan; for status SMS PCC S <number> to 26969."),
    ],
    warnings: [
      L("সাবমিটের পর আর কোনো পরিবর্তন করা যায় না।", "No changes after submitting."),
      L("দেশের ভেতরের চাকরির জন্য জেলা ডিএসবি বা সিটি এসবি অফিসে যোগাযোগ করুন।", "For jobs inside Bangladesh, contact the district DSB or city SB office."),
    ],
    sources: [],
    keywords: ["police clearance", "পুলিশ ক্লিয়ারেন্স", "pcc"],
  },
  {
    slug: "e-namjari-guide",
    title: L("নামজারি (ই-মিউটেশন) আবেদন কিট — কাগজ, স্ক্যান, খতিয়ান ও জমির হিসাব এক জায়গায়", "e-Namjari (Land Mutation) Kit — documents, scans, khatian and land maths"),
    session: L("ভূমি মন্ত্রণালয়ের তথ্য, যাচাই ৭ ডিসেম্বর ২০২৬", "Ministry of Land info, checked 7 Dec 2026"),
    summary: L(
      "নামজারি বাতিলের একটি সাধারণ কারণ অস্পষ্ট খতিয়ানের স্ক্যান। নিচের টুলে দলিল, খতিয়ান ও দাখিলা পরিষ্কার স্ক্যান করে এক পিডিএফে নিন। সাধারণ ক্ষেত্রে সময় ২৮ কার্যদিবস; হেল্পলাইন ১৬১২২।",
      "An unclear khatian scan is a common reason mutation is rejected. Scan the deed, khatian and tax receipt cleanly with the tools below and combine them into one PDF. Normally 28 working days; helpline 16122.",
    ),
    portal: { url: "https://mutation.land.gov.bd/", label: "mutation.land.gov.bd" },
    haveReady: [
      { id: "photo", text: L("আবেদনকারীর ১ কপি পাসপোর্ট সাইজ ছবি (একাধিক হলে প্রত্যেকের)", "One passport-size photo of each applicant"), tool: 3 },
      { id: "id", text: L("পরিচয়পত্রের সত্যায়িত কপি (এনআইডি/জন্মনিবন্ধন/পাসপোর্ট/ড্রাইভিং লাইসেন্স)", "Attested ID copy (NID/birth certificate/passport/driving licence)"), tool: 0 },
      { id: "khatian", text: L("সংশ্লিষ্ট খতিয়ানের ফটোকপি বা সার্টিফাইড কপি — পরিষ্কার স্ক্যান", "Copy or certified copy of the khatian — a clear scan"), tool: 0 },
      { id: "dakhila", text: L("হালনাগাদ ভূমি উন্নয়ন কর পরিশোধের দাখিলা", "Receipt (dakhila) of up-to-date land development tax"), tool: 0 },
      { id: "deed", text: L("সর্বশেষ জরিপের পর থেকে বায়া দলিলের কপি; উত্তরাধিকারে পেলে ৩ মাসের মধ্যে ইস্যু হওয়া ওয়ারিশ সনদ", "Chain deeds since the last survey; if inherited, a heirship certificate issued within 3 months"), tool: 1 },
    ],
    tools: [
      { kind: "tool", slug: "document-scanner", title: L("খতিয়ান, দলিল ও দাখিলা স্ক্যান", "Scan khatian, deed and tax receipt"), why: L("কোণা সোজা ও লেখা স্পষ্ট — অস্পষ্ট খতিয়ানে আবেদন বাতিল হয়।", "Straight corners and clear text — an unclear khatian gets rejected.") },
      { kind: "tool", slug: "pdf-merge", title: L("সব কাগজ এক পিডিএফে", "All papers in one PDF"), why: L("দলিল, খতিয়ান, দাখিলা একটি ফাইলে সাজিয়ে নিন।", "Put the deed, khatian and receipt in one file.") },
      { kind: "tool", slug: "land-measurement-calculator", title: L("জমির মাপ হিসাব", "Land measurement maths"), why: L("দলিলের শতাংশ, কাঠা, বিঘা ও বর্গফুট মিলিয়ে নিন।", "Cross-check decimals, katha, bigha and square feet in the deed.") },
      { kind: "tool", slug: "passport-photo-print", title: L("পাসপোর্ট সাইজ ছবি প্রিন্ট", "Print passport-size photos"), why: L("এক পাতায় কয়েকটি ছবি সাজিয়ে প্রিন্ট করুন।", "Arrange several photos on one sheet to print.") },
    ],
    steps: [
      L("mutation.land.gov.bd-তে নতুন আবেদন করুন; সব ফি অনলাইনে দিতে হয়।", "Apply on mutation.land.gov.bd; all fees are paid online."),
      L("ছবি, পরিচয়পত্র, খতিয়ান, দাখিলা ও দলিলের কপি সংযুক্ত করুন।", "Attach the photo, ID, khatian, tax receipt and deed copies."),
      L("আবেদনের অবস্থা অনলাইনে দেখুন; শুনানির দিন মূল কাগজ নিয়ে যান।", "Track the application online; bring originals on the hearing date."),
      L("খতিয়ানের সার্টিফাইড কপি লাগলে dlrms.land.gov.bd-তে অনুসন্ধান → কার্ট → ফি → ডাকে পান।", "For a certified khatian copy: dlrms.land.gov.bd → search → cart → pay → it arrives by post."),
    ],
    warnings: [L("অস্পষ্ট খতিয়ান ও বকেয়া ভূমি উন্নয়ন কর — নামজারি বাতিলের সাধারণ কারণ।", "An unclear khatian and unpaid land tax are common rejection reasons.")],
    sources: [],
    keywords: ["namjari", "নামজারি", "mutation", "khatian"],
  },
  {
    slug: "certificate-attestation-guide",
    title: L("সনদ সত্যায়ন ও অ্যাপোস্টিল কিট — পিডিএফ থেকে JPG, স্ক্যান, ফি এক জায়গায়", "Certificate Attestation & Apostille Kit — PDF to JPG, scans, fees"),
    session: L("পররাষ্ট্র মন্ত্রণালয়ের সেবা প্রদান প্রতিশ্রুতি, হালনাগাদ ২৫ নভেম্বর ২০২৬", "MOFA citizen charter, updated 25 Nov 2026"),
    summary: L(
      "আবেদন mygov.bd-তে; সনদ শুধু JPEG/JPG/PNG হিসেবে আপলোড হয়। পিডিএফে থাকা সনদ নিচের টুলে ছবি বানান, কাগজের সনদ পরিষ্কার স্ক্যান করুন।",
      "Apply on mygov.bd; certificates are uploaded as JPEG/JPG/PNG only. Turn PDF certificates into images and scan paper ones cleanly with the tools below.",
    ),
    portal: { url: "https://www.mygov.bd/", label: "mygov.bd" },
    haveReady: [
      { id: "edu", text: L("শিক্ষা সনদের (বোর্ড/বিশ্ববিদ্যালয়/স্কুল/কলেজ/মাদ্রাসা) মূল বা সাময়িক সনদের স্ক্যান — JPEG/JPG/PNG", "Scan of the original or provisional education certificate — JPEG/JPG/PNG"), tool: 1 },
      { id: "pdf", text: L("সনদ পিডিএফে থাকলে ছবিতে রূপান্তর", "Convert PDF certificates to images"), tool: 0 },
      { id: "notary", text: L("এনআইডি, জন্মসনদ, চারিত্রিক সনদ ইত্যাদির ক্ষেত্রে আগে নোটারি করা স্ক্যান", "For NID, birth certificate, character certificate etc., a notarised scan first"), tool: 1 },
      { id: "mygov", text: L("mygov.bd অ্যাকাউন্ট ও মোবাইল নম্বর (এসএমএসে জানানো হয়)", "A mygov.bd account and mobile number (you're notified by SMS)") },
    ],
    tools: [
      { kind: "tool", slug: "pdf-to-image", title: L("পিডিএফ সনদ থেকে JPG", "PDF certificate to JPG"), why: L("mygov শুধু ছবি নেয় — প্রতিটি পাতা JPG করুন।", "MyGov takes images only — turn each page into a JPG.") },
      { kind: "tool", slug: "document-scanner", title: L("কাগজের সনদ স্ক্যান", "Scan paper certificates"), why: L("সোজা ও স্পষ্ট ছবি পান, যাতে সত্যায়নে সমস্যা না হয়।", "Get a straight, clear image so attestation goes smoothly.") },
      { kind: "tool", slug: "compress-image", title: L("বড় ছবি ছোট করুন", "Shrink large images"), why: L("ফোনের বড় ছবি আপলোড হতে দেরি হলে সাইজ কমান।", "If big phone photos upload slowly, reduce their size.") },
    ],
    steps: [
      L("mygov.bd-তে রেজিস্ট্রেশন করে সনদের ধরন অনুযায়ী আবেদন বাছুন।", "Register on mygov.bd and choose the option for your certificate type."),
      L("ফর্ম পূরণ করে সনদ JPEG/JPG/PNG হিসেবে আপলোড করুন এবং ফি দিন।", "Fill the form, upload the certificate as JPEG/JPG/PNG and pay."),
      L("অ্যাপোস্টিল ইস্যু হলে এসএমএস আসবে; মাইগভ অ্যাকাউন্ট থেকে ডাউনলোড করুন।", "You'll get an SMS when the apostille is issued; download it from MyGov."),
    ],
    fees: {
      rows: [{ item: L("শিক্ষা সনদ সত্যায়ন", "Education certificate attestation"), fee: L("প্রতি পৃষ্ঠা ২০০ টাকা, ৫ কর্মদিবস", "200 Tk per page, 5 working days") }],
      note: L("অনেক অন্য সনদ বিনামূল্যে। সূত্র: পররাষ্ট্র মন্ত্রণালয়ের সেবা প্রদান প্রতিশ্রুতি।", "Many other documents are free. Source: MOFA citizen charter."),
    },
    sources: [],
    keywords: ["attestation", "সত্যায়ন", "apostille"],
  },
  {
    slug: "teletalk-photo-signature",
    title: L("টেলিটক সরকারি চাকরির আবেদন কিট — ছবি ৩০০×৩০০, স্বাক্ষর ৩০০×৮০, এসএমএসে ফি, প্রবেশপত্র", "Teletalk Govt Job Application Kit — 300×300 photo, 300×80 signature, SMS fee, admit card"),
    h1: L("টেলিটকে সরকারি চাকরির আবেদন: যা লাগবে ও ছবি-স্বাক্ষর এক জায়গায়", "Applying for govt jobs via Teletalk: what you need, photo & signature in one place"),
    desc: L(
      "বেশিরভাগ সরকারি চাকরির আবেদন টেলিটকে: ছবি ৩০০×৩০০ (১০০ KB, রঙিন, JPG), স্বাক্ষর ৩০০×৮০ (৬০ KB), টেলিটক প্রি-পেইড থেকে ১৬২২২-এ দুই এসএমএসে ফি, Applicant's Copy ও প্রবেশপত্র — ধাপ ও সতর্কতাসহ, টুল এই পাতাতেই।",
      "Most govt jobs apply via Teletalk: photo 300×300 (100 KB, colour, JPG), signature 300×80 (60 KB), fee by two SMSs to 16222 from Teletalk prepaid, Applicant's Copy and admit card — steps and warnings, tools on this page.",
    ),
    session: L("সব *.teletalk.com.bd আবেদনের সাধারণ নিয়ম", "General rules for all *.teletalk.com.bd applications"),
    summary: L(
      "মন্ত্রণালয়, অধিদপ্তর, ডিসি অফিসসহ বেশিরভাগ নিয়োগের আবেদন টেলিটকের পোর্টালে হয়। প্রতিটি নিয়োগের নিজস্ব এসএমএস কোড ও ফি থাকে — তা সার্কুলার বা Applicant's Copy-তে লেখা থাকে। ছবি-স্বাক্ষরের নিয়ম সাধারণত একই, তাই এখনই বানিয়ে রাখুন।",
      "Most ministry, directorate and DC-office recruitment applies on Teletalk portals. Each round has its own SMS code and fee, printed in the circular or Applicant's Copy. The photo and signature rules are usually the same, so make them now.",
    ),
    portal: { url: "https://alljobs.teletalk.com.bd", label: "alljobs.teletalk.com.bd" },
    haveReady: [
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল, ১০০ KB-এর কম, .jpg — টুপি বা কালো চশমা নয়", "Colour photo 300×300 px, under 100 KB, .jpg — no hat or dark glasses"), note: L("ধর্মীয় পোশাক চলবে যদি মুখ না ঢাকে; সাদা-কালো/ঝাপসা ছবি বাতিল", "Religious headwear is fine if the face isn't covered; black-and-white or blurred photos are rejected"), tool: 0 },
      { id: "sig", text: L("সাদা কাগজে কালো কালির স্বাক্ষর ৩০০×৮০ পিক্সেল, সর্বোচ্চ ৬০ KB", "Black-ink signature on white paper, 300×80 px, max 60 KB"), tool: 0 },
      { id: "names", text: L("নিজের ও বাবা-মায়ের নাম ঠিক এসএসসি সনদের মতো; এসএসসি, এইচএসসি ও ডিগ্রির তথ্য", "Your and your parents' names exactly as on the SSC certificate; SSC, HSC and degree details") },
      { id: "teletalk", text: L("পর্যাপ্ত ব্যালান্সসহ টেলিটক প্রি-পেইড নম্বর (অন্য অপারেটরে হবে না)", "A Teletalk prepaid number with enough balance (other operators won't work)") },
      { id: "mobile", text: L("চালু মোবাইল নম্বর — পরীক্ষার সব খবর এসএমএসে আসে", "An active mobile number — all exam news comes by SMS") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("সার্কুলার পড়ুন — যোগ্যতা, তারিখ ও এসএমএস কোড সেখানে।", "Read the circular — eligibility, dates and the SMS code are there."),
      L("পোর্টালে Application Form পূরণ করে ছবি ও স্বাক্ষর আপলোড করুন, Submit করুন।", "Fill the Application Form on the portal, upload photo and signature, Submit."),
      L("User ID-সহ Applicant's Copy (Unpaid) প্রিন্ট বা সেভ করে প্রতিটি তথ্য মিলিয়ে নিন — ভুল থাকলে টাকা দেবেন না।", "Print or save the Applicant's Copy (Unpaid) with your User ID and check every detail — don't pay if anything is wrong."),
      L("নির্ধারিত সময়ে টেলিটক প্রি-পেইড থেকে ১৬২২২-এ পাঠান: <কোড> <User ID> → পিন আসবে → <কোড> YES <PIN>।", "Within the window, from Teletalk prepaid send to 16222: <CODE> <User ID> → you get a PIN → <CODE> YES <PIN>."),
      L("ফিরতি এসএমএসে User ID ও পাসওয়ার্ড — Paid Applicant's Copy ডাউনলোড করে রাখুন।", "The reply gives User ID and password — download and keep the Paid Applicant's Copy."),
      L("ঘোষণা এলে পোর্টালের Admit Card মেনু থেকে প্রবেশপত্র নিন।", "When announced, download the admit card from the portal's Admit Card menu."),
    ],
    warnings: [
      L("ফি জমা না দেওয়া পর্যন্ত আবেদন কোনোভাবেই গৃহীত হয় না।", "The application isn't accepted until the fee is paid."),
      L("টাকা দেওয়ার পর কোনো তথ্য সংশোধন বা নতুন ফর্ম পূরণের সুযোগ থাকে না।", "After paying you can't correct anything or fill a new form."),
      L("শেষ দিনের অপেক্ষা করবেন না — শেষ দিনে নেটওয়ার্কের চাপে আবেদন আটকে যেতে পারে।", "Don't wait for the last day — heavy traffic can block you."),
      L("হেল্পলাইন: টেলিটক থেকে ১২১ → ৮ → ১, অন্য অপারেটর থেকে ০১৫০০১২১১২১।", "Helpline: from Teletalk call 121 → 8 → 1; from other operators 01500121121."),
    ],
    sources: [
      { url: "http://police.teletalk.com.bd/si/validator.php", label: "Teletalk photo & signature validator (Police SI 2026 portal)", checkedOn: C, quote: "Photo must be 300 X 300 pixel (width X height) and file size not more than 100 KB . Signature must be 300 X 80 pixel (width X height) and file size not more than 60 KB . Colour Photo is a must ." },
      { url: "https://alljobs.teletalk.com.bd/faqs", label: "Teletalk Alljobs FAQ", checkedOn: C, quote: "অবশ্যই Teletalk Number হতে হবে।" },
    ],
    keywords: ["teletalk", "টেলিটক", "govt job", "সরকারি চাকরি", "alljobs", "16222"],
  },
  {
    slug: "police-photo-signature",
    title: L("পুলিশ নিয়োগ কিট — ক্যাডেট এসআই ২০২৬ (আবেদন ২৬ ডিসেম্বর পর্যন্ত), যোগ্যতা, ফি, ছবি-স্বাক্ষর", "Police Recruitment Kit — Cadet SI 2026 (apply by 26 Dec), eligibility, fees, photo & signature"),
    h1: L("বাংলাদেশ পুলিশ নিয়োগ: ক্যাডেট এসআই ২০২৬ — সব এক জায়গায়", "Bangladesh Police recruitment: Cadet SI 2026 — everything in one place"),
    desc: L(
      "পুলিশের ক্যাডেট সাব-ইন্সপেক্টর (নিরস্ত্র) ২০২৬: আবেদন ৬–২৬ ডিসেম্বর, বয়স ১৯–২৭, স্নাতক, অবিবাহিত, উচ্চতা, ফি ৯৮ টাকা (SIP কোডে), ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০, শারীরিক পরীক্ষার কাগজ — টুল এই পাতাতেই।",
      "Police Cadet Sub-Inspector (Unarmed) 2026: apply 6–26 Dec, age 19–27, graduate, unmarried, height rules, Tk 98 fee (code SIP), photo 300×300 and signature 300×80, documents for the physical test — tools on this page.",
    ),
    session: L("ক্যাডেট এসআই (নিরস্ত্র) ২০২৬", "Cadet SI (Unarmed) 2026"),
    window: { opens: "2026-12-06", closes: "2026-12-26" },
    summary: L(
      "police.teletalk.com.bd-তে আবেদন, ফি টেলিটক প্রি-পেইডে ৭২ ঘণ্টার মধ্যে। প্রাথমিক বাছাইয়ে টিকলে শারীরিক পরীক্ষা, তারপর দ্বিতীয় ফর্ম ও ২২৩ টাকা। সর্বশেষ কনস্টেবল (TRC) আবেদন ৩০ অক্টোবর ২০২৬-এ শেষ হয়েছে।",
      "Apply on police.teletalk.com.bd, pay by Teletalk prepaid within 72 hours. If shortlisted, the physical test follows, then a second form and Tk 223. The latest constable (TRC) round closed on 30 Oct 2026.",
    ),
    portal: { url: "http://police.teletalk.com.bd", label: "police.teletalk.com.bd" },
    dates: [
      { label: L("অনলাইন আবেদন", "Online application"), value: L("৬ ডিসেম্বর ১০:০০ – ২৬ ডিসেম্বর ২০২৬ ২৩:৫৯", "6 Dec 10:00 – 26 Dec 2026 23:59") },
      { label: L("ফি জমা", "Fee"), value: L("ফর্ম জমার ৭২ ঘণ্টার মধ্যে", "Within 72 hours of submitting") },
    ],
    eligibility: [
      L("১ সেপ্টেম্বর ২০২৬-এ বয়স ১৯–২৭ (মুক্তিযোদ্ধা/শহীদ মুক্তিযোদ্ধা/বীরাঙ্গনার সন্তান ৩২ পর্যন্ত)।", "Age 19–27 on 1 Sep 2026 (up to 32 for children of freedom fighters, martyrs or Birangona)."),
      L("স্বীকৃত বিশ্ববিদ্যালয় থেকে স্নাতক বা সমমান এবং কম্পিউটারে দক্ষতা।", "A bachelor's or equivalent from a recognised university, plus computer skills."),
      L("অবিবাহিত (তালাকপ্রাপ্ত গ্রহণযোগ্য নয়); উচ্চতা ছেলে ৫'৬\", মেয়ে ৫'৪\"; দৃষ্টি ৬/৬।", "Unmarried (divorced not accepted); height male 5'6\", female 5'4\"; eyesight 6/6."),
    ],
    haveReady: [
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল (১০০ KB-এর মধ্যে, .jpg)", "Colour photo 300×300 px (within 100 KB, .jpg)"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল (৬০ KB-এর মধ্যে)", "Signature 300×80 px (within 60 KB)"), tool: 0 },
      { id: "teletalk", text: L("কমপক্ষে ৯৮ টাকা ব্যালান্সসহ টেলিটক প্রি-পেইড নম্বর", "A Teletalk prepaid number with at least Tk 98") },
      { id: "computer", text: L("কমপক্ষে ৩ সপ্তাহের কম্পিউটার প্রশিক্ষণের সনদ (শারীরিক পরীক্ষার দিন লাগবে)", "A certificate of at least 3 weeks' computer training (needed at the physical test)") },
      { id: "docs", text: L("শারীরিক পরীক্ষার দিন: সব সনদ, চারিত্রিক সনদ, নাগরিকত্ব সনদ, এনআইডি, সত্যায়িত ৩ কপি রঙিন ছবি", "At the physical test: all certificates, character and citizenship certificates, NID, 3 attested colour photos"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "passport-photo-print", title: L("৩ কপি পাসপোর্ট সাইজ ছবি প্রিন্ট", "Print 3 passport-size photos"), why: L("এক পাতায় সাজিয়ে প্রিন্ট করুন — শারীরিক পরীক্ষায় সত্যায়িত রঙিন ছবি লাগে।", "Arrange them on one sheet to print — attested colour photos are needed at the physical test.") },
    ],
    steps: [
      L("police.teletalk.com.bd-তে “Cadet Sub-Inspector of Police [Unarmed]” বেছে ফর্ম পূরণ করুন, ছবি ও স্বাক্ষর আপলোড করুন।", "On police.teletalk.com.bd choose “Cadet Sub-Inspector of Police [Unarmed]”, fill the form, upload photo and signature."),
      L("Submit করে USER ID নিন ও ফর্মের কপি রাখুন।", "Submit, note the USER ID and keep a copy of the form."),
      L("৭২ ঘণ্টার মধ্যে টেলিটক প্রি-পেইড থেকে ১৬২২২-এ SIP <USER ID>, তারপর SIP YES <PIN> পাঠান।", "Within 72 hours, from Teletalk prepaid send SIP <USER ID> to 16222, then SIP YES <PIN>."),
      L("প্রাথমিক বাছাইয়ে টিকলে এসএমএস আসবে — শারীরিক পরীক্ষার প্রবেশপত্র ২ কপি প্রিন্ট করুন।", "If shortlisted you'll get an SMS — print 2 copies of the physical-test admit card."),
      L("শারীরিক পরীক্ষায় পাস করলে দ্বিতীয় ফর্ম পূরণ করে ২২৩ টাকা দিন ও লিখিত পরীক্ষার প্রবেশপত্র নিন।", "If you pass the physical test, fill the second form, pay Tk 223 and get the written-test admit card."),
    ],
    warnings: [
      L("ফর্মে দেওয়া তথ্য পরের সব ধাপে ব্যবহার হয় — জমার আগে শতভাগ নিশ্চিত হোন।", "Every detail is used at all later stages — be 100% sure before submitting."),
      L("চাকরির জন্য টাকা লেনদেন করলে আইনি ব্যবস্থা; মিথ্যা তথ্যে যেকোনো পর্যায়ে বাতিল।", "Any money transaction for the job means legal action; false information cancels you at any stage."),
      L("পরীক্ষায় অংশ নিতে কোনো ভাতা দেওয়া হয় না।", "No allowance is paid for attending tests."),
    ],
    fees: {
      rows: [
        { item: L("আবেদন (প্রথম ধাপ)", "Application (stage 1)"), fee: L("৯৮ টাকা, অফেরতযোগ্য", "Tk 98, non-refundable") },
        { item: L("শারীরিক পরীক্ষায় পাসের পর", "After passing the physical test"), fee: L("২২৩ টাকা", "Tk 223") },
      ],
      note: L("দুটোই টেলিটক প্রি-পেইড থেকে ১৬২২২-এ, SIP কোডে, ৭২ ঘণ্টার মধ্যে।", "Both from Teletalk prepaid to 16222 with code SIP, within 72 hours."),
    },
    sources: [
      { url: "https://www.police.gov.bd/storage/upload/announcement/fAoL5WHbrF6mScJ71H4H1uNu.pdf", label: "Bangladesh Police Cadet SI (Unarmed) 2026 circular (3 Dec 2026)", checkedOn: C, quote: "অনলাইনে আবেদনের সময়সীমা ০৬ ডিসেম্বর ২০২৬ খ্রিস্টাব্দ ১০.০০ ঘটিকা হতে ২৬ ডিসেম্বর ২০২৬ খ্রিস্টাব্দ ২৩.৫৯ ঘটিকা পর্যন্ত বহাল থাকবে;" },
      { url: "https://www.police.gov.bd/en/recruitment_information", label: "Bangladesh Police recruitment information", checkedOn: C },
    ],
    keywords: ["police si", "পুলিশ এসআই", "cadet si", "police recruitment", "পুলিশ নিয়োগ", "trc", "কনস্টেবল"],
  },
  {
    slug: "army-sainik-photo",
    title: L("সেনাবাহিনী সৈনিক নিয়োগ ২০২৭ কিট — আবেদন ৩১ জানুয়ারি পর্যন্ত, যোগ্যতা, এসএমএস নিয়ম, ছবি", "Army Soldier Recruitment 2027 Kit — apply by 31 Jan, eligibility, SMS steps, photo"),
    h1: L("সেনাবাহিনীতে সৈনিক পদে ভর্তি ২০২৭: আবেদনের আগে যা লাগবে", "Bangladesh Army soldier recruitment 2027: what you need before applying"),
    desc: L(
      "সেনাবাহিনী সৈনিক নিয়োগ ২০২৭: আবেদন ১ ডিসেম্বর ২০২৬ – ৩১ জানুয়ারি ২০২৭, এসএসসি জিপিএ ৩.০০, বয়স ১৭–২২ (১২ মার্চ ২০২৮-এ), উচ্চতা, ফি ৩০০ টাকা টেলিটকে, ছবি ৩০০×৩০০ ১০০ KB, ভর্তির দিনের কাগজের তালিকা — টুল এই পাতাতেই।",
      "Army soldier recruitment 2027: apply 1 Dec 2026 – 31 Jan 2027, SSC GPA 3.00, age 17–22 (on 12 Mar 2028), height rules, Tk 300 via Teletalk, photo 300×300 100 KB, documents for the selection day — tools on this page.",
    ),
    session: L("সৈনিক পদে ভর্তি ২০২৭ (পুরুষ ও মহিলা)", "Soldier intake 2027 (men and women)"),
    window: { opens: "2026-12-01", closes: "2027-01-31" },
    summary: L(
      "সব জেলার পুরুষ ও মহিলা প্রার্থী সাধারণ (GD) ও টেকনিক্যাল (TT) ট্রেডে আবেদন করতে পারবেন। প্রথমে টেলিটক প্রি-পেইড থেকে ১৬২২২-এ দুটি এসএমএস (৩০০ টাকা কাটবে), তারপর sainik.teletalk.com.bd-তে অনলাইন ফর্ম ও ছবি আপলোড। পরীক্ষার স্থান ও তারিখ পরীক্ষার ৭২ ঘণ্টা আগে এসএমএসে জানানো হবে।",
      "Men and women from every district can apply for General (GD) and Technical (TT) trades. First two SMS from a Teletalk prepaid SIM to 16222 (Tk 300 is deducted), then the online form and photo on sainik.teletalk.com.bd. The test place and date arrive by SMS 72 hours before.",
    ),
    portal: { url: "http://sainik.teletalk.com.bd/", label: "sainik.teletalk.com.bd" },
    dates: [
      { label: L("এসএমএস ও অনলাইন আবেদন", "SMS & online application"), value: L("১ ডিসেম্বর ২০২৬ – ৩১ জানুয়ারি ২০২৭", "1 Dec 2026 – 31 Jan 2027") },
      { label: L("প্রবেশপত্র প্রিন্ট", "Admit card print"), value: L("আবেদনের ৭ দিনের মধ্যে", "Within 7 days of applying") },
      { label: L("পরীক্ষার স্থান ও তারিখ", "Test place & date"), value: L("পরীক্ষার ৭২ ঘণ্টা আগে এসএমএসে", "By SMS 72 hours before") },
    ],
    eligibility: [
      L("সাধারণ (GD): এসএসসি/সমমান (মাদ্রাসা/কারিগরি/উন্মুক্ত) ন্যূনতম জিপিএ ৩.০০।", "General (GD): SSC/equivalent (madrasa/technical/open) with at least GPA 3.00."),
      L("টেকনিক্যাল (TT): সংশ্লিষ্ট বিষয়ে এসএসসি ভোকেশনাল জিপিএ ৩.০০, অথবা এসএসসি জিপিএ ৩.০০ + কারিগরি বোর্ড অনুমোদিত ৩ মাসের ট্রেড কোর্স।", "Technical (TT): SSC vocational in the trade with GPA 3.00, or SSC GPA 3.00 plus a 3-month board-approved trade course."),
      L("বয়স ১২ মার্চ ২০২৮ তারিখে: GD ১৭–২২, TT ১৭–২৩ বছর — এফিডেভিট গ্রহণযোগ্য নয়।", "Age on 12 Mar 2028: GD 17–22, TT 17–23 — affidavits are not accepted."),
      L("অবিবাহিত; সাঁতার জানা আবশ্যক (ন্যূনতম ৩৫ মিটার); চোখ ৬/৬।", "Unmarried; must swim at least 35 m; eyesight 6/6."),
      L("উচ্চতা: পুরুষ ৫'৫\" (ক্ষুদ্র নৃ-গোষ্ঠী ৫'৪\"), মহিলা ৫'১\" (৫'০\")। ওজন: পুরুষ ৪৯.৯০ কেজি, মহিলা ৪৭ কেজি। বুক: পুরুষ ৩০/৩২\", মহিলা ২৮/৩০\"।", "Height: men 5'5\" (small ethnic groups 5'4\"), women 5'1\" (5'0\"). Weight: men 49.90 kg, women 47 kg. Chest: men 30/32\", women 28/30\"."),
    ],
    haveReady: [
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল, সর্বোচ্চ ১০০ KB (অনলাইন ফর্মের জন্য)", "Colour photo 300×300 px, max 100 KB (for the online form)"), tool: 0 },
      { id: "teletalk", text: L("৩০০ টাকার বেশি ব্যালান্সসহ টেলিটক প্রি-পেইড সিম", "A Teletalk prepaid SIM with more than Tk 300 balance") },
      { id: "ssc", text: L("এসএসসির বোর্ড, রোল, পাসের সাল, রেজিস্ট্রেশন নম্বর ও নিজ জেলার কোড (প্রথম এসএমএসে লাগে)", "SSC board, roll, pass year, registration number and your district code (needed in the first SMS)") },
      { id: "age", text: L("১২ মার্চ ২০২৮ তারিখে বয়স ১৭–২২ (TT ২৩) কিনা যাচাই", "Check your age is 17–22 (TT 23) on 12 Mar 2028"), tool: 1 },
      { id: "prints", text: L("নীল/আকাশী ব্যাকগ্রাউন্ডে পাসপোর্ট সাইজ (৫×৪ সেমি) ৬ কপি ও স্ট্যাম্প সাইজ (২.৫×২ সেমি) ২ কপি সত্যায়িত ছবি, হালকা রঙের পোশাকে", "6 passport-size (5×4 cm) and 2 stamp-size (2.5×2 cm) attested photos on a blue/sky-blue background, in light-coloured clothes"), tool: 2 },
      { id: "docs", text: L("মূল সনদ/মার্কশিট, প্রশংসাপত্র ও এসএসসি প্রবেশপত্র, অভিভাবকের সম্মতিপত্র (চেয়ারম্যান সত্যায়িত), নাগরিকত্ব ও চারিত্রিক সনদ", "Original certificates/mark sheets, testimonial and SSC admit card, guardian's consent letter (attested by the chairman), citizenship and character certificates"), tool: 3 },
      { id: "nid", text: L("নিজের জন্মনিবন্ধন ও এনআইডি (থাকলে), বাবা-মায়ের এনআইডির সত্যায়িত ফটোকপি", "Your birth certificate and NID (if any), attested copies of parents' NIDs"), tool: 4 },
      { id: "kit", text: L("সাঁতারের পোশাক এবং লিখিত পরীক্ষার কলম, জ্যামিতি বক্স, পেন্সিল, স্কেল ও ক্লিপবোর্ড", "Swimming clothes, and pens, geometry box, pencil, ruler and clipboard for the written test") },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "age-calculator", title: L("১২ মার্চ ২০২৮-এ আপনার বয়স কত?", "Your age on 12 Mar 2028"), why: L("জন্মতারিখ দিন আর হিসাবের তারিখে ২০২৮-০৩-১২ বসান — ১৭ বছরের কম বা ২২ (TT ২৩) বছরের বেশি হলে আবেদন করা যাবে না।", "Enter your date of birth and set the reference date to 2028-03-12 — under 17 or over 22 (TT 23) can't apply.") },
      { kind: "tool", slug: "passport-photo-print", title: L("পাসপোর্ট সাইজ ছবি এক পাতায় প্রিন্ট", "Print passport-size photos on one sheet"), why: L("৫×৪ সেমি মাপের ৬ কপি এক পাতায় সাজিয়ে প্রিন্ট করুন। ছবি নীল/আকাশী ব্যাকগ্রাউন্ডে তোলা হতে হবে।", "Arrange 6 copies at 5×4 cm on one sheet to print. The photo must be taken on a blue/sky-blue background.") },
      { kind: "tool", slug: "document-scanner", title: L("সনদ ও কাগজ স্ক্যান করে রাখুন", "Scan your certificates"), why: L("সত্যায়নের জন্য ফটোকপি নিতে পরিষ্কার পিডিএফ বানান — দোকানে গিয়ে প্রিন্ট সহজ।", "Make a clean PDF for photocopies to attest — easy to print at a shop.") },
      { kind: "tool", slug: "nid-card-print", title: L("বাবা-মায়ের এনআইডি এক পাতায় প্রিন্ট", "Print parents' NIDs on one page"), why: L("সামনে-পেছনে আসল মাপে A4-এ, সত্যায়িত ফটোকপির জন্য।", "Front and back at actual size on A4, for attested copies.") },
    ],
    steps: [
      L("টেলিটক প্রি-পেইড থেকে ১৬২২২-এ পাঠান: SAINIK <এসএসসি বোর্ডের প্রথম ৩ অক্ষর> <রোল> <পাসের সাল> <রেজিস্ট্রেশন নম্বর> <জেলা কোড> (যেমন SAINIK DHA 236098 2018 2022123456 40)। মহিলারা SAINIK-এর বদলে FSAINIK লিখবেন।", "From Teletalk prepaid send to 16222: SAINIK <first 3 letters of SSC board> <roll> <pass year> <registration no> <district code> (e.g. SAINIK DHA 236098 2018 2022123456 40). Women type FSAINIK instead of SAINIK."),
      L("টেকনিক্যাল ট্রেডে শেষে যোগ করুন: TT <ট্রেড কোড> <পরীক্ষা কেন্দ্রের কোড>। বিএনসিসি, সেনাসন্তান ও TTTI প্রার্থীদের আলাদা কোড সার্কুলারে আছে।", "For a technical trade add at the end: TT <trade code> <exam centre code>. BNCC, army-children and TTTI applicants have their own codes in the circular."),
      L("ফিরতি এসএমএসে পিন আসবে — পাঠান: SAINIK YES <PIN> <যোগাযোগের মোবাইল নম্বর>। এ সময় ৩০০ টাকা কাটবে, তারপর USER ID ও পাসওয়ার্ড আসবে।", "You'll get a PIN — send: SAINIK YES <PIN> <contact mobile>. Tk 300 is deducted now, then you get a USER ID and password."),
      L("sainik.teletalk.com.bd-তে লগইন করে অনলাইন ফর্ম পূরণ করুন ও ৩০০×৩০০ ছবি আপলোড করুন।", "Log in at sainik.teletalk.com.bd, fill the online form and upload the 300×300 photo."),
      L("আবেদনের ৭ দিনের মধ্যে প্রবেশপত্র প্রিন্ট করুন — পরে আর করা যাবে না, আর প্রবেশপত্র ছাড়া পরীক্ষা দেওয়া যাবে না।", "Print the admit card within 7 days — it can't be printed later, and there's no test without it."),
      L("পরীক্ষার ৭২ ঘণ্টা আগে এসএমএসে স্থান ও তারিখ আসবে; স্বাস্থ্য ও শারীরিক পরীক্ষা, লিখিত পরীক্ষা (বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান ও বুদ্ধিমত্তা) ও সাক্ষাৎকার হবে।", "The place and date arrive by SMS 72 hours before; there's a health and physical test, a written test (Bangla, English, Maths, GK & intelligence) and an interview."),
    ],
    warnings: [
      L("সেনাবাহিনীতে টাকার বিনিময়ে ভর্তির কোনো সুযোগ নেই — টাকা দিয়ে বা প্রতারণা করে ভর্তি হলে চাকরির যেকোনো পর্যায়ে বহিষ্কার।", "There is no way into the army for money — anyone who gets in by paying or cheating is dismissed at any stage."),
      L("যেকোনো সুপারিশ প্রার্থীর অযোগ্যতা হিসেবে ধরা হয়।", "Any recommendation counts as disqualification."),
      L("প্রবেশপত্রে পরীক্ষার স্থান ও তারিখ থাকে না — শুধু টেলিটকের এসএমএস বিশ্বাস করুন।", "The admit card doesn't show the test place or date — trust only Teletalk's SMS."),
      L("বয়স প্রমাণে এফিডেভিট চলবে না; বৈবাহিক অবস্থা নিয়ে ভুল তথ্যে আইনি ব্যবস্থা।", "Affidavits are not accepted for age; false marital information means legal action."),
    ],
    fees: {
      rows: [{ item: L("পরীক্ষার ফি ২০০ + অনলাইন রেজিস্ট্রেশন ১০০", "Exam fee 200 + online registration 100"), fee: L("মোট ৩০০ টাকা", "Tk 300 in total") }],
      note: L("দ্বিতীয় এসএমএস পাঠানোর সময় টেলিটক প্রি-পেইড ব্যালান্স থেকে কাটা হয় — তাই ৩০০ টাকার বেশি ব্যালান্স রাখুন।", "Deducted from the Teletalk prepaid balance when you send the second SMS — keep more than Tk 300."),
    },
    sources: [
      { url: "https://www.army.mil.bd/UserFile/LatestJobCirculation/job-circular-for-soldier-recuritment.pdf", label: "Bangladesh Army soldier recruitment circular 2027 (army.mil.bd)", checkedOn: "2026-12-11", quote: "এসএমএস ও অনলাইন এর মাধ্যমে আবেদন শুরুর তারিখ ০১ ডিসেম্বর ২০২৬ এবং শেষ তারিখ ৩১ জানুয়ারি ২০২৭" },
      { url: "https://www.army.mil.bd/Job-Circulation-Details/job-circular-for-soldier-recuritment-137", label: "army.mil.bd — Job Circular for Soldier Recruitment (25 Nov 2026)", checkedOn: "2026-12-11", quote: "বয়স। ১২ মার্চ ২০২৮ তারিখে ১৭ বছর এর কম এবং ২২ বছরের বেশি হবে না (এফিডেভিট গ্রহণযোগ্য নয়)।" },
      { url: "http://sainik.teletalk.com.bd/", label: "Teletalk — Bangladesh Army Sainik Recruitment 2027 portal", checkedOn: "2026-12-11" },
    ],
    faq: [
      {
        q: L("সেনাবাহিনীর সৈনিক পদে আবেদনের শেষ তারিখ কবে?", "When is the last date to apply for army soldier?"),
        a: L("৩১ জানুয়ারি ২০২৭। আবেদন শুরু হয়েছে ১ ডিসেম্বর ২০২৬ থেকে, এসএমএস ও অনলাইনে।", "31 January 2027. Applications opened on 1 December 2026, by SMS and online."),
      },
      {
        q: L("সেনাবাহিনী সৈনিক আবেদনের ছবির সাইজ কত?", "What photo size does the army soldier application need?"),
        a: L("রঙিন ৩০০×৩০০ পিক্সেল, ফাইল সাইজ সর্বোচ্চ ১০০ KB। এই পাতার টুলে ঠিক মাপে তৈরি করুন।", "Colour, 300×300 pixels, at most 100 KB. Make it at the right size with the tool on this page."),
      },
      {
        q: L("আবেদন ফি কত, কীভাবে দেব?", "What's the fee and how do I pay?"),
        a: L("মোট ৩০০ টাকা (পরীক্ষা ২০০ + রেজিস্ট্রেশন ১০০)। দ্বিতীয় এসএমএস পাঠানোর সময় টেলিটক প্রি-পেইড ব্যালান্স থেকে কাটা হয়।", "Tk 300 in total (exam 200 + registration 100), deducted from the Teletalk prepaid balance when you send the second SMS."),
      },
      {
        q: L("ইউজার আইডি/পাসওয়ার্ড হারালে কী করব?", "What if I lose my user ID or password?"),
        a: L("টেলিটক থেকে ৬৫৯৬-এ পাঠান: SAINIK HELP <বোর্ড> <রোল> <সাল> <রেজিস্ট্রেশন> <জেলা কোড>, অথবা SAINIK HELP PIN <পিন> — চার্জ লাগে না। জরুরি প্রয়োজনে যেকোনো নম্বর থেকে ০১৫০০১২১১২১।", "From Teletalk send to 6596: SAINIK HELP <board> <roll> <year> <registration> <district code>, or SAINIK HELP PIN <pin> — free. For urgent help call 01500121121 from any operator."),
      },
    ],
    keywords: ["army job circular 2026", "সেনাবাহিনী নিয়োগ ২০২৬", "সৈনিক নিয়োগ", "army sainik", "army circular", "sainik teletalk", "সেনাবাহিনী সার্কুলার"],
  },
  {
    slug: "bangladesh-bank-photo-signature",
    title: L("বাংলাদেশ ব্যাংক এডি নিয়োগ ২০২৬ কিট — আবেদন ২৭ ডিসেম্বর পর্যন্ত, বাংলা কিউআরে ফি, সাদা ব্যাকগ্রাউন্ডের ছবি", "Bangladesh Bank AD Recruitment 2026 Kit — apply by 27 Dec, Bangla QR fee, white-background photo"),
    h1: L("বাংলাদেশ ব্যাংক সহকারী পরিচালক নিয়োগ ২০২৬: সব এক জায়গায়", "Bangladesh Bank Assistant Director 2026: everything in one place"),
    desc: L(
      "বাংলাদেশ ব্যাংক সহকারী পরিচালক (১৫০ পদ): আবেদন ৩০ নভেম্বর – ২৭ ডিসেম্বর, বয়স ২১–৩২, ফি ২০০ টাকা বাংলা কিউআরে, Verify Payment বাধ্যতামূলক, ছবি ও স্বাক্ষর সাদা ব্যাকগ্রাউন্ডে — টুল এই পাতাতেই।",
      "Bangladesh Bank Assistant Director (150 posts): apply 30 Nov – 27 Dec, age 21–32, Tk 200 by Bangla QR, Verify Payment is mandatory, photo and signature on white — tools on this page.",
    ),
    session: L("সহকারী পরিচালক (সাধারণ) ২০২৬, বিজ্ঞপ্তি ৯০/২০২৬", "Assistant Director (general) 2026, circular 90/2026"),
    window: { opens: "2026-11-30", closes: "2026-12-27" },
    summary: L(
      "এখানে টেলিটক নয় — ফি দিতে হয় ব্যাংক বা মোবাইল ওয়ালেটের অ্যাপে বাংলা কিউআর স্ক্যান করে, তারপর ওয়েবসাইটে “Verify Payment” চাপতে হয়। ছবি ও স্বাক্ষর দুটোর ব্যাকগ্রাউন্ডই সাদা হতে হবে।",
      "Not Teletalk here — you pay by scanning a Bangla QR in a bank or mobile-wallet app, then click “Verify Payment” on the website. Both the photo and signature must have a white background.",
    ),
    portal: { url: "https://erecruitment.bb.org.bd/", label: "erecruitment.bb.org.bd" },
    dates: [
      { label: L("আবেদন", "Application"), value: L("৩০ নভেম্বর – ২৭ ডিসেম্বর ২০২৬", "30 Nov – 27 Dec 2026") },
      { label: L("ফি ও Payment Verification", "Fee & payment verification"), value: L("৩০ ডিসেম্বর ২০২৬, রাত ১১:৫৯", "30 Dec 2026, 11:59 PM") },
    ],
    eligibility: [
      L("১ নভেম্বর ২০২৬-এ বয়স ২১–৩২।", "Age 21–32 on 1 Nov 2026."),
      L("এইচএসসির পর ৪ বছরের স্নাতক, অথবা স্নাতক + স্নাতকোত্তর মিলে কমপক্ষে ৪ বছর।", "A 4-year bachelor's after HSC, or bachelor's + master's totalling at least 4 years."),
      L("এসএসসি থেকে কমপক্ষে দুটি প্রথম বিভাগ/শ্রেণি; কোনো স্তরে তৃতীয় বিভাগ নয়।", "At least two first divisions/classes from SSC up; no third division at any stage."),
    ],
    haveReady: [
      { id: "photo", text: L("সদ্য তোলা ফর্মাল রঙিন ছবি, সাদা ব্যাকগ্রাউন্ড — সর্বোচ্চ ৮০ KB, পছন্দের মাপ ৬০০×৬০০", "Recent formal colour photo on white — max 80 KB, preferred 600×600"), tool: 0 },
      { id: "sig", text: L("সাদা ব্যাকগ্রাউন্ডে স্বাক্ষর", "Signature on a white background"), tool: 0 },
      { id: "cv", text: L("আগের বিবি ই-রিক্রুটমেন্ট সিভি আইডি ও পাসওয়ার্ড (না থাকলে নতুন সিভি)", "Your BB eRecruitment CV ID and password if you have one (or create a new CV)") },
      { id: "dates", text: L("প্রতিটি পরীক্ষার ফল প্রকাশের তারিখ (ফর্মে লাগে); নাম ঠিক এসএসসি সনদের মতো", "Result publication date of each exam (asked on the form); names exactly as on the SSC certificate") },
      { id: "qr", text: L("বাংলা কিউআর সমর্থিত ব্যাংক বা মোবাইল ওয়ালেট অ্যাপ", "A bank or mobile-wallet app that supports Bangla QR") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("erecruitment.bb.org.bd-তে সার্কুলার পড়ে “Apply Online” চাপুন; সিভি আইডি দিয়ে ঢুকুন বা নতুন সিভি করুন।", "Read the circular on erecruitment.bb.org.bd and click “Apply Online”; log in with your CV ID or create a new CV."),
      L("তথ্য পূরণ করে সাদা ব্যাকগ্রাউন্ডের ছবি ও স্বাক্ষর আপলোড করুন, Submit করুন।", "Fill in details, upload the white-background photo and signature, Submit."),
      L("Payment Page-এর বাংলা কিউআর ব্যাংক/ওয়ালেট অ্যাপে স্ক্যান করে ২০০ টাকা দিন।", "Scan the Bangla QR on the Payment Page with a bank/wallet app and pay Tk 200."),
      L("এসএমএস এলে ওয়েবসাইটে “Verify Payment” চাপুন এবং Tracking Page সেভ বা প্রিন্ট করুন।", "After the SMS, click “Verify Payment” on the site and save or print the Tracking Page."),
    ],
    warnings: [
      L("Payment Verification না করলে আবেদন বাতিল হবে, টাকা ফেরত পাবেন না।", "Without Payment Verification the application is cancelled, with no refund."),
      L("তথ্যে ভুল বা অসামঞ্জস্য পরে সংশোধন করা যায় না।", "Wrong or inconsistent data can't be corrected later."),
      L("প্রবেশপত্র ঘোষিত সময়ের মধ্যেই ডাউনলোড করুন — পরে সুযোগ নেই।", "Download the admit card within the announced window — there's no chance afterwards."),
    ],
    fees: {
      rows: [{ item: L("আবেদন ফি", "Application fee"), fee: L("২০০ টাকা, বাংলা কিউআরে, অফেরতযোগ্য", "Tk 200 by Bangla QR, non-refundable") }],
      note: L("বাংলাদেশ ব্যাংক বিজ্ঞপ্তি ৯০/২০২৬ (২৬ নভেম্বর ২০২৬)।", "Bangladesh Bank circular 90/2026 (26 November 2026)."),
    },
    sources: [
      { url: "https://erecruitment.bb.org.bd/career/20261129_bb_90.pdf", label: "Bangladesh Bank circular 90/2026 (Assistant Director)", checkedOn: C, quote: "আবেদন ফি: অফেরতযোগ্য টাঃ ২০০/- আবেদনের সময় Bangla QR এর মাধ্যমে প্রদান করতে হবে। ফি প্রদান ও Payment Verification এর শেষ তারিখ ও সময় : ৩০/১২/২০২৬ তারিখ, রাত ১১.৫৯ টা।" },
      { url: "https://erecruitment.bb.org.bd/onlineapp/apppaybanglaqr.pdf", label: "Bangladesh Bank Bangla QR payment guide", checkedOn: C, quote: "After successful payment, the applicant should verify the payment and collect/print the tracking page." },
    ],
    keywords: ["bangladesh bank ad", "বাংলাদেশ ব্যাংক নিয়োগ", "assistant director", "সহকারী পরিচালক", "bangla qr"],
  },
  {
    slug: "ntrca-photo-signature",
    title: L("এনটিআরসিএ আবেদন কিট — ছবি সাদা ব্যাকগ্রাউন্ডে ৩০০×৩০০, ফি ৩৫০, এসএমএস ও সতর্কতা", "NTRCA Application Kit — 300×300 white-background photo, Tk 350 fee, SMS steps and warnings"),
    h1: L("এনটিআরসিএ নিবন্ধন ও নিয়োগ আবেদন: যা লাগবে ও ছবি-স্বাক্ষর", "NTRCA registration & recruitment: what you need, photo & signature"),
    desc: L(
      "এনটিআরসিএ (শিক্ষক নিবন্ধন ও নিয়োগ) আবেদন: ছবি ৩০০×৩০০ সাদা ব্যাকগ্রাউন্ডে (আপলোডের পর বদলানো যায় না), স্বাক্ষর ৩০০×৮০, ফি ৩৫০ টাকা টেলিটকে, নাম এসএসসি সনদের মতো — সর্বশেষ সার্কুলার অনুযায়ী, টুল এই পাতাতেই।",
      "NTRCA (teacher registration & recruitment) applications: photo 300×300 on white (can't be changed after upload), signature 300×80, Tk 350 by Teletalk, names as on the SSC certificate — per the latest circulars, tools on this page.",
    ),
    session: L("সর্বশেষ: ৮ম এনটিআরসিএ নিয়োগ পরীক্ষা ২০২৬ (প্রতিষ্ঠান প্রধান/সহকারী প্রধান)", "Latest: 8th NTRCA Recruitment Exam 2026 (Head/Assistant Head)"),
    window: { opens: "2026-03-28", closes: "2026-04-04" },
    summary: L(
      "এই মুহূর্তে এনটিআরসিএর কোনো আবেদন চলছে না। সর্বশেষ নিবন্ধন পরীক্ষা ১৮তম (২০২৩)। পরের সার্কুলার এলে নিয়ম সাধারণত একই থাকে — ছবি সাদা ব্যাকগ্রাউন্ডে এখনই বানিয়ে রাখুন, কারণ একবার আপলোড করলে আর বদলানো যায় না।",
      "No NTRCA application is open right now. The latest registration exam was the 18th (2023). Rules usually stay the same — make your white-background photo now, because it can't be changed once uploaded.",
    ),
    portal: { url: "http://ngi.teletalk.com.bd", label: "ngi.teletalk.com.bd" },
    haveReady: [
      { id: "photo", text: L("সদ্য তোলা স্পষ্ট রঙিন ছবি ৩০০×৩০০, সাদা ব্যাকগ্রাউন্ড (১০০ KB-এর মধ্যে, .jpg)", "Recent clear colour photo 300×300 on white (within 100 KB, .jpg)"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ (৬০ KB-এর মধ্যে)", "Signature 300×80 (within 60 KB)"), tool: 0 },
      { id: "names", text: L("নিজের ও বাবা-মায়ের নাম ঠিক এসএসসি/সমমান সনদের মতো", "Your and your parents' names exactly as on the SSC/equivalent certificate") },
      { id: "teletalk", text: L("৩৫০ টাকা ব্যালান্সসহ টেলিটক প্রি-পেইড নম্বর; চালু মোবাইল নম্বর (পরে বদলানো যায় না)", "A Teletalk prepaid number with Tk 350; an active mobile number (can't be changed later)") },
    ],
    tools: [{ kind: "preset" }],
    steps: [
      L("ntrca.gov.bd-তে সার্কুলার পড়ে যোগ্য পদ/বিষয় বাছুন; ngi.teletalk.com.bd-তে ফর্ম খুলুন।", "Read the circular on ntrca.gov.bd and choose your post/subject; open the form on ngi.teletalk.com.bd."),
      L("ফর্ম পূরণ করে ছবি ও স্বাক্ষর আপলোড করুন, প্রিভিউ দেখে Submit করুন।", "Fill the form, upload photo and signature, check the preview and Submit."),
      L("User ID-সহ Applicant's Copy রাখুন; নির্ধারিত সময়ে টেলিটক থেকে ১৬২২২-এ দুই এসএমএসে ৩৫০ টাকা দিন।", "Keep the Applicant's Copy with the User ID; pay Tk 350 by two SMSs to 16222 from Teletalk in time."),
      L("ঘোষণা এলে প্রবেশপত্র নিন; পাস করলে মৌখিক পরীক্ষায় মূল কাগজ নিয়ে যান।", "Download the admit card when announced; if you pass, bring originals to the viva."),
    ],
    warnings: [
      L("আপলোড করা ছবি কোনো অবস্থাতেই পরে বদলানো যায় না।", "The uploaded photo can never be changed later."),
      L("Submit করার পর কোনো তথ্য সংশোধনযোগ্য নয়।", "Nothing can be corrected after Submit."),
      L("এসএমএস কোড ও ফি জমার সময় প্রতিটি সার্কুলারে আলাদা (যেমন ৮ম নিয়োগে NTRCAH, ২৪ ঘণ্টা) — সার্কুলার মিলিয়ে নিন।", "The SMS code and payment window differ by circular (e.g. NTRCAH within 24 h for the 8th recruitment) — check the circular."),
    ],
    fees: {
      rows: [{ item: L("পরীক্ষার ফি", "Exam fee"), fee: L("৩৫০ টাকা — টেলিটক প্রি-পেইডে", "Tk 350 — Teletalk prepaid") }],
      note: L("৮ম নিয়োগ পরীক্ষা ২০২৬ ও ১৮তম নিবন্ধন পরীক্ষার সার্কুলার অনুযায়ী।", "Per the 8th recruitment exam 2026 and 18th registration exam circulars."),
    },
    sources: [
      { url: "https://ntrca.gov.bd/pages/static-pages/6922e058933eb65569e269bf", label: "NTRCA registration exam notices (updated 15 Nov 2026)", checkedOn: C },
    ],
    keywords: ["ntrca", "এনটিআরসিএ", "শিক্ষক নিবন্ধন", "teacher registration", "গণবিজ্ঞপ্তি"],
  },
  {
    slug: "primary-teacher-photo-signature",
    title: L("প্রাথমিক সহকারী শিক্ষক নিয়োগ কিট — বয়স, যোগ্যতা, ফি ১১২, ছবি-স্বাক্ষর, সতর্কতা", "Primary Assistant Teacher Recruitment Kit — age, eligibility, Tk 112 fee, photo & signature"),
    h1: L("প্রাথমিক সহকারী শিক্ষক নিয়োগ: যা লাগবে ও ছবি-স্বাক্ষর এক জায়গায়", "Primary assistant teacher recruitment: what you need, photo & signature"),
    desc: L(
      "সরকারি প্রাথমিক বিদ্যালয়ে সহকারী শিক্ষক নিয়োগ (ডিপিই): বয়স ২১–৩২, দ্বিতীয় শ্রেণির স্নাতক, উপজেলাভিত্তিক নির্বাচন, ফি ১১২ টাকা (DPER কোডে), ছবি ৩০০×৩০০ রঙিন ও স্বাক্ষর ৩০০×৮০ — সর্বশেষ (২০২৫) বিজ্ঞপ্তি অনুযায়ী।",
      "Government primary assistant teacher recruitment (DPE): age 21–32, second-class bachelor's, upazila-based selection, Tk 112 fee (code DPER), colour photo 300×300 and signature 300×80 — per the latest (2025) circulars.",
    ),
    session: L("সর্বশেষ বিজ্ঞপ্তি: সহকারী শিক্ষক নিয়োগ ২০২৫", "Latest circular: Assistant Teacher Recruitment 2025"),
    window: { opens: "2025-11-08", closes: "2025-11-27" },
    summary: L(
      "২০২৫ সালের নিয়োগের আবেদন শেষ, লিখিত পরীক্ষাও হয়ে গেছে; ২০২৬-এর বিজ্ঞপ্তি এখনো আসেনি। নিয়ম সাধারণত একই থাকে — ছবি-স্বাক্ষর এখনই বানিয়ে রাখুন। স্থায়ী ঠিকানার জেলা/উপজেলা ভুল হলে আবেদন বাতিল হয়।",
      "The 2025 round is closed and its written exam is done; no 2026 circular yet. Rules usually stay the same — make your photo and signature now. A wrong home district/upazila cancels the application.",
    ),
    portal: { url: "http://dpe.teletalk.com.bd", label: "dpe.teletalk.com.bd" },
    eligibility: [
      L("বয়স ২১–৩২ (২০২৫-এ ৩০ নভেম্বর ২০২৫ তারিখ ধরে)।", "Age 21–32 (in 2025, counted on 30 Nov 2025)."),
      L("স্বীকৃত বিশ্ববিদ্যালয় থেকে কমপক্ষে দ্বিতীয় শ্রেণির স্নাতক; কোনো স্তরে তৃতীয় বিভাগ নয়।", "At least a second-class bachelor's from a recognised university; no third division at any stage."),
      L("সংশ্লিষ্ট বিভাগের স্থায়ী বাসিন্দা; স্থায়ী ঠিকানার উপজেলা/থানা অনুযায়ী নির্বাচন।", "Permanent resident of the divisions covered; selection by the upazila/thana of the permanent address."),
    ],
    haveReady: [
      { id: "photo", text: L("রঙিন ছবি ৩০০×৩০০ পিক্সেল (রঙিন বাধ্যতামূলক)", "Colour photo 300×300 px (colour required)"), tool: 0 },
      { id: "sig", text: L("স্বাক্ষর ৩০০×৮০ পিক্সেল", "Signature 300×80 px"), tool: 0 },
      { id: "address", text: L("স্থায়ী ঠিকানার জেলা ও উপজেলা — সাবধানে বাছুন, পরে প্রমাণ লাগবে", "Permanent-address district and upazila — choose carefully; proof is needed later") },
      { id: "teletalk", text: L("টেলিটক প্রি-পেইড নম্বর (ফি ১১২ টাকা) ও চালু মোবাইল", "A Teletalk prepaid number (fee Tk 112) and an active mobile") },
      { id: "viva", text: L("মৌখিক পরীক্ষায়: সত্যায়িত সনদ, নাগরিকত্ব সনদ, এনআইডি/জন্মনিবন্ধন, ২ কপি ছবি", "For the viva: attested certificates, citizenship certificate, NID/birth registration, 2 photos"), tool: 1 },
    ],
    tools: [
      { kind: "preset" },
      { kind: "tool", slug: "document-scanner", title: L("সনদ স্ক্যান করে প্রিন্টের পিডিএফ", "Scan certificates into a printable PDF"), why: L("সত্যায়নের জন্য ফটোকপি নিতে পরিষ্কার পিডিএফ বানান।", "Make a clean PDF to photocopy for attestation.") },
    ],
    steps: [
      L("dpe.teletalk.com.bd-তে নিজের বিভাগের লিংক বেছে শিক্ষাগত তথ্য যাচাই করুন, ফর্ম খুলুন।", "On dpe.teletalk.com.bd choose your division's link, pass the education check and open the form."),
      L("ফর্ম পূরণ করে ছবি ও স্বাক্ষর আপলোড করুন; Submit করলে Draft Applicant's Copy (Unpaid) পাবেন।", "Fill the form, upload photo and signature; Submit to get the Draft Applicant's Copy (Unpaid)."),
      L("ড্রাফট কপি মিলিয়ে নিন — ভুল থাকলে টাকা না দিয়ে নতুন ফর্ম পূরণ করুন।", "Check the draft — if anything is wrong, don't pay; fill a new form."),
      L("৭২ ঘণ্টার মধ্যে টেলিটক থেকে ১৬২২২-এ DPER <User ID>, তারপর DPER YES <PIN> পাঠান; Final Applicant's Copy রাখুন।", "Within 72 hours send DPER <User ID> to 16222 from Teletalk, then DPER YES <PIN>; keep the Final Applicant's Copy."),
    ],
    warnings: [
      L("ড্রাফটে ভুল থাকলে তার বিপরীতে টাকা দেবেন না; টাকা দেওয়ার পর কিছুই বদলানো যায় না।", "Don't pay against a wrong draft; nothing can change after payment."),
      L("নিজ জেলা, থানা/উপজেলা ভুল করলে প্রার্থিতা বাতিল।", "A wrong home district or upazila cancels the candidacy."),
      L("ধূমপান বা মাদকের অভ্যাস থাকলে আবেদনের প্রয়োজন নেই।", "Don't apply if you smoke or use drugs."),
    ],
    fees: {
      rows: [{ item: L("আবেদন ফি", "Application fee"), fee: L("১০০ + ১২ (সার্ভিস চার্জ ও ভ্যাট) = ১১২ টাকা", "100 + 12 (service charge & VAT) = Tk 112") }],
      note: L("সহকারী শিক্ষক নিয়োগ ২০২৫ বিজ্ঞপ্তি অনুযায়ী; পরের বিজ্ঞপ্তিতে বদলাতে পারে।", "Per the 2025 assistant teacher circular; may change in the next one."),
    },
    sources: [
      { url: "http://dpe.teletalk.com.bd/docs/38.01.0000.143.11.010.25-207%20Dated%2005%20November%202025.pdf", label: "DPE assistant teacher recruitment circular (5 Nov 2025)", checkedOn: C, quote: "অফেরতযোগ্য ১০০.০০ (একশত) টাকা আবেদন ফি এবং টেলিটকের সার্ভিস চার্জ ও ভ্যাট ১২.০০ (বার) টাকাসহ একত্রে মোট ১১২.০০ (একশত বার) টাকা পরিশোধ করতে হবে;" },
    ],
    keywords: ["primary teacher", "প্রাথমিক শিক্ষক নিয়োগ", "dpe", "সহকারী শিক্ষক"],
  },
];

export function getKit(slug: string): Kit | undefined {
  return KITS.find((k) => k.slug === slug);
}
