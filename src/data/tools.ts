// Tool landing pages. Each entry = one static page per language. Variants (e.g. "compress to 50 KB")
// are separate entries so each search intent gets its own fast, focused page.
import { toBnDigits as B, type L10n } from "@/lib/i18n";
import { MORE_TOOLS } from "./tools-more";

export type ToolId =
  | "photo-custom"
  | "compress"
  | "image-to-pdf"
  | "pdf-merge"
  | "pdf-compress"
  | "pdf-to-image"
  | "scanner"
  | "print-sheet"
  | "id-card"
  | "taka-words"
  | "age"
  | "bijoy"
  | "bangla-date"
  | "digits"
  | "gpa"
  | "pdf-organize"
  | "watermark"
  | "land"
  | "qr"
  | "image-convert"
  | "letter"
  | "biodata"
  | "phonetic"
  | "ocr"
  | "pdf-edit";

export type ToolGroup = "image" | "pdf" | "write" | "text";

export type ToolPage = {
  slug: string;
  tool: ToolId;
  group: ToolGroup;
  icon: string;
  name: L10n;
  title: L10n;
  h1: L10n;
  desc: L10n;
  /** tool-specific parameters (target KB, initial size, direction…) */
  params?: Record<string, string | number | boolean>;
  howto?: { bn: string[]; en: string[] };
  faq?: { q: L10n; a: L10n }[];
  keywords: string[];
  /** hide from the home grid (still in sitemap, linked from parent tool) */
  variant?: boolean;
};

export const TOOL_GROUPS: Record<ToolGroup, L10n> = {
  image: { bn: "ছবি ও স্বাক্ষর", en: "Photo & signature" },
  pdf: { bn: "পিডিএফ ও ডকুমেন্ট", en: "PDF & documents" },
  write: { bn: "দরখাস্ত, সিভি ও বাংলা টাইপ", en: "Letters, CV & typing" },
  text: { bn: "লেখা ও হিসাব", en: "Text & numbers" },
};

const lbl = (kb: number) => (kb >= 1000 ? `${kb / 1000} MB` : `${kb} KB`);

const kbVariants = [20, 30, 50, 100, 150, 200, 300, 500, 600, 1000, 2000].map(
  (kb): ToolPage => ({
    slug: kb >= 1000 ? `compress-image-to-${kb / 1000}mb` : `compress-image-to-${kb}kb`,
    tool: "compress",
    group: "image",
    icon: "🗜️",
    variant: true,
    params: { kb },
    name: { bn: `ছবি ${B(lbl(kb))} করুন`, en: `Compress image to ${lbl(kb)}` },
    title: {
      bn: `ছবি ${B(lbl(kb))}-এর নিচে করুন — ফ্রি, অনলাইন, আপলোড ছাড়া`,
      en: `Compress Image to ${lbl(kb)} — free, no upload`,
    },
    h1: { bn: `ছবির সাইজ ${B(lbl(kb))}-এর নিচে আনুন`, en: `Compress a photo to under ${lbl(kb)}` },
    desc: {
      bn: `যেকোনো ছবি (JPG/PNG) ${B(lbl(kb))}-এর নিচে করুন ভালো কোয়ালিটি রেখে। চাকরি, ভর্তি, ভিসা ফর্মের জন্য। সব কাজ আপনার ফোনেই — ছবি আপলোড হয় না।`,
      en: `Shrink any JPG/PNG to under ${lbl(kb)} while keeping the best quality possible. For job, admission and visa forms. Runs on your phone — nothing is uploaded.`,
    },
    keywords: [`${kb}kb`, `${kb} kb`, lbl(kb).toLowerCase(), "compress", "ছবি ছোট", "kb কমানো"],
  }),
);

const pdfVariants = [
  { kb: 100, label: "100 KB" },
  { kb: 200, label: "200 KB" },
  { kb: 300, label: "300 KB" },
  { kb: 500, label: "500 KB" },
  { kb: 600, label: "600 KB" },
  { kb: 1000, label: "1 MB" },
  { kb: 2000, label: "2 MB" },
].map(
  ({ kb, label }): ToolPage => ({
    slug: `compress-pdf-to-${label.replace(" ", "").toLowerCase()}`,
    tool: "pdf-compress",
    group: "pdf",
    icon: "📉",
    variant: true,
    params: { kb },
    name: { bn: `পিডিএফ ${B(label)} করুন`, en: `Compress PDF to ${label}` },
    title: { bn: `পিডিএফ ${B(label)}-এর নিচে করুন — ফ্রি, আপলোড ছাড়া`, en: `Compress PDF to ${label} — free, no upload` },
    h1: { bn: `পিডিএফের সাইজ ${B(label)}-এর নিচে আনুন`, en: `Compress a PDF to under ${label}` },
    desc: {
      bn: `সার্টিফিকেট, মার্কশিট, এনআইডি স্ক্যানের পিডিএফ ${B(label)}-এর নিচে করুন — অনলাইন আবেদনের জন্য। ফাইল আপনার ডিভাইসেই থাকে।`,
      en: `Shrink certificate, transcript or NID scan PDFs to under ${label} for online applications. Files stay on your device.`,
    },
    keywords: ["pdf", "compress pdf", `${label}`, "পিডিএফ ছোট"],
  }),
);

const sizeVariants: ToolPage[] = [
  { w: 300, h: 300, kb: 100, kind: "photo" },
  { w: 300, h: 80, kb: 60, kind: "signature" },
  { w: 600, h: 600, kb: 240, kind: "photo" },
  { w: 120, h: 150, kb: 50, kind: "photo" },
  { w: 450, h: 550, kb: 200, kind: "photo" },
  { w: 200, h: 80, kb: 50, kind: "signature" },
  { w: 300, h: 100, kb: 60, kind: "signature" },
].map(({ w, h, kb, kind }) => ({
  slug: `${kind}-resize-${w}x${h}`,
  tool: "photo-custom" as const,
  group: "image" as const,
  icon: kind === "photo" ? "🧑" : "✍️",
  variant: true,
  params: { w, h, kb, kind },
  name: {
    bn: `${kind === "photo" ? "ছবি" : "স্বাক্ষর"} ${B(w)}×${B(h)} পিক্সেল`,
    en: `${kind === "photo" ? "Photo" : "Signature"} ${w}×${h} px`,
  },
  title: {
    bn: `${kind === "photo" ? "ছবি" : "স্বাক্ষর"} ${B(w)}×${B(h)} পিক্সেল রিসাইজ (${B(kb)} KB) — ফ্রি`,
    en: `Resize ${kind === "photo" ? "Photo" : "Signature"} to ${w}×${h} px (${kb} KB) — free`,
  },
  h1: {
    bn: `${kind === "photo" ? "ছবি" : "স্বাক্ষর"} ${B(w)}×${B(h)} পিক্সেলে রিসাইজ`,
    en: `Resize ${kind === "photo" ? "a photo" : "a signature"} to ${w}×${h} pixels`,
  },
  desc: {
    bn: `${kind === "photo" ? "ছবি" : "স্বাক্ষর"} ঠিক ${B(w)}×${B(h)} পিক্সেলে কেটে ${B(kb)} KB-এর নিচে করুন। মাপ ও KB নিজের মতো বদলাতে পারবেন। ফ্রি, আপলোড ছাড়া।`,
    en: `Crop ${kind === "photo" ? "a photo" : "a signature"} to exactly ${w}×${h} px under ${kb} KB. You can change the size and KB. Free, no upload.`,
  },
  keywords: [`${w}x${h}`, `${w}*${h}`, `${w} ${h}`, kind],
}));

export const TOOLS: ToolPage[] = [
  {
    slug: "photo-signature-resize",
    tool: "photo-custom",
    group: "image",
    icon: "🖼️",
    name: { bn: "ছবি/স্বাক্ষর নিজের মাপে", en: "Photo/signature custom size" },
    title: {
      bn: "ছবি ও স্বাক্ষর রিসাইজ — যেকোনো পিক্সেল ও KB, ফ্রি",
      en: "Photo & Signature Resizer — any pixels and KB, free",
    },
    h1: { bn: "ছবি ও স্বাক্ষর যেকোনো মাপে রিসাইজ করুন", en: "Resize a photo or signature to any size" },
    desc: {
      bn: "ফর্মে যে মাপ চায় — প্রস্থ, উচ্চতা (পিক্সেল) আর সর্বোচ্চ KB দিন। ক্রপ, রিসাইজ, কমপ্রেস, সাদা ব্যাকগ্রাউন্ড — সব ফোনেই, আপলোড ছাড়া।",
      en: "Enter the width, height (px) and max KB the form asks for. Crop, resize, compress and whiten the background — all on your phone, nothing uploaded.",
    },
    params: { w: 300, h: 300, kb: 100, kind: "photo" },
    howto: {
      bn: ["ফর্মের নির্দেশনা থেকে প্রস্থ, উচ্চতা ও KB লিখুন।", "ছবি বাছাই করুন বা ক্যামেরায় তুলুন।", "আঙুল দিয়ে টেনে ও জুম করে মুখ গাইডের মধ্যে আনুন।", "প্রয়োজনে সাদা ব্যাকগ্রাউন্ড চালু করুন।", "ডাউনলোড চাপুন — ফাইলটি ঠিক মাপে ও KB সীমার মধ্যে থাকবে।"],
      en: ["Enter the width, height and KB from the form's instructions.", "Choose a photo or take one with the camera.", "Drag and zoom so the face sits inside the guide.", "Turn on white background if needed.", "Tap Download — the file is exactly that size and under the KB limit."],
    },
    keywords: ["resize", "রিসাইজ", "photo", "signature", "custom", "pixel", "পিক্সেল"],
  },
  {
    slug: "photo-background-white",
    tool: "photo-custom",
    group: "image",
    icon: "⬜",
    params: { w: 600, h: 600, kb: 200, kind: "photo", white: true },
    name: { bn: "ছবির ব্যাকগ্রাউন্ড সাদা করুন", en: "White background photo" },
    title: {
      bn: "ছবির ব্যাকগ্রাউন্ড সাদা করুন — AI দিয়ে, ফ্রি, আপলোড ছাড়া",
      en: "Make Photo Background White — AI, free, no upload",
    },
    h1: { bn: "এক ট্যাপে ছবির ব্যাকগ্রাউন্ড সাদা করুন", en: "Make a photo's background white in one tap" },
    desc: {
      bn: "পাসপোর্ট, ভিসা, ভর্তি ও চাকরির আবেদনের জন্য ছবির পেছনের দেয়াল/রং সরিয়ে সাদা ব্যাকগ্রাউন্ড করুন। AI আপনার ফোনেই চলে — ছবি কোথাও যায় না।",
      en: "Remove the wall or colour behind you and get a clean white background for passport, visa, admission and job forms. The AI runs on your phone — your photo goes nowhere.",
    },
    howto: {
      bn: ["ছবি বাছাই করুন বা ক্যামেরায় তুলুন।", "'সাদা ব্যাকগ্রাউন্ড (AI)' চালু করুন — প্রথমবার AI ফাইল ডাউনলোড হতে একটু সময় লাগবে।", "প্রয়োজনমতো মাপ (পিক্সেল) ও KB বদলান।", "ডাউনলোড করুন।"],
      en: ["Choose a photo or take one.", "Turn on 'White background (AI)' — the first time, the AI files take a moment to download.", "Change the size (px) and KB if your form needs something else.", "Download."],
    },
    keywords: ["white background", "সাদা ব্যাকগ্রাউন্ড", "background remove", "ব্যাকগ্রাউন্ড সাদা", "remove bg", "passport photo"],
  },
  {
    slug: "compress-image",
    tool: "compress",
    group: "image",
    icon: "🗜️",
    params: { kb: 100 },
    name: { bn: "ছবির KB কমান", en: "Compress image (KB)" },
    title: { bn: "ছবির সাইজ (KB) কমান — অনলাইন, ফ্রি, আপলোড ছাড়া", en: "Compress Image to Any KB — free, no upload" },
    h1: { bn: "ছবির সাইজ KB-তে কমান", en: "Compress images to a KB limit" },
    desc: {
      bn: "এক বা একাধিক ছবি নির্দিষ্ট KB-এর নিচে আনুন — ২০, ৫০, ১০০, ২০০ KB যা দরকার। কোয়ালিটি যতটা সম্ভব ভালো রেখে, আপনার ফোনেই।",
      en: "Bring one or many images under the KB you need — 20, 50, 100, 200 KB. Best possible quality, on your phone.",
    },
    howto: {
      bn: ["লক্ষ্য KB লিখুন (যেমন ১০০)।", "এক বা একাধিক ছবি বাছাই করুন।", "প্রতিটি ছবি সেই সীমার নিচে সবচেয়ে ভালো কোয়ালিটিতে তৈরি হবে।", "আলাদাভাবে বা ZIP-এ ডাউনলোড করুন।"],
      en: ["Enter the target KB (e.g. 100).", "Pick one or more images.", "Each is encoded at the best quality under the limit.", "Download one by one or as a ZIP."],
    },
    keywords: ["compress", "kb", "কমপ্রেস", "ছবি ছোট", "size reduce", "jpg"],
  },
  {
    slug: "image-to-pdf",
    tool: "image-to-pdf",
    group: "pdf",
    icon: "📄",
    name: { bn: "ছবি থেকে পিডিএফ", en: "Image to PDF" },
    title: { bn: "ছবি থেকে পিডিএফ (JPG to PDF) — সাইজ লিমিটসহ, ফ্রি", en: "Image to PDF (JPG to PDF) — with size limit, free" },
    h1: { bn: "ছবি থেকে পিডিএফ তৈরি করুন", en: "Convert images to a PDF" },
    desc: {
      bn: "সার্টিফিকেট, মার্কশিট, এনআইডির ছবি একসাথে একটি পিডিএফে — A4 সাইজে, প্রয়োজনে নির্দিষ্ট KB/MB-এর নিচে। ফাইল আপলোড হয় না।",
      en: "Put certificate, transcript and NID photos into one A4 PDF, under a KB/MB limit if needed. Nothing is uploaded.",
    },
    howto: {
      bn: ["ছবিগুলো বাছাই করুন (ফোনের ক্যামেরাও চলবে)।", "উপর/নিচ বোতামে পাতার ক্রম ঠিক করুন।", "পাতার সাইজ (A4) ও প্রয়োজনে সর্বোচ্চ সাইজ বাছুন।", "পিডিএফ তৈরি করে ডাউনলোড করুন।"],
      en: ["Pick the images (camera works too).", "Reorder pages with the up/down buttons.", "Choose page size (A4) and an optional max file size.", "Create and download the PDF."],
    },
    keywords: ["jpg to pdf", "image to pdf", "ছবি থেকে পিডিএফ", "pdf", "certificate", "সার্টিফিকেট"],
  },
  {
    slug: "pdf-merge",
    tool: "pdf-merge",
    group: "pdf",
    icon: "🧩",
    name: { bn: "পিডিএফ যুক্ত করুন", en: "Merge PDF" },
    title: { bn: "পিডিএফ মার্জ — একাধিক পিডিএফ একটিতে, ফ্রি, আপলোড ছাড়া", en: "Merge PDF — combine PDFs into one, free, no upload" },
    h1: { bn: "একাধিক পিডিএফ একটি ফাইলে যুক্ত করুন", en: "Merge several PDFs into one" },
    desc: {
      bn: "সব সার্টিফিকেট ও কাগজপত্র এক পিডিএফে — ক্রম ঠিক করে। ব্যক্তিগত কাগজ কোনো সার্ভারে যায় না।",
      en: "Combine all your certificates and papers into one PDF, in the order you choose. Your private documents never touch a server.",
    },
    keywords: ["merge pdf", "pdf join", "পিডিএফ মার্জ", "combine"],
  },
  {
    slug: "compress-pdf",
    tool: "pdf-compress",
    group: "pdf",
    icon: "📉",
    params: { kb: 1000 },
    name: { bn: "পিডিএফ ছোট করুন", en: "Compress PDF" },
    title: { bn: "পিডিএফ কমপ্রেস — নির্দিষ্ট KB/MB-এর নিচে, ফ্রি", en: "Compress PDF to a size limit — free, no upload" },
    h1: { bn: "পিডিএফের সাইজ কমান", en: "Compress a PDF to a size limit" },
    desc: {
      bn: "স্ক্যান করা পিডিএফ ২০০ KB, ৫০০ KB বা ১ MB-এর নিচে আনুন — অনলাইন আবেদনের সীমা মেনে। আপনার ফোনেই হয়।",
      en: "Bring scanned PDFs under 200 KB, 500 KB or 1 MB to meet online application limits. Runs on your phone.",
    },
    howto: {
      bn: ["পিডিএফ বাছাই করুন।", "লক্ষ্য সাইজ লিখুন।", "আমরা প্রতিটি পাতা ছবি হিসেবে নতুন করে সাজিয়ে সাইজ কমাই (লেখা সিলেক্ট করা যাবে না, তবে পড়া যাবে)।", "ডাউনলোড করুন।"],
      en: ["Choose the PDF.", "Enter the target size.", "Each page is re-rendered as an image to shrink it (text won't be selectable, but stays readable).", "Download."],
    },
    keywords: ["compress pdf", "pdf size", "পিডিএফ ছোট", "pdf kb", "pdf mb"],
  },
  {
    slug: "pdf-to-image",
    tool: "pdf-to-image",
    group: "pdf",
    icon: "🖼️",
    name: { bn: "পিডিএফ থেকে ছবি", en: "PDF to JPG" },
    title: { bn: "পিডিএফ থেকে JPG ছবি — প্রতিটি পাতা আলাদা ছবি, ফ্রি", en: "PDF to JPG — every page as an image, free" },
    h1: { bn: "পিডিএফের পাতা JPG ছবিতে রূপান্তর", en: "Convert PDF pages to JPG images" },
    desc: {
      bn: "পিডিএফের প্রতিটি পাতা JPG ছবি করুন — ফর্মে ছবি হিসেবে আপলোডের জন্য। আপলোড ছাড়া, ফোনেই।",
      en: "Turn every PDF page into a JPG — for forms that only accept images. No upload, on your phone.",
    },
    keywords: ["pdf to jpg", "pdf to image", "পিডিএফ থেকে ছবি"],
  },
  {
    slug: "document-scanner",
    tool: "scanner",
    group: "pdf",
    icon: "📱",
    name: { bn: "ফোনে ডকুমেন্ট স্ক্যান", en: "Phone document scanner" },
    title: { bn: "ফোন দিয়ে ডকুমেন্ট স্ক্যান — বাঁকা ছবি সোজা, সাদা কাগজ, পিডিএফ", en: "Phone Document Scanner — straighten, whiten, PDF" },
    h1: { bn: "ফোনের ছবি থেকে পরিষ্কার স্ক্যান", en: "Clean scans from phone photos" },
    desc: {
      bn: "সার্টিফিকেট বা কাগজের ছবি তুলুন, চার কোণ টেনে সোজা করুন, কাগজ সাদা করুন, তারপর JPG বা পিডিএফ ডাউনলোড করুন।",
      en: "Photograph a certificate or page, drag the four corners to straighten it, whiten the paper, then download JPG or PDF.",
    },
    howto: {
      bn: ["কাগজটি সমতল জায়গায় রেখে ছবি তুলুন।", "চারটি সবুজ কোণ কাগজের চার কোণে টেনে বসান।", "'সাদা কাগজ' বা 'সাদা-কালো' ফিল্টার বাছুন।", "পাতা যোগ করুন, তারপর পিডিএফ বা JPG ডাউনলোড।"],
      en: ["Place the page flat and take a photo.", "Drag the four green corners onto the page corners.", "Pick the 'Clean paper' or 'B&W' filter.", "Add pages, then download PDF or JPG."],
    },
    keywords: ["scanner", "scan", "স্ক্যান", "camscanner", "document"],
  },
  {
    slug: "passport-photo-print",
    tool: "print-sheet",
    group: "image",
    icon: "🖨️",
    name: { bn: "পাসপোর্ট সাইজ ছবি প্রিন্ট শিট", en: "Passport photo print sheet" },
    title: { bn: "পাসপোর্ট সাইজ ছবি প্রিন্ট — 4R/A4 শিটে একাধিক কপি, ফ্রি", en: "Passport Size Photo Print Sheet — many copies on 4R/A4, free" },
    h1: { bn: "পাসপোর্ট সাইজ ছবির প্রিন্ট শিট তৈরি করুন", en: "Make a passport-size photo print sheet" },
    desc: {
      bn: "একটি ছবি থেকে 4R (৪×৬ ইঞ্চি) বা A4 শিটে অনেকগুলো পাসপোর্ট/স্ট্যাম্প সাইজ কপি সাজান, কাটার দাগসহ। যেকোনো স্টুডিওতে প্রিন্ট করুন।",
      en: "Lay out many passport or stamp-size copies of one photo on a 4R (4×6 in) or A4 sheet, with cut lines. Print at any studio.",
    },
    keywords: ["passport size photo", "print", "পাসপোর্ট সাইজ ছবি", "stamp size", "4r", "a4"],
  },
  {
    slug: "nid-card-print",
    tool: "id-card",
    group: "pdf",
    icon: "🪪",
    name: { bn: "এনআইডি দুই পাশ এক পাতায়", en: "NID both sides on one A4" },
    title: { bn: "এনআইডি কার্ডের দুই পাশ এক পাতায় (A4) — আসল মাপে প্রিন্ট/পিডিএফ", en: "NID Card Front & Back on One A4 Page — actual size, print/PDF" },
    h1: { bn: "এনআইডি কার্ডের সামনে-পেছনে এক A4 পাতায়", en: "Put an NID card's front and back on one A4 page" },
    desc: {
      bn: "জাতীয় পরিচয়পত্র (স্মার্ট কার্ড) বা যেকোনো আইডি কার্ডের দুই পাশের ছবি আসল মাপে (৮৫.৬×৫৪ মিমি) এক A4 পাতায় সাজিয়ে JPG/PDF নিন — ফটোকপি বা অনলাইন আবেদনের জন্য।",
      en: "Place both sides of a national ID smart card (or any ID card) at actual size (85.6×54 mm) on one A4 page as JPG/PDF — for photocopies and online applications.",
    },
    howto: {
      bn: ["কার্ডের সামনের দিকের ছবি তুলুন বা বাছাই করুন।", "টেনে ও জুম করে কার্ডটি ফ্রেমে বসান।", "পেছনের দিকের জন্য একই কাজ করুন।", "JPG বা PDF ডাউনলোড করুন; প্রিন্টে 100% স্কেল দিন।"],
      en: ["Take or choose a photo of the card's front.", "Drag and zoom so the card fills the frame.", "Repeat for the back.", "Download JPG or PDF; print at 100% scale."],
    },
    keywords: ["nid", "এনআইডি", "id card", "আইডি কার্ড", "photocopy", "ফটোকপি", "a4", "smart card"],
  },
  {
    slug: "taka-in-words",
    tool: "taka-words",
    group: "text",
    icon: "৳",
    name: { bn: "টাকা কথায় লিখুন", en: "Taka in words" },
    title: { bn: "টাকার অংক কথায় — বাংলা ও ইংরেজিতে (চেক, ফর্ম)", en: "Taka Amount in Words — Bangla & English (cheque, forms)" },
    h1: { bn: "টাকার পরিমাণ কথায় লিখুন", en: "Write a taka amount in words" },
    desc: {
      bn: "যেকোনো টাকার অংক কথায় — বাংলায় (কোটি, লক্ষ, হাজার) এবং ইংরেজিতে (Crore/Lakh ও Million)। চেক, পে-অর্ডার, ব্যাংক ড্রাফট, ফর্মের জন্য।",
      en: "Any taka amount in words — Bangla (crore, lakh) and English (crore/lakh and million). For cheques, pay orders, bank drafts and forms.",
    },
    keywords: ["taka in words", "টাকা কথায়", "amount in words", "cheque", "চেক", "কথায় লিখুন", "number to words"],
  },
  {
    slug: "age-calculator",
    tool: "age",
    group: "text",
    icon: "🎂",
    name: { bn: "চাকরির বয়স ক্যালকুলেটর", en: "Job age calculator" },
    title: { bn: "বয়স ক্যালকুলেটর — সার্কুলারের তারিখে আপনার বয়স কত?", en: "Age Calculator — your exact age on the circular date" },
    h1: { bn: "সার্কুলারের তারিখে আপনার সঠিক বয়স", en: "Your exact age on a circular's date" },
    desc: {
      bn: "জন্মতারিখ ও সার্কুলারের নির্দিষ্ট তারিখ দিন — বছর, মাস, দিনে সঠিক বয়স এবং বয়সসীমার মধ্যে আছেন কি না দেখুন।",
      en: "Enter your date of birth and the circular's cut-off date — see your exact age in years, months, days and whether you're within the age limit.",
    },
    keywords: ["age calculator", "বয়স ক্যালকুলেটর", "বয়স হিসাব", "job age", "age limit", "বয়সসীমা"],
  },
  {
    slug: "gpa-calculator",
    tool: "gpa",
    group: "text",
    icon: "🎓",
    name: { bn: "এসএসসি/এইচএসসি জিপিএ ক্যালকুলেটর", en: "SSC/HSC GPA calculator" },
    title: { bn: "জিপিএ ক্যালকুলেটর — এসএসসি ও এইচএসসি (৪র্থ বিষয়সহ)", en: "GPA Calculator — SSC & HSC (with 4th subject)" },
    h1: { bn: "এসএসসি/এইচএসসি জিপিএ হিসাব করুন", en: "Calculate your SSC/HSC GPA" },
    desc: {
      bn: "বিষয়ভিত্তিক নম্বর দিন — গ্রেড, ৪র্থ বিষয়ের বোনাস ও মোট জিপিএ সাথে সাথে দেখুন। বাংলাদেশ শিক্ষা বোর্ডের গ্রেডিং অনুযায়ী।",
      en: "Enter subject marks — see grades, the 4th-subject bonus and your overall GPA instantly, using Bangladesh education board grading.",
    },
    keywords: ["gpa", "জিপিএ", "ssc", "hsc", "এসএসসি", "এইচএসসি", "result", "ফলাফল", "cgpa"],
  },
  {
    slug: "bijoy-to-unicode",
    tool: "bijoy",
    group: "text",
    icon: "🔤",
    params: { dir: "b2u" },
    name: { bn: "বিজয় থেকে ইউনিকোড", en: "Bijoy to Unicode" },
    title: { bn: "বিজয় থেকে ইউনিকোড কনভার্টার (SutonnyMJ → Unicode)", en: "Bijoy to Unicode Converter (SutonnyMJ → Unicode)" },
    h1: { bn: "বিজয় (SutonnyMJ) লেখা ইউনিকোডে রূপান্তর", en: "Convert Bijoy (SutonnyMJ) text to Unicode" },
    desc: {
      bn: "সার্কুলার বা পুরনো ডকুমেন্টের ভাঙা বিজয় লেখা পেস্ট করুন — ইউনিকোড বাংলা পান, যা সব জায়গায় চলে। উল্টোটাও করা যায়।",
      en: "Paste garbled Bijoy text from circulars or old documents and get Unicode Bangla that works everywhere. Works the other way too.",
    },
    keywords: ["bijoy", "বিজয়", "unicode", "ইউনিকোড", "sutonnymj", "converter", "কনভার্টার"],
  },
  {
    slug: "unicode-to-bijoy",
    tool: "bijoy",
    group: "text",
    icon: "🔤",
    variant: true,
    params: { dir: "u2b" },
    name: { bn: "ইউনিকোড থেকে বিজয়", en: "Unicode to Bijoy" },
    title: { bn: "ইউনিকোড থেকে বিজয় কনভার্টার (Unicode → SutonnyMJ)", en: "Unicode to Bijoy Converter (Unicode → SutonnyMJ)" },
    h1: { bn: "ইউনিকোড বাংলা বিজয়ে রূপান্তর", en: "Convert Unicode Bangla to Bijoy" },
    desc: {
      bn: "ইউনিকোড বাংলা লেখা SutonnyMJ/বিজয় ফরম্যাটে নিন — প্রেস, ডিটিপি ও পুরনো সফটওয়্যারের জন্য।",
      en: "Turn Unicode Bangla into SutonnyMJ/Bijoy text for print shops, DTP and older software.",
    },
    keywords: ["unicode to bijoy", "ইউনিকোড থেকে বিজয়", "sutonnymj"],
  },
  {
    slug: "bangla-date-converter",
    tool: "bangla-date",
    group: "text",
    icon: "📅",
    name: { bn: "বাংলা তারিখ কনভার্টার", en: "Bangla date converter" },
    title: { bn: "আজ বাংলা কত তারিখ? — ইংরেজি ↔ বাংলা তারিখ কনভার্টার", en: "Bangla Date Converter — English ↔ Bangla (Bangabda)" },
    h1: { bn: "ইংরেজি ও বাংলা তারিখ রূপান্তর", en: "Convert between English and Bangla dates" },
    desc: {
      bn: "আজকের বাংলা তারিখ, মাস, ঋতু ও বঙ্গাব্দ দেখুন; যেকোনো ইংরেজি তারিখ বাংলায় ও বাংলা তারিখ ইংরেজিতে রূপান্তর করুন (বাংলা একাডেমির সংশোধিত পঞ্জিকা)।",
      en: "See today's Bangla date, month, season and year; convert any English date to Bangla and back (Bangla Academy revised calendar).",
    },
    keywords: ["bangla date", "বাংলা তারিখ", "bangabda", "বঙ্গাব্দ", "আজ কত তারিখ"],
  },
  {
    slug: "bangla-number-converter",
    tool: "digits",
    group: "text",
    icon: "🔢",
    name: { bn: "বাংলা ↔ ইংরেজি সংখ্যা", en: "Bangla ↔ English digits" },
    title: { bn: "বাংলা সংখ্যা ↔ ইংরেজি সংখ্যা কনভার্টার (১২৩ ↔ 123)", en: "Bangla ↔ English Number Converter (১২৩ ↔ 123)" },
    h1: { bn: "বাংলা ও ইংরেজি সংখ্যা রূপান্তর", en: "Convert Bangla and English digits" },
    desc: {
      bn: "ফর্মে ইংরেজি সংখ্যা চাইছে? মোবাইল নম্বর, রোল, রেজিস্ট্রেশন নম্বর বাংলা থেকে ইংরেজি সংখ্যায় (বা উল্টো) এক ক্লিকে।",
      en: "Form wants English digits? Convert phone, roll and registration numbers between Bangla and English digits in one tap.",
    },
    keywords: ["bangla number", "বাংলা সংখ্যা", "digit converter", "english number"],
  },
  ...MORE_TOOLS,
  ...sizeVariants,
  ...kbVariants,
  ...pdfVariants,
];

export function getTool(slug: string): ToolPage | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
