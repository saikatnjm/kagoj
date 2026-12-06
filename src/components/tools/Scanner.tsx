"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import { canvasToBlob, cleanPaper, downloadBlob, formatKB, loadImageFile, makeCanvas, rotate90, toGrayscale } from "@/lib/image";
import { detectQuad, outputSize, warpPixels, type Pt } from "@/lib/warp";
import FilePick from "../FilePick";

type Filter = "original" | "clean" | "bw" | "gray";
type Page = { blob: Blob; url: string }; // pages kept encoded, not as canvases (phone memory)

export default function Scanner({ lang }: { lang: Lang }) {
  const [src, setSrc] = useState<HTMLCanvasElement | null>(null);
  const [pts, setPts] = useState<Pt[]>([]);
  const [filter, setFilter] = useState<Filter>("clean");
  const [pages, setPages] = useState<Page[]>([]);
  const [limit, setLimit] = useState(1000);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [pdf, setPdf] = useState<{ blob: Blob; fits: boolean } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [disp, setDisp] = useState({ w: 300, h: 400 });
  const drag = useRef<number | null>(null);

  function initCorners(c: HTMLCanvasElement) {
    // try to find the page automatically on a small preview
    const k = Math.min(1, 320 / Math.max(c.width, c.height));
    const small = makeCanvas(c.width * k, c.height * k);
    const sg = small.getContext("2d")!;
    sg.drawImage(c, 0, 0, small.width, small.height);
    const q = detectQuad(sg.getImageData(0, 0, small.width, small.height).data, small.width, small.height);
    if (q) {
      setPts(q.map((p) => ({ x: (p.x + 0.5) / k, y: (p.y + 0.5) / k })));
      return;
    }
    const ix = c.width * 0.06;
    const iy = c.height * 0.06;
    setPts([
      { x: ix, y: iy },
      { x: c.width - ix, y: iy },
      { x: c.width - ix, y: c.height - iy },
      { x: ix, y: c.height - iy },
    ]);
  }

  async function onFiles(f: File[]) {
    setErr("");
    try {
      const c = await loadImageFile(f[0]);
      setSrc(c);
      initCorners(c);
      setPdf(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    if (!src || !wrap.current) return;
    const el = wrap.current;
    const measure = () => {
      const maxW = el.clientWidth;
      const maxH = Math.min(window.innerHeight * 0.65, 640);
      const k = Math.min(maxW / src.width, maxH / src.height);
      setDisp({ w: Math.round(src.width * k), h: Math.round(src.height * k) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [src]);

  useEffect(() => {
    if (!src || !cv.current) return;
    const c = cv.current;
    c.width = disp.w;
    c.height = disp.h;
    c.getContext("2d")!.drawImage(src, 0, 0, disp.w, disp.h);
  }, [src, disp]);

  const k = src ? disp.w / src.width : 1;

  const onMove = (e: React.PointerEvent) => {
    if (drag.current === null || !src || !wrap.current) return;
    const r = cv.current!.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - r.left) / k, 0), src.width);
    const y = Math.min(Math.max((e.clientY - r.top) / k, 0), src.height);
    setPts((p) => p.map((q, i) => (i === drag.current ? { x, y } : q)));
  };

  async function addPage() {
    if (!src) return;
    setBusy(ui.processing[lang]);
    setErr("");
    try {
      await new Promise((r) => setTimeout(r, 20));
      const g = src.getContext("2d")!;
      const im = g.getImageData(0, 0, src.width, src.height);
      const { w, h } = outputSize(pts, 2200);
      const data = warpPixels(im.data, src.width, src.height, pts, w, h);
      const out = makeCanvas(w, h);
      out.getContext("2d")!.putImageData(new ImageData(data as unknown as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0);
      if (filter === "clean") cleanPaper(out, 45, false);
      else if (filter === "bw") cleanPaper(out, 70, true);
      else if (filter === "gray") toGrayscale(out);
      const blob = await canvasToBlob(out, "image/jpeg", 0.88);
      out.width = out.height = 0;
      setPages((p) => [...p, { blob, url: URL.createObjectURL(blob) }]);
      setSrc(null);
      setPdf(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  async function makePdf() {
    setBusy(ui.processing[lang]);
    setErr("");
    try {
      const { canvasesToPdfUnder } = await import("@/lib/pdf");
      setPdf(await canvasesToPdfUnder(pages.map((p) => p.blob), { pageSize: "a4", marginMm: 0 }, limit || undefined));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      {!src && <FilePick lang={lang} accept="image/*" onFiles={onFiles} label={pages.length ? (lang === "bn" ? "আরেকটি পাতা" : "Add another page") : undefined} />}
      {src && (
        <div>
          <p className="mb-2 text-center text-sm text-slate-600">{lang === "bn" ? "সবুজ চারটি কোণ কাগজের চার কোণে টেনে বসান" : "Drag the four green corners onto the page corners"}</p>
          <div ref={wrap} className="w-full">
            <div className="relative mx-auto touch-none select-none" style={{ width: disp.w, height: disp.h }} onPointerMove={onMove} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
              <canvas ref={cv} className="absolute inset-0 rounded" />
              <svg className="pointer-events-none absolute inset-0" width={disp.w} height={disp.h}>
                <polygon points={pts.map((p) => `${p.x * k},${p.y * k}`).join(" ")} fill="rgba(16,185,129,.15)" stroke="#10b981" strokeWidth={2} />
              </svg>
              {pts.map((p, i) => (
                <div
                  key={i}
                  role="slider"
                  aria-label={`corner ${i + 1}`}
                  aria-valuenow={Math.round(p.x)}
                  tabIndex={0}
                  onPointerDown={(e) => {
                    (e.target as Element).setPointerCapture(e.pointerId);
                    drag.current = i;
                  }}
                  className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-4 border-white bg-emerald-500/80 shadow-lg"
                  style={{ left: p.x * k, top: p.y * k }}
                />
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {(
              [
                ["clean", lang === "bn" ? "সাদা কাগজ" : "Clean paper"],
                ["bw", lang === "bn" ? "সাদা-কালো" : "B&W"],
                ["gray", lang === "bn" ? "গ্রে" : "Gray"],
                ["original", lang === "bn" ? "আসল" : "Original"],
              ] as [Filter, string][]
            ).map(([f, label]) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-full px-3 py-1.5 text-sm ${filter === f ? "bg-emerald-600 text-white" : "bg-white ring-1 ring-slate-300"}`}>
                {label}
              </button>
            ))}
            <button type="button" onClick={() => {
                const r = rotate90(src);
                setSrc(r);
                initCorners(r);
              }} className="rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
              ↻ {ui.rotate[lang]}
            </button>
          </div>
          <button type="button" onClick={addPage} disabled={!!busy} className="mt-4 w-full rounded-xl bg-emerald-600 py-3.5 text-lg font-bold text-white disabled:opacity-50">
            {busy || (lang === "bn" ? "✓ পাতা যোগ করুন" : "✓ Add page")}
          </button>
        </div>
      )}
      {pages.length > 0 && (
        <div className="mt-5">
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {pages.map((p, i) => (
              <li key={i} className="relative rounded-lg bg-white p-1 ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`page ${i + 1}`} className="mx-auto max-h-36 w-auto" />
                <div className="mt-1 flex justify-between text-xs">
                  <span>{n(i + 1, lang)}</span>
                  <button type="button" className="text-emerald-700 underline" onClick={() => downloadBlob(p.blob, `scan-${i + 1}.jpg`)}>
                    JPG
                  </button>
                  <button type="button" className="text-red-600" onClick={() => {
                      URL.revokeObjectURL(p.url);
                      setPages((ps) => ps.filter((_, k2) => k2 !== i));
                    }} aria-label={ui.remove[lang]}>
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-sm text-slate-700">
              {lang === "bn" ? "পিডিএফ সর্বোচ্চ (KB)" : "PDF max (KB)"}
              <input type="number" value={limit} min={0} onChange={(e) => setLimit(Math.max(0, +e.target.value || 0))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5" />
            </label>
            <button type="button" onClick={makePdf} disabled={!!busy} className="mt-5 rounded-xl bg-slate-800 py-3 font-bold text-white disabled:opacity-50">
              📄 PDF ({n(pages.length, lang)})
            </button>
          </div>
          {pdf && (
            <button type="button" onClick={() => downloadBlob(pdf.blob, "kagoj-scan.pdf")} className="mt-3 w-full rounded-xl bg-emerald-600 py-3.5 text-lg font-bold text-white">
              ⬇ {ui.download[lang]} PDF · {n(formatKB(pdf.blob.size), lang)} KB {pdf.fits ? "✅" : "⚠️"}
            </button>
          )}
        </div>
      )}
      {err && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
    </section>
  );
}
