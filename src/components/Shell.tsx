import Link from "next/link";
import { DONATE_URL, href, REPO_URL, SITE_NAME, SPONSOR, type Lang } from "@/lib/site";
import { ui } from "@/lib/i18n";

export function Header({ lang, slug = "" }: { lang: Lang; slug?: string }) {
  const other: Lang = lang === "bn" ? "en" : "bn";
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl xl:max-w-6xl 2xl:max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8 py-2.5">
        <Link href={href(lang)} className="flex items-center gap-2 text-xl font-extrabold text-emerald-700">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-base text-white">ক</span>
          {SITE_NAME[lang]}
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <Link href={href(lang, "updates")} className="rounded-lg px-2 py-2 font-semibold text-rose-700 hover:bg-rose-50 sm:px-3">
            🔔 {lang === "bn" ? "আপডেট" : "Updates"}
          </Link>
          <Link href={href(lang) + "#forms"} className="hidden rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 sm:block">
            {ui.forms[lang]}
          </Link>
          <Link href={href(lang) + "#tools"} className="hidden rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100 sm:block">
            {ui.tools[lang]}
          </Link>
          <a
            href={href(other, slug)}
            hrefLang={other}
            lang={other}
            className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
          >
            {other === "en" ? "English" : "বাংলা"}
          </a>
        </nav>
      </div>
    </header>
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
