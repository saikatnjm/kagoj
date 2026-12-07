"use client";
import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import { canvasToBlob, defaultRect, downloadBlob, loadImageFile, makeCanvas, renderCrop, type Rect } from "@/lib/image";
import Cropper from "../Cropper";
import FilePick from "../FilePick";
import { BusyBar, BusyButton, ErrorBox, Reveal, Skeleton, Spinner } from "../ui/feedback";

const DPI = 300;
const mm = (v: number) => Math.round((v / 25.4) * DPI);

const PHOTO_SIZES = [
  { id: "35x45", w: 35, h: 45, label: "35×45 mm" },
  { id: "40x50", w: 40, h: 50, label: "40×50 mm" },
  { id: "38x50", w: 38, h: 50, label: "1.5×2 in (38×50 mm)" },
  { id: "51x51", w: 51, h: 51, label: "2×2 in (51×51 mm)" },
  { id: "25x30", w: 25, h: 30, label: "25×30 mm" },
  { id: "20x25", w: 20, h: 25, label: "20×25 mm" },
];
const PAPERS = [
  { id: "4r", w: 101.6, h: 152.4, label: "4R (4×6 in)" },
  { id: "3r", w: 88.9, h: 127, label: "3R (3.5×5 in)" },
  { id: "a4", w: 210, h: 297, label: "A4" },
];

export default function PrintSheet({ lang }: { lang: Lang }) {
  const [src, setSrc] = useState<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState(PHOTO_SIZES[1]);
  const [paper, setPaper] = useState(PAPERS[0]);
  const [crop, setCrop] = useState<{ r: Rect; a: number } | null>(null);
  const [preview, setPreview] = useState<{ url: string; count: number; canvas: HTMLCanvasElement } | null>(null);
  const aspect = size.w / size.h;
  const bn = lang === "bn";
  const [opening, setOpening] = useState(false);
  const [saving, setSaving] = useState<"" | "jpg" | "pdf">("");
  const [err, setErr] = useState("");

  const rect = useMemo(() => (src ? (crop && crop.a === aspect ? crop.r : defaultRect(src.width, src.height, aspect, true)) : null), [src, crop, aspect]);
  const setRect = (r: Rect) => setCrop({ r, a: aspect });

  useEffect(() => {
    if (!src || !rect) return;
    const t = setTimeout(async () => {
      const pw = mm(paper.w);
      const ph = mm(paper.h);
      const cw = mm(size.w);
      const chh = mm(size.h);
      const gap = mm(2);
      const margin = mm(4);
      const cols = Math.max(1, Math.floor((pw - 2 * margin + gap) / (cw + gap)));
      const rows = Math.max(1, Math.floor((ph - 2 * margin + gap) / (chh + gap)));
      const sheet = makeCanvas(pw, ph);
      const g = sheet.getContext("2d")!;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, pw, ph);
      const one = renderCrop(src, rect, cw, chh);
      const ox = Math.round((pw - (cols * cw + (cols - 1) * gap)) / 2);
      const oy = Math.round((ph - (rows * chh + (rows - 1) * gap)) / 2);
      g.strokeStyle = "#c8c8c8";
      g.lineWidth = 2;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = ox + c * (cw + gap);
          const y = oy + r * (chh + gap);
          g.drawImage(one, x, y);
          g.strokeRect(x - 1, y - 1, cw + 2, chh + 2);
        }
      const blob = await canvasToBlob(sheet, "image/jpeg", 0.92);
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { url: URL.createObjectURL(blob), count: rows * cols, canvas: sheet };
      });
    }, 250);
    return () => clearTimeout(t);
  }, [src, rect, size, paper]);

  async function save(which: "jpg" | "pdf") {
    setErr("");
    setSaving(which);
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the busy state paint first
      await (which === "jpg" ? downloadJpg() : downloadPdf());
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving("");
    }
  }
  async function downloadJpg() {
    if (!preview) return;
    downloadBlob(await canvasToBlob(preview.canvas, "image/jpeg", 0.95), `photo-sheet-${size.id}-${paper.id}.jpg`);
  }
  async function downloadPdf() {
    if (!preview) return;
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const jpg = await canvasToBlob(preview.canvas, "image/jpeg", 0.95);
    const img = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    const w = (paper.w / 25.4) * 72;
    const h = (paper.h / 25.4) * 72;
    pdf.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
    downloadBlob(new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" }), `photo-sheet-${size.id}-${paper.id}.pdf`);
  }

  const selCls = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base";
  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      <div className="mb-4 grid grid-cols-2 gap-3">
        <label className="text-sm text-slate-700">
          {lang === "bn" ? "ছবির মাপ" : "Photo size"}
          <select value={size.id} onChange={(e) => setSize(PHOTO_SIZES.find((s) => s.id === e.target.value)!)} className={selCls}>
            {PHOTO_SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-700">
          {lang === "bn" ? "কাগজ" : "Paper"}
          <select value={paper.id} onChange={(e) => setPaper(PAPERS.find((s) => s.id === e.target.value)!)} className={selCls}>
            {PAPERS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!src ? (
        <>
          <div className={opening ? "pointer-events-none opacity-50" : ""} aria-busy={opening}>
            <FilePick lang={lang} accept="image/*" camera="user" onFiles={async (f) => {
                setCrop(null);
                setErr("");
                setOpening(true);
                try {
                  setSrc(await loadImageFile(f[0]));
                } catch (e) {
                  setErr(e instanceof Error ? e.message : String(e));
                } finally {
                  setOpening(false);
                }
              }} label={ui.choosePhoto[lang]} />
          </div>
          <BusyBar text={opening && (bn ? "ছবি খোলা হচ্ছে…" : "Opening the photo…")} hint={bn ? "এরপর মুখ ফ্রেমে বসালে পাশে প্রিন্ট শিট তৈরি হবে।" : "Next: fit the face in the frame and the print sheet appears beside it."} />
        </>
      ) : (
        rect && (
          <div className="kg-in grid gap-5 md:grid-cols-2">
            <div>
              <Cropper src={src} aspect={aspect} guide="face" rect={rect} onChange={setRect} zoomLabel={ui.zoom[lang]} hint={ui.dragToMove[lang]} />
              <button type="button" onClick={() => setSrc(null)} className="mt-3 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300">
                ✕ {ui.startOver[lang]}
              </button>
            </div>
            <div>
              {!preview && (
                <div role="status" className="relative">
                  <Skeleton className="mx-auto aspect-[2/3] max-h-[60vh] w-2/3" />
                  <p className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-medium text-slate-600">
                    <Spinner className="h-4 w-4 text-emerald-600" />
                    {bn ? "প্রিন্ট শিট তৈরি হচ্ছে…" : "Making the print sheet…"}
                  </p>
                </div>
              )}
              {preview && (
                <Reveal scroll={false} glow={false}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview.url} alt="sheet" className="mx-auto max-h-[60vh] w-auto shadow ring-1 ring-slate-200" />
                  <p className="mt-2 text-center text-sm text-slate-600">
                    {lang === "bn" ? `${n(preview.count, lang)} কপি · ৩০০ DPI · কাটার দাগসহ` : `${preview.count} copies · 300 DPI · with cut lines`}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <BusyButton lang={lang} busy={saving === "jpg"} busyLabel={bn ? "JPG হচ্ছে…" : "Making JPG…"} disabled={!!saving} onClick={() => save("jpg")} className="rounded-xl bg-emerald-600 py-3 font-bold text-white disabled:opacity-50">
                      ⬇ JPG
                    </BusyButton>
                    <BusyButton lang={lang} busy={saving === "pdf"} busyLabel={bn ? "PDF হচ্ছে…" : "Making PDF…"} disabled={!!saving} onClick={() => save("pdf")} className="rounded-xl bg-slate-800 py-3 font-bold text-white disabled:opacity-50">
                      ⬇ PDF
                    </BusyButton>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {lang === "bn" ? "প্রিন্ট করার সময় 'Actual size / 100%' বাছুন, 'Fit to page' নয়।" : "Print at 'Actual size / 100%', not 'Fit to page'."}
                  </p>
                </Reveal>
              )}
            </div>
          </div>
        )
      )}
      <ErrorBox lang={lang} msg={err} hint={bn ? "JPG বা PNG ছবি দিন, তারপর আবার চেষ্টা করুন।" : "Use a JPG or PNG photo, then try again."} />
    </section>
  );
}
