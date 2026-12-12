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
        <input type="number" inputMode="numeric" value={limit} min={1} max={80} onChange={(e) => setLimit(Math.max(1, Math.min(80, +e.target.value || 30)))} className="min-h-10 w-20 rounded-lg border border-slate-300 px-2 py-1 text-base" aria-label="limit" />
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
        <input type="number" inputMode="numeric" value={bd} min={1} max={31} onChange={(e) => setBd(+e.target.value)} className={input} aria-label="day" />
        <select value={bm} onChange={(e) => setBm(+e.target.value)} className={input} aria-label="month">
          {BN_MONTHS.map((m, i) => (
            <option key={m} value={i}>
              {lang === "bn" ? m : BN_MONTHS_EN[i]}
            </option>
          ))}
        </select>
        <input type="number" inputMode="numeric" value={by} min={1300} max={1600} onChange={(e) => setBy(+e.target.value)} className={input} aria-label="year" />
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

const GRADE_GP: { l: string; gp: number }[] = [
  { l: "A+", gp: 5 },
  { l: "A", gp: 4 },
  { l: "A-", gp: 3.5 },
  { l: "B", gp: 3 },
  { l: "C", gp: 2 },
  { l: "D", gp: 1 },
  { l: "F", gp: 0 },
];

export function GpaCalc({ lang, mode = "marks", level }: { lang: Lang; mode?: "marks" | "no4th" | "cgpa"; level?: "ssc" | "hsc" }) {
  if (mode === "cgpa") return <CgpaCalc lang={lang} />;
  return <SchoolGpa lang={lang} focusNo4th={mode === "no4th"} level={level} />;
}

function SchoolGpa({ lang, focusNo4th, level }: { lang: Lang; focusNo4th: boolean; level?: "ssc" | "hsc" }) {
  const bn = lang === "bn";
  const [byGrade, setByGrade] = useState(false);
  const [rows, setRows] = useState<string[]>(level === "ssc" ? ["85", "78", "90", "72", "81", "66", "88", "74", "80"] : ["85", "78", "90", "72", "81", "66"]);
  const [opt, setOpt] = useState("75");
  const [useOpt, setUseOpt] = useState(true);
  // in grade mode a cell holds the GP as a string ("5", "3.5", "0")
  const toGp = (v: string) => {
    if (v.trim() === "") return null;
    if (byGrade) {
      const g = GRADE_GP.find((x) => String(x.gp) === v);
      return g ? { letter: g.l, gp: g.gp } : null;
    }
    return gradeOf(Math.max(0, Math.min(100, +toEnDigits(v) || 0)));
  };
  const main = rows.map(toGp).filter((g): g is { letter: string; gp: number } => g !== null);
  const o = useOpt ? toGp(opt) : null;
  const r = computeGpa(main.map((g) => g.gp), o?.gp ?? null);
  const r0 = computeGpa(main.map((g) => g.gp), null);
  const L = (x: number | string) => n(x, lang);
  const switchMode = (g: boolean) => {
    setByGrade(g);
    const conv = (v: string) => (v.trim() === "" ? "" : g ? String(gradeOf(Math.max(0, Math.min(100, +toEnDigits(v) || 0))).gp) : "");
    setRows((x) => x.map(conv));
    setOpt((v) => conv(v));
  };
  const cell = (v: string, on: (v: string) => void, label: string) =>
    byGrade ? (
      <select value={v} onChange={(e) => on(e.target.value)} className="w-28 rounded-lg border border-slate-300 bg-white px-2 py-2 text-lg" aria-label={label}>
        <option value="">—</option>
        {GRADE_GP.map((g) => (
          <option key={g.l} value={String(g.gp)}>
            {g.l} ({L(g.gp)})
          </option>
        ))}
      </select>
    ) : (
      <input inputMode="numeric" value={v} onChange={(e) => on(e.target.value)} className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-lg" aria-label={label} />
    );
  return (
    <section className={box}>
      <div className="mb-3 inline-flex rounded-xl bg-white p-1 ring-1 ring-slate-200" role="radiogroup">
        {[false, true].map((g) => (
          <button key={String(g)} type="button" role="radio" aria-checked={byGrade === g} onClick={() => byGrade !== g && switchMode(g)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${byGrade === g ? "bg-emerald-600 text-white" : "text-slate-700"}`}>
            {g ? (bn ? "গ্রেড দিয়ে" : "By grade") : bn ? "নম্বর দিয়ে" : "By marks"}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-slate-600">
        {byGrade
          ? bn
            ? "মার্কশিট থেকে প্রতিটি বিষয়ের গ্রেড বেছে নিন।"
            : "Pick each subject's grade from your mark sheet."
          : bn
            ? "প্রতিটি বিষয়ের নম্বর (১০০-এর মধ্যে) লিখুন। গ্রেড ও জিপিএ স্বয়ংক্রিয়ভাবে হিসাব হবে।"
            : "Enter marks (out of 100) for each subject. Grades and GPA update automatically."}
      </p>
      <ol className="space-y-2">
        {rows.map((v, i) => {
          const g = toGp(v);
          return (
            <li key={i} className="flex items-center gap-2">
              <span className="w-24 text-sm text-slate-600">
                {bn ? "বিষয়" : "Subject"} {L(i + 1)}
              </span>
              {cell(v, (nv) => setRows((x) => x.map((y, k) => (k === i ? nv : y))), `subject ${i + 1}`)}
              {!byGrade && <span className={`w-20 text-sm font-semibold ${g?.gp === 0 ? "text-red-600" : "text-emerald-700"}`}>{g ? `${g.letter} (${L(g.gp)})` : ""}</span>}
              <button type="button" onClick={() => setRows((x) => x.filter((_, k) => k !== i))} className="ml-auto text-sm text-red-600" aria-label={ui.remove[lang]}>
                ✕
              </button>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => setRows((x) => [...x, ""])} className="mt-2 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
        + {bn ? "বিষয় যোগ করুন" : "Add subject"}
      </button>
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
        <label className="flex min-h-10 items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={useOpt} onChange={(e) => setUseOpt(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
          {bn ? "৪র্থ / ঐচ্ছিক বিষয়" : "4th / optional subject"}
        </label>
        {useOpt && (
          <>
            {cell(opt, setOpt, "optional")}
            <span className="text-sm text-slate-600">{o ? `${o.letter} (${L(o.gp)}) → +${L(Math.max(0, o.gp - 2))}` : ""}</span>
          </>
        )}
      </div>
      <div className={`mt-4 grid gap-2 ${useOpt && o ? "grid-cols-2" : "grid-cols-1"}`}>
        <div className={`rounded-2xl p-4 text-center ${r.failed ? "bg-red-50" : "bg-emerald-50"} ${focusNo4th && useOpt && o ? "order-2" : ""}`}>
          <p className="text-sm text-slate-600">{useOpt && o ? (bn ? "জিপিএ (৪র্থ বিষয়সহ)" : "GPA (with 4th subject)") : "GPA"}</p>
          <p className={`text-4xl font-extrabold ${r.failed ? "text-red-600" : "text-emerald-700"}`}>{r.failed ? "F" : L(r.gpa.toFixed(2))}</p>
          {!r.failed && <p className="text-sm font-semibold">{letterOfGpa(r.gpa)}</p>}
        </div>
        {useOpt && o && (
          <div className={`rounded-2xl p-4 text-center ${r0.failed ? "bg-red-50" : focusNo4th ? "bg-violet-50 ring-2 ring-violet-300" : "bg-slate-100"}`}>
            <p className="text-sm text-slate-600">{bn ? "জিপিএ (৪র্থ বিষয় ছাড়া)" : "GPA (without 4th subject)"}</p>
            <p className={`text-4xl font-extrabold ${r0.failed ? "text-red-600" : focusNo4th ? "text-violet-700" : "text-slate-700"}`}>{r0.failed ? "F" : L(r0.gpa.toFixed(2))}</p>
            {!r0.failed && <p className="text-sm font-semibold">{letterOfGpa(r0.gpa)}</p>}
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {bn
          ? "নিয়ম: ৮০+ A+ (৫), ৭০–৭৯ A (৪), ৬০–৬৯ A- (৩.৫), ৫০–৫৯ B (৩), ৪০–৪৯ C (২), ৩৩–৩৯ D (১), ৩৩-এর নিচে F। ৪র্থ বিষয়ের জিপিএ থেকে ২ বাদ দিয়ে বাকিটা যোগ হয়; সর্বোচ্চ জিপিএ ৫। কোনো আবশ্যিক বিষয়ে F হলে ফল F। বিষয়ভিত্তিক তত্ত্বীয়/ব্যবহারিক পাস নম্বর বোর্ডের নিয়মে আলাদা হতে পারে।"
          : "Rules: 80+ A+ (5), 70–79 A (4), 60–69 A- (3.5), 50–59 B (3), 40–49 C (2), 33–39 D (1), below 33 F. From the 4th subject, GP above 2 is added; GPA is capped at 5. An F in any compulsory subject makes the result F. Separate theory/practical pass marks follow board rules."}
      </p>
    </section>
  );
}

// UGC uniform grading (4.00 scale) — used by National University and most public/private universities.
const UGC: { min: number; l: string; gp: number }[] = [
  { min: 80, l: "A+", gp: 4 },
  { min: 75, l: "A", gp: 3.75 },
  { min: 70, l: "A-", gp: 3.5 },
  { min: 65, l: "B+", gp: 3.25 },
  { min: 60, l: "B", gp: 3 },
  { min: 55, l: "B-", gp: 2.75 },
  { min: 50, l: "C+", gp: 2.5 },
  { min: 45, l: "C", gp: 2.25 },
  { min: 40, l: "D", gp: 2 },
  { min: 0, l: "F", gp: 0 },
];

function CgpaCalc({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const [rows, setRows] = useState<{ cr: string; gp: string }[]>([
    { cr: "3", gp: "4" },
    { cr: "3", gp: "3.75" },
    { cr: "3", gp: "3.5" },
    { cr: "2", gp: "3.25" },
    { cr: "4", gp: "3" },
  ]);
  const [prevCg, setPrevCg] = useState("");
  const [prevCr, setPrevCr] = useState("");
  const [pct, setPct] = useState("");
  const L = (x: number | string) => n(x, lang);
  const num = (v: string) => {
    const x = parseFloat(toEnDigits(v.trim()));
    return Number.isFinite(x) ? x : NaN;
  };
  let pts = 0;
  let crs = 0;
  let failed = 0;
  for (const r of rows) {
    const c = num(r.cr);
    const g = num(r.gp);
    if (!(c > 0) || !(g >= 0)) continue;
    pts += c * g;
    crs += c;
    if (g === 0) failed++;
  }
  const sem = crs ? pts / crs : 0;
  const pc = num(prevCg);
  const pcr = num(prevCr);
  const hasPrev = pc >= 0 && pc <= 4 && pcr > 0;
  const cum = hasPrev ? (pts + pc * pcr) / (crs + pcr) : sem;
  const p = num(pct);
  const pg = p >= 0 && p <= 100 ? UGC.find((u) => p >= u.min) : undefined;
  const fx = (x: number) => L((Math.floor(x * 100 + 1e-9) / 100).toFixed(2));
  return (
    <section className={box}>
      <p className="mb-3 text-sm text-slate-600">{bn ? "প্রতিটি কোর্সের ক্রেডিট ও গ্রেড দিন — সেমিস্টারের জিপিএ আর (আগের সিজিপিএ দিলে) মোট সিজিপিএ সাথে সাথে দেখাবে।" : "Enter each course's credits and grade — your semester GPA and (with your previous CGPA) cumulative CGPA update instantly."}</p>
      <ol className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2">
            <span className="w-20 text-sm text-slate-600">
              {bn ? "কোর্স" : "Course"} {L(i + 1)}
            </span>
            <label className="text-xs text-slate-500">
              {bn ? "ক্রেডিট" : "Credits"}
              <input inputMode="decimal" value={r.cr} onChange={(e) => setRows((x) => x.map((y, k) => (k === i ? { ...y, cr: e.target.value } : y)))} className="ml-1 w-16 rounded-lg border border-slate-300 bg-white px-2 py-2 text-lg" />
            </label>
            <select value={r.gp} onChange={(e) => setRows((x) => x.map((y, k) => (k === i ? { ...y, gp: e.target.value } : y)))} className="w-32 rounded-lg border border-slate-300 bg-white px-2 py-2 text-lg" aria-label={`grade ${i + 1}`}>
              <option value="">—</option>
              {UGC.map((u) => (
                <option key={u.l} value={String(u.gp)}>
                  {u.l} ({L(u.gp.toFixed(2))})
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setRows((x) => x.filter((_, k) => k !== i))} className="ml-auto text-sm text-red-600" aria-label={ui.remove[lang]}>
              ✕
            </button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setRows((x) => [...x, { cr: "3", gp: "" }])} className="mt-2 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
        + {bn ? "কোর্স যোগ করুন" : "Add course"}
      </button>
      <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
        <span className="w-full text-sm font-medium">{bn ? "আগের সেমিস্টার/বর্ষ পর্যন্ত (ঐচ্ছিক)" : "Up to the previous term (optional)"}</span>
        <label className="text-sm text-slate-600">
          {bn ? "সিজিপিএ" : "CGPA"}
          <input inputMode="decimal" value={prevCg} onChange={(e) => setPrevCg(e.target.value)} placeholder="3.40" className="mt-1 block w-24 rounded-lg border border-slate-300 px-3 py-2 text-lg" />
        </label>
        <label className="text-sm text-slate-600">
          {bn ? "মোট ক্রেডিট" : "Credits done"}
          <input inputMode="decimal" value={prevCr} onChange={(e) => setPrevCr(e.target.value)} placeholder="60" className="mt-1 block w-24 rounded-lg border border-slate-300 px-3 py-2 text-lg" />
        </label>
      </div>
      <div className={`mt-4 grid gap-2 ${hasPrev ? "grid-cols-2" : "grid-cols-1"}`}>
        <div className="rounded-2xl bg-emerald-50 p-4 text-center">
          <p className="text-sm text-slate-600">{hasPrev ? (bn ? "এই সেমিস্টারের জিপিএ" : "This term's GPA") : "CGPA"}</p>
          <p className="text-4xl font-extrabold text-emerald-700">{crs ? fx(sem) : "—"}</p>
          <p className="text-xs text-slate-500">
            {L(crs)} {bn ? "ক্রেডিট" : "credits"}
            {failed > 0 && (bn ? ` · ${toBnDigits(failed)}টি কোর্সে F` : ` · F in ${failed}`)}
          </p>
        </div>
        {hasPrev && (
          <div className="rounded-2xl bg-violet-50 p-4 text-center ring-2 ring-violet-300">
            <p className="text-sm text-slate-600">{bn ? "মোট সিজিপিএ" : "Cumulative CGPA"}</p>
            <p className="text-4xl font-extrabold text-violet-700">{fx(cum)}</p>
            <p className="text-xs text-slate-500">
              {L(crs + pcr)} {bn ? "ক্রেডিট" : "credits"}
            </p>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
        <label className="text-sm font-medium">
          {bn ? "নম্বর (%) থেকে গ্রেড:" : "Marks (%) to grade:"}
          <input inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="72" className="ml-2 w-20 rounded-lg border border-slate-300 px-3 py-2 text-lg" />
        </label>
        {pg && (
          <span className="text-lg font-bold text-emerald-700">
            {pg.l} = {L(pg.gp.toFixed(2))}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {bn
          ? "স্কেল: ইউজিসির অভিন্ন গ্রেডিং (৪.০০) — ৮০+ A+ ৪.০০, ৭৫–৭৯ A ৩.৭৫, ৭০–৭৪ A- ৩.৫০, ৬৫–৬৯ B+ ৩.২৫, ৬০–৬৪ B ৩.০০, ৫৫–৫৯ B- ২.৭৫, ৫০–৫৪ C+ ২.৫০, ৪৫–৪৯ C ২.২৫, ৪০–৪৪ D ২.০০, ৪০-এর নিচে F। সিজিপিএ = Σ(ক্রেডিট × গ্রেড পয়েন্ট) ÷ মোট ক্রেডিট। আপনার বিশ্ববিদ্যালয়ের নিয়ম আলাদা হলে (যেমন F কোর্স বাদ দেওয়া) তাদের নিয়মই চূড়ান্ত।"
          : "Scale: UGC uniform grading (4.00) — 80+ A+ 4.00, 75–79 A 3.75, 70–74 A- 3.50, 65–69 B+ 3.25, 60–64 B 3.00, 55–59 B- 2.75, 50–54 C+ 2.50, 45–49 C 2.25, 40–44 D 2.00, below 40 F. CGPA = Σ(credits × grade points) ÷ total credits. If your university's rules differ (e.g. excluding F courses), theirs are final."}
      </p>
    </section>
  );
}
