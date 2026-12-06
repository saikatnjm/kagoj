import type { Lang } from "./site";

export type L10n = { bn: string; en: string };

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Convert ASCII digits to Bangla digits. */
export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[+d]);
}

/** Convert Bangla digits to ASCII digits. */
export function toEnDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Number in the page language. */
export function n(v: string | number, lang: Lang): string {
  return lang === "bn" ? toBnDigits(v) : String(v);
}

export function t(x: L10n, lang: Lang): string {
  return x[lang];
}

/** UI strings shared by components. Keep keys short; both languages required. */
export const ui = {
  tagline: {
    bn: "সরকারি চাকরি, ভর্তি, পাসপোর্ট, ভিসার ছবি-স্বাক্ষর-ডকুমেন্ট ঠিক মাপে — বিনামূল্যে, আপনার ফোনেই",
    en: "Photos, signatures and documents sized right for every Bangladeshi form — free, on your phone",
  },
  privacy: {
    bn: "আপনার ফাইল কোথাও আপলোড হয় না — সব কাজ আপনার ডিভাইসেই হয়",
    en: "Your files never leave this device — everything runs in your browser",
  },
  noSignup: { bn: "সাইন-আপ লাগে না", en: "No sign-up" },
  free: { bn: "সম্পূর্ণ ফ্রি", en: "100% free" },
  offline: { bn: "একবার খুললে অফলাইনেও চলে", en: "Works offline after first visit" },
  home: { bn: "হোম", en: "Home" },
  allTools: { bn: "সব টুল", en: "All tools" },
  forms: { bn: "ফর্ম অনুযায়ী", en: "By form" },
  tools: { bn: "টুলস", en: "Tools" },
  photo: { bn: "ছবি", en: "Photo" },
  signature: { bn: "স্বাক্ষর", en: "Signature" },
  choosePhoto: { bn: "ছবি বাছাই করুন", en: "Choose photo" },
  chooseFile: { bn: "ফাইল বাছাই করুন", en: "Choose file" },
  takePhoto: { bn: "ক্যামেরা", en: "Camera" },
  dropHere: { bn: "অথবা এখানে ফাইল টেনে আনুন", en: "or drop a file here" },
  download: { bn: "ডাউনলোড", en: "Download" },
  downloadAll: { bn: "সব ডাউনলোড (ZIP)", en: "Download all (ZIP)" },
  startOver: { bn: "নতুন ছবি", en: "New photo" },
  size: { bn: "মাপ", en: "Size" },
  maxSize: { bn: "সর্বোচ্চ সাইজ", en: "Max file size" },
  minSize: { bn: "সর্বনিম্ন সাইজ", en: "Min file size" },
  format: { bn: "ফরম্যাট", en: "Format" },
  background: { bn: "ব্যাকগ্রাউন্ড", en: "Background" },
  source: { bn: "অফিসিয়াল সূত্র", en: "Official source" },
  checkedOn: { bn: "যাচাই করা হয়েছে", en: "Checked on" },
  specs: { bn: "প্রয়োজনীয় মাপ", en: "Required specs" },
  howTo: { bn: "কীভাবে করবেন", en: "How to do it" },
  faq: { bn: "সাধারণ প্রশ্ন", en: "FAQ" },
  related: { bn: "আরও দেখুন", en: "Related" },
  zoom: { bn: "জুম", en: "Zoom" },
  rotate: { bn: "ঘোরান", en: "Rotate" },
  whiteBg: { bn: "সাদা ব্যাকগ্রাউন্ড (AI)", en: "White background (AI)" },
  whiteBgHint: {
    bn: "প্রথমবার AI ফাইল (প্রায় ১৩ MB) একবার ডাউনলোড হবে, তারপর ফোনে থেকে যাবে। ছবি আপলোড হয় না।",
    en: "First use downloads the AI files once (about 13 MB), then they stay cached. Your photo is not uploaded.",
  },
  cleanPaper: { bn: "কাগজ সাদা করুন", en: "Whiten paper" },
  strength: { bn: "মাত্রা", en: "Strength" },
  brightness: { bn: "উজ্জ্বলতা", en: "Brightness" },
  contrast: { bn: "কনট্রাস্ট", en: "Contrast" },
  inkBlack: { bn: "কালি গাঢ় কালো", en: "Make ink black" },
  processing: { bn: "প্রসেস হচ্ছে…", en: "Processing…" },
  loadingModel: { bn: "AI মডেল লোড হচ্ছে…", en: "Loading AI model…" },
  result: { bn: "ফলাফল", en: "Result" },
  ready: { bn: "তৈরি! আপলোডের জন্য প্রস্তুত", en: "Ready to upload" },
  quality: { bn: "কোয়ালিটি", en: "Quality" },
  dragToMove: { bn: "ছবি টেনে সরান, জুম করে মুখ ফ্রেমে বসান", en: "Drag to move, zoom to fit the face in the guide" },
  error: { bn: "সমস্যা হয়েছে", en: "Something went wrong" },
  customSize: { bn: "নিজের মাপে", en: "Custom size" },
  width: { bn: "প্রস্থ", en: "Width" },
  height: { bn: "উচ্চতা", en: "Height" },
  px: { bn: "পিক্সেল", en: "px" },
  kb: { bn: "KB", en: "KB" },
  batch: { bn: "একসাথে অনেকগুলো", en: "Batch" },
  sponsor: { bn: "স্পনসর", en: "Sponsor" },
  donate: { bn: "সাপোর্ট করুন", en: "Support us" },
  openSource: { bn: "ওপেন সোর্স", en: "Open source" },
  verifyNote: {
    bn: "সার্কুলার ভেদে মাপ বদলাতে পারে। আবেদনের আগে সংশ্লিষ্ট সার্কুলার/ওয়েবসাইটের নির্দেশনা মিলিয়ে নিন।",
    en: "Specs can change per circular. Always double-check the instructions on the official site before you apply.",
  },
  reportWrong: { bn: "ভুল মাপ? জানান", en: "Wrong spec? Tell us" },
  searchPlaceholder: { bn: "ফর্ম বা টুল খুঁজুন… (যেমন টেলিটক, ডিভি, পিডিএফ)", en: "Search a form or tool… (e.g. teletalk, DV, PDF)" },
  noResults: { bn: "কিছু পাওয়া যায়নি", en: "Nothing found" },
  copy: { bn: "কপি", en: "Copy" },
  copied: { bn: "কপি হয়েছে", en: "Copied" },
  clear: { bn: "মুছুন", en: "Clear" },
  remove: { bn: "সরান", en: "Remove" },
  add: { bn: "যোগ করুন", en: "Add" },
  install: { bn: "অ্যাপ হিসেবে ইনস্টল", en: "Install app" },
} satisfies Record<string, L10n>;

export type UIKey = keyof typeof ui;
