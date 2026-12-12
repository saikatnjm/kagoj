"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { n, toBnDigits } from "@/lib/i18n";
import { phonetic, phoneticLive } from "@/lib/phonetic";
import { LETTERS, type Field } from "@/data/letters";
import { downloadBlob } from "@/lib/image";
import FilePick from "../FilePick";
import { CopyBtn } from "./TextTools";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const inp = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base";
const bigBtn = "w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";

/* ───────────── Phonetic-aware input ───────────── */

const atEnd = (el: HTMLInputElement | HTMLTextAreaElement) => el.selectionStart === null || el.selectionStart >= el.value.length;

function PInput({ value, onChange, phon, long, ...rest }: { value: string; onChange: (v: string) => void; phon: boolean; long?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  // convert live only while typing at the end; mid-text edits convert on blur (keeps the caret in place)
  const handle = (el: HTMLInputElement | HTMLTextAreaElement) => onChange(phon && atEnd(el) ? phoneticLive(el.value) : el.value);
  const done = () => phon && onChange(phonetic(value));
  if (long)
    return <textarea value={value} rows={3} onChange={(e) => handle(e.target)} onBlur={done} placeholder={rest.placeholder} className={inp} />;
  return <input {...rest} value={value} onChange={(e) => handle(e.target)} onBlur={done} className={inp} />;
}

function PhonToggle({ lang, on, set }: { lang: Lang; on: boolean; set: (b: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
      <span>
        {lang === "bn" ? "ইংরেজি অক্ষরে বাংলা লিখুন (অভ্র ফোনেটিক)" : "Type Bangla with English letters (Avro phonetic)"} —{" "}
        <span className="text-slate-500">ami → আমি</span>
      </span>
    </label>
  );
}

function fmtDate(iso: string, lang: Lang) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const s = `${m[3]}/${m[2]}/${m[1]}`;
  return lang === "bn" ? toBnDigits(s) : s;
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ───────────── Letter / application maker ───────────── */

export function LetterMaker({ lang, template = "school-leave" }: { lang: Lang; template?: string }) {
  const bn = lang === "bn";
  const [id, setId] = useState(LETTERS.some((l) => l.id === template) ? template : LETTERS[0].id);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [phon, setPhon] = useState(bn);
  const t = LETTERS.find((l) => l.id === id)!;

  // date fields: shown as dd/mm/yyyy in the letter
  const shown = useMemo(() => {
    const o: Record<string, string> = {};
    for (const fl of t.fields) {
      const v = vals[fl.k] ?? (fl.k === "date" ? todayIso() : "");
      o[fl.k] = fl.date ? fmtDate(v, lang) : bn ? toBnDigits(v) : v;
    }
    return o;
  }, [vals, t, lang, bn]);
  const letter = t.render(shown, lang);
  const plain = [...letter.to, "", `${bn ? "বিষয়" : "Subject"}: ${letter.subject}`, "", letter.salutation, ...letter.body, "", letter.closing, ...letter.sign, "", letter.date].join("\n");

  const set = (k: string, v: string) => setVals((o) => ({ ...o, [k]: v }));

  return (
    <section className={box}>
      <label className="block text-sm font-medium text-slate-700">
        {bn ? "কোন আবেদন?" : "Which letter?"}
        <select value={id} onChange={(e) => setId(e.target.value)} className={inp}>
          {LETTERS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name[lang]}
            </option>
          ))}
        </select>
      </label>
      {bn && (
        <div className="mt-3">
          <PhonToggle lang={lang} on={phon} set={setPhon} />
        </div>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {t.fields.map((fl: Field) => (
          <label key={fl.k} className={`text-sm text-slate-700 ${fl.long ? "sm:col-span-2" : ""}`}>
            {fl[lang]}
            {fl.date ? (
              <input type="date" value={vals[fl.k] ?? (fl.k === "date" ? todayIso() : "")} onChange={(e) => set(fl.k, e.target.value)} className={inp} />
            ) : (
              <PInput value={vals[fl.k] ?? ""} onChange={(v) => set(fl.k, v)} phon={phon && bn} long={fl.long} placeholder={fl.ph?.[lang]} />
            )}
          </label>
        ))}
      </div>

      <h3 className="mt-5 mb-2 text-sm font-bold text-slate-600">{bn ? "প্রিভিউ" : "Preview"}</h3>
      <article className="print-area rounded-xl bg-white p-6 text-[15px] leading-7 text-black shadow ring-1 ring-slate-200 sm:p-10">
        <p className="mb-4 text-right">{letter.date}</p>
        {letter.to.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
        <p className="mt-4 font-bold">
          {bn ? "বিষয়" : "Subject"}: {letter.subject}
        </p>
        <p className="mt-4">{letter.salutation}</p>
        {letter.body.map((p, i) => (
          <p key={i} className="mt-2 text-justify indent-8">
            {p}
          </p>
        ))}
        <div className="mt-8">
          <p>{letter.closing}</p>
          <div className="mt-10">
            {letter.sign.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
        </div>
      </article>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => window.print()} className={bigBtn}>
          🖨️ {bn ? "প্রিন্ট / PDF" : "Print / PDF"}
        </button>
        <CopyBtn lang={lang} text={plain} big />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {bn ? "PDF চাইলে প্রিন্ট উইন্ডোতে “Save as PDF” বাছুন। খালি ঘরগুলো ……… হিসেবে থাকবে, হাতে লিখে নিতে পারবেন।" : "For a PDF, choose “Save as PDF” in the print window. Empty fields stay as ……… so you can fill them by hand."}
      </p>
    </section>
  );
}

/* ───────────── Biodata / CV maker ───────────── */

type Row = { exam: string; board: string; year: string; result: string };
const BIO_FIELDS: { k: string; bn: string; en: string; marriage?: boolean; job?: boolean }[] = [
  { k: "name", bn: "নাম", en: "Name" },
  { k: "father", bn: "পিতার নাম", en: "Father's name" },
  { k: "mother", bn: "মাতার নাম", en: "Mother's name" },
  { k: "dob", bn: "জন্ম তারিখ", en: "Date of birth" },
  { k: "nid", bn: "জাতীয় পরিচয়পত্র নম্বর", en: "NID number", job: true },
  { k: "religion", bn: "ধর্ম", en: "Religion" },
  { k: "blood", bn: "রক্তের গ্রুপ", en: "Blood group" },
  { k: "height", bn: "উচ্চতা", en: "Height", marriage: true },
  { k: "occupation", bn: "পেশা", en: "Occupation", marriage: true },
  { k: "marital", bn: "বৈবাহিক অবস্থা", en: "Marital status" },
  { k: "nationality", bn: "জাতীয়তা", en: "Nationality" },
  { k: "present", bn: "বর্তমান ঠিকানা", en: "Present address" },
  { k: "permanent", bn: "স্থায়ী ঠিকানা", en: "Permanent address" },
  { k: "family", bn: "পারিবারিক তথ্য (ভাইবোন ইত্যাদি)", en: "Family details (siblings etc.)", marriage: true },
  { k: "experience", bn: "অভিজ্ঞতা", en: "Experience", job: true },
  { k: "skills", bn: "দক্ষতা (কম্পিউটার, ভাষা)", en: "Skills (computer, languages)", job: true },
  { k: "phone", bn: "মোবাইল", en: "Mobile" },
  { k: "email", bn: "ইমেইল", en: "Email" },
];

export function BiodataMaker({ lang, kind: initialKind = "job" }: { lang: Lang; kind?: "job" | "marriage" }) {
  const bn = lang === "bn";
  const [kind, setKind] = useState<"job" | "marriage">(initialKind);
  const [v, setV] = useState<Record<string, string>>({ nationality: bn ? "বাংলাদেশী" : "Bangladeshi" });
  const [rows, setRows] = useState<Row[]>([{ exam: "", board: "", year: "", result: "" }]);
  const [photo, setPhoto] = useState("");
  const [phon, setPhon] = useState(false);
  const photoRef = useRef("");
  useEffect(() => () => {
    if (photoRef.current) URL.revokeObjectURL(photoRef.current);
  }, []);

  const fields = BIO_FIELDS.filter((f) => (kind === "job" ? !f.marriage : !f.job));
  const set = (k: string, x: string) => setV((o) => ({ ...o, [k]: x }));
  const setRow = (i: number, k: keyof Row, x: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [k]: x } : row)));
  const show = (s: string) => (bn ? toBnDigits(s) : s);
  const title = kind === "job" ? (bn ? "জীবনবৃত্তান্ত" : "Curriculum Vitae") : bn ? "বায়োডাটা" : "Biodata";

  return (
    <section className={box}>
      <div className="grid grid-cols-2 gap-2">
        {(["job", "marriage"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} className={`rounded-xl px-3 py-2.5 font-semibold ring-1 ${kind === k ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white ring-slate-300"}`}>
            {k === "job" ? (bn ? "চাকরির সিভি" : "Job CV") : bn ? "বিয়ের বায়োডাটা" : "Marriage biodata"}
          </button>
        ))}
      </div>
      {bn && (
        <div className="mt-3">
          <PhonToggle lang={lang} on={phon} set={setPhon} />
        </div>
      )}
      <div className="mt-3">
        {!photo ? (
          <FilePick
            lang={lang}
            accept="image/*"
            camera="user"
            label={bn ? "ছবি যোগ করুন (ঐচ্ছিক)" : "Add photo (optional)"}
            onFiles={(f) => {
              if (photoRef.current) URL.revokeObjectURL(photoRef.current);
              photoRef.current = URL.createObjectURL(f[0]);
              setPhoto(photoRef.current);
            }}
          />
        ) : (
          <button type="button" onClick={() => setPhoto("")} className="rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
            {bn ? "ছবি সরান" : "Remove photo"}
          </button>
        )}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.k} className={`text-sm text-slate-700 ${["present", "permanent", "family", "experience", "skills"].includes(f.k) ? "sm:col-span-2" : ""}`}>
            {f[lang]}
            <PInput value={v[f.k] ?? ""} onChange={(x) => set(f.k, x)} phon={phon && bn} long={["family", "experience"].includes(f.k)} />
          </label>
        ))}
      </div>
      <h3 className="mt-4 text-sm font-bold text-slate-700">{bn ? "শিক্ষাগত যোগ্যতা" : "Education"}</h3>
      {rows.map((r, i) => (
        <div key={i} className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
          {(["exam", "board", "year", "result"] as (keyof Row)[]).map((k) => (
            <input
              key={k}
              value={r[k]}
              onChange={(e) => setRow(i, k, phon && bn && k !== "year" && k !== "result" ? phoneticLive(e.target.value) : e.target.value)}
              placeholder={{ exam: bn ? "পরীক্ষা" : "Exam", board: bn ? "বোর্ড/প্রতিষ্ঠান" : "Board/Inst.", year: bn ? "সাল" : "Year", result: bn ? "ফল" : "Result" }[k]}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-base sm:text-sm"
            />
          ))}
        </div>
      ))}
      <button type="button" onClick={() => setRows((r) => [...r, { exam: "", board: "", year: "", result: "" }])} className="mt-2 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
        + {bn ? "আরেকটি পরীক্ষা" : "Add exam"}
      </button>

      <h3 className="mt-5 mb-2 text-sm font-bold text-slate-600">{bn ? "প্রিভিউ" : "Preview"}</h3>
      <article className="print-area rounded-xl bg-white p-6 text-[14px] leading-6 text-black shadow ring-1 ring-slate-200 sm:p-10">
        <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
          <div>
            <h2 className="text-2xl font-bold">{title}</h2>
            {v.name && <p className="mt-1 text-lg font-semibold">{v.name}</p>}
            {(v.phone || v.email) && (
              <p className="text-sm">
                {v.phone && `📞 ${show(v.phone)}`} {v.email && ` ✉ ${v.email}`}
              </p>
            )}
          </div>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="h-36 w-28 border border-black object-cover" />
          )}
        </div>
        <table className="mt-3 w-full">
          <tbody>
            {fields
              .filter((f) => !["name", "phone", "email", "experience", "skills"].includes(f.k) && v[f.k]?.trim())
              .map((f) => (
                <tr key={f.k} className="align-top">
                  <td className="w-44 py-0.5 pr-2 font-medium">{f[lang]}</td>
                  <td className="py-0.5">: {show(v[f.k])}</td>
                </tr>
              ))}
          </tbody>
        </table>
        {rows.some((r) => r.exam.trim()) && (
          <>
            <h3 className="mt-4 border-b border-black font-bold">{bn ? "শিক্ষাগত যোগ্যতা" : "Education"}</h3>
            <table className="mt-1 w-full border-collapse text-sm">
              <thead>
                <tr>
                  {[bn ? "পরীক্ষা" : "Exam", bn ? "বোর্ড/প্রতিষ্ঠান" : "Board/Institution", bn ? "সাল" : "Year", bn ? "ফলাফল" : "Result"].map((h) => (
                    <th key={h} className="border border-black px-2 py-1 text-left">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((r) => r.exam.trim())
                  .map((r, i) => (
                    <tr key={i}>
                      <td className="border border-black px-2 py-1">{r.exam}</td>
                      <td className="border border-black px-2 py-1">{r.board}</td>
                      <td className="border border-black px-2 py-1">{show(r.year)}</td>
                      <td className="border border-black px-2 py-1">{show(r.result)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </>
        )}
        {kind === "job" &&
          (["experience", "skills"] as const).map(
            (k) =>
              v[k]?.trim() && (
                <div key={k}>
                  <h3 className="mt-4 border-b border-black font-bold">{BIO_FIELDS.find((f) => f.k === k)![lang]}</h3>
                  <p className="mt-1 whitespace-pre-line">{show(v[k])}</p>
                </div>
              ),
          )}
        {kind === "job" && (
          <div className="mt-6">
            <p className="text-sm">{bn ? "আমি এই মর্মে প্রত্যয়ন করছি যে, উপরের সকল তথ্য সত্য ও সঠিক।" : "I hereby declare that all the information given above is true and correct."}</p>
            <p className="mt-10">{bn ? "স্বাক্ষর" : "Signature"}: ____________________</p>
          </div>
        )}
      </article>
      <button type="button" onClick={() => window.print()} className={`${bigBtn} mt-4`}>
        🖨️ {bn ? "প্রিন্ট / PDF সেভ" : "Print / Save PDF"}
      </button>
      <p className="mt-2 text-xs text-slate-500">{bn ? "সব তথ্য আপনার ফোনেই থাকে — কোথাও পাঠানো বা সেভ হয় না।" : "Everything stays on your device — nothing is sent or stored."}</p>
    </section>
  );
}

/* ───────────── Phonetic typing pad ───────────── */

export function PhoneticPad({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const [text, setText] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <section className={box}>
      <textarea
        value={text}
        onChange={(e) => setText(atEnd(e.target) ? phoneticLive(e.target.value) : e.target.value)}
        onBlur={() => setText((t) => phonetic(t))}
        rows={8}
        autoFocus
        placeholder={bn ? "এখানে ইংরেজি অক্ষরে লিখুন: ami banglay gan gai → আমি বাংলায় গান গাই" : "Type here in English letters: ami banglay gan gai → আমি বাংলায় গান গাই"}
        className={`${inp} text-lg leading-8`}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          {n(words, lang)} {bn ? "শব্দ" : "words"} · {n(text.length, lang)} {bn ? "অক্ষর" : "characters"}
        </span>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setText((t) => phonetic(t))} className="min-h-10 rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-300">
            {bn ? "শেষ শব্দও বাংলা" : "Convert last word"}
          </button>
          <button type="button" onClick={() => setText("")} className="min-h-10 rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-300">
            {bn ? "মুছুন" : "Clear"}
          </button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <CopyBtn lang={lang} text={phonetic(text)} big />
        <button type="button" onClick={() => downloadBlob(new Blob([phonetic(text)], { type: "text/plain;charset=utf-8" }), "bangla.txt")} className={bigBtn}>
          ⬇ .txt
        </button>
      </div>
      <details className="mt-4 rounded-2xl bg-white p-3 text-sm ring-1 ring-slate-200">
        <summary className="cursor-pointer font-semibold">{bn ? "কোন অক্ষর কীভাবে লিখবেন" : "Typing guide"}</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[13px] sm:grid-cols-3">
          {[
            ["k / kh", "ক / খ"],
            ["g / gh", "গ / ঘ"],
            ["c / ch", "চ / ছ"],
            ["j / jh", "জ / ঝ"],
            ["T / Th", "ট / ঠ"],
            ["D / Dh", "ড / ঢ"],
            ["t / th", "ত / থ"],
            ["d / dh", "দ / ধ"],
            ["N / n", "ণ / ন"],
            ["p / f(ph)", "প / ফ"],
            ["b / bh(v)", "ব / ভ"],
            ["m / z", "ম / য"],
            ["r / l", "র / ল"],
            ["sh(S) / Sh", "শ / ষ"],
            ["s / h", "স / হ"],
            ["R / Rh", "ড় / ঢ়"],
            ["Y", "য়"],
            ["ky", "ক্য (য-ফলা)"],
            ["ng / Ng", "ং / ঙ"],
            ["NG", "ঞ"],
            ["t``", "ৎ"],
            [":", "ঃ"],
            ["^", "ঁ"],
            ["a / A", "া / আ"],
            ["i / I", "ি / ী"],
            ["u / U", "ু / ূ"],
            ["e / OI", "ে / ৈ"],
            ["O / OU", "ো / ৌ"],
            ["rri", "ৃ / ঋ"],
            ["rr", "র্ (রেফ)"],
            ["w", "ব-ফলা"],
            [".", "।"],
            ["$", "৳"],
          ].map(([a, b]) => (
            <span key={a}>
              <b>{a}</b> → {b}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">{bn ? "উদাহরণ: Dhaka → ঢাকা, porIkkha → পরীক্ষা, bishwobidyaloy → বিশ্ববিদ্যালয়" : "Examples: Dhaka → ঢাকা, porIkkha → পরীক্ষা, bishwobidyaloy → বিশ্ববিদ্যালয়"}</p>
      </details>
    </section>
  );
}


