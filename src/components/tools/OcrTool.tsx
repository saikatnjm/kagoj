"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { n } from "@/lib/i18n";
import { canvasToBlob, downloadBlob, fitInside, loadImageFile, toGrayscale } from "@/lib/image";
import FilePick from "../FilePick";
import { CopyBtn } from "./TextTools";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const bigBtn = "w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";

type OcrLang = "ben+eng" | "ben" | "eng";
type TWorker = Awaited<ReturnType<typeof import("tesseract.js").createWorker>>;

/**
 * Image/PDF → text with Tesseract (Apache-2.0). The OCR engine (~4 MB) and the Bangla model (~1.4 MB)
 * download from jsDelivr on first use and are cached by the browser. Images never leave the device.
 */
export default function OcrTool({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const [files, setFiles] = useState<File[]>([]);
  const [ocrLang, setOcrLang] = useState<OcrLang>("ben+eng");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState("");
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState("");
  const worker = useRef<{ w: TWorker; lang: OcrLang } | null>(null);
  useEffect(
    () => () => {
      worker.current?.w.terminate();
      worker.current = null;
    },
    [],
  );

  async function getWorker(l: OcrLang) {
    if (worker.current?.lang === l) return worker.current.w;
    await worker.current?.w.terminate();
    worker.current = null;
    const { createWorker } = await import("tesseract.js");
    const w = await createWorker(l.split("+"), 1, {
      logger: (m: { status: string; progress: number }) => {
        if (m.status === "recognizing text") setPct(Math.round(m.progress * 100));
        else if (/load|download|initializ/i.test(m.status)) setBusy(bn ? `OCR ইঞ্জিন লোড হচ্ছে… ${Math.round(m.progress * 100)}%` : `Loading OCR engine… ${Math.round(m.progress * 100)}%`);
      },
    });
    worker.current = { w, lang: l };
    return w;
  }

  async function run() {
    setErr("");
    setText("");
    try {
      setBusy(bn ? "OCR ইঞ্জিন লোড হচ্ছে…" : "Loading OCR engine…");
      const w = await getWorker(ocrLang);
      // collect page images (PDF pages rendered at 200 dpi)
      const pages: Blob[] = [];
      for (const f of files) {
        if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
          const { renderPdf } = await import("@/lib/pdf");
          const r = await renderPdf(f, 200, (i, t) => setBusy(`PDF ${n(i, lang)}/${n(t, lang)}`), { gray: true });
          pages.push(...r.pages);
        } else pages.push(f);
      }
      let out = "";
      for (let i = 0; i < pages.length; i++) {
        setBusy(`${bn ? "লেখা পড়া হচ্ছে" : "Reading text"} ${n(i + 1, lang)}/${n(pages.length, lang)}`);
        setPct(0);
        // grayscale + cap size: faster and usually more accurate on phone photos
        const c = fitInside(await loadImageFile(pages[i]), 2600, 2600);
        toGrayscale(c);
        const img = await canvasToBlob(c, "image/png");
        const { data } = await w.recognize(img);
        out += (pages.length > 1 ? `${i ? "\n\n" : ""}— ${bn ? "পাতা" : "Page"} ${n(i + 1, lang)} —\n` : "") + data.text.trim();
        setText(out);
      }
      if (!out.trim()) setErr(bn ? "কোনো লেখা পাওয়া যায়নি। ছবি সোজা ও পরিষ্কার করে আবার চেষ্টা করুন।" : "No text found. Try a straighter, sharper photo.");
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
      await worker.current?.w.terminate();
      worker.current = null;
    } finally {
      setBusy("");
      setPct(0);
    }
  }

  return (
    <section className={box}>
      <FilePick lang={lang} accept="image/*,application/pdf,.pdf" multiple onFiles={(f) => (setFiles(f), setText(""))} />
      {files.length > 0 && (
        <>
          <p className="mt-3 text-sm text-slate-600">
            {n(files.length, lang)} {bn ? "টি ফাইল" : files.length > 1 ? "files" : "file"}: {files.map((f) => f.name).join(", ")}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
            {(
              [
                ["ben+eng", bn ? "বাংলা + ইংরেজি" : "Bangla + English"],
                ["ben", bn ? "শুধু বাংলা" : "Bangla only"],
                ["eng", bn ? "শুধু ইংরেজি" : "English only"],
              ] as [OcrLang, string][]
            ).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setOcrLang(k)} className={`rounded-xl px-2 py-2 ring-1 ${ocrLang === k ? "bg-emerald-600 text-white ring-emerald-600" : "bg-white ring-slate-300"}`}>
                {l}
              </button>
            ))}
          </div>
          <button type="button" disabled={!!busy} onClick={run} className={`${bigBtn} mt-4`}>
            🔍 {bn ? "লেখা বের করুন" : "Extract text"}
          </button>
          <p className="mt-2 text-xs text-slate-500">
            {bn ? "প্রথমবার OCR ফাইল (প্রায় ৫ MB) একবার ডাউনলোড হবে। আপনার ছবি কোথাও আপলোড হয় না।" : "First use downloads the OCR files once (about 5 MB). Your images are never uploaded."}
          </p>
        </>
      )}
      {busy && (
        <div className="mt-3">
          <p className="text-sm text-slate-600">{busy}</p>
          {pct > 0 && (
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
      )}
      {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      {text && (
        <>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} className="mt-4 w-full rounded-xl border border-slate-300 bg-white p-3 text-base leading-7" />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <CopyBtn lang={lang} text={text} big />
            <button type="button" onClick={() => downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), "kagoj-ocr.txt")} className={bigBtn}>
              ⬇ .txt
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">{bn ? "OCR শতভাগ নির্ভুল নয় — বিশেষ করে যুক্তাক্ষর মিলিয়ে নিন।" : "OCR isn't perfect — check conjuncts and numbers."}</p>
        </>
      )}
    </section>
  );
}
