// Letter / application templates (দরখাস্ত). Plain formal formats written for Kagoj — fill-in-the-blanks,
// printed or saved as PDF from the browser. Each template renders in Bangla and English.
import type { Lang } from "@/lib/site";

export type Field = { k: string; bn: string; en: string; ph?: { bn: string; en: string }; long?: boolean; date?: boolean };
export type Letter = { to: string[]; subject: string; salutation: string; body: string[]; closing: string; sign: string[]; date: string };
export type LetterTemplate = {
  id: string;
  name: { bn: string; en: string };
  fields: Field[];
  render: (v: Record<string, string>, lang: Lang) => Letter;
};

const f = (v: Record<string, string>, k: string, blank = "………") => (v[k] ?? "").trim() || blank;

const commonSign: Field[] = [
  { k: "name", bn: "আপনার নাম", en: "Your name" },
  { k: "date", bn: "তারিখ", en: "Date", date: true },
];

export const LETTERS: LetterTemplate[] = [
  {
    id: "school-leave",
    name: { bn: "স্কুল/কলেজে ছুটির আবেদন", en: "Leave application (school/college)" },
    fields: [
      { k: "head", bn: "প্রাপক (পদবি)", en: "To (designation)", ph: { bn: "প্রধান শিক্ষক / অধ্যক্ষ", en: "Headmaster / Principal" } },
      { k: "inst", bn: "প্রতিষ্ঠানের নাম ও ঠিকানা", en: "Institution name and address" },
      { k: "cls", bn: "শ্রেণি ও শাখা", en: "Class and section" },
      { k: "roll", bn: "রোল নম্বর", en: "Roll number" },
      { k: "reason", bn: "কারণ", en: "Reason", ph: { bn: "জ্বরে আক্রান্ত থাকায়", en: "I was suffering from fever" } },
      { k: "from", bn: "শুরুর তারিখ", en: "From", date: true },
      { k: "till", bn: "শেষ তারিখ", en: "To", date: true },
      { k: "days", bn: "মোট দিন", en: "Total days" },
      ...commonSign,
    ],
    render: (v, lang) =>
      lang === "bn"
        ? {
            to: ["বরাবর", f(v, "head", "প্রধান শিক্ষক"), f(v, "inst")],
            subject: `${f(v, "days")} দিনের ছুটির জন্য আবেদন।`,
            salutation: "জনাব,",
            body: [
              `বিনীত নিবেদন এই যে, আমি আপনার প্রতিষ্ঠানের ${f(v, "cls")} শ্রেণির একজন নিয়মিত শিক্ষার্থী। ${f(v, "reason")} আমি ${f(v, "from")} থেকে ${f(v, "till")} পর্যন্ত মোট ${f(v, "days")} দিন বিদ্যালয়ে উপস্থিত হতে পারিনি / পারব না।`,
              "অতএব, মহোদয়ের নিকট আকুল আবেদন, উক্ত দিনগুলোর ছুটি মঞ্জুর করে বাধিত করবেন।",
            ],
            closing: "বিনীত নিবেদক,",
            sign: [f(v, "name"), `শ্রেণি: ${f(v, "cls")}`, `রোল: ${f(v, "roll")}`],
            date: `তারিখ: ${f(v, "date")}`,
          }
        : {
            to: ["To", f(v, "head", "The Headmaster"), f(v, "inst")],
            subject: `Application for ${f(v, "days")} days' leave.`,
            salutation: "Sir/Madam,",
            body: [
              `I am a regular student of class ${f(v, "cls")} of your institution. ${f(v, "reason")}, so I could not / will not be able to attend classes from ${f(v, "from")} to ${f(v, "till")} (${f(v, "days")} days).`,
              "I therefore pray that you would kindly grant me leave for those days.",
            ],
            closing: "Yours obediently,",
            sign: [f(v, "name"), `Class: ${f(v, "cls")}`, `Roll: ${f(v, "roll")}`],
            date: `Date: ${f(v, "date")}`,
          },
  },
  {
    id: "job-application",
    name: { bn: "চাকরির আবেদনপত্র", en: "Job application letter" },
    fields: [
      { k: "to", bn: "প্রাপক (পদবি)", en: "To (designation)", ph: { bn: "ব্যবস্থাপনা পরিচালক", en: "The Managing Director" } },
      { k: "org", bn: "প্রতিষ্ঠানের নাম ও ঠিকানা", en: "Organisation name and address" },
      { k: "post", bn: "পদের নাম", en: "Post" },
      { k: "ref", bn: "বিজ্ঞপ্তির সূত্র (পত্রিকা/ওয়েবসাইট, তারিখ)", en: "Advertisement reference (paper/website, date)" },
      { k: "edu", bn: "শিক্ষাগত যোগ্যতা", en: "Education", long: true, ph: { bn: "স্নাতক (সম্মান), হিসাববিজ্ঞান, জাতীয় বিশ্ববিদ্যালয়, ২০২৪", en: "BBA (Accounting), National University, 2024" } },
      { k: "exp", bn: "অভিজ্ঞতা (না থাকলে খালি)", en: "Experience (optional)", long: true },
      { k: "addr", bn: "আপনার ঠিকানা", en: "Your address" },
      { k: "phone", bn: "মোবাইল", en: "Mobile" },
      ...commonSign,
    ],
    render: (v, lang) =>
      lang === "bn"
        ? {
            to: ["বরাবর", f(v, "to"), f(v, "org")],
            subject: `"${f(v, "post")}" পদে নিয়োগের জন্য আবেদন।`,
            salutation: "জনাব,",
            body: [
              `সবিনয় নিবেদন এই যে, ${f(v, "ref")}-এ প্রকাশিত নিয়োগ বিজ্ঞপ্তির মাধ্যমে জানতে পারলাম যে আপনার প্রতিষ্ঠানে "${f(v, "post")}" পদে লোক নিয়োগ করা হবে। আমি উক্ত পদের একজন প্রার্থী হিসেবে আবেদন করছি।`,
              `আমার শিক্ষাগত যোগ্যতা: ${f(v, "edu")}।`,
              ...(v.exp?.trim() ? [`অভিজ্ঞতা: ${v.exp.trim()}।`] : []),
              "অতএব, মহোদয়ের নিকট বিনীত প্রার্থনা, আমাকে উক্ত পদে নিয়োগ দিলে আমি আমার সততা, নিষ্ঠা ও যোগ্যতা দিয়ে দায়িত্ব পালনে সচেষ্ট থাকব। প্রয়োজনীয় কাগজপত্রের সত্যায়িত কপি সংযুক্ত করা হলো।",
            ],
            closing: "বিনীত নিবেদক,",
            sign: [f(v, "name"), f(v, "addr"), `মোবাইল: ${f(v, "phone")}`],
            date: `তারিখ: ${f(v, "date")}`,
          }
        : {
            to: ["To", f(v, "to"), f(v, "org")],
            subject: `Application for the post of ${f(v, "post")}.`,
            salutation: "Dear Sir/Madam,",
            body: [
              `With reference to your advertisement published in ${f(v, "ref")}, I would like to apply for the post of ${f(v, "post")} in your organisation.`,
              `My educational qualification: ${f(v, "edu")}.`,
              ...(v.exp?.trim() ? [`Experience: ${v.exp.trim()}.`] : []),
              "If given the opportunity, I will do my best to discharge my duties with honesty and dedication. Attested copies of my certificates are enclosed.",
            ],
            closing: "Yours faithfully,",
            sign: [f(v, "name"), f(v, "addr"), `Mobile: ${f(v, "phone")}`],
            date: `Date: ${f(v, "date")}`,
          },
  },
  {
    id: "office-leave",
    name: { bn: "অফিসে ছুটির আবেদন", en: "Leave application (office)" },
    fields: [
      { k: "to", bn: "প্রাপক (পদবি)", en: "To (designation)", ph: { bn: "ব্যবস্থাপক, মানবসম্পদ বিভাগ", en: "The Manager, HR" } },
      { k: "org", bn: "প্রতিষ্ঠানের নাম", en: "Organisation" },
      { k: "desig", bn: "আপনার পদবি ও বিভাগ", en: "Your designation and department" },
      { k: "kind", bn: "ছুটির ধরন", en: "Type of leave", ph: { bn: "নৈমিত্তিক ছুটি", en: "casual leave" } },
      { k: "reason", bn: "কারণ", en: "Reason" },
      { k: "from", bn: "শুরুর তারিখ", en: "From", date: true },
      { k: "till", bn: "শেষ তারিখ", en: "To", date: true },
      { k: "days", bn: "মোট দিন", en: "Total days" },
      ...commonSign,
    ],
    render: (v, lang) =>
      lang === "bn"
        ? {
            to: ["বরাবর", f(v, "to"), f(v, "org")],
            subject: `${f(v, "days")} দিনের ${f(v, "kind", "ছুটি")}র জন্য আবেদন।`,
            salutation: "জনাব,",
            body: [
              `বিনীত নিবেদন এই যে, আমি ${f(v, "desig")} হিসেবে কর্মরত আছি। ${f(v, "reason")} কারণে আমার ${f(v, "from")} থেকে ${f(v, "till")} পর্যন্ত মোট ${f(v, "days")} দিনের ${f(v, "kind", "ছুটি")} প্রয়োজন। ছুটিকালীন আমার দায়িত্ব সহকর্মীকে বুঝিয়ে দেওয়া হবে।`,
              "অতএব, অনুগ্রহপূর্বক উক্ত ছুটি মঞ্জুর করে বাধিত করবেন।",
            ],
            closing: "বিনীত,",
            sign: [f(v, "name"), f(v, "desig")],
            date: `তারিখ: ${f(v, "date")}`,
          }
        : {
            to: ["To", f(v, "to"), f(v, "org")],
            subject: `Application for ${f(v, "days")} days of ${f(v, "kind", "leave")}.`,
            salutation: "Dear Sir/Madam,",
            body: [
              `I am working as ${f(v, "desig")}. Due to ${f(v, "reason")}, I need ${f(v, "days")} days of ${f(v, "kind", "leave")} from ${f(v, "from")} to ${f(v, "till")}. I will hand over my responsibilities to a colleague during this period.`,
              "I would be grateful if you kindly approve my leave.",
            ],
            closing: "Sincerely,",
            sign: [f(v, "name"), f(v, "desig")],
            date: `Date: ${f(v, "date")}`,
          },
  },
  {
    id: "testimonial-request",
    name: { bn: "প্রশংসাপত্র/প্রত্যয়নপত্রের আবেদন", en: "Testimonial / certificate request" },
    fields: [
      { k: "head", bn: "প্রাপক (পদবি)", en: "To (designation)", ph: { bn: "অধ্যক্ষ", en: "The Principal" } },
      { k: "inst", bn: "প্রতিষ্ঠানের নাম ও ঠিকানা", en: "Institution name and address" },
      { k: "exam", bn: "পরীক্ষা ও সাল", en: "Exam and year", ph: { bn: "এইচএসসি ২০২৫", en: "HSC 2025" } },
      { k: "group", bn: "বিভাগ/গ্রুপ", en: "Group" },
      { k: "roll", bn: "রোল নম্বর", en: "Roll number" },
      { k: "result", bn: "ফলাফল (জিপিএ)", en: "Result (GPA)" },
      { k: "purpose", bn: "কেন প্রয়োজন", en: "Purpose", ph: { bn: "বিশ্ববিদ্যালয়ে ভর্তির জন্য", en: "university admission" } },
      ...commonSign,
    ],
    render: (v, lang) =>
      lang === "bn"
        ? {
            to: ["বরাবর", f(v, "head", "অধ্যক্ষ"), f(v, "inst")],
            subject: "প্রশংসাপত্রের জন্য আবেদন।",
            salutation: "জনাব,",
            body: [
              `বিনীত নিবেদন এই যে, আমি আপনার প্রতিষ্ঠান থেকে ${f(v, "exam")} পরীক্ষায় ${f(v, "group")} বিভাগে অংশগ্রহণ করে জিপিএ ${f(v, "result")} পেয়ে উত্তীর্ণ হয়েছি। আমার রোল নম্বর ${f(v, "roll")}। ${f(v, "purpose")} আমার একটি প্রশংসাপত্র প্রয়োজন।`,
              "অতএব, মহোদয়ের নিকট আবেদন, আমাকে একটি প্রশংসাপত্র প্রদান করে বাধিত করবেন।",
            ],
            closing: "বিনীত নিবেদক,",
            sign: [f(v, "name"), `${f(v, "exam")}, রোল: ${f(v, "roll")}`],
            date: `তারিখ: ${f(v, "date")}`,
          }
        : {
            to: ["To", f(v, "head", "The Principal"), f(v, "inst")],
            subject: "Application for a testimonial.",
            salutation: "Sir/Madam,",
            body: [
              `I passed the ${f(v, "exam")} examination from your institution in the ${f(v, "group")} group with GPA ${f(v, "result")} (roll ${f(v, "roll")}). I need a testimonial for ${f(v, "purpose")}.`,
              "I therefore request you to kindly issue me a testimonial.",
            ],
            closing: "Yours obediently,",
            sign: [f(v, "name"), `${f(v, "exam")}, Roll: ${f(v, "roll")}`],
            date: `Date: ${f(v, "date")}`,
          },
  },
  {
    id: "citizenship-request",
    name: { bn: "নাগরিকত্ব/চারিত্রিক সনদের আবেদন", en: "Citizenship / character certificate request" },
    fields: [
      { k: "to", bn: "প্রাপক", en: "To", ph: { bn: "চেয়ারম্যান, ১নং ……… ইউনিয়ন পরিষদ", en: "The Chairman, ……… Union Parishad" } },
      { k: "kind", bn: "কোন সনদ", en: "Which certificate", ph: { bn: "নাগরিকত্ব সনদ", en: "citizenship certificate" } },
      { k: "father", bn: "পিতার নাম", en: "Father's name" },
      { k: "addr", bn: "ঠিকানা (গ্রাম, ওয়ার্ড, ডাকঘর)", en: "Address (village, ward, post office)" },
      { k: "purpose", bn: "কেন প্রয়োজন", en: "Purpose", ph: { bn: "চাকরির আবেদনের জন্য", en: "a job application" } },
      ...commonSign,
    ],
    render: (v, lang) =>
      lang === "bn"
        ? {
            to: ["বরাবর", f(v, "to")],
            subject: `${f(v, "kind", "সনদ")} প্রদানের জন্য আবেদন।`,
            salutation: "জনাব,",
            body: [
              `বিনীত নিবেদন এই যে, আমি ${f(v, "name")}, পিতা: ${f(v, "father")}, ঠিকানা: ${f(v, "addr")}। আমি জন্মসূত্রে বাংলাদেশের নাগরিক এবং আপনার এলাকার একজন স্থায়ী বাসিন্দা। ${f(v, "purpose")} আমার একটি ${f(v, "kind", "সনদ")} প্রয়োজন।`,
              `অতএব, মহোদয়ের নিকট প্রার্থনা, আমাকে একটি ${f(v, "kind", "সনদ")} প্রদান করে বাধিত করবেন।`,
            ],
            closing: "বিনীত নিবেদক,",
            sign: [f(v, "name"), f(v, "addr")],
            date: `তারিখ: ${f(v, "date")}`,
          }
        : {
            to: ["To", f(v, "to")],
            subject: `Application for a ${f(v, "kind", "certificate")}.`,
            salutation: "Sir,",
            body: [
              `I, ${f(v, "name")}, son/daughter of ${f(v, "father")}, of ${f(v, "addr")}, am a citizen of Bangladesh by birth and a permanent resident of your area. I need a ${f(v, "kind", "certificate")} for ${f(v, "purpose")}.`,
              `I therefore request you to kindly issue me a ${f(v, "kind", "certificate")}.`,
            ],
            closing: "Yours faithfully,",
            sign: [f(v, "name"), f(v, "addr")],
            date: `Date: ${f(v, "date")}`,
          },
  },
  {
    id: "authorization",
    name: { bn: "অনুমতিপত্র / ক্ষমতাপত্র (Authorization letter)", en: "Authorization letter" },
    fields: [
      { k: "to", bn: "প্রাপক (অফিস/কর্মকর্তা)", en: "To (office/officer)", ph: { bn: "উপপরিচালক, বিভাগীয় পাসপোর্ট ও ভিসা অফিস", en: "The Deputy Director, Regional Passport Office" } },
      { k: "task", bn: "কোন কাজের জন্য", en: "For what", ph: { bn: "আমার পাসপোর্ট সংগ্রহ", en: "collecting my passport" } },
      { k: "ref", bn: "আবেদন/রেফারেন্স নম্বর", en: "Application/reference number" },
      { k: "rep", bn: "প্রতিনিধির নাম", en: "Representative's name" },
      { k: "relation", bn: "সম্পর্ক", en: "Relationship", ph: { bn: "ভাই", en: "brother" } },
      { k: "repnid", bn: "প্রতিনিধির এনআইডি নম্বর", en: "Representative's NID number" },
      { k: "mynid", bn: "আপনার এনআইডি/পাসপোর্ট নম্বর", en: "Your NID/passport number" },
      { k: "phone", bn: "আপনার মোবাইল", en: "Your mobile" },
      ...commonSign,
    ],
    render: (v, lang) =>
      lang === "bn"
        ? {
            to: ["বরাবর", f(v, "to")],
            subject: `${f(v, "task")}-এর জন্য প্রতিনিধি নিয়োগের অনুমতিপত্র।`,
            salutation: "জনাব,",
            body: [
              `আমি ${f(v, "name")} (এনআইডি/পাসপোর্ট নং: ${f(v, "mynid")}), বিশেষ কারণে নিজে উপস্থিত হতে না পারায় আমার ${f(v, "relation")} ${f(v, "rep")} (এনআইডি নং: ${f(v, "repnid")})-কে ${f(v, "task")}-এর জন্য আমার পক্ষে প্রতিনিধি হিসেবে মনোনীত করছি। আবেদন/রেফারেন্স নম্বর: ${f(v, "ref")}।`,
              "তাঁর স্বাক্ষর নিচে সত্যায়িত করা হলো। অনুগ্রহপূর্বক তাঁর নিকট উক্ত কাজটি সম্পন্ন/হস্তান্তর করার জন্য অনুরোধ করছি।",
              `প্রতিনিধির স্বাক্ষর: ____________________`,
            ],
            closing: "বিনীত,",
            sign: [f(v, "name"), `মোবাইল: ${f(v, "phone")}`],
            date: `তারিখ: ${f(v, "date")}`,
          }
        : {
            to: ["To", f(v, "to")],
            subject: `Authorization letter for ${f(v, "task")}.`,
            salutation: "Dear Sir/Madam,",
            body: [
              `I, ${f(v, "name")} (NID/passport no. ${f(v, "mynid")}), am unable to attend in person and hereby authorize my ${f(v, "relation")}, ${f(v, "rep")} (NID no. ${f(v, "repnid")}), to act on my behalf for ${f(v, "task")}. Application/reference number: ${f(v, "ref")}.`,
              "Their signature is attested below. Kindly complete/hand over the matter to them.",
              "Representative's signature: ____________________",
            ],
            closing: "Sincerely,",
            sign: [f(v, "name"), `Mobile: ${f(v, "phone")}`],
            date: `Date: ${f(v, "date")}`,
          },
  },
];
