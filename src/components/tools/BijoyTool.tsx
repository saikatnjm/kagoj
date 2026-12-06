"use client";
import { useMemo, useState } from "react";
import type { Lang } from "@/lib/site";
import { ui } from "@/lib/i18n";
import { bijoyToUnicode, unicodeToBijoy } from "@/lib/bijoy";
import { CopyBtn } from "./TextTools";

export default function BijoyTool({ lang, dir: initial = "b2u" }: { lang: Lang; dir?: "b2u" | "u2b" }) {
  const [dir, setDir] = useState<"b2u" | "u2b">(initial);
  const [text, setText] = useState(initial === "b2u" ? "Avgvi †mvbvi evsjv, Avwg †Zvgvq fv‡jvevwm|" : "আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।");
  const out = useMemo(() => {
    try {
      return dir === "b2u" ? bijoyToUnicode(text) : unicodeToBijoy(text);
    } catch {
      return "";
    }
  }, [text, dir]);
  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap gap-2">
        {(["b2u", "u2b"] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              setDir(d);
              setText(out);
            }}
            aria-pressed={dir === d}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${dir === d ? "bg-emerald-600 text-white" : "bg-white ring-1 ring-slate-300"}`}
          >
            {d === "b2u" ? (lang === "bn" ? "বিজয় → ইউনিকোড" : "Bijoy → Unicode") : lang === "bn" ? "ইউনিকোড → বিজয়" : "Unicode → Bijoy"}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          <span className="flex items-center justify-between">
            {dir === "b2u" ? "Bijoy (SutonnyMJ)" : "Unicode"}
            <button type="button" onClick={() => setText("")} className="text-xs text-slate-500 underline">
              {ui.clear[lang]}
            </button>
          </span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-base" spellCheck={false} />
        </label>
        <div className="text-sm font-medium text-slate-700">
          <span className="flex items-center justify-between">
            {dir === "b2u" ? "Unicode" : "Bijoy (SutonnyMJ)"}
            <CopyBtn text={out} lang={lang} />
          </span>
          <textarea readOnly value={out} rows={10} className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-lg" />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {lang === "bn"
          ? "বিজয় লেখা দেখতে SutonnyMJ ফন্ট লাগবে। জটিল যুক্তাক্ষরে ভুল দেখলে জানান।"
          : "Bijoy output needs the SutonnyMJ font to display. Tell us if a conjunct comes out wrong."}
      </p>
    </section>
  );
}
