import Link from "next/link";
import { DONATE_URL, href, REPO_URL, SITE_NAME, SPONSOR, type Lang } from "@/lib/site";
import { ui, type L10n } from "@/lib/i18n";
import { getTool } from "@/data/tools";
import { getPreset } from "@/data/presets";
import { getKit } from "@/data/kits";
import { getHub } from "@/data/hubs";
import { getGuide } from "@/data/guides";
import { CAL_NAMES } from "@/data/calendar";
import SearchButton from "./ui/SearchButton";
import TabPending from "./ui/TabPending";

export type Tab = "home" | "forms" | "tools" | "admission" | "updates";

/** Which bottom tab a page belongs to (decided at build time, no client JS). */
export function tabFor(slug: string): Tab | null {
  if (!slug) return "home";
  if (slug === "tools") return "tools";
  if (slug === "forms") return "forms";
  if (slug === "updates") return "updates";
  if (slug === "admission-calendar" || slug === "admission-eligibility-checker" || CAL_NAMES[slug]?.track === "admission") return "admission";
  if (getTool(slug)) return "tools";
  if (getPreset(slug) || getKit(slug) || getHub(slug) || getGuide(slug)) return "forms";
  return null;
}

const TAB_ROOT: Record<Tab, string> = { home: "", forms: "forms", tools: "tools", admission: "admission-calendar", updates: "updates" };
const TAB_LABEL: Record<Tab, L10n> = {
  home: { bn: "হোম", en: "Home" },
  forms: { bn: "ফর্ম", en: "Forms" },
  tools: { bn: "টুল", en: "Tools" },
  admission: { bn: "ভর্তি", en: "Admission" },
  updates: { bn: "আপডেট", en: "Updates" },
};
// 24px stroke icons (Lucide-style paths), drawn inline so the bar costs no requests
const TAB_ICON: Record<Tab, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  forms: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6",
  tools: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  admission: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 14l2 2 4-4",
  updates: "M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 20a1.9 1.9 0 0 0 3.4 0",
};
const TABS: Tab[] = ["home", "forms", "tools", "admission", "updates"];

function Icon({ d, className = "h-6 w-6" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}

const SUGGEST: { slug: string; icon: string; name: L10n }[] = [
  { slug: "photo-signature-resize", icon: "🖼️", name: { bn: "ছবি ও স্বাক্ষর রিসাইজ", en: "Resize photo & signature" } },
  { slug: "admission-calendar", icon: "📅", name: { bn: "ভর্তি পরীক্ষার তারিখ", en: "Admission exam dates" } },
  { slug: "compress-image", icon: "🗜️", name: { bn: "ছবির KB কমান", en: "Shrink image KB" } },
  { slug: "image-to-pdf", icon: "📄", name: { bn: "ছবি থেকে পিডিএফ", en: "Image to PDF" } },
  { slug: "compress-pdf", icon: "📉", name: { bn: "পিডিএফ ছোট করুন", en: "Compress PDF" } },
  { slug: "gpa-calculator", icon: "🎓", name: { bn: "জিপিএ ক্যালকুলেটর", en: "GPA calculator" } },
];

/**
 * App bar. Phones/tablets: back arrow (to the tab's root) on inner pages, logo, search, language.
 * Desktop (lg+): the same plus text links; the bottom tab bar is hidden there.
 */
export function Header({ lang, slug = "" }: { lang: Lang; slug?: string }) {
  const other: Lang = lang === "bn" ? "en" : "bn";
  const tab = tabFor(slug);
  const isRoot = !slug || (tab !== null && TAB_ROOT[tab] === slug);
  const up = isRoot ? null : tab ? TAB_ROOT[tab] : "";
  const suggest = SUGGEST.map((s) => ({ href: href(lang, s.slug), icon: s.icon, name: s.name[lang] }));
  return (
    <header className="kg-appbar sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-13 max-w-5xl items-center gap-1 px-2 sm:px-4 lg:h-14 lg:gap-3 lg:px-8 xl:max-w-6xl 2xl:max-w-7xl">
        {up !== null && (
          <Link href={href(lang, up)} aria-label={lang === "bn" ? "পেছনে" : "Back"} className="kg-tap flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 lg:hidden">
            <Icon d="M15 18l-6-6 6-6" />
          </Link>
        )}
        <Link href={href(lang)} className={`flex min-w-0 items-center gap-2 text-xl font-extrabold text-emerald-700 ${up === null ? "pl-2 lg:pl-0" : ""}`}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-base text-white">ক</span>
          {SITE_NAME[lang]}
        </Link>
        <nav className="ml-auto flex items-center gap-0.5 text-sm lg:gap-1" aria-label={lang === "bn" ? "প্রধান" : "Main"}>
          {(["forms", "tools", "admission", "updates"] as Tab[]).map((t) => (
            <Link
              key={t}
              href={href(lang, TAB_ROOT[t])}
              aria-current={tab === t ? "page" : undefined}
              className={`hidden rounded-lg px-3 py-2 font-medium hover:bg-slate-100 lg:block ${tab === t ? "bg-emerald-50 text-emerald-800" : t === "updates" ? "text-rose-700" : "text-slate-700"}`}
            >
              {t === "updates" ? "🔔 " : ""}
              {TAB_LABEL[t][lang]}
            </Link>
          ))}
          <SearchButton lang={lang} suggest={suggest} />
          <a
            href={href(other, slug)}
            hrefLang={other}
            lang={other}
            className="kg-tap ml-1 flex h-9 items-center rounded-full border border-slate-300 px-3 text-[13px] font-semibold text-slate-700 hover:bg-slate-100"
          >
            {other === "en" ? "EN" : "বাংলা"}
          </a>
        </nav>
      </div>
    </header>
  );
}

/** Bottom tab bar for phones and tablets (hidden on desktop). Plain links, no client JS. */
export function TabBar({ lang, slug = "" }: { lang: Lang; slug?: string }) {
  const tab = tabFor(slug);
  return (
    <>
      {/* reserves the bar's height so the footer is never hidden behind it */}
      <div aria-hidden className="h-(--kg-nav-h) lg:hidden" />
      <nav aria-label={lang === "bn" ? "অ্যাপ মেনু" : "App menu"} className="kg-tabbar no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <ul className="mx-auto grid h-14 max-w-xl grid-cols-5">
          {TABS.map((t) => {
            const on = tab === t;
            return (
              <li key={t}>
                <Link
                  href={href(lang, TAB_ROOT[t])}
                  aria-current={on ? "page" : undefined}
                  className={`kg-tap relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold leading-none ${on ? "text-emerald-700" : "text-slate-500"}`}
                >
                  <TabPending />
                  <span className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors ${on ? "bg-emerald-100" : ""}`}>
                    <Icon d={TAB_ICON[t]} className="h-[22px] w-[22px]" />
                  </span>
                  {TAB_LABEL[t][lang]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-5xl xl:max-w-6xl 2xl:max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-sm text-slate-600">
        {SPONSOR && (
          <a href={SPONSOR.url} rel="sponsored noopener" target="_blank" className="mb-6 block rounded-xl bg-white p-4 ring-1 ring-slate-200">
            <span className="text-xs uppercase tracking-wide text-slate-400">{ui.sponsor[lang]}</span>
            <span className="block font-medium text-slate-800">{SPONSOR.text[lang]}</span>
          </a>
        )}
        <p className="font-semibold text-slate-800">🔒 {ui.privacy[lang]}</p>
        <p className="mt-1">
          {ui.free[lang]} · {ui.noSignup[lang]} · {ui.offline[lang]}
        </p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
          <Link href={href(lang, "about")} className="underline">
            {lang === "bn" ? "আমাদের সম্পর্কে ও প্রাইভেসি" : "About & privacy"}
          </Link>
          <a href={REPO_URL} className="underline" rel="noopener">
            {ui.openSource[lang]} (GitHub)
          </a>
          <a href={REPO_URL + "/issues/new?labels=spec&title=Spec+update"} className="underline" rel="noopener">
            {ui.reportWrong[lang]}
          </a>
          {DONATE_URL && (
            <a href={DONATE_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 font-medium text-amber-900 no-underline hover:bg-amber-200">
              ☕ {lang === "bn" ? "এক কাপ কফি খাওয়ান" : "Buy me a coffee"}
            </a>
          )}
        </div>
        <p className="mt-4 text-xs text-slate-400">
          {lang === "bn"
            ? "কাগজ কোনো সরকারি প্রতিষ্ঠান নয় এবং কোনো সংস্থার সাথে যুক্ত নয়। মাপগুলো অফিসিয়াল সূত্র থেকে নেওয়া; আবেদনের আগে মিলিয়ে নিন।"
            : "Kagoj is not a government service and is not affiliated with any organisation. Specs are taken from official sources; verify before applying."}
        </p>
      </div>
    </footer>
  );
}
