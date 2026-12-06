// Server-rendered page bodies shared by the bn (/) and en (/en/) routes.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, PRESETS, getPreset, type Category, type Preset, type Spec } from "@/data/presets";
import { TOOLS, TOOL_GROUPS, getTool, type ToolGroup, type ToolPage } from "@/data/tools";
import { n, ui, type L10n } from "@/lib/i18n";
import { absUrl, href, REPO_URL, SITE_NAME, SITE_URL, type Lang } from "@/lib/site";
import { Footer, Header } from "./Shell";
import { PresetTool, ToolRenderer } from "./ToolRenderer";
import HomeSearch, { type SearchItem } from "./HomeSearch";
import ShareBar from "./ShareBar";

export { allSlugs } from "@/data/routes";

function alternates(lang: Lang, slug = ""): Metadata["alternates"] {
  return {
    canonical: absUrl(lang, slug),
    languages: { bn: absUrl("bn", slug), en: absUrl("en", slug), "x-default": absUrl("bn", slug) },
  };
}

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
      images: [{ url: SITE_URL + "/og.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: full, description },
  };
}

export function homeMeta(lang: Lang): Metadata {
  return meta(
    lang,
    "",
    lang === "bn" ? "ছবি, স্বাক্ষর ও ডকুমেন্ট রিসাইজ — সব বাংলাদেশি ফর্মের জন্য, ফ্রি" : "Photo, signature & document resizer for every Bangladeshi form — free",
    ui.tagline[lang] + ". " + ui.privacy[lang] + ".",
  );
}

export function slugMeta(slug: string, lang: Lang): Metadata {
  const p = getPreset(slug);
  if (p) return meta(lang, slug, p.title[lang], p.desc[lang]);
  const t = getTool(slug);
  if (t) return meta(lang, slug, t.title[lang], t.desc[lang]);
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
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-8 pt-4">{children}</main>
      <Footer lang={lang} />
    </>
  );
}

function Crumbs({ lang, items }: { lang: Lang; items: { name: string; slug?: string }[] }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3 text-xs text-slate-500">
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
    <ul className="mb-5 flex flex-wrap gap-2 text-xs font-medium">
      {[`🔒 ${lang === "bn" ? "আপলোড হয় না" : "No upload"}`, `🆓 ${ui.free[lang]}`, `👤 ${ui.noSignup[lang]}`, `📱 ${lang === "bn" ? "মোবাইলে চলে" : "Works on mobile"}`].map((x) => (
        <li key={x} className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 ring-1 ring-emerald-200">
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
export function HomePage({ lang }: { lang: Lang }) {
  const cats = Object.keys(CATEGORIES) as Category[];
  const groups = Object.keys(TOOL_GROUPS) as ToolGroup[];
  const items: SearchItem[] = [
    ...PRESETS.map((p) => ({ href: href(lang, p.slug), icon: CAT_ICON[p.category], name: p.name[lang], hay: [p.name.bn, p.name.en, p.slug, ...p.keywords].join(" ").toLowerCase() })),
    ...TOOLS.map((t) => ({ href: href(lang, t.slug), icon: t.icon, name: t.name[lang], hay: [t.name.bn, t.name.en, t.slug, ...t.keywords].join(" ").toLowerCase() })),
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME[lang],
    url: absUrl(lang),
    inLanguage: lang === "bn" ? "bn-BD" : "en",
    description: ui.tagline[lang],
  };
  return (
    <Page lang={lang}>
      <JsonLd data={ld} />
      <section className="py-8 text-center sm:py-12">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
          {lang === "bn" ? (
            <>
              ফর্মের <span className="text-emerald-600">ছবি, স্বাক্ষর ও কাগজপত্র</span>
              <br className="hidden sm:block" /> ঠিক মাপে — ফোনেই, ফ্রি
            </>
          ) : (
            <>
              <span className="text-emerald-600">Photos, signatures & documents</span>
              <br className="hidden sm:block" /> sized right for every BD form
            </>
          )}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
          {lang === "bn"
            ? "টেলিটক, বিসিএস, ভর্তি, ডিভি লটারি, ভিসা — ফর্ম বাছুন, ছবি দিন, ডাউনলোড করুন। দোকানে যেতে হবে না।"
            : "Teletalk, BCS, admission, DV lottery, visas — pick the form, add a photo, download. No computer shop needed."}
        </p>
        <HomeSearch lang={lang} items={items} />
        <p className="mt-4 text-sm font-medium text-emerald-700">🔒 {ui.privacy[lang]}</p>
      </section>

      <section id="forms" className="scroll-mt-20">
        <h2 className="mb-1 text-2xl font-bold">{ui.forms[lang]}</h2>
        <p className="mb-4 text-sm text-slate-500">{lang === "bn" ? "প্রতিটি মাপ অফিসিয়াল সার্কুলার/ওয়েবসাইট থেকে যাচাই করা, সূত্রসহ।" : "Every spec is checked against the official circular or website, with the source shown."}</p>
        {cats.map((c) => {
          const list = PRESETS.filter((p) => p.category === c);
          if (!list.length) return null;
          return (
            <div key={c} className="mb-6">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                {CAT_ICON[c]} {CATEGORIES[c][lang]}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => (
                  <Card key={p.slug} lang={lang} slug={p.slug} icon={CAT_ICON[c]} name={p.name[lang]} sub={presetSub(lang, p)} />
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section id="tools" className="mt-10 scroll-mt-20">
        <h2 className="mb-4 text-2xl font-bold">{ui.tools[lang]}</h2>
        {groups.map((g) => (
          <div key={g} className="mb-6">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">{TOOL_GROUPS[g][lang]}</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.filter((t) => t.group === g && !t.variant).map((t) => (
                <Card key={t.slug} lang={lang} slug={t.slug} icon={t.icon} name={t.name[lang]} />
              ))}
            </div>
          </div>
        ))}
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {TOOLS.filter((t) => t.variant).map((t) => (
            <Link key={t.slug} href={href(lang, t.slug)} className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-emerald-100">
              {t.name[lang]}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          { i: "🔒", t: lang === "bn" ? "১০০% প্রাইভেট" : "100% private", d: lang === "bn" ? "এনআইডি, সার্টিফিকেট, ছবি — কিছুই সার্ভারে যায় না। সব কাজ আপনার ডিভাইসে।" : "NID, certificates, photos — nothing goes to a server. Everything runs on your device." },
          { i: "✅", t: lang === "bn" ? "সঠিক মাপ, সূত্রসহ" : "Correct specs, with sources", d: lang === "bn" ? "প্রতিটি ফর্মের মাপ অফিসিয়াল উৎস থেকে যাচাই করা এবং তারিখসহ উল্লেখ করা।" : "Every form's spec is checked against the official source and dated." },
          { i: "⚡", t: lang === "bn" ? "দ্রুত ও হালকা" : "Fast & light", d: lang === "bn" ? "সাধারণ ফোনে, ধীর নেটেও চলে। একবার খুললে অফলাইনেও কাজ করে।" : "Runs on basic phones and slow networks. Works offline after the first visit." },
        ].map((f) => (
          <div key={f.t} className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
            <p className="text-2xl">{f.i}</p>
            <p className="mt-2 font-bold">{f.t}</p>
            <p className="mt-1 text-sm text-slate-600">{f.d}</p>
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

export function SlugPage({ slug, lang }: { slug: string; lang: Lang }) {
  const p = getPreset(slug);
  if (p) return <PresetPage p={p} lang={lang} />;
  const t = getTool(slug);
  if (t) return <ToolPageView t={t} lang={lang} />;
  if (slug === "about") return <AboutPage lang={lang} />;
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
      <Crumbs lang={lang} items={[{ name: CATEGORIES[p.category][lang], slug: "" }, { name: p.name[lang] }]} />
      <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{p.h1[lang]}</h1>
      <p className="mb-4 mt-2 text-slate-600">{p.desc[lang]}</p>
      <TrustBar lang={lang} />
      {!p.infoOnly && <PresetTool lang={lang} photo={p.photo} signature={p.signature} slug={p.slug} />}
      <ShareBar lang={lang} title={p.h1[lang]} url={absUrl(lang, p.slug)} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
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
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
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
          <li>{bn ? "AI ব্যাকগ্রাউন্ড রিমুভার প্রথমবার Hugging Face থেকে একটি ওপেন মডেল (MODNet, ~৭ MB) এবং এই সাইট থেকে ONNX রানটাইম ডাউনলোড করে। আপনার ছবি কোথাও পাঠানো হয় না।" : "The first time, the AI background remover downloads an open model (MODNet, ~7 MB) from Hugging Face and the ONNX runtime from this site. Your photo is never sent anywhere."}</li>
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
