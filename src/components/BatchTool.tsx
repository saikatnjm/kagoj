"use client";
import { useState } from "react";
import { zipSync } from "fflate";
import type { Spec } from "@/data/presets";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import { cleanPaper, defaultRect, downloadBlob, encodeUnder, formatKB, loadImageFile, renderCrop } from "@/lib/image";
import FilePick from "./FilePick";
import { BusyButton, ProgressBar, Reveal } from "./ui/feedback";
import { toast, toastReady } from "./ui/toast";

type Item = { name: string; url: string; blob: Blob; ok: boolean; error?: string };

/**
 * Batch mode for computer shops, coaching centres and offices: many photos → same preset → one ZIP.
 * Auto-crops (centre, with a slight upward bias for faces). Still 100% in the browser.
 */
export default function BatchTool({ lang, spec, kind, prefix }: { lang: Lang; spec: Spec; kind: "photo" | "signature"; prefix: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [whiteBg, setWhiteBg] = useState(false);
  const [note, setNote] = useState(""); // what is happening to the current file
  const [zipping, setZipping] = useState(false);
  const bn = lang === "bn";

  async function run(files: File[]) {
    if (progress) return; // one batch at a time
    items.forEach((it) => it.url && URL.revokeObjectURL(it.url));
    setItems([]);
    setProgress({ done: 0, total: files.length });
    const out: Item[] = [];
    let bgMod: typeof import("@/lib/bg") | null = null;
    try {
      bgMod = whiteBg && kind === "photo" ? await import("@/lib/bg") : null;
    } catch {
      bgMod = null;
    }
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const base = f.name.replace(/\.[^.]+$/, "").replace(/[^\wঀ-৿-]+/g, "_").slice(0, 40) || `img${i + 1}`;
      try {
        setNote(f.name);
        let src = await loadImageFile(f);
        if (bgMod)
          src = await bgMod.whiteBackground(src, (pct, phase) =>
            setNote(
              phase === "run"
                ? `${f.name} · ${bn ? "AI ব্যাকগ্রাউন্ড সাদা করছে…" : "AI is whitening the background…"}`
                : `${bn ? "AI মডেল নামানো হচ্ছে…" : "Downloading the AI model…"} ${n(Math.round(pct), lang)}% ${bn ? "(শুধু প্রথমবার)" : "(first time only)"}`,
            ),
          );
        const rect = defaultRect(src.width, src.height, spec.width / spec.height, kind === "photo");
        let c: HTMLCanvasElement;
        if (kind === "signature") {
          const big = renderCrop(src, rect, spec.width * 2, spec.height * 2);
          cleanPaper(big, 55, false);
          c = renderCrop(big, { x: 0, y: 0, w: big.width, h: big.height }, spec.width, spec.height);
        } else c = renderCrop(src, rect, spec.width, spec.height);
        const enc = await encodeUnder(c, { maxKB: spec.maxKB ?? 100000, minKB: spec.minKB });
        out.push({ name: `${base}-${spec.width}x${spec.height}.jpg`, url: URL.createObjectURL(enc.blob), blob: enc.blob, ok: enc.fits });
      } catch (e) {
        out.push({ name: f.name, url: "", blob: new Blob(), ok: false, error: e instanceof Error ? e.message : String(e) });
      }
      setProgress({ done: i + 1, total: files.length });
      setItems([...out]);
    }
    setProgress(null);
    setNote("");
    const good = out.filter((o) => o.url).length;
    if (good) toastReady(lang, bn ? `${n(good, lang)}টি ছবি তৈরি` : `${good} image${good > 1 ? "s" : ""} ready`);
  }

  async function zipAll() {
    setZipping(true);
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the spinner paint before the ZIP is built
      await buildZip();
      toast(bn ? "✓ ZIP তৈরি — ডাউনলোড হচ্ছে" : "✓ ZIP ready — downloading", { vibrate: true });
    } finally {
      setZipping(false);
    }
  }

  async function buildZip() {
    const files: Record<string, Uint8Array> = {};
    const used = new Set<string>();
    for (const it of items) {
      if (!it.url) continue;
      let name = it.name;
      for (let k = 2; used.has(name); k++) name = it.name.replace(/\.jpg$/, `-${k}.jpg`);
      used.add(name);
      files[name] = new Uint8Array(await it.blob.arrayBuffer());
    }
    const zipped = zipSync(files, { level: 0 });
    downloadBlob(new Blob([zipped as BlobPart], { type: "application/zip" }), `${prefix}-${kind}-batch.zip`);
  }

  return (
    <div>
      <p className="mb-3 text-sm text-slate-600">
        {lang === "bn"
          ? `একসাথে অনেক ছবি দিন — সবগুলো ${n(spec.width, lang)}×${n(spec.height, lang)} পিক্সেলে${spec.maxKB ? `, ${n(spec.maxKB, lang)} KB-এর নিচে` : ""} হয়ে ZIP-এ আসবে। কম্পিউটারের দোকান ও কোচিং সেন্টারের জন্য উপযোগী। ছবি মাঝখান থেকে স্বয়ংক্রিয়ভাবে কাটা হয়।`
          : `Add many images — each becomes ${spec.width}×${spec.height} px${spec.maxKB ? ` under ${spec.maxKB} KB` : ""}, all in one ZIP. Handy for computer shops and coaching centres. Images are auto-cropped from the centre.`}
      </p>
      {kind === "photo" && (
        <label className="mb-3 flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={whiteBg} onChange={(e) => setWhiteBg(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
          {ui.whiteBg[lang]}
        </label>
      )}
      <div className={progress ? "pointer-events-none opacity-50" : ""}>
        <FilePick lang={lang} accept="image/*" multiple camera={false} onFiles={run} />
      </div>
      {progress && (
        <ProgressBar
          className="mt-3"
          value={progress.total ? (progress.done / progress.total) * 100 : null}
          label={`${bn ? "ছবি প্রসেস হচ্ছে…" : "Processing images…"} ${n(Math.min(progress.done + 1, progress.total), lang)}/${n(progress.total, lang)}`}
          hint={note ? `${note} — ${bn ? "শেষ হলে নিচে ZIP ডাউনলোড বাটন আসবে।" : "the ZIP download button appears below when done."}` : undefined}
        />
      )}
      {items.length > 0 && (
        <Reveal glow={false}>
          <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {items.map((it, i) => (
              <li key={i} className="kg-in rounded-lg bg-white p-1.5 text-center text-[11px] ring-1 ring-slate-200">
                {it.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.url} alt={it.name} className="mx-auto h-auto max-h-24 w-auto" />
                ) : (
                  <span className="text-red-600">{it.error}</span>
                )}
                <span className={it.ok ? "text-emerald-700" : "text-red-700"}>{it.url ? `${n(formatKB(it.blob.size), lang)} KB` : "✕"}</span>
              </li>
            ))}
          </ul>
          <BusyButton lang={lang} busy={zipping} busyLabel={bn ? "ZIP তৈরি হচ্ছে…" : "Building the ZIP…"} onClick={zipAll} disabled={!!progress} className="mt-4 w-full rounded-xl bg-emerald-600 px-5 py-3.5 font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
            ⬇ {ui.downloadAll[lang]} · {n(items.filter((i) => i.url).length, lang)}
          </BusyButton>
        </Reveal>
      )}
    </div>
  );
}
