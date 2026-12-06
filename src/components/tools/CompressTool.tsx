"use client";
import { useState } from "react";
import { zipSync } from "fflate";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import { compressToTarget, downloadBlob, formatKB, loadImageFile } from "@/lib/image";
import FilePick from "../FilePick";

type Out = { name: string; url: string; blob: Blob; w: number; h: number; before: number; error?: string };

export default function CompressTool({ lang, kb: initialKB = 100 }: { lang: Lang; kb?: number }) {
  const [kb, setKb] = useState(initialKB);
  const [maxSide, setMaxSide] = useState(0);
  const [items, setItems] = useState<Out[]>([]);
  const [busy, setBusy] = useState<string>("");

  async function run(files: File[]) {
    const out: Out[] = [];
    for (let i = 0; i < files.length; i++) {
      setBusy(`${n(i + 1, lang)}/${n(files.length, lang)}`);
      const f = files[i];
      try {
        const src = await loadImageFile(f);
        const r = await compressToTarget(src, kb, maxSide || undefined);
        const base = f.name.replace(/\.[^.]+$/, "");
        out.push({ name: `${base}-${kb}kb.jpg`, url: URL.createObjectURL(r.blob), blob: r.blob, w: r.width, h: r.height, before: f.size });
      } catch (e) {
        out.push({ name: f.name, url: "", blob: new Blob(), w: 0, h: 0, before: f.size, error: e instanceof Error ? e.message : String(e) });
      }
      setItems([...out]);
    }
    setBusy("");
  }

  function zipAll() {
    Promise.all(items.filter((i) => i.url).map(async (i) => [i.name, new Uint8Array(await i.blob.arrayBuffer())] as const)).then((pairs) => {
      const files: Record<string, Uint8Array> = {};
      pairs.forEach(([name, data], idx) => (files[files[name] ? `${idx}-${name}` : name] = data));
      downloadBlob(new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" }), `compressed-${kb}kb.zip`);
    });
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      <div className="mb-4 grid grid-cols-2 gap-3">
        <label className="text-sm text-slate-700">
          {ui.maxSize[lang]} (KB)
          <input type="number" min={5} max={20000} value={kb} onChange={(e) => setKb(Math.max(5, +e.target.value || 100))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-lg" />
        </label>
        <label className="text-sm text-slate-700">
          {lang === "bn" ? "সর্বোচ্চ প্রস্থ/উচ্চতা (px, ঐচ্ছিক)" : "Max width/height (px, optional)"}
          <input type="number" min={0} max={8000} value={maxSide || ""} placeholder={lang === "bn" ? "যেমন আছে" : "keep"} onChange={(e) => setMaxSide(Math.max(0, +e.target.value || 0))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-lg" />
        </label>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {[20, 50, 100, 200, 500].map((k) => (
          <button key={k} type="button" onClick={() => setKb(k)} className={`rounded-full px-3 py-1 text-sm ${kb === k ? "bg-emerald-600 text-white" : "bg-white ring-1 ring-slate-300"}`}>
            {n(k, lang)} KB
          </button>
        ))}
      </div>
      <FilePick lang={lang} accept="image/*" multiple onFiles={run} />
      {busy && <p className="mt-3 text-sm">{ui.processing[lang]} {busy}</p>}
      {items.length > 0 && (
        <ul className="mt-4 space-y-2">
          {items.map((it, i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl bg-white p-2 ring-1 ring-slate-200">
              {it.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.url} alt="" className="h-14 w-14 rounded object-cover" />
              ) : (
                <span className="h-14 w-14" />
              )}
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium">{it.name}</p>
                {it.error ? (
                  <p className="text-red-600">{it.error}</p>
                ) : (
                  <p className="text-slate-600">
                    {n(formatKB(it.before), lang)} KB → <b className="text-emerald-700">{n(formatKB(it.blob.size), lang)} KB</b> · {n(it.w, lang)}×{n(it.h, lang)}
                  </p>
                )}
              </div>
              {it.url && (
                <button type="button" onClick={() => downloadBlob(it.blob, it.name)} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">
                  ⬇
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {items.filter((i) => i.url).length > 1 && (
        <button type="button" onClick={zipAll} className="mt-3 w-full rounded-xl bg-emerald-600 py-3 font-bold text-white">
          ⬇ {ui.downloadAll[lang]}
        </button>
      )}
    </section>
  );
}
