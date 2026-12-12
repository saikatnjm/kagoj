"use client";
import { useEffect, useRef, useState } from "react";
import { zipSync } from "fflate";
import type { Lang } from "@/lib/site";
import { n, toBnDigits, ui } from "@/lib/i18n";
import { canvasToBlob, downloadBlob, fitInside, formatKB, loadImageFile } from "@/lib/image";
import { drawWatermark, type WatermarkOpts } from "@/lib/watermark";
import FilePick from "../FilePick";
import { BusyBar, BusyButton, ErrorBox } from "../ui/feedback";
import { toast } from "../ui/toast";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const inp = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base";
const bigBtn = "w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";

const COLORS = [
  { v: "#475569", bn: "ধূসর", en: "Grey" },
  { v: "#dc2626", bn: "লাল", en: "Red" },
  { v: "#1d4ed8", bn: "নীল", en: "Blue" },
  { v: "#000000", bn: "কালো", en: "Black" },
];

type Src = { blobs: Blob[]; sizes?: [number, number][]; name: string; pdf: boolean };

function today(lang: Lang) {
  const d = new Date();
  const s = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  return lang === "bn" ? toBnDigits(s) : s;
}

/** Stamp "for X use only" across NID / certificate copies so they can't be reused elsewhere. */
export default function Watermark({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const [src, setSrc] = useState<Src | null>(null);
  const [purpose, setPurpose] = useState("");
  const [withDate, setWithDate] = useState(true);
  const [opacity, setOpacity] = useState(0.28);
  const [sizePct, setSizePct] = useState(6);
  const [color, setColor] = useState(COLORS[0].v);
  const [tiled, setTiled] = useState(true);
  const [asPdf, setAsPdf] = useState(false);
  const [busy, setBusy] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [first, setFirst] = useState<HTMLCanvasElement | null>(null);
  const prevRef = useRef<HTMLCanvasElement>(null);

  const text = purpose.trim()
    ? (bn ? `শুধুমাত্র ${purpose.trim()} এর জন্য` : `For ${purpose.trim()} only`) + (withDate ? ` · ${today(lang)}` : "")
    : "";
  const opts: WatermarkOpts = { text, opacity, color, sizePct, angle: -30, tiled };

  async function pick(files: File[]) {
    setErr("");
    setFirst(null);
    setBusy(bn ? "ফাইল খোলা হচ্ছে…" : "Opening the file…");
    try {
      const pdfs = files.filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
      let s: Src;
      if (pdfs.length) {
        const { renderPdf } = await import("@/lib/pdf");
        const r = await renderPdf(pdfs[0], 150, (i, t) => setBusy(`${bn ? "পিডিএফের পাতা খোলা হচ্ছে…" : "Opening PDF pages…"} ${n(i, lang)}/${n(t, lang)}`));
        s = { blobs: r.pages, sizes: r.sizes, name: pdfs[0].name, pdf: true };
        setAsPdf(true);
      } else {
        s = { blobs: files, name: files[0].name, pdf: false };
      }
      setSrc(s);
      const full = await loadImageFile(s.blobs[0]);
      setFirst(fitInside(full, 900, 900));
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }

  // live preview of the first page
  useEffect(() => {
    const out = prevRef.current;
    if (!out || !first) return;
    out.width = first.width;
    out.height = first.height;
    const g = out.getContext("2d")!;
    g.drawImage(first, 0, 0);
    drawWatermark(out, opts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, text, opacity, color, sizePct, tiled]);

  async function save() {
    if (!src) return;
    setErr("");
    setSaving(true);
    try {
      const outs: Blob[] = [];
      for (let i = 0; i < src.blobs.length; i++) {
        setBusy(`${bn ? "জলছাপ বসানো হচ্ছে…" : "Stamping the watermark…"} ${n(i + 1, lang)}/${n(src.blobs.length, lang)}`);
        const c = await loadImageFile(src.blobs[i]);
        drawWatermark(c, opts);
        outs.push(await canvasToBlob(c, "image/jpeg", 0.9));
        c.width = c.height = 0;
      }
      const base = src.name.replace(/\.[^.]+$/, "") + "-watermarked";
      if (asPdf) {
        const { canvasesToPdf } = await import("@/lib/pdf");
        const pdf = await canvasesToPdf(outs, { pageSize: "a4", marginMm: src.pdf ? 0 : 8, quality: 0.85, maxSide: 2400, pageSizes: src.sizes });
        downloadBlob(pdf, `${base}.pdf`);
      } else if (outs.length === 1) downloadBlob(outs[0], `${base}.jpg`);
      else {
        const files: Record<string, Uint8Array> = {};
        for (let i = 0; i < outs.length; i++) files[`${base}-${i + 1}.jpg`] = new Uint8Array(await outs[i].arrayBuffer());
        downloadBlob(new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" }), `${base}.zip`);
        toast(bn ? "✓ ZIP তৈরি — ডাউনলোড হচ্ছে" : "✓ ZIP ready — downloading", { vibrate: true });
      }
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
      setSaving(false);
    }
  }

  return (
    <section className={box}>
      {!src ? (
        <div className={busy ? "pointer-events-none opacity-50" : ""} aria-busy={!!busy}>
          <FilePick lang={lang} accept="image/*,application/pdf,.pdf" multiple label={bn ? "এনআইডি/সার্টিফিকেটের ছবি বা পিডিএফ দিন" : "Choose NID/certificate image or PDF"} onFiles={pick} />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">
              {src.pdf ? "📕" : "🖼️"} {src.name} · {n(src.blobs.length, lang)} {bn ? "পাতা" : src.blobs.length > 1 ? "pages" : "page"}
            </span>
            <button type="button" onClick={() => (setSrc(null), setFirst(null))} className="rounded-lg bg-white px-2 py-1 ring-1 ring-slate-300">
              {bn ? "অন্য ফাইল" : "Other file"}
            </button>
          </div>
          <label className="mt-3 block text-sm font-medium text-slate-700">
            {bn ? "কী কাজের জন্য দিচ্ছেন?" : "What is this copy for?"}
            <input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder={bn ? "যেমন: ব্যাংক হিসাব খোলা / সিম নিবন্ধন / চাকরির আবেদন" : "e.g. bank account opening / SIM registration"} className={inp} />
          </label>
          {text && <p className="mt-1 text-sm text-slate-600">“{text}”</p>}
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <label>
              {bn ? "স্বচ্ছতা" : "Opacity"} {n(Math.round(opacity * 100), lang)}%
              <input type="range" min={0.1} max={0.7} step={0.02} value={opacity} onChange={(e) => setOpacity(+e.target.value)} className="w-full accent-emerald-600" />
            </label>
            <label>
              {bn ? "লেখার সাইজ" : "Text size"}
              <input type="range" min={3} max={14} step={0.5} value={sizePct} onChange={(e) => setSizePct(+e.target.value)} className="w-full accent-emerald-600" />
            </label>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button key={c.v} type="button" onClick={() => setColor(c.v)} className={`rounded-full px-3 py-1 text-sm ring-1 ${color === c.v ? "bg-slate-800 text-white ring-slate-800" : "bg-white ring-slate-300"}`}>
                <span className="mr-1 inline-block h-3 w-3 rounded-full align-middle" style={{ background: c.v }} />
                {c[lang]}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <label className="flex min-h-10 items-center gap-2">
              <input type="checkbox" checked={withDate} onChange={(e) => setWithDate(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
              {bn ? "আজকের তারিখ" : "Today's date"}
            </label>
            <label className="flex min-h-10 items-center gap-2">
              <input type="checkbox" checked={tiled} onChange={(e) => setTiled(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
              {bn ? "পুরো পাতায় বারবার" : "Repeat across page"}
            </label>
            <label className="flex min-h-10 items-center gap-2">
              <input type="checkbox" checked={asPdf} onChange={(e) => setAsPdf(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
              {bn ? "পিডিএফ হিসেবে" : "Save as PDF"}
            </label>
          </div>
          <div className="kg-in mt-3 flex justify-center rounded-2xl bg-white p-2 ring-1 ring-slate-200">
            <canvas ref={prevRef} className="h-auto max-h-[60vh] w-auto max-w-full" />
          </div>
          <BusyButton lang={lang} busy={saving} busyLabel={bn ? "ফাইল তৈরি হচ্ছে…" : "Making the file…"} disabled={!text || !!busy} onClick={save} className={`${bigBtn} mt-4`}>
            ⬇ {ui.download[lang]} {asPdf ? "PDF" : src.blobs.length > 1 ? "ZIP" : "JPG"}
          </BusyButton>
          {!text && <p className="mt-2 text-center text-xs text-slate-500">{bn ? "আগে উদ্দেশ্য লিখুন" : "Type the purpose first"}</p>}
          <p className="mt-2 text-xs text-slate-500">
            {bn ? `ফাইলের সাইজ ${n(formatKB(src.blobs.reduce((a, b) => a + b.size, 0)), lang)} KB (আসল)। সাইজ কমাতে পরে "পিডিএফ ছোট করুন" ব্যবহার করুন।` : `Original size ${formatKB(src.blobs.reduce((a, b) => a + b.size, 0))} KB. Use "Compress PDF" afterwards if you need it smaller.`}
          </p>
        </>
      )}
      <BusyBar text={busy} hint={saving ? (bn ? "শেষ হলে ফাইল নিজে থেকেই ডাউনলোড হবে।" : "The file downloads by itself when done.") : bn ? "এরপর উদ্দেশ্য লিখে জলছাপ দেখে নিন।" : "Next: type the purpose and check the watermark preview."} />
      <ErrorBox lang={lang} msg={err} hint={bn ? "JPG/PNG ছবি বা পাসওয়ার্ড ছাড়া পিডিএফ দিন, তারপর আবার চেষ্টা করুন।" : "Use a JPG/PNG image or a PDF without a password, then try again."} />
    </section>
  );
}
