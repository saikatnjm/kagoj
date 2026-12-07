"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/lib/site";
import { n, toBnDigits, toEnDigits, ui } from "@/lib/i18n";
import { amountInWords } from "@/lib/numwords";
import { computeGpa, gradeOf, letterOfGpa } from "@/lib/gpa";
import { buzz } from "../ui/toast";
import { addYears, BN_MONTHS, BN_MONTHS_EN, BN_SEASONS, BN_WEEKDAYS, diffYMD, fromBangla, parseISO, toBangla, toISO, totalDays } from "@/lib/dates";

/** Today's date (UTC-normalised local date) on the client; "" during prerender so hydration matches. */
function useToday(): string {
  return useSyncExternalStore(
    () => () => {},
    () => {
      const d = new Date();
      return toISO(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
    },
    () => "",
  );
}

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const input = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-lg";

export function CopyBtn({ text, lang, big }: { text: string; lang: Lang; big?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          buzz();
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* clipboard blocked */
        }
      }}
      className={big ? "w-full rounded-xl bg-white px-5 py-3.5 text-lg font-bold text-emerald-700 ring-2 ring-emerald-600 hover:bg-emerald-50" : "shrink-0 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-600 hover:bg-emerald-50"}
    >
      {ok ? "✓ " + ui.copied[lang] : (big ? "📋 " : "") + ui.copy[lang]}
    </button>
  );
}

function OutRow({ label, text, lang }: { label: string; text: string; lang: Lang }) {
  return (
    <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
        <CopyBtn text={text} lang={lang} />
      </div>
      <p className="text-lg leading-relaxed">{text}</p>
    </div>
  );
}

export function TakaWords({ lang }: { lang: Lang }) {
  const [v, setV] = useState("12503205.50");
  const r = useMemo(() => amountInWords(v), [v]);
  return (
    <section className={box}>
      <label className="text-sm font-medium text-slate-700">
        {lang === "bn" ? "টাকার পরিমাণ (বাংলা বা ইংরেজি সংখ্যায়)" : "Amount (Bangla or English digits)"}
        <input value={v} onChange={(e) => setV(e.target.value)} inputMode="decimal" className={input} placeholder="1,25,000.50" />
      </label>
      {r ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-600">
            {r.formattedEn} · {r.formattedBn}
          </p>
          <OutRow label="বাংলা" text={r.bn} lang={lang} />
          <OutRow label="English (Crore/Lakh)" text={r.enSA} lang={lang} />
          <OutRow label="English (Million)" text={r.enIntl} lang={lang} />
        </div>
      ) : (
        v && <p className="mt-3 text-sm text-red-600">{lang === "bn" ? "সঠিক সংখ্যা লিখুন (দশমিকের পর সর্বোচ্চ ২ ঘর)" : "Enter a valid number (max 2 decimals)"}</p>
      )}
    </section>
  );
}

export function AgeCalc({ lang }: { lang: Lang }) {
  const [dob, setDob] = useState("");
  const today = useToday();
  const [onEdited, setOn] = useState<string | null>(null);
  const on = onEdited ?? today;
  const [limit, setLimit] = useState(30);
  const a = parseISO(dob);
  const b = parseISO(on);
  const age = a && b ? diffYMD(a, b) : null;
  const lastDay = a ? addYears(a, limit) : null; // the day you turn `limit`
  const within = a && b && lastDay ? b <= lastDay : null;
  const L = (x: number | string) => n(x, lang);
  return (
    <section className={box}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          {lang === "bn" ? "জন্মতারিখ" : "Date of birth"}
          <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={input} max="2030-12-31" />
        </label>
        <label className="text-sm font-medium text-slate-700">
          {lang === "bn" ? "যে তারিখে বয়স গণনা (সার্কুলারে লেখা)" : "Age counted on (from the circular)"}
          <input type="date" value={on} onChange={(e) => setOn(e.target.value)} className={input} />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-600">{lang === "bn" ? "সর্বোচ্চ বয়সসীমা:" : "Max age limit:"}</span>
        {[18, 25, 30, 32, 35, 40].map((y) => (
          <button key={y} type="button" onClick={() => setLimit(y)} className={`rounded-full px-3 py-1 ${limit === y ? "bg-emerald-600 text-white" : "bg-white ring-1 ring-slate-300"}`}>
            {L(y)}
          </button>
        ))}
        <input type="number" value={limit} min={1} max={80} onChange={(e) => setLimit(Math.max(1, Math.min(80, +e.target.value || 30)))} className="w-20 rounded-lg border border-slate-300 px-2 py-1" aria-label="limit" />
      </div>
      {age && a && b && (
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl bg-white p-4 text-center ring-1 ring-slate-200">
            <p className="text-3xl font-bold text-emerald-700">
              {L(age.y)} {lang === "bn" ? "বছর" : "y"} {L(age.m)} {lang === "bn" ? "মাস" : "m"} {L(age.d)} {lang === "bn" ? "দিন" : "d"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {lang === "bn" ? "মোট" : "Total"} {L(totalDays(a, b).toLocaleString("en-US"))} {lang === "bn" ? "দিন" : "days"}
            </p>
          </div>
          {lastDay && (
            <p className={`rounded-xl p-3 text-sm ${within ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
              {within
                ? lang === "bn"
                  ? `✓ ${L(limit)} বছর বয়সসীমার মধ্যে আছেন। ${L(limit)} বছর পূর্ণ হবে ${L(toISO(lastDay))} তারিখে।`
                  : `✓ Within the ${limit}-year limit. You turn ${limit} on ${toISO(lastDay)}.`
                : lang === "bn"
                  ? `✕ ${L(limit)} বছর বয়সসীমা পার হয়েছে (${L(toISO(lastDay))} তারিখে ${L(limit)} পূর্ণ হয়েছে)।`
                  : `✕ Over the ${limit}-year limit (turned ${limit} on ${toISO(lastDay)}).`}
            </p>
          )}
          <p className="text-xs text-slate-500">
            {lang === "bn"
              ? `উপরের হিসাব কড়া নিয়মে (${L(limit)} বছর পূর্ণ হওয়ার দিন পর্যন্ত)। কিছু সার্কুলারে "${L(limit)} বছর" মানে ${L(limit + 1)} পূর্ণ হওয়ার আগের দিন পর্যন্ত, আবার কোটা/বিশেষ ক্ষেত্রে সীমা ভিন্ন — সার্কুলারের নিয়ম ও গণনার তারিখ মিলিয়ে নিন।`
              : `The check above is strict (up to the day you complete ${limit}). Some circulars count "${limit} years" up to the day before you turn ${limit + 1}, and quotas/special cases differ — check the circular's rule and cut-off date.`}
          </p>
        </div>
      )}
    </section>
  );
}

export function BanglaDate({ lang }: { lang: Lang }) {
  const today = useToday();
  const [gEdited, setG] = useState<string | null>(null);
  const g = gEdited ?? today;
  const todayB = today ? toBangla(parseISO(today)!) : { year: 1433, month: 0, day: 1 };
  const [bEdited, setBEdited] = useState<{ y: number; m: number; d: number } | null>(null);
  const by = bEdited?.y ?? todayB.year;
  const bm = bEdited?.m ?? todayB.month;
  const bd = bEdited?.d ?? todayB.day;
  const setBy = (y: number) => setBEdited({ y, m: bm, d: bd });
  const setBm = (m: number) => setBEdited({ y: by, m, d: bd });
  const setBd = (d: number) => setBEdited({ y: by, m: bm, d });
  const gd = parseISO(g);
  const b = gd ? toBangla(gd) : null;
  const back = fromBangla(by, bm, bd);
  const fmt = (x: { year: number; month: number; day: number; weekday: number }) =>
    lang === "bn"
      ? `${BN_WEEKDAYS[x.weekday]}, ${toBnDigits(x.day)} ${BN_MONTHS[x.month]} ${toBnDigits(x.year)} বঙ্গাব্দ (${BN_SEASONS[x.month]}কাল)`
      : `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][x.weekday]}, ${x.day} ${BN_MONTHS_EN[x.month]} ${x.year} BS`;
  return (
    <section className={box}>
      <label className="text-sm font-medium text-slate-700">
        {lang === "bn" ? "ইংরেজি তারিখ" : "English (Gregorian) date"}
        <input type="date" value={g} onChange={(e) => setG(e.target.value)} className={input} />
      </label>
      {b && (
        <div className="mt-3">
          <OutRow label={lang === "bn" ? "বাংলা তারিখ" : "Bangla date"} text={fmt(b)} lang={lang} />
        </div>
      )}
      <hr className="my-5 border-slate-200" />
      <p className="text-sm font-medium text-slate-700">{lang === "bn" ? "বাংলা তারিখ → ইংরেজি" : "Bangla date → English"}</p>
      <div className="mt-1 grid grid-cols-3 gap-2">
        <input type="number" value={bd} min={1} max={31} onChange={(e) => setBd(+e.target.value)} className={input} aria-label="day" />
        <select value={bm} onChange={(e) => setBm(+e.target.value)} className={input} aria-label="month">
          {BN_MONTHS.map((m, i) => (
            <option key={m} value={i}>
              {lang === "bn" ? m : BN_MONTHS_EN[i]}
            </option>
          ))}
        </select>
        <input type="number" value={by} min={1300} max={1600} onChange={(e) => setBy(+e.target.value)} className={input} aria-label="year" />
      </div>
      <div className="mt-3">
        {back ? (
          <OutRow
            label={lang === "bn" ? "ইংরেজি তারিখ" : "English date"}
            text={back.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
            lang={lang}
          />
        ) : (
          <p className="text-sm text-red-600">{lang === "bn" ? "এই মাসে এত দিন নেই" : "That month doesn't have that many days"}</p>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {lang === "bn"
          ? "বাংলা একাডেমির সংশোধিত পঞ্জিকা (১৪২৬ থেকে): বৈশাখ–আশ্বিন ৩১ দিন, ফাল্গুন ২৯ (অধিবর্ষে ৩০), বাকিগুলো ৩০ দিন; ১ বৈশাখ = ১৪ এপ্রিল।"
          : "Bangla Academy revised calendar (from 1426): Boishakh–Ashwin 31 days, Falgun 29 (30 in leap years), others 30; 1 Boishakh = 14 April."}
      </p>
    </section>
  );
}

export function Digits({ lang }: { lang: Lang }) {
  const [v, setV] = useState("০১৭১২-৩৪৫৬৭৮");
  return (
    <section className={box}>
      <label className="text-sm font-medium text-slate-700">
        {lang === "bn" ? "লেখা বা নম্বর" : "Text or number"}
        <textarea value={v} onChange={(e) => setV(e.target.value)} rows={3} className={input} />
      </label>
      <div className="mt-3 space-y-3">
        <OutRow label="English digits" text={toEnDigits(v)} lang={lang} />
        <OutRow label="বাংলা সংখ্যা" text={toBnDigits(v)} lang={lang} />
      </div>
    </section>
  );
}

export function GpaCalc({ lang }: { lang: Lang }) {
  const [rows, setRows] = useState<string[]>(["85", "78", "90", "72", "81", "66"]);
  const [opt, setOpt] = useState("75");
  const [useOpt, setUseOpt] = useState(true);
  const toGp = (v: string) => (v.trim() === "" ? null : gradeOf(Math.max(0, Math.min(100, +toEnDigits(v) || 0))));
  const main = rows.map(toGp).filter((g): g is { letter: string; gp: number } => g !== null);
  const o = useOpt ? toGp(opt) : null;
  const r = computeGpa(main.map((g) => g.gp), o?.gp ?? null);
  const L = (x: number | string) => n(x, lang);
  return (
    <section className={box}>
      <p className="mb-3 text-sm text-slate-600">{lang === "bn" ? "প্রতিটি বিষয়ের নম্বর (১০০-এর মধ্যে) লিখুন। গ্রেড ও জিপিএ স্বয়ংক্রিয়ভাবে হিসাব হবে।" : "Enter marks (out of 100) for each subject. Grades and GPA update automatically."}</p>
      <ol className="space-y-2">
        {rows.map((v, i) => {
          const g = toGp(v);
          return (
            <li key={i} className="flex items-center gap-2">
              <span className="w-24 text-sm text-slate-600">
                {lang === "bn" ? "বিষয়" : "Subject"} {L(i + 1)}
              </span>
              <input inputMode="numeric" value={v} onChange={(e) => setRows((x) => x.map((y, k) => (k === i ? e.target.value : y)))} className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-lg" aria-label={`subject ${i + 1}`} />
              <span className={`w-20 text-sm font-semibold ${g?.gp === 0 ? "text-red-600" : "text-emerald-700"}`}>{g ? `${g.letter} (${L(g.gp)})` : ""}</span>
              <button type="button" onClick={() => setRows((x) => x.filter((_, k) => k !== i))} className="ml-auto text-sm text-red-600" aria-label={ui.remove[lang]}>
                ✕
              </button>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => setRows((x) => [...x, ""])} className="mt-2 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
        + {lang === "bn" ? "বিষয় যোগ করুন" : "Add subject"}
      </button>
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={useOpt} onChange={(e) => setUseOpt(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
          {lang === "bn" ? "৪র্থ / ঐচ্ছিক বিষয়" : "4th / optional subject"}
        </label>
        {useOpt && (
          <>
            <input inputMode="numeric" value={opt} onChange={(e) => setOpt(e.target.value)} className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-lg" aria-label="optional" />
            <span className="text-sm text-slate-600">{o ? `${o.letter} (${L(o.gp)}) → +${L(Math.max(0, o.gp - 2))}` : ""}</span>
          </>
        )}
      </div>
      <div className={`mt-4 rounded-2xl p-4 text-center ${r.failed ? "bg-red-50" : "bg-emerald-50"}`}>
        <p className="text-sm text-slate-600">GPA</p>
        <p className={`text-4xl font-extrabold ${r.failed ? "text-red-600" : "text-emerald-700"}`}>{r.failed ? "F" : L(r.gpa.toFixed(2))}</p>
        {!r.failed && <p className="text-sm font-semibold">{letterOfGpa(r.gpa)}</p>}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {lang === "bn"
          ? "নিয়ম: ৮০+ A+ (৫), ৭০–৭৯ A (৪), ৬০–৬৯ A- (৩.৫), ৫০–৫৯ B (৩), ৪০–৪৯ C (২), ৩৩–৩৯ D (১), ৩৩-এর নিচে F। ৪র্থ বিষয়ের জিপিএ থেকে ২ বাদ দিয়ে বাকিটা যোগ হয়; সর্বোচ্চ জিপিএ ৫। কোনো আবশ্যিক বিষয়ে F হলে ফল F। বিষয়ভিত্তিক তত্ত্বীয়/ব্যবহারিক পাস নম্বর বোর্ডের নিয়মে আলাদা হতে পারে।"
          : "Rules: 80+ A+ (5), 70–79 A (4), 60–69 A- (3.5), 50–59 B (3), 40–49 C (2), 33–39 D (1), below 33 F. From the 4th subject, GP above 2 is added; GPA is capped at 5. An F in any compulsory subject makes the result F. Separate theory/practical pass marks follow board rules."}
      </p>
    </section>
  );
}
