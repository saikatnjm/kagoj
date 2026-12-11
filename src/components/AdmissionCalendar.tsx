"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/site";
import { n, toBnDigits } from "@/lib/i18n";
import type { CalEvent, CalKind, CalTrack } from "@/data/calendar";
import { toIcs } from "@/lib/ics";
import { toast } from "./ui/toast";

export type CalMeta = Record<string, { name: string; track: CalTrack; icon: string; href: string; url: string }>;

const MONTHS_BN = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WD_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];
const WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const KIND_STYLE: Record<CalKind, { bn: string; en: string; cls: string }> = {
  open: { bn: "আবেদন শুরু", en: "Opens", cls: "bg-sky-100 text-sky-800" },
  close: { bn: "শেষ দিন", en: "Deadline", cls: "bg-rose-100 text-rose-800" },
  exam: { bn: "পরীক্ষা", en: "Exam", cls: "bg-violet-100 text-violet-800" },
  admit: { bn: "প্রবেশপত্র", en: "Admit card", cls: "bg-amber-100 text-amber-800" },
  result: { bn: "ফল/তালিকা", en: "Result/list", cls: "bg-emerald-100 text-emerald-800" },
  other: { bn: "জরুরি", en: "Important", cls: "bg-slate-200 text-slate-800" },
};

const STAR_KEY = "kagoj:cal-stars";
const noop = () => () => {};
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const evKey = (e: CalEvent) => `${e.slug}|${e.date}|${e.kind}|${e.label.en}`;

function readStars(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STAR_KEY) || "[]");
  } catch {
    return [];
  }
}

function download(text: string, file: string) {
  const blob = new Blob([text], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export default function AdmissionCalendar({ lang, events, meta, windows }: { lang: Lang; events: CalEvent[]; meta: CalMeta; windows: { slug: string; opens?: string; closes?: string }[] }) {
  const bn = lang === "bn";
  const today = useSyncExternalStore(noop, localToday, () => "");
  const [track, setTrack] = useState<"all" | CalTrack>("all");
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [showPast, setShowPast] = useState(false);
  const [stars, setStars] = useState<string[] | null>(null);
  const starList = useMemo(() => stars ?? (today ? readStars() : []), [stars, today]);

  const toggleStar = (slug: string) => {
    const next = starList.includes(slug) ? starList.filter((s) => s !== slug) : [...starList, slug];
    setStars(next);
    try {
      localStorage.setItem(STAR_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
  };

  const visible = useMemo(
    () =>
      events.filter((e) => {
        const m = meta[e.slug];
        if (!m) return false;
        if (track !== "all" && m.track !== track) return false;
        if (onlyStarred && !starList.includes(e.slug)) return false;
        if (today && !showPast && (e.until ?? e.date) < today) return false;
        return true;
      }),
    [events, meta, track, onlyStarred, starList, today, showPast],
  );
  const pastCount = today ? events.filter((e) => meta[e.slug] && (track === "all" || meta[e.slug].track === track) && (!onlyStarred || starList.includes(e.slug)) && (e.until ?? e.date) < today).length : 0;

  const months = useMemo(() => {
    const g: { key: string; items: CalEvent[] }[] = [];
    for (const e of visible) {
      const key = e.date.slice(0, 7);
      const last = g[g.length - 1];
      if (last?.key === key) last.items.push(e);
      else g.push({ key, items: [e] });
    }
    return g;
  }, [visible]);

  const open = today
    ? windows
        .filter((w) => meta[w.slug] && (track === "all" || meta[w.slug].track === track) && (!w.opens || w.opens <= today) && (!w.closes || w.closes >= today))
        .sort((a, b) => (a.closes ?? "9").localeCompare(b.closes ?? "9"))
    : [];
  const soon = today ? windows.filter((w) => meta[w.slug] && (track === "all" || meta[w.slug].track === track) && w.opens && w.opens > today).sort((a, b) => a.opens!.localeCompare(b.opens!)) : [];

  const N = (x: number | string) => n(x, lang);
  const ics = (list: CalEvent[], file: string) => {
    if (!list.length) return;
    download(
      toIcs(list, (s) => meta[s]?.name ?? s, (s) => meta[s]?.url ?? "", lang),
      file,
    );
    toast(bn ? `${toBnDigits(list.length)}টি তারিখের ক্যালেন্ডার ফাইল নামানো হয়েছে — খুললেই ফোনের ক্যালেন্ডারে যোগ হবে` : `Calendar file with ${list.length} dates downloaded — open it to add to your phone calendar`);
  };

  const rel = (date: string, until?: string) => {
    if (!today) return null;
    const d = days(today, date);
    if (until && date <= today && until >= today) return { t: bn ? "চলছে" : "Now", c: "bg-emerald-600 text-white" };
    if (d === 0) return { t: bn ? "আজ" : "Today", c: "bg-rose-600 text-white" };
    if (d === 1) return { t: bn ? "আগামীকাল" : "Tomorrow", c: "bg-rose-500 text-white" };
    if (d > 1 && d <= 7) return { t: bn ? `${toBnDigits(d)} দিন বাকি` : `In ${d} days`, c: "bg-amber-500 text-white" };
    if (d > 7) return { t: bn ? `${toBnDigits(d)} দিন বাকি` : `In ${d} days`, c: "bg-slate-200 text-slate-700" };
    return { t: bn ? "শেষ" : "Past", c: "bg-slate-100 text-slate-500" };
  };

  const chip = (on: boolean) => `rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition ${on ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white text-slate-700 ring-slate-300 hover:ring-emerald-400"}`;

  return (
    <div>
      {open.length > 0 && (
        <section className="mb-5 rounded-2xl bg-emerald-50 p-3 ring-1 ring-emerald-200 sm:p-4">
          <h2 className="mb-2 font-bold text-emerald-900">🟢 {bn ? "এখন আবেদন চলছে" : "Applications open now"}</h2>
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 lg:grid-cols-4">
            {open.map((w) => {
              const m = meta[w.slug];
              const left = w.closes ? days(today, w.closes) : null;
              return (
                <Link key={w.slug} href={m.href} className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-white px-2.5 py-2 ring-1 ring-emerald-100 hover:ring-emerald-400">
                  <span className="truncate text-sm font-semibold">
                    {m.icon} {m.name}
                  </span>
                  {left !== null && (
                    <span className={`self-start rounded-full px-2 py-0.5 text-[11px] font-bold ${left <= 3 ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}`}>
                      {left === 0 ? (bn ? "আজই শেষ" : "Closes today") : bn ? `${toBnDigits(left)} দিন বাকি` : `${left} days left`}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
          {soon.length > 0 && (
            <p className="mt-2 text-sm text-slate-600">
              {bn ? "শীঘ্রই শুরু: " : "Opening soon: "}
              {soon.map((w, i) => (
                <span key={w.slug}>
                  {i > 0 && " · "}
                  <Link href={meta[w.slug].href} className="font-medium text-sky-800 underline">
                    {meta[w.slug].name}
                  </Link>{" "}
                  ({bn ? `${toBnDigits(days(today, w.opens!))} দিন পর` : `in ${days(today, w.opens!)} days`})
                </span>
              ))}
            </p>
          )}
        </section>
      )}

      <div className="sticky top-14 z-10 -mx-4 mb-3 flex flex-wrap items-center gap-2 bg-white/90 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:px-2">
        <button type="button" className={chip(track === "all")} onClick={() => setTrack("all")}>
          {bn ? "সব" : "All"}
        </button>
        <button type="button" className={chip(track === "admission")} onClick={() => setTrack("admission")}>
          🎓 {bn ? "ভর্তি" : "Admission"}
        </button>
        <button type="button" className={chip(track === "job")} onClick={() => setTrack("job")}>
          🏛️ {bn ? "চাকরি" : "Jobs"}
        </button>
        <button type="button" className={chip(onlyStarred)} onClick={() => setOnlyStarred((v) => !v)} aria-pressed={onlyStarred}>
          ⭐ {bn ? `আমার তালিকা${starList.length ? ` (${toBnDigits(starList.length)})` : ""}` : `My list${starList.length ? ` (${starList.length})` : ""}`}
        </button>
        <button
          type="button"
          className="ml-auto rounded-full bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          disabled={!visible.length}
          onClick={() => ics(visible, onlyStarred ? "kagoj-my-dates.ics" : "kagoj-admission-calendar.ics")}
        >
          📅 {bn ? "সব ফোনের ক্যালেন্ডারে" : "Add all to calendar"}
        </button>
      </div>

      {onlyStarred && !starList.length && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          {bn ? "যেখানে আবেদন করবেন, সেই প্রতিষ্ঠানের পাশে ☆ চাপুন — শুধু সেগুলোর তারিখ এখানে দেখাবে, আর এক চাপে ফোনের ক্যালেন্ডারে নিতে পারবেন।" : "Tap ☆ next to the institutions you're applying to — only their dates show here, and you can add them all to your phone calendar in one tap."}
        </p>
      )}

      {months.map((g) => {
        const [y, m] = g.key.split("-").map(Number);
        return (
          <section key={g.key} className="mb-6">
            <h2 className="mb-2 text-lg font-bold text-slate-800">
              {bn ? `${MONTHS_BN[m - 1]} ${toBnDigits(y)}` : `${MONTHS_EN[m - 1]} ${y}`}
            </h2>
            <ol className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
              {g.items.map((e) => {
                const mt = meta[e.slug];
                const dt = new Date(e.date + "T00:00:00Z");
                const r = rel(e.date, e.until);
                const k = KIND_STYLE[e.kind];
                const starred = starList.includes(e.slug);
                const past = r && today && (e.until ?? e.date) < today;
                return (
                  <li key={evKey(e)} className={`flex items-start gap-3 px-3 py-3 sm:px-4 ${past ? "opacity-60" : ""}`}>
                    <div className={`w-12 shrink-0 rounded-xl py-1 text-center ring-1 ${e.kind === "close" ? "bg-rose-50 ring-rose-200" : e.kind === "exam" ? "bg-violet-50 ring-violet-200" : "bg-slate-50 ring-slate-200"}`}>
                      <div className="text-xl font-extrabold leading-tight">{N(dt.getUTCDate())}</div>
                      <div className="text-[11px] text-slate-500">{(bn ? WD_BN : WD_EN)[dt.getUTCDay()]}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${k.cls}`}>{k[lang]}</span>
                        {r && <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${r.c}`}>{r.t}</span>}
                        {e.tentative && <span className="text-[11px] text-slate-500">{bn ? "সম্ভাব্য" : "tentative"}</span>}
                      </div>
                      <Link href={mt.href} className="mt-0.5 block font-semibold leading-snug text-slate-900 hover:text-emerald-700">
                        {mt.icon} {mt.name}
                      </Link>
                      <p className="text-sm text-slate-600">
                        {e.label[lang]}
                        {e.time && ` · ${N(e.time)}`}
                        {e.until && (bn ? ` · ${toBnDigits(+e.until.slice(8))} ${MONTHS_BN[+e.until.slice(5, 7) - 1]} পর্যন্ত` : ` · until ${+e.until.slice(8)} ${MONTHS_EN[+e.until.slice(5, 7) - 1]}`)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <button type="button" onClick={() => toggleStar(e.slug)} aria-pressed={starred} aria-label={bn ? "আমার তালিকায় রাখুন" : "Save to my list"} className={`h-9 w-9 rounded-full text-lg ${starred ? "bg-amber-100" : "hover:bg-slate-100"}`}>
                        {starred ? "⭐" : "☆"}
                      </button>
                      <button type="button" onClick={() => ics([e], `kagoj-${e.slug}-${e.date}.ics`)} aria-label={bn ? "ক্যালেন্ডারে যোগ করুন" : "Add to calendar"} className="h-9 w-9 rounded-full text-lg hover:bg-slate-100">
                        📅
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {!visible.length && !(onlyStarred && !starList.length) && <p className="rounded-xl bg-slate-50 p-4 text-center text-slate-600">{bn ? "এই ফিল্টারে সামনে কোনো তারিখ নেই।" : "No upcoming dates for this filter."}</p>}

      {pastCount > 0 && (
        <button type="button" onClick={() => setShowPast((v) => !v)} className="mt-1 text-sm font-medium text-emerald-700 underline">
          {showPast ? (bn ? "শেষ হয়ে যাওয়া তারিখ লুকান" : "Hide past dates") : bn ? `শেষ হয়ে যাওয়া ${toBnDigits(pastCount)}টি তারিখও দেখান` : `Show ${pastCount} past dates`}
        </button>
      )}
    </div>
  );
}
