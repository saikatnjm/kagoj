"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/site";
import { n, toBnDigits, toEnDigits } from "@/lib/i18n";
import { RULES, SUBJ_NAME, check, type Input, type Stream, type Subj } from "@/data/admission-rules";

export type EligMeta = Record<string, { name: string; icon: string; href: string; opens?: string; closes?: string }>;

const KEY = "kagoj:elig";
const GRADES: { l: string; gp: number }[] = [
  { l: "A+", gp: 5 },
  { l: "A", gp: 4 },
  { l: "A-", gp: 3.5 },
  { l: "B", gp: 3 },
  { l: "C", gp: 2 },
  { l: "D", gp: 1 },
];
const SUBJS: Subj[] = ["phy", "chem", "hmath", "bio", "eng"];
const noop = () => () => {};
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
type Saved = { stream: Stream; ssc: string; hsc: string; sscYear: string; hscYear: string; subj: Partial<Record<Subj, number>> };
const DEFAULT: Saved = { stream: "science", ssc: "", hsc: "", sscYear: "2024", hscYear: "2026", subj: {} };

function parseGpa(s: string): number | null {
  const v = parseFloat(toEnDigits(s.trim()).replace(",", "."));
  return Number.isFinite(v) && v >= 1 && v <= 5 ? v : null;
}

export default function EligibilityChecker({ lang, meta }: { lang: Lang; meta: EligMeta }) {
  const bn = lang === "bn";
  const today = useSyncExternalStore(noop, localToday, () => "");
  const [s, setS] = useState<Saved>(DEFAULT);
  const [showSubj, setShowSubj] = useState(false);
  const [showNo, setShowNo] = useState(false);

  // restore last inputs (kept on this phone only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage after hydration
      if (raw) setS({ ...DEFAULT, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, [s]);

  const ssc = parseGpa(s.ssc);
  const hsc = parseGpa(s.hsc);
  const ready = ssc !== null && hsc !== null;
  const input: Input | null = ready ? { stream: s.stream, ssc: ssc!, hsc: hsc!, sscYear: +s.sscYear || undefined, hscYear: +s.hscYear || undefined, subj: s.subj } : null;

  // open applications first, then upcoming, then closed (stable within each)
  const rank = (slug: string) => {
    const m = meta[slug];
    if (!today) return 1;
    if (m.closes && today > m.closes) return 2;
    if (m.opens && today < m.opens) return 1;
    return 0;
  };
  const results = input
    ? RULES.filter((r) => meta[r.slug])
        .map((r) => ({ r, v: check(r, input) }))
        .sort((a, b) => rank(a.r.slug) - rank(b.r.slug))
    : [];
  const yes = results.filter((x) => x.v.ok);
  const maybe = results.filter((x) => !x.v.ok && x.v.missing.length && !x.v.reasons.length);
  const no = results.filter((x) => x.v.reasons.length);

  const status = (slug: string) => {
    const m = meta[slug];
    if (!today || (!m.opens && !m.closes)) return null;
    const d = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
    if (m.opens && today < m.opens) return { t: bn ? `আবেদন শুরু ${toBnDigits(d(today, m.opens))} দিন পর` : `Opens in ${d(today, m.opens)} days`, c: "bg-sky-100 text-sky-800" };
    if (m.closes && today > m.closes) return { t: bn ? "আবেদন শেষ" : "Closed", c: "bg-slate-100 text-slate-600" };
    const left = m.closes ? d(today, m.closes) : null;
    return { t: bn ? `আবেদন চলছে${left !== null ? ` · ${toBnDigits(left)} দিন বাকি` : ""}` : `Open${left !== null ? ` · ${left} days left` : ""}`, c: left !== null && left <= 3 ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800" };
  };

  const set = (p: Partial<Saved>) => setS((x) => ({ ...x, ...p }));
  const N = (x: number | string) => n(x, lang);
  const yearOpts = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => to - i);
  const lbl = "block text-sm font-medium text-slate-700";
  const inp = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-lg";

  const row = (r: (typeof RULES)[number], v: ReturnType<typeof check>, tone: "yes" | "maybe" | "no") => {
    const m = meta[r.slug];
    const st = status(r.slug);
    return (
      <li key={r.id} className={`rounded-xl bg-white p-3 ring-1 ${tone === "yes" ? "ring-emerald-200" : tone === "maybe" ? "ring-amber-200" : "ring-slate-200"}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <Link href={m.href} className="min-w-0 font-semibold leading-snug text-slate-900 hover:text-emerald-700">
            {m.icon} {m.name} — <span className="font-normal">{r.unit[lang]}</span>
          </Link>
          {st && <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${st.c}`}>{st.t}</span>}
        </div>
        {tone === "maybe" && (
          <p className="mt-1 text-sm text-amber-800">
            {bn ? "এইচএসসির এই বিষয়গুলোর গ্রেড দিন: " : "Add your HSC grades for: "}
            {v.missing.map((x) => SUBJ_NAME[x][lang]).join(", ")}
          </p>
        )}
        {tone === "no" && (
          <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
            {v.reasons.map((x) => (
              <li key={x.en}>{x[lang]}</li>
            ))}
          </ul>
        )}
        {tone !== "no" && r.shortlist && <p className="mt-1 text-xs text-slate-600">ℹ️ {r.shortlist[lang]}</p>}
        {tone !== "no" && r.note && <p className="mt-1 text-xs text-slate-600">ℹ️ {r.note[lang]}</p>}
      </li>
    );
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap gap-2" role="radiogroup" aria-label={bn ? "এইচএসসি বিভাগ" : "HSC stream"}>
        {(
          [
            ["science", "🔬", "বিজ্ঞান", "Science"],
            ["humanities", "📚", "মানবিক", "Humanities"],
            ["commerce", "💼", "ব্যবসায় শিক্ষা", "Commerce"],
          ] as const
        ).map(([v, i, b, e]) => (
          <button key={v} type="button" role="radio" aria-checked={s.stream === v} onClick={() => set({ stream: v })} className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 sm:text-base ${s.stream === v ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white text-slate-700 ring-slate-300"}`}>
            {i} {bn ? b : e}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <label className={lbl}>
          {bn ? "এসএসসি জিপিএ (৪র্থ বিষয়সহ)" : "SSC GPA (with 4th subject)"}
          <input className={inp} inputMode="decimal" placeholder={bn ? "যেমন ৫.০০" : "e.g. 5.00"} value={s.ssc} onChange={(e) => set({ ssc: e.target.value })} />
        </label>
        <label className={lbl}>
          {bn ? "এইচএসসি জিপিএ (৪র্থ বিষয়সহ)" : "HSC GPA (with 4th subject)"}
          <input className={inp} inputMode="decimal" placeholder={bn ? "যেমন ৪.৫০" : "e.g. 4.50"} value={s.hsc} onChange={(e) => set({ hsc: e.target.value })} />
        </label>
        <label className={lbl}>
          {bn ? "এসএসসি পাসের সাল" : "SSC year"}
          <select className={inp} value={s.sscYear} onChange={(e) => set({ sscYear: e.target.value })}>
            {yearOpts(2019, 2025).map((y) => (
              <option key={y} value={y}>
                {N(y)}
              </option>
            ))}
          </select>
        </label>
        <label className={lbl}>
          {bn ? "এইচএসসি পাসের সাল" : "HSC year"}
          <select className={inp} value={s.hscYear} onChange={(e) => set({ hscYear: e.target.value })}>
            {yearOpts(2022, 2026).map((y) => (
              <option key={y} value={y}>
                {N(y)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {(s.ssc && ssc === null) || (s.hsc && hsc === null) ? <p className="mt-2 text-sm text-rose-700">{bn ? "জিপিএ ১.০০ থেকে ৫.০০-এর মধ্যে লিখুন।" : "Enter a GPA between 1.00 and 5.00."}</p> : null}

      <button type="button" onClick={() => setShowSubj((v) => !v)} className="mt-3 text-sm font-semibold text-emerald-700 underline" aria-expanded={showSubj}>
        {showSubj ? "▾" : "▸"} {bn ? "এইচএসসি বিষয়ের গ্রেড (বুয়েট, রুয়েট, কুয়েট, মেডিকেলের জন্য)" : "HSC subject grades (for BUET, RUET, KUET, medical)"}
        {Object.keys(s.subj).length > 0 && ` · ${N(Object.keys(s.subj).length)}`}
      </button>
      {showSubj && (
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {SUBJS.map((k) => (
            <label key={k} className="text-sm font-medium text-slate-700">
              {SUBJ_NAME[k][lang]}
              <select
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base"
                value={s.subj[k] ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  setS((x) => {
                    const subj = { ...x.subj };
                    if (v === "") delete subj[k];
                    else subj[k] = +v;
                    return { ...x, subj };
                  });
                }}
              >
                <option value="">—</option>
                {GRADES.map((g) => (
                  <option key={g.l} value={g.gp}>
                    {g.l} ({N(g.gp.toFixed(2))})
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}

      {!ready && (
        <p className="mt-4 rounded-xl bg-white p-3 text-center text-slate-600 ring-1 ring-slate-200">
          👆 {bn ? "বিভাগ আর দুটো জিপিএ লিখলেই ফল দেখাবে — সব হিসাব আপনার ফোনেই হয়।" : "Pick your stream and type both GPAs to see results — everything is worked out on your phone."}
        </p>
      )}

      {ready && (
        <div className="mt-4 space-y-4" aria-live="polite">
          <p className="rounded-xl bg-white p-3 text-center ring-1 ring-slate-200">
            {bn ? "মোট জিপিএ" : "Total GPA"}: <b className="text-xl text-emerald-700">{N((ssc! + hsc!).toFixed(2))}</b>
            <span className="mx-2 text-slate-300">|</span>
            <b className="text-emerald-700">{N(yes.length)}</b> {bn ? "টি ইউনিটে জিপিএ শর্ত মিলছে" : "units match"}
            {maybe.length > 0 && (
              <>
                {" · "}
                <b className="text-amber-700">{N(maybe.length)}</b> {bn ? "টিতে বিষয়ের গ্রেড দরকার" : "need subject grades"}
              </>
            )}
          </p>
          {yes.length > 0 && (
            <div>
              <h3 className="mb-2 font-bold text-emerald-800">✅ {bn ? "জিপিএ শর্ত মিলছে" : "GPA conditions met"}</h3>
              <ul className="grid gap-2 lg:grid-cols-2">
                {yes.map(({ r, v }) => row(r, v, "yes"))}
              </ul>
            </div>
          )}
          {maybe.length > 0 && (
            <div>
              <h3 className="mb-2 font-bold text-amber-800">❓ {bn ? "বিষয়ের গ্রেড দিলে নিশ্চিত হবে" : "Add subject grades to confirm"}</h3>
              <ul className="grid gap-2 lg:grid-cols-2">
                {maybe.map(({ r, v }) => row(r, v, "maybe"))}
              </ul>
            </div>
          )}
          {no.length > 0 && (
            <div>
              <button type="button" onClick={() => setShowNo((v) => !v)} className="font-bold text-slate-700" aria-expanded={showNo}>
                {showNo ? "▾" : "▸"} ❌ {bn ? `শর্ত মেলেনি (${toBnDigits(no.length)}) — কারণসহ দেখুন` : `Not eligible (${no.length}) — see why`}
              </button>
              {showNo && (
                <ul className="mt-2 grid gap-2 lg:grid-cols-2">
                  {no.map(({ r, v }) => row(r, v, "no"))}
                </ul>
              )}
            </div>
          )}
          <p className="text-xs text-slate-500">
            {bn
              ? "এটি শুধু ন্যূনতম জিপিএ ও সালের শর্ত মেলায় — বিভাগভিত্তিক বিষয়ের শর্ত, কোটা, বয়স বা শারীরিক যোগ্যতা নয়। শর্ত মিললে আবেদন করা যায়, ভর্তি নিশ্চিত নয়। আবেদনের আগে অফিসিয়াল সার্কুলার মিলিয়ে নিন।"
              : "This checks only the minimum GPA and year rules — not department subject rules, quotas, age or physical requirements. Meeting them means you can apply, not that you'll get a seat. Check the official circular before applying."}
          </p>
        </div>
      )}
    </section>
  );
}
