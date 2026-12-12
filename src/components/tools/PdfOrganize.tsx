"use client";
import { useEffect, useRef, useState } from "react";
import { zipSync } from "fflate";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import { downloadBlob, formatKB } from "@/lib/image";
import { parseRanges } from "@/lib/ranges";
import FilePick from "../FilePick";
import { BusyBar, BusyButton, ErrorBox, Skeleton } from "../ui/feedback";
import { toast } from "../ui/toast";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const inp = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base";
const bigBtn = "w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";
const smBtn = "min-h-10 min-w-0 rounded-lg bg-white px-2 py-1 text-sm ring-1 ring-slate-300 hover:bg-slate-100 disabled:opacity-30";

type Pg = { key: number; i: number; rot: number; thumb?: string };
export type OrganizeMode = "organize" | "split" | "rotate";

/** Reorder, rotate, delete, extract and split PDF pages — lossless (pdf-lib copies pages, text stays text). */
export default function PdfOrganize({ lang, mode = "organize" }: { lang: Lang; mode?: OrganizeMode }) {
  const bn = lang === "bn";
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<Pg[]>([]);
  const [busy, setBusy] = useState("");
  const [action, setAction] = useState<"" | "load" | "save" | "extract" | "split">(""); // which button started the work
  const [err, setErr] = useState("");
  const [ranges, setRanges] = useState("");
  const [splitEvery, setSplitEvery] = useState(mode === "split");
  const job = useRef(0);
  const thumbs = useRef<string[]>([]);

  const freeThumbs = () => {
    thumbs.current.forEach((u) => URL.revokeObjectURL(u));
    thumbs.current = [];
  };
  useEffect(() => freeThumbs, []);

  async function load(f: File) {
    const my = ++job.current;
    freeThumbs();
    setErr("");
    setFile(f);
    setPages([]);
    setAction("load");
    setBusy(bn ? "পিডিএফ খোলা হচ্ছে…" : "Opening the PDF…");
    try {
      const { pdfPageCount, renderPdf } = await import("@/lib/pdf");
      const total = await pdfPageCount(f);
      if (my !== job.current) return;
      setPages(Array.from({ length: total }, (_, i) => ({ key: i, i, rot: 0 })));
      // small thumbnails, one page at a time
      await renderPdf(f, 28, (i, t) => my === job.current && setBusy(`${bn ? "পাতার ছোট ছবি তৈরি হচ্ছে…" : "Making page previews…"} ${n(i, lang)}/${n(t, lang)}`), { quality: 0.7 }).then(({ pages: blobs }) => {
        if (my !== job.current) return;
        const urls = blobs.map((b) => URL.createObjectURL(b));
        thumbs.current = urls;
        setPages((ps) => ps.map((p) => ({ ...p, thumb: urls[p.i] })));
      });
    } catch (x) {
      if (my === job.current) setErr(x instanceof Error ? x.message : String(x));
    } finally {
      if (my === job.current) {
        setBusy("");
        setAction("");
      }
    }
  }

  const rot = (k: number, d: number) => setPages((ps) => ps.map((p, j) => (j === k ? { ...p, rot: (p.rot + d + 360) % 360 } : p)));
  const rotAll = (d: number) => setPages((ps) => ps.map((p) => ({ ...p, rot: (p.rot + d + 360) % 360 })));
  const del = (k: number) => setPages((ps) => ps.filter((_, j) => j !== k));
  const move = (k: number, d: number) =>
    setPages((ps) => {
      const j = k + d;
      if (j < 0 || j >= ps.length) return ps;
      const c = [...ps];
      [c[k], c[j]] = [c[j], c[k]];
      return c;
    });

  const base = file?.name.replace(/\.pdf$/i, "") || "document";

  async function run(which: "save" | "extract" | "split", fn: () => Promise<void>) {
    setErr("");
    setAction(which);
    setBusy(which === "split" ? (bn ? "পিডিএফ ভাগ করা হচ্ছে…" : "Splitting the PDF…") : bn ? "নতুন পিডিএফ তৈরি হচ্ছে…" : "Building the new PDF…");
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the busy state paint first
      await fn();
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
      setAction("");
    }
  }

  const saveAll = () =>
    run("save", async () => {
      const { organizePdf } = await import("@/lib/pdf");
      const b = await organizePdf(file!, pages.map((p) => ({ i: p.i, rot: p.rot })));
      downloadBlob(b, `${base}-edited.pdf`);
    });

  // ranges refer to the CURRENT order shown on screen (numbers under the thumbnails)
  const extract = () =>
    run("extract", async () => {
      const groups = parseRanges(ranges, pages.length);
      if (!groups.length) throw new Error(bn ? "পাতার নম্বর লিখুন, যেমন ১-৩, ৫" : "Enter page numbers, e.g. 1-3, 5");
      const { organizePdf } = await import("@/lib/pdf");
      const picks = groups.flat().map((k) => ({ i: pages[k].i, rot: pages[k].rot }));
      downloadBlob(await organizePdf(file!, picks), `${base}-pages-${ranges.replace(/[^\d০-৯,-]+/g, "")}.pdf`);
    });

  const split = () =>
    run("split", async () => {
      const groups = splitEvery ? pages.map((_, k) => [k]) : parseRanges(ranges, pages.length);
      if (!groups.length) throw new Error(bn ? "পাতার নম্বর লিখুন, যেমন ১-৩, ৪-৬" : "Enter ranges, e.g. 1-3, 4-6");
      const { organizePdf } = await import("@/lib/pdf");
      const files: Record<string, Uint8Array> = {};
      for (let g = 0; g < groups.length; g++) {
        const picks = groups[g].map((k) => ({ i: pages[k].i, rot: pages[k].rot }));
        const b = await organizePdf(file!, picks);
        const label = groups[g].length === 1 ? `${groups[g][0] + 1}` : `${groups[g][0] + 1}-${groups[g][groups[g].length - 1] + 1}`;
        files[`${base}-${String(g + 1).padStart(2, "0")}-p${label}.pdf`] = new Uint8Array(await b.arrayBuffer());
        setBusy(`${bn ? "পিডিএফ ভাগ করা হচ্ছে…" : "Splitting the PDF…"} ${n(g + 1, lang)}/${n(groups.length, lang)}`);
      }
      downloadBlob(new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" }), `${base}-split.zip`);
      toast(bn ? `✓ ${n(groups.length, lang)}টি পিডিএফ ZIP-এ — ডাউনলোড হচ্ছে` : `✓ ${groups.length} PDFs zipped — downloading`, { vibrate: true });
    });

  return (
    <section className={box}>
      {!file ? (
        <FilePick lang={lang} accept="application/pdf,.pdf" camera={false} label={bn ? "পিডিএফ বাছাই করুন" : "Choose PDF"} onFiles={(f) => f[0] && load(f[0])} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm">
              📕 {file.name} · {n(formatKB(file.size), lang)} KB · {n(pages.length, lang)} {bn ? "পাতা" : "pages"}
            </p>
            <button type="button" className={smBtn} onClick={() => (job.current++, freeThumbs(), setFile(null), setPages([]), setErr(""), setBusy(""), setAction(""))}>
              {bn ? "অন্য ফাইল" : "Other file"}
            </button>
          </div>
          <BusyBar text={action === "load" && busy} hint={bn ? "ছবি আসার আগেই পাতা সাজানো, ঘোরানো বা মোছা শুরু করতে পারেন।" : "You can already reorder, rotate or delete pages while the previews load."} />
          <div className="mt-3 flex gap-2">
            <button type="button" className={smBtn} onClick={() => rotAll(-90)}>
              ↺ {bn ? "সব বামে" : "All left"}
            </button>
            <button type="button" className={smBtn} onClick={() => rotAll(90)}>
              ↻ {bn ? "সব ডানে" : "All right"}
            </button>
          </div>
          <ol className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {pages.map((p, k) => (
              <li key={p.key} className="rounded-xl bg-white p-1.5 ring-1 ring-slate-200">
                <div className="flex h-28 items-center justify-center overflow-hidden">
                  {p.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.thumb} alt={`${bn ? "পাতা" : "Page"} ${p.i + 1}`} style={{ transform: `rotate(${p.rot}deg)` }} className="max-h-24 max-w-full shadow transition-transform" />
                  ) : (
                    <Skeleton className="h-24 w-[4.25rem] rounded-md" />
                  )}
                </div>
                <p className="text-center text-xs font-bold text-slate-600">{n(k + 1, lang)}</p>
                <div className="mt-1 grid grid-cols-3 gap-1 text-xs sm:grid-cols-5 sm:gap-0.5">
                  <button type="button" aria-label="move left" className={smBtn} disabled={k === 0} onClick={() => move(k, -1)}>
                    ←
                  </button>
                  <button type="button" aria-label="rotate left" className={smBtn} onClick={() => rot(k, -90)}>
                    ↺
                  </button>
                  <button type="button" aria-label="rotate right" className={smBtn} onClick={() => rot(k, 90)}>
                    ↻
                  </button>
                  <button type="button" aria-label="move right" className={smBtn} disabled={k === pages.length - 1} onClick={() => move(k, 1)}>
                    →
                  </button>
                  <button type="button" aria-label={ui.remove[lang]} className={`${smBtn} text-red-600`} disabled={pages.length < 2} onClick={() => del(k)}>
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4 space-y-4">
            <BusyButton lang={lang} busy={action === "save"} busyLabel={bn ? "পিডিএফ তৈরি হচ্ছে…" : "Building the PDF…"} className={bigBtn} disabled={!!busy || !pages.length} onClick={saveAll}>
              ⬇ {bn ? `পিডিএফ সেভ করুন (${n(pages.length, lang)} পাতা)` : `Save PDF (${pages.length} pages)`}
            </BusyButton>
            <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
              <label className="text-sm text-slate-700">
                {bn ? "পাতার নম্বর (উপরের ক্রম অনুযায়ী), যেমন ১-৩, ৫" : "Page numbers (as numbered above), e.g. 1-3, 5"}
                <input value={ranges} onChange={(e) => setRanges(e.target.value)} inputMode="numeric" placeholder={bn ? "১-৩, ৫" : "1-3, 5"} className={inp} />
              </label>
              <label className="mt-2 flex min-h-10 items-center gap-2 text-sm">
                <input type="checkbox" checked={splitEvery} onChange={(e) => setSplitEvery(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                {bn ? "ভাগ করার সময় প্রতিটি পাতা আলাদা ফাইল" : "When splitting, every page as its own file"}
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <BusyButton lang={lang} busy={action === "extract"} busyLabel="" disabled={!!busy || !ranges.trim()} onClick={extract} className="rounded-xl bg-slate-800 px-3 py-3 font-semibold text-white disabled:opacity-40">
                  {bn ? "এই পাতাগুলো আলাদা করুন" : "Extract these pages"}
                </BusyButton>
                <BusyButton lang={lang} busy={action === "split"} busyLabel="" disabled={!!busy || (!splitEvery && !ranges.trim())} onClick={split} className="rounded-xl bg-slate-800 px-3 py-3 font-semibold text-white disabled:opacity-40">
                  {bn ? "ভাগ করুন (ZIP)" : "Split (ZIP)"}
                </BusyButton>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {bn ? "ভাগ করুন: প্রতিটি কমা-অংশ একটি করে আলাদা পিডিএফ হবে (যেমন ১-৩, ৪-৬ → ২টি ফাইল)।" : "Split: each comma part becomes its own PDF (e.g. 1-3, 4-6 → 2 files)."}
              </p>
            </div>
          </div>
        </>
      )}
      <BusyBar text={action !== "load" && busy} hint={bn ? "শেষ হলে ফাইল নিজে থেকেই ডাউনলোড হবে।" : "The file downloads by itself when done."} />
      <ErrorBox lang={lang} msg={err} hint={bn ? "পাতার নম্বর ঠিক আছে কিনা দেখুন; পিডিএফ পাসওয়ার্ড-সুরক্ষিত হলে আগে পাসওয়ার্ড ছাড়া সেভ করে নিন।" : "Check the page numbers; if the PDF is password-protected, save a copy without the password first."} />
    </section>
  );
}
