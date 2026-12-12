"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";
import { ui } from "@/lib/i18n";
import { canvasToBlob, defaultRect, downloadBlob, loadImageFile, makeCanvas, renderCrop, type Rect } from "@/lib/image";
import Cropper from "../Cropper";
import FilePick from "../FilePick";
import { BusyBar, BusyButton, ErrorBox, Reveal } from "../ui/feedback";

const DPI = 300;
const mm = (v: number) => Math.round((v / 25.4) * DPI);
const CARD_W = 85.6; // ISO/IEC 7810 ID-1 (NID smart card, bank cards)
const CARD_H = 54;
const ASPECT = CARD_W / CARD_H;
const A4 = { w: 210, h: 297 };

type Side = { src: HTMLCanvasElement; crop: { r: Rect } | null };

export default function IdCardPrint({ lang }: { lang: Lang }) {
  const [front, setFront] = useState<Side | null>(null);
  const [back, setBack] = useState<Side | null>(null);
  const [sheet, setSheet] = useState<{ canvas: HTMLCanvasElement; url: string } | null>(null);

  const rectOf = (s: Side) => s.crop?.r ?? defaultRect(s.src.width, s.src.height, ASPECT, false);

  const [err, setErr] = useState("");
  const bn = lang === "bn";
  const [opening, setOpening] = useState(""); // label of the side being opened
  const [saving, setSaving] = useState<"" | "jpg" | "pdf">("");
  async function save(which: "jpg" | "pdf") {
    if (!sheet) return;
    setErr("");
    setSaving(which);
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the busy state paint first
      if (which === "jpg") downloadBlob(await canvasToBlob(sheet.canvas, "image/jpeg", 0.92), "id-card-a4.jpg");
      else await pdf();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving("");
    }
  }

  useEffect(() => {
    if (!front && !back) {
      const t0 = setTimeout(() => setSheet((old) => (old && URL.revokeObjectURL(old.url), null)), 0);
      return () => clearTimeout(t0);
    }
    const t = setTimeout(async () => {
      const pw = mm(A4.w);
      const ph = mm(A4.h);
      const cw = mm(CARD_W);
      const ch = mm(CARD_H);
      const c = makeCanvas(pw, ph);
      const g = c.getContext("2d")!;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, pw, ph);
      const x = Math.round((pw - cw) / 2);
      const gap = mm(12);
      const sides = [front, back].filter(Boolean) as Side[];
      const totalH = sides.length * ch + (sides.length - 1) * gap;
      let y = mm(25);
      if (sides.length === 1) y = mm(25);
      else y = Math.min(mm(25), Math.round((ph - totalH) / 2));
      g.strokeStyle = "#bbb";
      g.lineWidth = 2;
      for (const s of sides) {
        g.drawImage(renderCrop(s.src, rectOf(s), cw, ch), x, y);
        g.strokeRect(x - 1, y - 1, cw + 2, ch + 2);
        y += ch + gap;
      }
      const blob = await canvasToBlob(c, "image/jpeg", 0.9);
      setSheet((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { canvas: c, url: URL.createObjectURL(blob) };
      });
    }, 250);
    return () => clearTimeout(t);
  }, [front, back]);

  async function pdf() {
    if (!sheet) return;
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.create();
    const jpg = await canvasToBlob(sheet.canvas, "image/jpeg", 0.92);
    const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    const w = (A4.w / 25.4) * 72;
    const h = (A4.h / 25.4) * 72;
    doc.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
    downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" }), "id-card-a4.pdf");
  }

  const sideUI = (label: string, side: Side | null, set: (s: Side | null) => void) => (
    <div>
      <h3 className="mb-2 font-semibold">{label}</h3>
      {!side ? (
        <>
          <div className={opening ? "pointer-events-none opacity-50" : ""} aria-busy={opening === label}>
            <FilePick
              lang={lang}
              accept="image/*"
              onFiles={async (f) => {
                setErr("");
                setOpening(label);
                try {
                  set({ src: await loadImageFile(f[0]), crop: null });
                } catch (e) {
                  setErr(e instanceof Error ? e.message : String(e));
                } finally {
                  setOpening("");
                }
              }}
            />
          </div>
          <BusyBar text={opening === label && (bn ? "কার্ডের ছবি খোলা হচ্ছে…" : "Opening the card photo…")} />
        </>
      ) : (
        <>
          <Cropper src={side.src} aspect={ASPECT} guide="document" rect={rectOf(side)} onChange={(r) => set({ ...side, crop: { r } })} zoomLabel={ui.zoom[lang]} hint={lang === "bn" ? "টেনে ও জুম করে কার্ডটি ফ্রেমে বসান" : "Drag and zoom so the card fills the frame"} />
          <button type="button" onClick={() => set(null)} className="mt-2 min-h-10 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300">
            ✕ {ui.remove[lang]}
          </button>
        </>
      )}
    </div>
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      <div className="grid gap-6 md:grid-cols-2">
        {sideUI(lang === "bn" ? "১. সামনের দিক" : "1. Front side", front, setFront)}
        {sideUI(lang === "bn" ? "২. পেছনের দিক" : "2. Back side", back, setBack)}
      </div>
      {sheet && (
        <Reveal className="mt-6" glow={false} scroll={false}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sheet.url} alt="A4" className="mx-auto max-h-[60vh] w-auto shadow ring-1 ring-slate-200" />
          <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2">
            <BusyButton lang={lang} busy={saving === "jpg"} busyLabel={bn ? "JPG হচ্ছে…" : "Making JPG…"} disabled={!!saving} onClick={() => save("jpg")} className="rounded-xl bg-emerald-600 py-3 font-bold text-white disabled:opacity-50">
              ⬇ JPG
            </BusyButton>
            <BusyButton lang={lang} busy={saving === "pdf"} busyLabel={bn ? "PDF হচ্ছে…" : "Making PDF…"} disabled={!!saving} onClick={() => save("pdf")} className="rounded-xl bg-slate-800 py-3 font-bold text-white disabled:opacity-50">
              ⬇ PDF
            </BusyButton>
          </div>
          <p className="mt-2 text-center text-xs text-slate-500">
            {lang === "bn" ? "আসল মাপে (৮৫.৬×৫৪ মিমি) A4-এ। প্রিন্টে 'Actual size / 100%' বাছুন।" : "Actual card size (85.6×54 mm) on A4. Print at 'Actual size / 100%'."}
          </p>
        </Reveal>
      )}
      <ErrorBox lang={lang} msg={err} hint={bn ? "JPG বা PNG ছবি দিন, তারপর আবার চেষ্টা করুন।" : "Use a JPG or PNG photo, then try again."} />
    </section>
  );
}
