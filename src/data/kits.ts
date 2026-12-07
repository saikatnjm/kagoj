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
];

export function getKit(slug: string): Kit | undefined {
  return KITS.find((k) => k.slug === slug);
}
