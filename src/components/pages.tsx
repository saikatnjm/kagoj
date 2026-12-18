// Server-rendered page bodies shared by the bn (/) and en (/en/) routes.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, PRESETS, getPreset, type Category, type Preset, type Spec } from "@/data/presets";
import { TOOLS, TOOL_GROUPS, getTool, type ToolGroup, type ToolPage } from "@/data/tools";
import { n, ui, type L10n } from "@/lib/i18n";
import { absUrl, asset, AUTHOR, href, REPO_URL, SITE_NAME, SITE_URL, type Lang } from "@/lib/site";
import { Footer, Header, TabBar } from "./Shell";
import { PresetTool, ToolRenderer } from "./ToolRenderer";
import HomeSearch from "./HomeSearch";
import ShareBar from "./ShareBar";
import { GUIDES, getGuide, type Guide } from "@/data/guides";
import { HUBS, getHub, type Hub } from "@/data/hubs";
import { KITS, getKit, type Kit } from "@/data/kits";
import type { CheckItem } from "./KitChecklist";
import KitStatus from "./KitStatus";
import LazyMount from "./LazyMount";
import type { CalMeta } from "./AdmissionCalendar";
import { AdmissionCalendar, EligibilityChecker, FileTray, KitChecklist, UpdatesBoard } from "./lazy";
import type { EligMeta } from "./tools/EligibilityChecker";
import OG_SLUGS from "@/data/og.json";
import { CAL_NAMES, calendarEvents, calendarFaq, calendarWindows } from "@/data/calendar";

export { allSlugs } from "@/data/routes";

function alternates(lang: Lang, slug = ""): Metadata["alternates"] {
  return {
    canonical: absUrl(lang, slug),
    languages: { bn: absUrl("bn", slug), en: absUrl("en", slug), "x-default": absUrl("bn", slug) },
  };
}

const OG = new Set<string>(OG_SLUGS);

function meta(lang: Lang, slug: string, title: string, description: string): Metadata {
  const full = `${title} | ${SITE_NAME[lang]}`;
  return {
    title: full,
    description,
    alternates: alternates(lang, slug),
    openGraph: {
      title: full,
      description,
      url: absUrl(lang, slug),
      siteName: SITE_NAME[lang],
      locale: lang === "bn" ? "bn_BD" : "en_US",
      type: "website",
      images: [{ url: OG.has(slug) ? `${SITE_URL}/og/${lang}/${slug}.png` : SITE_URL + "/og.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [OG.has(slug) ? `${SITE_URL}/og/${lang}/${slug}.png` : SITE_URL + "/og.png"] },
  };
}

export function homeMeta(lang: Lang): Metadata {
  return meta(
    lang,
    "",
    lang === "bn" ? "ছবি-স্বাক্ষর রিসাইজ, পিডিএফ, দরখাস্ত, বাংলা টাইপ — সব কাগজপত্রের ফ্রি টুল" : "Photo & signature resizer, PDF, letters, Bangla typing — free paperwork tools for Bangladesh",
    lang === "bn"
      ? "চাকরি, ভর্তি ও ভিসার ছবি-স্বাক্ষর ঠিক মাপে, ছবি KB কমানো, পিডিএফ বানানো ও ছোট করা, দরখাস্ত ও সিভি, বাংলা টাইপ, ছবি থেকে লেখা, জমির হিসাব — ফোনেই, ফ্রি। " + ui.privacy[lang] + "।"
      : "Exact-size photos & signatures for jobs, admission and visas, shrink images, make and compress PDFs, letters and CVs, Bangla typing, OCR, land maths — free on your phone. " + ui.privacy[lang] + ".",
  );
}

export function slugMeta(slug: string, lang: Lang): Metadata {
  const k = getKit(slug);
  if (k?.title && k.desc) return meta(lang, slug, k.title[lang], k.desc[lang]);
  const p = getPreset(slug);
  if (p) return meta(lang, slug, p.title[lang], p.desc[lang]);
  const t = getTool(slug);
  if (t) return meta(lang, slug, t.title[lang], t.desc[lang]);
  const h = getHub(slug);
  if (h) return meta(lang, slug, h.title[lang], h.desc[lang]);
  const g = getGuide(slug);
  if (g) return meta(lang, slug, g.title[lang], g.desc[lang]);
  if (slug === "updates")
    return meta(
      lang,
      slug,
      lang === "bn" ? "সার্কুলার ও ভর্তির নোটিশ — অফিসিয়াল সাইট থেকে, ফোনে অ্যালার্ট (ফ্রি)" : "Circulars & admission notices — from official sites, phone alerts (free)",
      lang === "bn"
        ? "বিসিএস, প্রাথমিক শিক্ষক, কারিগরি বোর্ড, বিইউপি, রাবি, রুয়েটসহ অফিসিয়াল সাইটের নতুন নোটিশ প্রতি ১৫ মিনিটে দেখা হয়। এক ট্যাপে ফোনে অ্যালার্ট — বিজ্ঞাপন নেই, সাইন-আপ নেই।"
        : "New notices from official sites — BCS, primary teacher, technical board, BUP, RU, RUET — checked every 15 minutes. One-tap phone alerts — no ads, no sign-up.",
    );
  if (slug === "admission-calendar")
    return meta(
      lang,
      slug,
      lang === "bn" ? "ভর্তি পরীক্ষার তারিখ ২০২৬-২৭ — সব বিশ্ববিদ্যালয়ের আবেদন ও পরীক্ষার ক্যালেন্ডার" : "Admission Calendar 2026-27 — application deadlines & exam dates for every university",
      lang === "bn"
        ? "ঢাবি, গুচ্ছ, মেডিকেল, বুয়েট, রুয়েট, কুয়েট, কৃষি গুচ্ছ, জাবি, রাবি, বিইউপি — কবে আবেদন শেষ, কবে পরীক্ষা, কত দিন বাকি। এক চাপে ফোনের ক্যালেন্ডারে রিমাইন্ডার। চাকরির শেষ তারিখও।"
        : "DU, GST, medical, BUET, RUET, KUET, agriculture cluster, JU, RU, BUP — application deadlines, exam dates and days left. Add reminders to your phone calendar in one tap. Job deadlines too.",
    );
  if (slug === "admission-eligibility-checker")
    return meta(
      lang,
      slug,
      lang === "bn" ? "ভর্তি যোগ্যতা যাচাই ২০২৬-২৭ — জিপিএ দিয়ে দেখুন কোন বিশ্ববিদ্যালয়ে আবেদন করতে পারবেন" : "Admission Eligibility Checker 2026-27 — see which universities you can apply to by GPA",
      lang === "bn"
        ? "এসএসসি ও এইচএসসি জিপিএ, বিভাগ আর সাল দিন — ঢাবি, গুচ্ছ, মেডিকেল, বুয়েট, রুয়েট, কুয়েট, জাবি, রাবি, বিইউপি, কৃষি গুচ্ছের কোন ইউনিটে আবেদনের যোগ্যতা আছে, না থাকলে কেন — অফিসিয়াল সার্কুলার অনুযায়ী।"
        : "Enter your SSC & HSC GPA, stream and years — see which units of DU, GST, medical, BUET, RUET, KUET, JU, RU, BUP and the agriculture cluster you qualify for, and why not — per the official circulars.",
    );
  if (slug === "forms")
    return meta(
      lang,
      slug,
      lang === "bn" ? "সব ফর্মের ছবি ও স্বাক্ষরের মাপ — চাকরি, ভর্তি, ভিসা, এনআইডি (অফিসিয়াল)" : "Photo & signature sizes for every Bangladeshi form — jobs, admission, visa, NID",
      lang === "bn"
        ? "টেলিটক, বিসিএস, পুলিশ, সেনাবাহিনী, ঢাবি, গুচ্ছ, মেডিকেল, পাসপোর্ট, ডিভি লটারি — প্রতিটি ফর্মের ছবি ও স্বাক্ষরের মাপ অফিসিয়াল সূত্রসহ, আর এক চাপে ঠিক মাপে বানানোর টুল। ফ্রি, আপলোড ছাড়া।"
        : "Teletalk, BCS, police, army, DU, GST, medical, passport, DV lottery — every form's photo & signature spec with the official source, and a one-tap tool to make it. Free, no upload.",
    );
  if (slug === "tools")
    return meta(
      lang,
      slug,
      lang === "bn" ? "সব ফ্রি টুল — ছবি রিসাইজ, পিডিএফ, বাংলা টাইপ, দরখাস্ত, জিপিএ, হিসাব" : "All free tools — image resize, PDF, Bangla typing, letters, GPA, calculators",
      lang === "bn"
        ? "ছবির KB কমানো, ছবি থেকে পিডিএফ, পিডিএফ ছোট ও জোড়া, ফোনে স্ক্যান, বাংলা টাইপ ও ওসিআর, দরখাস্ত ও সিভি, জিপিএ, বয়স ও জমির হিসাব — সব ফোনেই, ফ্রি, ফাইল আপলোড ছাড়া।"
        : "Shrink image KB, image to PDF, compress and merge PDF, phone scanner, Bangla typing and OCR, letters and CVs, GPA, age and land calculators — all on your phone, free, no upload.",
    );
  if (slug === "about")
    return meta(lang, slug, lang === "bn" ? "আমাদের সম্পর্কে ও প্রাইভেসি" : "About & privacy", lang === "bn" ? "কাগজ কীভাবে কাজ করে, কেন ফাইল আপলোড হয় না, এবং মাপগুলো কোথা থেকে নেওয়া।" : "How Kagoj works, why files are never uploaded, and where the specs come from.");
  return {};
}

// ─────────────── JSON-LD ───────────────
function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

function appLd(lang: Lang, slug: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: absUrl(lang, slug),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    inLanguage: lang === "bn" ? "bn-BD" : "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
    publisher: { "@type": "Organization", name: SITE_NAME[lang], url: absUrl(lang) },
  };
}

function crumbsLd(lang: Lang, items: { name: string; slug: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absUrl(lang, it.slug) })),
  };
}

function faqLd(lang: Lang, faq: { q: L10n; a: L10n }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
  };
}

function howToLd(lang: Lang, name: string, steps: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    totalTime: "PT2M",
    estimatedCost: { "@type": "MonetaryAmount", currency: "BDT", value: "0" },
    step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })),
  };
}

// ─────────────── Building blocks ───────────────
function Page({ lang, slug, children }: { lang: Lang; slug?: string; children: React.ReactNode }) {
  return (
    <>
      <Header lang={lang} slug={slug} />
      <main className="kg-page mx-auto w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-3 sm:pt-4 lg:pt-6">{children}</main>
      <Footer lang={lang} />
      <TabBar lang={lang} slug={slug} />
    </>
  );
}

function Crumbs({ lang, items }: { lang: Lang; items: { name: string; slug?: string }[] }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3 hidden text-xs text-slate-500 sm:block">
      <Link href={href(lang)} className="hover:underline">
        {ui.home[lang]}
      </Link>
      {items.map((it) => (
        <span key={it.name}>
          {" / "}
          {it.slug !== undefined ? (
            <Link href={href(lang, it.slug)} className="hover:underline">
              {it.name}
            </Link>
          ) : (
            <span className="text-slate-700">{it.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

function TrustBar({ lang }: { lang: Lang }) {
  return (
    <ul className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 text-xs font-medium sm:mx-0 sm:mb-5 sm:flex-wrap sm:px-0">
      {[`🔒 ${lang === "bn" ? "আপলোড হয় না" : "No upload"}`, `🆓 ${ui.free[lang]}`, `👤 ${ui.noSignup[lang]}`, `📱 ${lang === "bn" ? "মোবাইলে চলে" : "Works on mobile"}`].map((x) => (
        <li key={x} className="shrink-0 whitespace-nowrap rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 ring-1 ring-emerald-200">
          {x}
        </li>
      ))}
    </ul>
  );
}

function SpecTable({ lang, p }: { lang: Lang; p: Preset }) {
  const rows: [string, Spec][] = [];
  if (p.photo) rows.push([ui.photo[lang], p.photo]);
  if (p.signature) rows.push([ui.signature[lang], p.signature]);
  if (!rows.length) return null;
  const bgText = (s: Spec) =>
    s.bg === "white" ? (lang === "bn" ? "সাদা" : "White") : s.bg === "white-offwhite" ? (lang === "bn" ? "হালকা/সাদা" : "Plain light / white") : lang === "bn" ? "উল্লেখ নেই" : "Not stated";
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] overflow-hidden rounded-xl text-sm ring-1 ring-slate-200">
        <thead className="bg-slate-100 text-left">
          <tr>
            <th className="p-3"></th>
            <th className="p-3">{ui.size[lang]}</th>
            <th className="p-3">{ui.maxSize[lang]}</th>
            <th className="p-3">{ui.format[lang]}</th>
            <th className="p-3">{ui.background[lang]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, s]) => (
            <tr key={label} className="border-t border-slate-200 bg-white">
              <th className="p-3 text-left">{label}</th>
              <td className="p-3">
                {n(s.width, lang)} × {n(s.height, lang)} px
                {s.exact && <span className="ml-1 text-xs text-amber-700">({lang === "bn" ? "হুবহু" : "exact"})</span>}
                {s.range && (
                  <span className="block text-xs text-slate-500">
                    {lang === "bn" ? "গ্রহণযোগ্য" : "accepted"}: {n(s.range.min, lang)}–{n(s.range.max, lang)} px
                  </span>
                )}
              </td>
              <td className="p-3">
                {s.maxKB ? `≤ ${n(s.maxKB, lang)} KB` : lang === "bn" ? "উল্লেখ নেই" : "Not stated"}
                {s.minKB ? <span className="block text-xs text-slate-500">≥ {n(s.minKB, lang)} KB</span> : null}
              </td>
              <td className="p-3">JPG</td>
              <td className="p-3">{bgText(s)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sources({ lang, p }: { lang: Lang; p: Preset }) {
  return (
    <section className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm ring-1 ring-amber-200">
      <h2 className="mb-2 font-bold text-amber-900">📌 {ui.source[lang]}</h2>
      <ul className="space-y-3">
        {p.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener nofollow" className="break-words font-medium text-amber-900 underline">
              {s.label}
            </a>
            {s.quote && <blockquote className="mt-1 border-l-4 border-amber-300 pl-3 italic text-slate-700">“{s.quote}”</blockquote>}
            <p className="mt-1 text-xs text-slate-500">
              {ui.checkedOn[lang]}: {n(s.checkedOn, lang)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-amber-900">{ui.verifyNote[lang]}</p>
      <a href={`${REPO_URL}/issues/new?labels=spec&title=${encodeURIComponent("Spec: " + p.slug)}`} rel="noopener" className="mt-1 inline-block text-xs underline">
        {ui.reportWrong[lang]}
      </a>
    </section>
  );
}

function Steps({ lang, steps }: { lang: Lang; steps: string[] }) {
  return (
    <section className="prose-kagoj">
      <h2>{ui.howTo[lang]}</h2>
      <ol className="list-decimal space-y-1 pl-6">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  );
}

function Faq({ lang, faq }: { lang: Lang; faq: { q: L10n; a: L10n }[] }) {
  return (
    <section className="prose-kagoj">
      <h2>{ui.faq[lang]}</h2>
      <div className="space-y-2">
        {faq.map((f) => (
          <details key={f.q.en} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
            <summary className="cursor-pointer font-medium">{f.q[lang]}</summary>
            <p className="mt-2">{f.a[lang]}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Card({ lang, slug, icon, name, sub }: { lang: Lang; slug: string; icon: string; name: string; sub?: string }) {
  return (
    <Link href={href(lang, slug)} className="group flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-emerald-400">
      <span className="text-2xl" aria-hidden>
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-slate-900 group-hover:text-emerald-700">{name}</span>
        {sub && <span className="block text-xs text-slate-500">{sub}</span>}
      </span>
    </Link>
  );
}

function presetSub(lang: Lang, p: Preset): string {
  if (p.infoOnly) return lang === "bn" ? "তথ্য: আপলোড লাগে না" : "Info: no upload needed";
  const parts: string[] = [];
  if (p.photo) parts.push(`${n(p.photo.width, lang)}×${n(p.photo.height, lang)}${p.photo.maxKB ? ` · ${n(p.photo.maxKB, lang)}KB` : ""}`);
  if (p.signature) parts.push(`✍️ ${n(p.signature.width, lang)}×${n(p.signature.height, lang)}`);
  return parts.join("  ");
}

const CAT_ICON: Record<Category, string> = { "govt-job": "🏛️", admission: "🎓", visa: "✈️", id: "🪪" };

const GENERIC_FAQ: { q: L10n; a: L10n }[] = [
  {
    q: { bn: "আমার ছবি বা ডকুমেন্ট কি কোথাও আপলোড হয়?", en: "Are my photos or documents uploaded anywhere?" },
    a: {
      bn: "না। কাগজের সব টুল আপনার ব্রাউজারেই চলে। ফাইল আপনার ফোন বা কম্পিউটার থেকে কোথাও যায় না, আমাদের কোনো সার্ভারও নেই।",
      en: "No. Every Kagoj tool runs inside your browser. Files never leave your phone or computer — we don't even have a server.",
    },
  },
  {
    q: { bn: "এটা কি সত্যিই ফ্রি?", en: "Is it really free?" },
    a: { bn: "হ্যাঁ, সম্পূর্ণ ফ্রি, কোনো সাইন-আপ বা ওয়াটারমার্ক নেই।", en: "Yes — completely free, no sign-up, no watermark." },
  },
  {
    q: { bn: "ইন্টারনেট ছাড়া চলবে?", en: "Does it work offline?" },
    a: {
      bn: "একবার পেজটি খুললে বেশিরভাগ টুল অফলাইনেও চলে। AI ব্যাকগ্রাউন্ড রিমুভারের জন্য প্রথমবার মডেল ডাউনলোড করতে ইন্টারনেট লাগে।",
      en: "After you open a page once, most tools work offline. The AI background remover needs internet the first time to download its model.",
    },
  },
];

function photoSteps(lang: Lang, p: Preset): string[] {
  const s = p.photo;
  const g = p.signature;
  if (lang === "bn")
    return [
      "উপরে 'ছবি বাছাই করুন' চাপুন অথবা ক্যামেরায় নতুন ছবি তুলুন (হালকা রঙের দেয়ালের সামনে, সামনে থেকে আলো)।",
      "আঙুল দিয়ে টেনে ও জুম করে মুখটি সবুজ ডিম্বাকৃতি গাইডের মধ্যে বসান।",
      ...(s?.bg === "white" ? ["'সাদা ব্যাকগ্রাউন্ড (AI)' চালু করুন — এই ফর্মে সাদা ব্যাকগ্রাউন্ড লাগে।"] : []),
      `ফলাফলে দেখুন: ${s ? `${n(s.width, lang)}×${n(s.height, lang)} পিক্সেল${s.maxKB ? `, ${n(s.maxKB, lang)} KB-এর নিচে` : ""}` : ""} — সবুজ টিক থাকলে ঠিক আছে।`,
      "'ডাউনলোড' চেপে ফাইলটি সেভ করুন, তারপর ফর্মে আপলোড করুন।",
      ...(g ? [`স্বাক্ষরের জন্য উপরে 'স্বাক্ষর' ট্যাব বাছুন: সাদা কাগজে কালো কালিতে সই করে ছবি তুলুন, 'কাগজ সাদা করুন' চালু রাখুন — ${n(g.width, lang)}×${n(g.height, lang)} পিক্সেলে তৈরি হবে।`] : []),
    ];
  return [
    "Tap 'Choose photo' above or take a new one with the camera (in front of a light wall, light facing you).",
    "Drag and zoom so your face sits inside the green oval guide.",
    ...(s?.bg === "white" ? ["Turn on 'White background (AI)' — this form needs a white background."] : []),
    `Check the result: ${s ? `${s.width}×${s.height} px${s.maxKB ? `, under ${s.maxKB} KB` : ""}` : ""} — a green tick means it's ready.`,
    "Tap Download to save the file, then upload it to the form.",
    ...(g ? [`For the signature, switch to the 'Signature' tab: sign in black ink on white paper, photograph it and keep 'Whiten paper' on — it comes out at ${g.width}×${g.height} px.`] : []),
  ];
}

// ─────────────── Pages ───────────────
const QUICK: { slug: string; icon: string; bg: string; bn: string; en: string }[] = [
  { slug: "updates", icon: "🔔", bg: "bg-rose-100", bn: "সার্কুলার ও ভর্তি", en: "Notices & alerts" },
  { slug: "photo-signature-resize", icon: "🖼️", bg: "bg-emerald-100", bn: "ছবি রিসাইজ", en: "Resize photo" },
  { slug: "compress-image", icon: "🗜️", bg: "bg-sky-100", bn: "ছবি KB কমান", en: "Shrink image" },
  { slug: "image-to-pdf", icon: "📄", bg: "bg-rose-100", bn: "ছবি → পিডিএফ", en: "Image → PDF" },
  { slug: "compress-pdf", icon: "📉", bg: "bg-amber-100", bn: "পিডিএফ ছোট", en: "Shrink PDF" },
  { slug: "document-scanner", icon: "📷", bg: "bg-violet-100", bn: "ফোনে স্ক্যান", en: "Scan" },
  { slug: "application-letter", icon: "✉️", bg: "bg-teal-100", bn: "দরখাস্ত", en: "Letter" },
  { slug: "cv-maker", icon: "📋", bg: "bg-indigo-100", bn: "সিভি/বায়োডাটা", en: "CV maker" },
  { slug: "bangla-typing", icon: "⌨️", bg: "bg-lime-100", bn: "বাংলা টাইপ", en: "Bangla typing" },
  { slug: "bangla-ocr", icon: "🔍", bg: "bg-cyan-100", bn: "ছবি থেকে লেখা", en: "Image to text" },
  { slug: "passport-photo-print", icon: "🖨️", bg: "bg-pink-100", bn: "ছবি প্রিন্ট", en: "Photo print" },
  { slug: "nid-card-print", icon: "🪪", bg: "bg-yellow-100", bn: "এনআইডি প্রিন্ট", en: "NID print" },
];

function Tile({ lang, slug, icon, name, bg = "bg-slate-100" }: { lang: Lang; slug: string; icon: string; name: string; bg?: string }) {
  return (
    <Link href={href(lang, slug)} className="kg-tap group flex flex-col items-center gap-1.5 rounded-2xl p-2 text-center hover:bg-white hover:shadow-md active:bg-slate-100">
      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-sm ring-1 ring-black/5 transition group-hover:scale-105 sm:h-16 sm:w-16 sm:text-3xl ${bg}`} aria-hidden>
        {icon}
      </span>
      <span className="text-[13px] font-medium leading-tight text-slate-800 sm:text-sm">{name}</span>
    </Link>
  );
}

function MiniCard({ lang, slug, icon, name, sub }: { lang: Lang; slug: string; icon: string; name: string; sub?: string }) {
  return (
    <Link href={href(lang, slug)} className="kg-tap group flex min-w-0 items-start gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 hover:shadow-md hover:ring-emerald-400 active:bg-emerald-50 lg:gap-3 lg:p-4">
      <span className="text-lg lg:text-2xl" aria-hidden>
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold leading-snug text-slate-900 group-hover:text-emerald-700 lg:text-base">{name}</span>
        {sub && <span className="block truncate text-[11px] text-slate-500 lg:text-xs">{sub}</span>}
      </span>
    </Link>
  );
}

export function HomePage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const cats = Object.keys(CATEGORIES) as Category[];
  const groups = Object.keys(TOOL_GROUPS) as ToolGroup[];
  const org = SITE_URL + "/#organization";
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: SITE_NAME.en,
        alternateName: SITE_NAME.bn,
        url: absUrl("bn"),
        logo: SITE_URL + asset("/icon-512.png"),
        sameAs: [REPO_URL],
        founder: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.github },
      },
      {
        "@type": "WebSite",
        "@id": absUrl(lang) + "#website",
        name: SITE_NAME[lang],
        alternateName: SITE_NAME[bn ? "en" : "bn"],
        url: absUrl(lang),
        inLanguage: bn ? "bn-BD" : "en",
        description: ui.tagline[lang],
        publisher: { "@id": org },
      },
    ],
  };
  return (
    <Page lang={lang}>
      <JsonLd data={ld} />
      <section className="-mx-4 bg-gradient-to-b from-emerald-50 to-white px-4 pt-4 pb-3 text-center sm:-mx-6 sm:px-6 sm:pt-10 lg:-mx-8 lg:px-8 lg:pt-14 lg:pb-8">
        <h1 className="text-[23px] font-extrabold leading-tight text-slate-900 sm:text-5xl">
          {bn ? (
            <>
              সব <span className="text-emerald-600">কাগজপত্রের কাজ</span> এক জায়গায়
              <br />
              <span className="text-base font-bold text-slate-700 sm:text-3xl">ফোনেই, ফ্রি, আপলোড ছাড়া</span>
            </>
          ) : (
            <>
              All your <span className="text-emerald-600">paperwork tools</span> in one place
              <br />
              <span className="text-base font-bold text-slate-700 sm:text-3xl">on your phone, free, no upload</span>
            </>
          )}
        </h1>
        <p className="mx-auto mt-3 hidden max-w-2xl text-slate-600 sm:block sm:text-lg">
          {bn
            ? "চাকরি, ভর্তি, ভিসার ছবি-স্বাক্ষর ঠিক মাপে · পিডিএফ বানানো ও ছোট করা · দরখাস্ত, সিভি · বাংলা টাইপ · জমির হিসাব — দোকানে যেতে হবে না।"
            : "Exact-size photos & signatures for jobs, admission, visas · make & shrink PDFs · letters, CVs · Bangla typing · land maths — no computer shop needed."}
        </p>
        <HomeSearch lang={lang} />
        <p className="mt-2 text-xs font-medium text-emerald-700 sm:mt-3 sm:text-sm">🔒 {ui.privacy[lang]}</p>
      </section>

      <section aria-label={bn ? "জনপ্রিয় কাজ" : "Popular tasks"} className="mt-2 grid grid-cols-4 gap-1 sm:grid-cols-6 sm:gap-3 lg:mt-6 lg:gap-5">
        {QUICK.map((q) => (
          <Tile key={q.slug} lang={lang} slug={q.slug} icon={q.icon} name={q[lang]} bg={q.bg} />
        ))}
      </section>

      <section aria-label={bn ? "ভর্তি মৌসুম" : "Admission season"} className="mt-6 grid gap-2 sm:grid-cols-2 lg:mt-10 lg:gap-4">
        <Link href={href(lang, "admission-calendar")} className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-4 text-white shadow-md transition hover:shadow-lg lg:p-5">
          <span className="text-3xl lg:text-4xl" aria-hidden>
            📅
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-bold leading-snug lg:text-xl">{bn ? "ভর্তি পরীক্ষা কবে? ২০২৬-২৭ ক্যালেন্ডার" : "When are the exams? 2026-27 calendar"}</span>
            <span className="block text-sm text-white/85">{bn ? "আবেদনের শেষ দিন, পরীক্ষা, কত দিন বাকি — ফোনে রিমাইন্ডার" : "Deadlines, exams, days left — phone reminders"}</span>
          </span>
          <span className="ml-auto text-xl transition group-hover:translate-x-1" aria-hidden>
            →
          </span>
        </Link>
        <Link href={href(lang, "admission-eligibility-checker")} className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 p-4 text-white shadow-md transition hover:shadow-lg lg:p-5">
          <span className="text-3xl lg:text-4xl" aria-hidden>
            ✅
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-bold leading-snug lg:text-xl">{bn ? "কোথায় আবেদন করতে পারবেন?" : "Where can you apply?"}</span>
            <span className="block text-sm text-white/85">{bn ? "জিপিএ দিন — সব বিশ্ববিদ্যালয়ের যোগ্যতা এক চাপে" : "Enter your GPA — every university's rules at once"}</span>
          </span>
          <span className="ml-auto text-xl transition group-hover:translate-x-1" aria-hidden>
            →
          </span>
        </Link>
      </section>

      <KitStrip lang={lang} />

      <section id="forms" className="mt-8 scroll-mt-20 lg:mt-12" aria-labelledby="browse-forms">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="browse-forms" className="text-xl font-bold lg:text-2xl">{bn ? "ফর্ম অনুযায়ী ছবি ও স্বাক্ষর" : "Photo & signature by form"}</h2>
          <Link href={href(lang, "forms")} className="shrink-0 text-sm font-semibold text-emerald-700 hover:underline">
            {bn ? "সব ফর্ম →" : "All forms →"}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
          {cats.map((c) => (
            <Link key={c} href={href(lang, "forms") + `#cat-${c}`} className="kg-tap flex items-center gap-2 rounded-2xl bg-white p-3 ring-1 ring-slate-200 hover:ring-emerald-400 lg:p-4">
              <span className="text-2xl" aria-hidden>
                {CAT_ICON[c]}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-snug text-slate-900 lg:text-base">{CATEGORIES[c][lang]}</span>
                <span className="block text-xs text-slate-500">{bn ? `${n(PRESETS.filter((p) => p.category === c).length, lang)}টি ফর্ম` : `${PRESETS.filter((p) => p.category === c).length} forms`}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="tools" className="mt-8 scroll-mt-20 lg:mt-12" aria-labelledby="browse-tools">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 id="browse-tools" className="text-xl font-bold lg:text-2xl">{bn ? "টুলের ধরন" : "Tool types"}</h2>
          <Link href={href(lang, "tools")} className="shrink-0 text-sm font-semibold text-emerald-700 hover:underline">
            {bn ? "সব টুল →" : "All tools →"}
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {groups.map((g) => (
            <Link key={g} href={href(lang, "tools") + `#grp-${g}`} className="kg-tap rounded-full bg-white px-3.5 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:ring-emerald-400">
              {TOOL_GROUPS[g][lang]}
            </Link>
          ))}
          {GUIDES.length > 0 && (
            <Link href={href(lang, "forms") + "#guides"} className="kg-tap rounded-full bg-white px-3.5 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:ring-emerald-400">
              {bn ? "📘 কীভাবে করবেন" : "📘 How-to guides"}
            </Link>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-bold">{bn ? "মানুষ যা খোঁজে" : "Popular searches"}</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {TOOLS.filter((t) => t.variant).map((t) => (
            <Link key={t.slug} href={href(lang, t.slug)} className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-emerald-100">
              {t.name[lang]}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-3 sm:grid-cols-3">
        {[
          { i: "🔒", t: bn ? "১০০% প্রাইভেট" : "100% private", d: bn ? "এনআইডি, সার্টিফিকেট, ছবি — কিছুই সার্ভারে যায় না। সব কাজ আপনার ডিভাইসে।" : "NID, certificates, photos — nothing goes to a server. Everything runs on your device." },
          { i: "✅", t: bn ? "সঠিক মাপ, সূত্রসহ" : "Correct specs, with sources", d: bn ? "প্রতিটি ফর্মের মাপ অফিসিয়াল উৎস থেকে যাচাই করা এবং তারিখসহ উল্লেখ করা।" : "Every form's spec is checked against the official source and dated." },
          { i: "⚡", t: bn ? "দ্রুত ও হালকা" : "Fast & light", d: bn ? "সাধারণ ফোনে, ধীর নেটেও চলে। একবার খুললে অফলাইনেও কাজ করে।" : "Runs on basic phones and slow networks. Works offline after the first visit." },
        ].map((f) => (
          <div key={f.t} className="flex gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <p className="text-2xl">{f.i}</p>
            <div>
              <p className="font-bold">{f.t}</p>
              <p className="mt-1 text-sm text-slate-600">{f.d}</p>
            </div>
          </div>
        ))}
      </section>
      <div className="mt-8">
        <Faq lang={lang} faq={GENERIC_FAQ} />
        <JsonLd data={faqLd(lang, GENERIC_FAQ)} />
      </div>
    </Page>
  );
}

/** Application kits: a swipeable row on phones, a grid from tablet width up. */
function KitStrip({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  if (!KITS.length) return null;
  return (
    <section className="mt-8 lg:mt-12" aria-labelledby="kits">
      <h2 id="kits" className="text-xl font-bold lg:text-2xl">📦 {bn ? "আবেদন কিট" : "Application kits"}</h2>
      <p className="mb-3 text-sm text-slate-600">{bn ? "তারিখ, যোগ্যতা, চেকলিস্ট আর ফাইল তৈরির টুল — অফিসিয়াল সূত্র থেকে, এক পাতায়।" : "Dates, eligibility, a checklist and the tools to make your files — from official sources, on one page."}</p>
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:gap-3 xl:grid-cols-4">
        {KITS.map((k) => {
          const p = getPreset(k.slug);
          const g = getGuide(k.slug);
          const icon = p ? CAT_ICON[p.category] : (g?.icon ?? "📦");
          return (
            <div key={k.slug} className="w-[44%] shrink-0 snap-start sm:w-auto [&>a]:h-full">
              <MiniCard lang={lang} slug={k.slug} icon={icon} name={(p?.name ?? g?.name ?? k.session)[lang]} sub={k.session[lang]} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Sticky, swipeable section chips for the long Forms / Tools tab pages. */
function JumpChips({ lang, chips }: { lang: Lang; chips: { id: string; label: string }[] }) {
  return (
    <nav
      className="no-scrollbar sticky top-[calc(3.25rem+env(safe-area-inset-top,0px))] z-20 -mx-4 mb-4 flex gap-2 overflow-x-auto border-b border-slate-100 bg-white/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:top-14 lg:-mx-8 lg:px-8"
      aria-label={lang === "bn" ? "বিভাগ" : "Sections"}
    >
      {chips.map((c) => (
        <a key={c.id} href={`#${c.id}`} className="kg-tap shrink-0 rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-emerald-50">
          {c.label}
        </a>
      ))}
    </nav>
  );
}

function FormsPage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const cats = Object.keys(CATEGORIES) as Category[];
  const chips = [
    ...cats.map((c) => ({ id: `cat-${c}`, label: `${CAT_ICON[c]} ${CATEGORIES[c][lang]}` })),
    ...(GUIDES.length ? [{ id: "guides", label: bn ? "📘 কীভাবে করবেন" : "📘 How-to guides" }] : []),
  ];
  const title = bn ? "সব ফর্মের ছবি ও স্বাক্ষরের মাপ" : "Photo & signature sizes for every form";
  return (
    <Page lang={lang} slug="forms">
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: title, slug: "forms" }])} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{title}</h1>
      <p className="mb-3 mt-1 text-sm text-slate-600 sm:text-base">{bn ? "চাকরি, ভর্তি, ভিসা ও পরিচয়পত্র — প্রতিটি মাপ অফিসিয়াল সূত্র থেকে, এক চাপে ঠিক মাপে বানান।" : "Jobs, admission, visas and ID — every spec from the official source, made to size in one tap."}</p>
      <JumpChips lang={lang} chips={chips} />
      <KitStrip lang={lang} />
      <section id="forms" className="mt-8 scroll-mt-32 lg:mt-12">
        <h2 className="text-xl font-bold lg:text-2xl">{bn ? "ফর্ম অনুযায়ী ছবি ও স্বাক্ষর" : "Photo & signature by form"}</h2>
        <p className="mb-4 text-sm text-slate-500">{bn ? "প্রতিটি মাপ অফিসিয়াল সার্কুলার/ওয়েবসাইট থেকে যাচাই করা, সূত্রসহ।" : "Every spec is checked against the official circular or website, with the source shown."}</p>
        {cats.map((c) => {
          const list = PRESETS.filter((p) => p.category === c);
          if (!list.length) return null;
          const hub = HUBS.find((h) => h.category === c);
          return (
            <div key={c} id={`cat-${c}`} className="mb-6 scroll-mt-32">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-slate-700">
                  {CAT_ICON[c]} {CATEGORIES[c][lang]}
                </h3>
                {hub && (
                  <Link href={href(lang, hub.slug)} className="shrink-0 text-sm font-medium text-emerald-700 hover:underline">
                    {bn ? "সব মাপের তালিকা →" : "All sizes table →"}
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:gap-3 xl:grid-cols-4">
                {list.map((p) => (
                  <MiniCard key={p.slug} lang={lang} slug={p.slug} icon={CAT_ICON[c]} name={p.name[lang]} sub={presetSub(lang, p)} />
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {GUIDES.length > 0 && (
        <section id="guides" className="mt-10 scroll-mt-32">
          <h2 className="text-2xl font-bold">{bn ? "কীভাবে করবেন — অফিসিয়াল নিয়ম" : "How-to guides — official rules"}</h2>
          <p className="mb-4 text-sm text-slate-500">{bn ? "সরকারি ওয়েবসাইট থেকে নেওয়া ধাপ ও কাগজপত্রের তালিকা, সূত্রসহ।" : "Steps and document lists from official government sites, with sources."}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {GUIDES.map((g) => (
              <MiniCard key={g.slug} lang={lang} slug={g.slug} icon={g.icon} name={g.name[lang]} />
            ))}
          </div>
        </section>
      )}

    </Page>
  );
}

function ToolsPage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const groups = Object.keys(TOOL_GROUPS) as ToolGroup[];
  const chips = groups.map((g) => ({ id: `grp-${g}`, label: TOOL_GROUPS[g][lang] }));
  const title = bn ? "সব টুল — ছবি, পিডিএফ, লেখা, হিসাব" : "All tools — photo, PDF, writing, calculators";
  return (
    <Page lang={lang} slug="tools">
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: title, slug: "tools" }])} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{title}</h1>
      <p className="mb-3 mt-1 text-sm text-slate-600 sm:text-base">{bn ? "সব কাজ আপনার ফোনেই হয় — কোনো ফাইল আপলোড হয় না, সাইন-আপ লাগে না।" : "Everything runs on your phone — no file is uploaded, no sign-up."}</p>
      <JumpChips lang={lang} chips={chips} />
      <section id="tools" className="scroll-mt-32">
                {groups.map((g) => (
          <div key={g} id={`grp-${g}`} className="mb-6 scroll-mt-32">
            <h3 className="mb-2 font-bold text-slate-700">{TOOL_GROUPS[g][lang]}</h3>
            <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 sm:gap-3 lg:gap-5">
              {TOOLS.filter((t) => t.group === g && !t.variant).map((t) => (
                <Tile key={t.slug} lang={lang} slug={t.slug} icon={t.icon} name={t.name[lang]} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">{bn ? "মানুষ যা খোঁজে" : "Popular searches"}</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {TOOLS.filter((t) => t.variant).map((t) => (
            <Link key={t.slug} href={href(lang, t.slug)} className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-emerald-100">
              {t.name[lang]}
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}

export function SlugPage({ slug, lang }: { slug: string; lang: Lang }) {
  const k = getKit(slug);
  if (k) return <KitPage k={k} lang={lang} />;
  const p = getPreset(slug);
  if (p) return <PresetPage p={p} lang={lang} />;
  const t = getTool(slug);
  if (t) return <ToolPageView t={t} lang={lang} />;
  const h = getHub(slug);
  if (h) return <HubPage h={h} lang={lang} />;
  const g = getGuide(slug);
  if (g) return <GuidePage g={g} lang={lang} />;
  if (slug === "about") return <AboutPage lang={lang} />;
  if (slug === "updates") return <UpdatesPage lang={lang} />;
  if (slug === "forms") return <FormsPage lang={lang} />;
  if (slug === "tools") return <ToolsPage lang={lang} />;
  if (slug === "admission-calendar") return <CalendarPage lang={lang} />;
  if (slug === "admission-eligibility-checker") return <EligibilityPage lang={lang} />;
  notFound();
}

function PresetPage({ p, lang }: { p: Preset; lang: Lang }) {
  const related = PRESETS.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 6);
  const steps = p.infoOnly ? [] : photoSteps(lang, p);
  const faq = [...(p.faq ?? []), ...GENERIC_FAQ.slice(0, 1)];
  return (
    <Page lang={lang} slug={p.slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: p.name[lang], slug: p.slug }])} />
      {!p.infoOnly && <JsonLd data={appLd(lang, p.slug, p.h1[lang], p.desc[lang])} />}
      {steps.length > 0 && <JsonLd data={howToLd(lang, p.h1[lang], steps)} />}
      <JsonLd data={faqLd(lang, faq)} />
      <Crumbs lang={lang} items={[{ name: CATEGORIES[p.category][lang], slug: HUBS.find((x) => x.category === p.category)?.slug ?? "" }, { name: p.name[lang] }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{p.h1[lang]}</h1>
      <p className="mb-4 mt-2 text-slate-600">{p.desc[lang]}</p>
      <TrustBar lang={lang} />
      {!p.infoOnly && <PresetTool lang={lang} photo={p.photo} signature={p.signature} slug={p.slug} />}
      <ShareBar lang={lang} title={p.h1[lang]} url={absUrl(lang, p.slug)} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
        <div className="min-w-0">
          {!p.infoOnly && (
            <section className="prose-kagoj">
              <h2>{ui.specs[lang]}</h2>
              <SpecTable lang={lang} p={p} />
            </section>
          )}
          {p.notes && (
            <ul className={`${p.infoOnly ? "" : "mt-4"} space-y-2`}>
              {p.notes[lang].map((x) => (
                <li key={x} className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900 ring-1 ring-sky-200">
                  ℹ️ {x}
                </li>
              ))}
            </ul>
          )}
          <Sources lang={lang} p={p} />
          {steps.length > 0 && <Steps lang={lang} steps={steps} />}
          {p.infoOnly && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {["nid-card-print", "passport-photo-print", "image-to-pdf", "document-scanner"].map((s) => {
                const t = getTool(s)!;
                return <Card key={s} lang={lang} slug={s} icon={t.icon} name={t.name[lang]} />;
              })}
            </div>
          )}
          <Faq lang={lang} faq={faq} />
        </div>
        <aside>
          <h2 className="mb-3 text-lg font-bold">{ui.related[lang]}</h2>
          <div className="grid gap-2">
            {related.map((r) => (
              <Card key={r.slug} lang={lang} slug={r.slug} icon={CAT_ICON[r.category]} name={r.name[lang]} sub={presetSub(lang, r)} />
            ))}
            {["photo-signature-resize", "compress-image", "image-to-pdf"].map((s) => {
              const t = getTool(s)!;
              return <Card key={s} lang={lang} slug={s} icon={t.icon} name={t.name[lang]} />;
            })}
          </div>
        </aside>
      </div>
    </Page>
  );
}

function ToolPageView({ t, lang }: { t: ToolPage; lang: Lang }) {
  const siblings = TOOLS.filter((x) => x.tool === t.tool && x.slug !== t.slug);
  const others = TOOLS.filter((x) => x.group === t.group && x.tool !== t.tool && !x.variant).slice(0, 4);
  const presets = t.group === "image" ? PRESETS.filter((p) => p.popular && !p.infoOnly).slice(0, 6) : [];
  const faq = [...(t.faq ?? []), ...GENERIC_FAQ];
  return (
    <Page lang={lang} slug={t.slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: t.name[lang], slug: t.slug }])} />
      <JsonLd data={appLd(lang, t.slug, t.h1[lang], t.desc[lang])} />
      {t.howto && <JsonLd data={howToLd(lang, t.h1[lang], t.howto[lang])} />}
      <JsonLd data={faqLd(lang, faq)} />
      <Crumbs lang={lang} items={[{ name: TOOL_GROUPS[t.group][lang], slug: "" }, { name: t.name[lang] }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{t.h1[lang]}</h1>
      <p className="mb-4 mt-2 text-slate-600">{t.desc[lang]}</p>
      <TrustBar lang={lang} />
      <ToolRenderer tool={t.tool} lang={lang} params={t.params} slug={t.slug} />
      <ShareBar lang={lang} title={t.h1[lang]} url={absUrl(lang, t.slug)} />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
        <div className="min-w-0">
          {t.howto && <Steps lang={lang} steps={t.howto[lang]} />}
          {presets.length > 0 && (
            <section className="prose-kagoj">
              <h2>{lang === "bn" ? "ফর্ম অনুযায়ী তৈরি মাপ" : "Ready-made form presets"}</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {presets.map((p) => (
                  <Card key={p.slug} lang={lang} slug={p.slug} icon={CAT_ICON[p.category]} name={p.name[lang]} sub={presetSub(lang, p)} />
                ))}
              </div>
            </section>
          )}
          <Faq lang={lang} faq={faq} />
        </div>
        <aside>
          <h2 className="mb-3 text-lg font-bold">{ui.related[lang]}</h2>
          <div className="grid gap-2">
            {[...siblings.slice(0, 8), ...others].map((x) => (
              <Card key={x.slug} lang={lang} slug={x.slug} icon={x.icon} name={x.name[lang]} />
            ))}
          </div>
        </aside>
      </div>
    </Page>
  );
}

function AboutPage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  return (
    <Page lang={lang} slug="about">
      <Crumbs lang={lang} items={[{ name: bn ? "আমাদের সম্পর্কে" : "About" }]} />
      <article className="prose-kagoj max-w-3xl">
        <h1 className="text-3xl font-extrabold">{bn ? "কাগজ সম্পর্কে" : "About Kagoj"}</h1>
        <p className="mt-3">
          {bn
            ? "চাকরি, ভর্তি, পাসপোর্ট বা ভিসার আবেদনে ছবি-স্বাক্ষর ঠিক মাপে করতে অনেকে কম্পিউটারের দোকানে টাকা দেন বা বিজ্ঞাপনে ভরা সাইটে ব্যক্তিগত ছবি আপলোড করেন। কাগজ সেই কাজটি বিনামূল্যে, আপনার নিজের ফোনেই করে দেয়।"
            : "To get photos and signatures right for job, admission, passport or visa applications, many people pay computer shops or upload personal photos to ad-filled sites. Kagoj does it for free, on your own phone."}
        </p>
        <h2>{bn ? "প্রাইভেসি" : "Privacy"}</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>{bn ? "সব প্রসেসিং আপনার ব্রাউজারে (Canvas, WebAssembly, Web Worker) হয়। আমাদের কোনো সার্ভার বা ডেটাবেস নেই।" : "All processing happens in your browser (Canvas, WebAssembly, Web Workers). We have no server or database."}</li>
          <li>{bn ? "AI ব্যাকগ্রাউন্ড রিমুভার প্রথমবার Hugging Face থেকে একটি ওপেন মডেল (MODNet, ~৭ MB) এবং jsDelivr থেকে ONNX রানটাইম ডাউনলোড করে। আপনার ছবি কোথাও পাঠানো হয় না।" : "The first time, the AI background remover downloads an open model (MODNet, ~7 MB) from Hugging Face and the ONNX runtime from jsDelivr. Your photo is never sent anywhere."}</li>
          <li>{bn ? "ছবি থেকে লেখা (OCR) টুল প্রথমবার jsDelivr থেকে Tesseract ইঞ্জিন ও বাংলা/ইংরেজি ভাষার ফাইল (~৫ MB) ডাউনলোড করে। ছবি আপনার ডিভাইসেই পড়া হয়।" : "The first time, the OCR tool downloads the Tesseract engine and Bangla/English language files (~5 MB) from jsDelivr. Your images are read on your device."}</li>
          <li>{bn ? "আমরা কুকি বা ট্র্যাকিং ব্যবহার করি না।" : "We use no cookies or tracking."}</li>
        </ul>
        <h2>{bn ? "মাপ কোথা থেকে আসে" : "Where the specs come from"}</h2>
        <p>
          {bn
            ? "প্রতিটি ফর্মের মাপ অফিসিয়াল ওয়েবসাইট বা সার্কুলার থেকে নেওয়া এবং প্রতিটি পেজে সূত্রের লিংক, উদ্ধৃতি ও যাচাইয়ের তারিখ দেওয়া আছে। কোনো মাপ ভুল বা পুরনো মনে হলে GitHub-এ জানান।"
            : "Each form's spec comes from its official website or circular, and every page shows the source link, a quote and the date it was checked. If something looks wrong or outdated, report it on GitHub."}
        </p>
        <h2>{bn ? "ওপেন সোর্স" : "Open source"}</h2>
        <p>
          <a href={REPO_URL} className="text-emerald-700 underline">
            {REPO_URL}
          </a>
        </p>
      </article>
    </Page>
  );
}

// ─────────────── Hub & guide pages ───────────────
function specCell(lang: Lang, s?: Spec): string {
  if (!s) return "—";
  const kb = s.maxKB ? ` · ≤${n(s.maxKB, lang)} KB` : "";
  return `${n(s.width, lang)}×${n(s.height, lang)}${kb}${s.exact ? (lang === "bn" ? " (ঠিক)" : " (exact)") : ""}`;
}

function HubPage({ h, lang }: { h: Hub; lang: Lang }) {
  const bn = lang === "bn";
  const list = PRESETS.filter((p) => p.category === h.category && !p.infoOnly);
  const faq = [...h.faq, ...GENERIC_FAQ.slice(0, 1)];
  const others = HUBS.filter((x) => x.slug !== h.slug);
  return (
    <Page lang={lang} slug={h.slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: h.name[lang], slug: h.slug }])} />
      <JsonLd data={faqLd(lang, faq)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: h.h1[lang],
          itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(lang, p.slug), name: p.name[lang] })),
        }}
      />
      <Crumbs lang={lang} items={[{ name: h.name[lang] }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{h.h1[lang]}</h1>
      <p className="mb-4 mt-2 text-slate-600">{h.intro[lang]}</p>
      <TrustBar lang={lang} />
      <div className="mt-4 overflow-x-auto rounded-2xl ring-1 ring-slate-200">
        <table className="w-full min-w-[560px] bg-white text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-3 py-2">{bn ? "ফর্ম" : "Form"}</th>
              <th className="px-3 py-2">{ui.photo[lang]} (px)</th>
              <th className="px-3 py-2">{ui.signature[lang]} (px)</th>
              <th className="px-3 py-2">{ui.background[lang]}</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((p) => (
              <tr key={p.slug} className="align-top">
                <td className="px-3 py-2 font-medium">
                  <Link href={href(lang, p.slug)} className="text-emerald-700 hover:underline">
                    {p.name[lang]}
                  </Link>
                  {getKit(p.slug) && <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">📦 {bn ? "কিট" : "Kit"}</span>}
                </td>
                <td className="px-3 py-2 tabular-nums">{specCell(lang, p.photo)}</td>
                <td className="px-3 py-2 tabular-nums">{specCell(lang, p.signature)}</td>
                <td className="px-3 py-2">{p.photo?.bg === "white" ? (bn ? "সাদা" : "White") : p.photo?.bg === "white-offwhite" ? (bn ? "সাদা/অফ-হোয়াইট" : "White/off-white") : "—"}</td>
                <td className="px-3 py-2">
                  <Link href={href(lang, p.slug)} className="whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700">
                    {bn ? "বানান →" : "Make →"}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {bn ? "— = সূত্রে উল্লেখ নেই। প্রতিটি সারির সূত্র ফর্মের পাতায় দেওয়া আছে। আবেদনের আগে নিজের সার্কুলার মিলিয়ে নিন।" : "— = not stated by the source. Each row's source is on the form's page. Always check your own circular before applying."}
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
        <Faq lang={lang} faq={faq} />
        <aside>
          <h2 className="mb-3 text-lg font-bold">{ui.related[lang]}</h2>
          <div className="grid gap-2">
            {others.map((o) => (
              <Card key={o.slug} lang={lang} slug={o.slug} icon={o.icon} name={o.name[lang]} />
            ))}
            {["photo-signature-resize", "photo-background-white", "compress-image"].map((s) => {
              const t = getTool(s);
              return t ? <Card key={s} lang={lang} slug={s} icon={t.icon} name={t.name[lang]} /> : null;
            })}
          </div>
        </aside>
      </div>
    </Page>
  );
}

function GuidePage({ g, lang }: { g: Guide; lang: Lang }) {
  const bn = lang === "bn";
  const faq = [...(g.faq ?? []), ...GENERIC_FAQ.slice(0, 1)];
  const steps = g.lists.find((l) => l.ordered);
  const others = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 6);
  return (
    <Page lang={lang} slug={g.slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: g.name[lang], slug: g.slug }])} />
      {steps && <JsonLd data={howToLd(lang, g.h1[lang], steps.items.map((i) => i[lang]))} />}
      <JsonLd data={faqLd(lang, faq)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title[lang],
          description: g.desc[lang],
          inLanguage: bn ? "bn-BD" : "en",
          dateModified: g.sources.map((s) => s.checkedOn).sort().at(-1) ?? "2026-12-07",
          mainEntityOfPage: absUrl(lang, g.slug),
          publisher: { "@type": "Organization", name: SITE_NAME[lang], url: absUrl(lang) },
        }}
      />
      <Crumbs lang={lang} items={[{ name: bn ? "কীভাবে করবেন" : "Guides" }, { name: g.name[lang] }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{g.h1[lang]}</h1>
      <p className="mt-2 text-slate-600">{g.intro[lang]}</p>
      {g.sources.length > 0 && (
        <a href={g.portal.url} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700">
          🔗 {bn ? "অফিসিয়াল পোর্টাল" : "Official portal"}: {g.portal.label}
        </a>
      )}
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
        <div className="min-w-0">
          {g.uploads && (
            <section className="mb-6 rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
              <h2 className="mb-2 font-bold text-emerald-900">📤 {bn ? "আপলোডের মাপ ও কাগজের টুল" : "Upload limits & the right tool"}</h2>
              <ul className="space-y-2">
                {g.uploads.map((u) => {
                  const t = u.tool ? getTool(u.tool) : undefined;
                  return (
                    <li key={u.what.en} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-sm ring-1 ring-emerald-100">
                      <span>
                        <b>{u.what[lang]}</b> — {u.spec[lang]}
                      </span>
                      {t && (
                        <Link href={href(lang, t.slug)} className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                          {t.icon} {t.name[lang]} →
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {g.lists.map((l) => (
            <section key={l.h.en} className="prose-kagoj">
              <h2>{l.h[lang]}</h2>
              {l.ordered ? (
                <ol className="list-decimal space-y-1.5 pl-6">
                  {l.items.map((i) => (
                    <li key={i.en}>{i[lang]}</li>
                  ))}
                </ol>
              ) : (
                <ul className="list-disc space-y-1.5 pl-6">
                  {l.items.map((i) => (
                    <li key={i.en}>{i[lang]}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          {g.fees && (
            <section className="prose-kagoj">
              <h2>{bn ? "ফি" : "Fees"}</h2>
              <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
                <table className="w-full bg-white text-sm">
                  <tbody className="divide-y divide-slate-100">
                    {g.fees.rows.map((r) => (
                      <tr key={r.item.en}>
                        <td className="px-3 py-2 font-medium">{r.item[lang]}</td>
                        <td className="px-3 py-2">{r.fee[lang]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-slate-500">{g.fees.note[lang]}</p>
            </section>
          )}
          {g.sources.length > 0 && (
            <section className="mt-6 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
              <h2 className="mb-2 font-bold text-amber-900">📌 {ui.source[lang]}</h2>
              <ul className="space-y-2 text-sm">
                {g.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener" className="font-medium text-amber-900 underline">
                      {s.label}
                    </a>
                    <span className="text-amber-800">
                      {" "}
                      · {ui.checkedOn[lang]} {n(s.checkedOn, lang)}
                    </span>
                    {s.quote && <blockquote className="mt-1 border-l-2 border-amber-300 pl-2 text-amber-900/80">“{s.quote}”</blockquote>}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-amber-800">{bn ? "কাগজ কোনো সরকারি প্রতিষ্ঠান নয়। নিয়ম ও ফি বদলাতে পারে — আবেদনের আগে অফিসিয়াল পোর্টালে মিলিয়ে নিন।" : "Kagoj is not a government service. Rules and fees can change — check the official portal before applying."}</p>
            </section>
          )}
          <Faq lang={lang} faq={faq} />
        </div>
        <aside>
          <h2 className="mb-3 text-lg font-bold">{bn ? "যে টুলগুলো কাজে লাগবে" : "Tools that help"}</h2>
          <div className="grid gap-2">
            {g.tools.map((s) => {
              const t = getTool(s);
              return t ? <Card key={s} lang={lang} slug={s} icon={t.icon} name={t.name[lang]} /> : null;
            })}
          </div>
          <h2 className="mb-3 mt-6 text-lg font-bold">{bn ? "আরও গাইড" : "More guides"}</h2>
          <div className="grid gap-2">
            {others.map((o) => (
              <Card key={o.slug} lang={lang} slug={o.slug} icon={o.icon} name={o.name[lang]} />
            ))}
          </div>
        </aside>
      </div>
    </Page>
  );
}

// ─────────────── Application kits ───────────────
function KitPage({ k, lang }: { k: Kit; lang: Lang }) {
  const bn = lang === "bn";
  const p = getPreset(k.slug);
  const g = getGuide(k.slug);
  const name = p?.name[lang] ?? g?.name[lang] ?? k.slug;
  const h1 = k.h1?.[lang] ?? p?.h1[lang] ?? g?.h1[lang] ?? name;
  const faq = [...(k.faq ?? []), ...(p?.faq ?? g?.faq ?? []), ...GENERIC_FAQ.slice(0, 1)];
  const sources = [...k.sources, ...(p?.sources ?? []), ...(g?.sources ?? [])].filter((s, i, a) => a.findIndex((x) => x.url === s.url) === i);
  const toolId = (i: number) => `kit-tool-${i + 1}`;
  const items: CheckItem[] = k.haveReady.map((h) => ({
    id: h.id,
    text: h.text[lang],
    note: h.note?.[lang],
    href: h.tool !== undefined ? `#${toolId(h.tool)}` : undefined,
  }));
  const related = p ? PRESETS.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 5) : [];
  const hub = p ? HUBS.find((x) => x.category === p.category) : undefined;
  return (
    <Page lang={lang} slug={k.slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name, slug: k.slug }])} />
      <JsonLd data={appLd(lang, k.slug, h1, (k.desc ?? p?.desc ?? g?.desc ?? k.summary)[lang])} />
      <JsonLd data={howToLd(lang, h1, k.steps.map((s) => s[lang]))} />
      <JsonLd data={faqLd(lang, faq)} />
      <Crumbs lang={lang} items={[...(hub ? [{ name: hub.name[lang], slug: hub.slug }] : []), { name }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{h1}</h1>

      <div className="mt-3 grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
      <section className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white p-4 ring-1 ring-emerald-200 lg:sticky lg:top-20 lg:p-5">
        <span className="inline-block rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">{k.session[lang]}</span>
        <KitStatus lang={lang} opens={k.window?.opens} closes={k.window?.closes} />
        <p className="mt-2 text-[15px] text-slate-700">{k.summary[lang]}</p>
        {k.dates && (
          <dl className="mt-3 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {k.dates.map((d) => (
              <div key={d.label.en} className="flex justify-between gap-2 rounded-lg bg-white px-3 py-1.5 ring-1 ring-emerald-100">
                <dt className="text-slate-600">{d.label[lang]}</dt>
                <dd className="font-semibold text-slate-900">{d.value[lang]}</dd>
              </div>
            ))}
          </dl>
        )}
        <a href={k.portal.url} target="_blank" rel="noopener" className="kg-tap mt-3 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 sm:inline-flex">
          🔗 {bn ? "অফিসিয়াল আবেদন" : "Apply officially"}: {k.portal.label}
        </a>
        <a href="#kit-tools" className="kg-tap mt-2 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-emerald-800 ring-1 ring-emerald-300 lg:hidden">
          🛠️ {bn ? "ছবি-স্বাক্ষর এখানেই বানান" : "Make your files here"} ↓
        </a>
        {CAL_NAMES[k.slug]?.track === "admission" && <SeasonLinks lang={lang} />}
      </section>

      <div>
        <KitChecklist lang={lang} storeKey={k.slug} items={items} />
      </div>
      </div>

      <section id="kit-tools" className="mt-6 scroll-mt-16 lg:mt-10">
        <h2 className="text-xl font-bold lg:text-2xl">🛠️ {bn ? "ফাইলগুলো এখানেই তৈরি করুন" : "Prepare your files right here"}</h2>
        <p className="mb-3 text-sm text-slate-500">
          {bn ? "প্রতিটি ফাইল ডাউনলোড করলে নিচের “আমার ফাইল”-এ জমা হবে — শেষে একসাথে ZIP নিন। সব কাজ আপনার ফোনেই।" : "Every file you download is also collected in “My files” below — grab them all as one ZIP at the end. Everything stays on your phone."}
        </p>
        <ol className="space-y-6">
          {k.tools.map((t, i) => {
            const tp = t.kind === "tool" ? getTool(t.slug) : undefined;
            const title = t.kind === "preset" ? (p?.signature ? (bn ? "ছবি ও স্বাক্ষর" : "Photo & signature") : bn ? "ছবি" : "Photo") : t.title[lang];
            return (
              <li key={i} id={toolId(i)} className="scroll-mt-20">
                <h3 className="mb-1 flex items-center gap-2 font-bold">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">{n(i + 1, lang)}</span>
                  {title}
                </h3>
                {t.kind === "tool" && <p className="mb-2 text-sm text-slate-600">{t.why[lang]}</p>}
                {t.kind === "preset" && p && !p.infoOnly && (
                  <LazyMount>
                    <PresetTool lang={lang} photo={p.photo} signature={p.signature} slug={p.slug} />
                  </LazyMount>
                )}
                {t.kind === "preset" && p && !p.infoOnly && (
                  <div className="mt-2 text-sm">
                    <SpecTable lang={lang} p={p} />
                  </div>
                )}
                {tp && (
                  <LazyMount>
                    <ToolRenderer tool={tp.tool} lang={lang} params={{ ...(tp.params ?? {}), ...(t.kind === "tool" ? t.params ?? {} : {}) }} slug={k.slug} />
                  </LazyMount>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <ShareBar lang={lang} title={h1} url={absUrl(lang, k.slug)} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
        <div className="min-w-0">
          <section className="prose-kagoj">
            <h2>{bn ? "আবেদনের ধাপ" : "How to apply"}</h2>
            <ol className="list-decimal space-y-1.5 pl-6">
              {k.steps.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ol>
          </section>
          {k.warnings && (
            <section className="mt-5 rounded-2xl bg-rose-50 p-4 ring-1 ring-rose-200">
              <h2 className="mb-2 font-bold text-rose-900">⚠️ {bn ? "যে ভুলগুলো এড়াবেন" : "Common mistakes to avoid"}</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-rose-900">
                {k.warnings.map((w) => (
                  <li key={w.en}>{w[lang]}</li>
                ))}
              </ul>
            </section>
          )}
          {k.eligibility && (
            <section className="prose-kagoj">
              <h2>{bn ? "যোগ্যতা (সংক্ষেপে)" : "Eligibility (in brief)"}</h2>
              <ul className="list-disc space-y-1.5 pl-6">
                {k.eligibility.map((e) => (
                  <li key={e.en}>{e[lang]}</li>
                ))}
              </ul>
            </section>
          )}
          {k.fees && (
            <section className="prose-kagoj">
              <h2>{bn ? "ফি" : "Fees"}</h2>
              <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
                <table className="w-full bg-white text-sm">
                  <tbody className="divide-y divide-slate-100">
                    {k.fees.rows.map((r) => (
                      <tr key={r.item.en}>
                        <td className="px-3 py-2 font-medium">{r.item[lang]}</td>
                        <td className="px-3 py-2">{r.fee[lang]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-slate-500">{k.fees.note[lang]}</p>
            </section>
          )}
          {p?.notes && (
            <ul className="mt-5 space-y-2">
              {p.notes[lang].map((x) => (
                <li key={x} className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900 ring-1 ring-sky-200">
                  ℹ️ {x}
                </li>
              ))}
            </ul>
          )}
          <section className="mt-6 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <h2 className="mb-2 font-bold text-amber-900">📌 {ui.source[lang]}</h2>
            <ul className="space-y-2 text-sm">
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener" className="font-medium text-amber-900 underline">
                    {s.label}
                  </a>
                  <span className="text-amber-800">
                    {" "}
                    · {ui.checkedOn[lang]} {n(s.checkedOn, lang)}
                  </span>
                  {s.quote && <blockquote className="mt-1 border-l-2 border-amber-300 pl-2 text-amber-900/80">“{s.quote}”</blockquote>}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-amber-800">{bn ? "কাগজ কোনো সরকারি প্রতিষ্ঠান নয়। তারিখ, ফি ও নিয়ম বদলাতে পারে — আবেদনের আগে অফিসিয়াল সার্কুলার মিলিয়ে নিন।" : "Kagoj is not an official body. Dates, fees and rules can change — check the official circular before applying."}</p>
          </section>
          <Faq lang={lang} faq={faq} />
        </div>
        <aside>
          {related.length > 0 && (
            <>
              <h2 className="mb-3 text-lg font-bold">{ui.related[lang]}</h2>
              <div className="grid gap-2">
                {related.map((r) => (
                  <Card key={r.slug} lang={lang} slug={r.slug} icon={CAT_ICON[r.category]} name={r.name[lang]} sub={presetSub(lang, r)} />
                ))}
              </div>
            </>
          )}
          {hub && (
            <Link href={href(lang, hub.slug)} className="mt-3 block text-sm font-medium text-emerald-700 hover:underline">
              {bn ? "সব মাপের তালিকা →" : "All sizes table →"}
            </Link>
          )}
        </aside>
      </div>
      <div className="h-20" aria-hidden />
      <FileTray lang={lang} zipName={`kagoj-${k.slug}`} />
    </Page>
  );
}

// ─────────────── Updates (live notices + alerts) ───────────────
function UpdatesPage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  return (
    <Page lang={lang} slug="updates">
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name: bn ? "আপডেট" : "Updates", slug: "updates" }])} />
      <Crumbs lang={lang} items={[{ name: bn ? "আপডেট" : "Updates" }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{bn ? "🔔 সার্কুলার ও ভর্তির আপডেট" : "🔔 Circulars & admission notices"}</h1>
      <p className="mb-5 mt-2 max-w-3xl text-slate-600">
        {bn
          ? "অফিসিয়াল সাইটগুলো আমরা প্রতি ১৫ মিনিটে দেখি। নতুন নোটিশ এলে এখানে “নতুন” চিহ্নসহ দেখাবে — আর 🔔 চাপলে আপনার ফোনে নোটিফিকেশন যাবে। ফ্রি, বিজ্ঞাপন নেই, সাইন-আপ নেই।"
          : "We check the official sites every 15 minutes. New notices show here marked “NEW” — tap 🔔 and you'll get a phone notification. Free, no ads, no sign-up."}
      </p>
      <UpdatesBoard lang={lang} />
    </Page>
  );
}

// ─────────────── Admission season: calendar + eligibility ───────────────
function calMeta(lang: Lang): CalMeta {
  const out: CalMeta = {};
  for (const [slug, m] of Object.entries(CAL_NAMES)) {
    if (!getKit(slug) && !getPreset(slug)) continue;
    out[slug] = { name: m.name[lang], track: m.track, icon: m.icon, href: href(lang, slug), url: absUrl(lang, slug) };
  }
  return out;
}

function SeasonLinks({ lang, here }: { lang: Lang; here?: string }) {
  const bn = lang === "bn";
  const links = [
    { slug: "admission-calendar", icon: "📅", t: bn ? "সব ভর্তির তারিখ" : "All admission dates" },
    { slug: "admission-eligibility-checker", icon: "✅", t: bn ? "জিপিএ দিয়ে যোগ্যতা যাচাই" : "Check eligibility by GPA" },
    { slug: "gpa-calculator", icon: "🎓", t: bn ? "জিপিএ ক্যালকুলেটর" : "GPA calculator" },
    { slug: "admission-photo-signature-size", icon: "🖼️", t: bn ? "সব ভর্তির ছবির মাপ" : "All admission photo sizes" },
  ].filter((l) => l.slug !== here);
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {links.map((l) => (
        <Link key={l.slug} href={href(lang, l.slug)} className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200 hover:ring-emerald-500">
          {l.icon} {l.t}
        </Link>
      ))}
    </div>
  );
}

function CalendarPage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const slug = "admission-calendar";
  const name = bn ? "ভর্তি ও চাকরির ক্যালেন্ডার" : "Admission & job calendar";
  const h1 = bn ? "📅 ভর্তি পরীক্ষার তারিখ ২০২৬-২৭: আবেদনের শেষ দিন ও পরীক্ষা এক পাতায়" : "📅 Admission calendar 2026-27: deadlines and exam dates on one page";
  const faq = [
    ...calendarFaq(),
    {
      q: { bn: "তারিখগুলো কোথা থেকে নেওয়া?", en: "Where do these dates come from?" },
      a: {
        bn: "প্রতিটি তারিখ সংশ্লিষ্ট বিশ্ববিদ্যালয় বা প্রতিষ্ঠানের অফিসিয়াল সার্কুলার/ওয়েবসাইট থেকে নেওয়া — সূত্রের লিংক ও উদ্ধৃতি প্রতিটির কিট পাতায় আছে। তারিখ বদলালে আমরা হালনাগাদ করি, তবু আবেদনের আগে অফিসিয়াল সাইট মিলিয়ে নিন।",
        en: "Every date is taken from the institution's official circular or website — the source link and quote are on each kit page. We update when dates change, but check the official site before applying.",
      },
    },
    {
      q: { bn: "ফোনে রিমাইন্ডার পাব কীভাবে?", en: "How do I get reminders on my phone?" },
      a: {
        bn: "📅 চাপলে একটি ক্যালেন্ডার ফাইল (.ics) নামবে — খুললেই ফোনের ক্যালেন্ডারে (Google Calendar ইত্যাদি) তারিখটি যোগ হবে, শেষ দিন ও পরীক্ষার আগের দিন রিমাইন্ডারসহ। ☆ দিয়ে নিজের তালিকা বানিয়ে সবগুলো একসাথে নিতে পারেন। কোনো অ্যাকাউন্ট লাগে না।",
        en: "Tap 📅 to download a calendar file (.ics) — open it and the date is added to your phone calendar (Google Calendar etc.) with a reminder the day before deadlines and exams. Star ☆ the ones you're applying to and add them all at once. No account needed.",
      },
    },
  ];
  return (
    <Page lang={lang} slug={slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name, slug }])} />
      <JsonLd data={faqLd(lang, faq)} />
      <Crumbs lang={lang} items={[{ name }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{h1}</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        {bn
          ? "কোন বিশ্ববিদ্যালয়ের আবেদন কবে শেষ, কবে প্রবেশপত্র, কবে পরীক্ষা — সব তারিখ অফিসিয়াল সার্কুলার থেকে, কত দিন বাকি সহ। ☆ দিয়ে নিজের তালিকা বানান, 📅 চাপলে ফোনের ক্যালেন্ডারে রিমাইন্ডার।"
          : "When each university's applications close, admit cards open and exams happen — every date from the official circular, with days left. Star ☆ your list, tap 📅 for a phone-calendar reminder."}
      </p>
      <SeasonLinks lang={lang} here={slug} />
      <div className="mt-5">
        <AdmissionCalendar lang={lang} events={calendarEvents()} meta={calMeta(lang)} windows={calendarWindows()} />
      </div>
      <ShareBar lang={lang} title={h1.replace(/^📅 /, "")} url={absUrl(lang, slug)} />
      <div className="mt-8 max-w-3xl">
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          {bn
            ? "যে প্রতিষ্ঠানের ২০২৬-২৭ সার্কুলার এখনো আসেনি (যেমন শাবিপ্রবি, চুয়েট, জাতীয় বিশ্ববিদ্যালয়, নার্সিং), সেগুলো সার্কুলার প্রকাশের পর যোগ হবে। নতুন নোটিশের অ্যালার্ট পেতে "
            : "Institutions whose 2026-27 circular isn't out yet (e.g. SUST, CUET, National University, nursing) are added once it's published. For alerts on new notices, see "}
          <Link href={href(lang, "updates")} className="font-semibold underline">
            {bn ? "আপডেট পাতা" : "the updates page"}
          </Link>
          {bn ? " দেখুন।" : "."}
        </p>
        <Faq lang={lang} faq={faq} />
      </div>
    </Page>
  );
}

function EligibilityPage({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const slug = "admission-eligibility-checker";
  const name = bn ? "ভর্তি যোগ্যতা যাচাই" : "Admission eligibility checker";
  const h1 = bn ? "✅ ভর্তি যোগ্যতা যাচাই ২০২৬-২৭: জিপিএ দিন, দেখুন কোথায় আবেদন করতে পারবেন" : "✅ Admission eligibility checker 2026-27: enter your GPA, see where you can apply";
  const cm = calMeta(lang);
  const meta: EligMeta = {};
  for (const [s, m] of Object.entries(cm)) {
    const k = getKit(s);
    meta[s] = { name: m.name, icon: m.icon, href: m.href, opens: k?.window?.opens, closes: k?.window?.closes };
  }
  const faq: { q: L10n; a: L10n }[] = [
    {
      q: { bn: "গুচ্ছে (GST) আবেদন করতে কত জিপিএ লাগে?", en: "What GPA do I need for the GST cluster?" },
      a: {
        bn: "A ইউনিট (বিজ্ঞান): এসএসসি ও এইচএসসি প্রতিটিতে ন্যূনতম ৩.০০, মোট ৬.৫০। B (মানবিক) ও C (বাণিজ্য): প্রতিটিতে ২.৭৫, মোট ৬.০০ — ৪র্থ বিষয়সহ।",
        en: "Unit A (Science): at least 3.00 in each of SSC and HSC, total 6.50. Units B (Humanities) and C (Commerce): 2.75 each, total 6.00 — 4th subject included.",
      },
    },
    {
      q: { bn: "মেডিকেলে আবেদনের যোগ্যতা কত?", en: "What's the eligibility for medical (MBBS)?" },
      a: {
        bn: "বিজ্ঞান বিভাগ, এসএসসি ও এইচএসসি মিলিয়ে মোট জিপিএ ন্যূনতম ৮.৫০ এবং এইচএসসিতে জীববিজ্ঞানে ৩.৫০ (উপজাতি/পার্বত্য কোটায় ৮.০০ ও ৩.০০)। এইচএসসি ২০২৫ বা ২০২৬; ২০২৩-এর আগের এসএসসি চলবে না।",
        en: "Science stream, SSC + HSC total GPA at least 8.50 and HSC Biology 3.50 (tribal/hill quota 8.00 and 3.00). HSC 2025 or 2026; SSC before 2023 is not eligible.",
      },
    },
    {
      q: { bn: "বুয়েটে আবেদন করতে কী লাগে?", en: "What do I need to apply to BUET?" },
      a: {
        bn: "এসএসসি ২০২৩ বা ২০২৪ (বিজ্ঞান, জিপিএ ৪.০০+) এবং এইচএসসি ২০২৬-এ জিপিএ ৫.০০, সাথে উচ্চতর গণিত, পদার্থ ও রসায়ন প্রতিটিতে জিপি ৫.০০। এই তিন বিষয়ের নম্বরে সেরা ১০,০০০ জন পরীক্ষা দিতে পারে।",
        en: "SSC 2023 or 2024 (science, GPA 4.00+) and HSC 2026 with GPA 5.00 and GP 5.00 in each of Higher Maths, Physics and Chemistry. The top 10,000 by those subjects' marks may sit.",
      },
    },
    {
      q: { bn: "ঢাবির বিজ্ঞান ইউনিটে কত জিপিএ লাগে?", en: "What GPA does DU's Science unit need?" },
      a: {
        bn: "বিজ্ঞান বিভাগ থেকে মোট ৮.০০ (প্রতিটিতে ৩.৫০); মানবিক/ব্যবসায় থেকে মোট ৭.৫০ (প্রতিটিতে ৩.০০)। এসএসসি ২০২১–২০২৪ ও এইচএসসি ২০২৬। ২০২৬-২৭ এর আবেদন শেষ হয়েছে।",
        en: "From Science: total 8.00 (3.50 each); from Humanities/Commerce: total 7.50 (3.00 each). SSC 2021–2024 and HSC 2026. 2026-27 applications have closed.",
      },
    },
    {
      q: { bn: "জিপিএ ৪র্থ বিষয়সহ দেব নাকি ছাড়া?", en: "Should I enter GPA with or without the 4th subject?" },
      a: {
        bn: "মার্কশিটে যে জিপিএ লেখা (৪র্থ বিষয়সহ) সেটাই দিন — গুচ্ছ, রাবি, জাবি ও কৃষি গুচ্ছের সার্কুলারে ৪র্থ বিষয়সহ জিপিএ ধরা হয়। ৪র্থ বিষয় ছাড়া জিপিএ জানতে জিপিএ ক্যালকুলেটর ব্যবহার করুন।",
        en: "Enter the GPA on your mark sheet (with the 4th subject) — the GST, RU, JU and agriculture-cluster circulars count it that way. To see your GPA without the 4th subject, use the GPA calculator.",
      },
    },
  ];
  return (
    <Page lang={lang} slug={slug}>
      <JsonLd data={crumbsLd(lang, [{ name: ui.home[lang], slug: "" }, { name, slug }])} />
      <JsonLd data={appLd(lang, slug, h1, bn ? "জিপিএ দিয়ে ভর্তির যোগ্যতা যাচাই" : "Check admission eligibility by GPA")} />
      <JsonLd data={faqLd(lang, faq)} />
      <Crumbs lang={lang} items={[{ name }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{h1}</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        {bn
          ? "বিভাগ, এসএসসি ও এইচএসসি জিপিএ আর পাসের সাল দিন — ঢাবি, গুচ্ছ, মেডিকেল, বুয়েট, রুয়েট, কুয়েট, জাবি, রাবি, বিইউপি, কৃষি গুচ্ছসহ কোন ইউনিটে শর্ত মিলছে আর কোথায় মিলছে না (কারণসহ) দেখুন। শর্তগুলো অফিসিয়াল সার্কুলার থেকে।"
          : "Enter your stream, SSC and HSC GPA and pass years — see which units of DU, GST, medical, BUET, RUET, KUET, JU, RU, BUP, the agriculture cluster and more you meet, and why not where you don't. Rules are from the official circulars."}
      </p>
      <SeasonLinks lang={lang} here={slug} />
      <div className="mt-5">
        <EligibilityChecker lang={lang} meta={meta} />
      </div>
      <ShareBar lang={lang} title={h1.replace(/^✅ /, "")} url={absUrl(lang, slug)} />
      <div className="mt-8 max-w-3xl">
        <Faq lang={lang} faq={faq} />
      </div>
    </Page>
  );
}
