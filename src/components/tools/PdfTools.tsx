"use client";
import { useEffect, useRef, useState } from "react";
import { zipSync } from "fflate";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import { downloadBlob, formatKB } from "@/lib/image";
import FilePick from "../FilePick";
import type { PageSize } from "@/lib/pdf";
import { BusyBar, BusyButton, ErrorBox, Reveal } from "../ui/feedback";
import { toast, toastReady } from "../ui/toast";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const sel = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base";
const bigBtn = "mt-4 w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";

type Entry = { id: number; file: File; thumb?: string };
let uid = 0;

function useEntries() {
  const [list, setList] = useState<Entry[]>([]);
  // revoke thumbnails on unmount (ref holds the latest list)
  const latest = useRef(list);
  useEffect(() => {
    latest.current = list;
  }, [list]);
  useEffect(() => () => latest.current.forEach((e) => e.thumb && URL.revokeObjectURL(e.thumb)), []);
  const add = (files: File[], thumbs = false) =>
    setList((l) => [...l, ...files.map((file) => ({ id: ++uid, file, thumb: thumbs ? URL.createObjectURL(file) : undefined }))]);
  const move = (i: number, d: -1 | 1) =>
    setList((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const c = [...l];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const remove = (i: number) =>
    setList((l) => {
      const t = l[i]?.thumb;
      if (t) URL.revokeObjectURL(t);
      return l.filter((_, k) => k !== i);
    });
  return { list, add, move, remove, clear: () => setList([]) };
}

function EntryList({ lang, e }: { lang: Lang; e: ReturnType<typeof useEntries> }) {
  if (!e.list.length) return null;
  return (
    <ol className="mt-4 space-y-2">
      {e.list.map((it, i) => (
        <li key={it.id} className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-slate-200">
          <span className="w-6 text-center text-sm font-bold text-slate-500">{n(i + 1, lang)}</span>
          {it.thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.thumb} alt="" className="h-12 w-12 rounded object-cover" />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded bg-red-50 text-xl">📕</span>
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate">{it.file.name}</p>
            <p className="text-xs text-slate-500">{n(formatKB(it.file.size), lang)} KB</p>
          </div>
          <button type="button" aria-label="up" onClick={() => e.move(i, -1)} className="rounded-lg px-2 py-1 ring-1 ring-slate-300">
            ↑
          </button>
          <button type="button" aria-label="down" onClick={() => e.move(i, 1)} className="rounded-lg px-2 py-1 ring-1 ring-slate-300">
            ↓
          </button>
          <button type="button" aria-label={ui.remove[lang]} onClick={() => e.remove(i)} className="rounded-lg px-2 py-1 text-red-600 ring-1 ring-red-200">
            ✕
          </button>
        </li>
      ))}
    </ol>
  );
}

function Result({ lang, blob, name, fits, limitKB }: { lang: Lang; blob: Blob; name: string; fits: boolean; limitKB?: number }) {
  return (
    <Reveal className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-emerald-200">
      <p className={`text-sm font-medium ${fits ? "text-emerald-700" : "text-amber-700"}`}>
        {fits ? "✅" : "⚠️"} {name} · {n(formatKB(blob.size), lang)} KB
        {limitKB ? ` (≤ ${n(limitKB, lang)} KB)` : ""}
      </p>
      {!fits && (
        <p className="mt-1 text-xs text-amber-700">
          {lang === "bn" ? "এর চেয়ে ছোট করা যায়নি — পাতা কমান বা সীমা বাড়ান।" : "Couldn't go smaller — remove pages or raise the limit."}
        </p>
      )}
      <button type="button" onClick={() => downloadBlob(blob, name)} className={bigBtn}>
        ⬇ {ui.download[lang]}
      </button>
    </Reveal>
  );
}

function LimitInput({ lang, value, onChange }: { lang: Lang; value: number; onChange: (v: number) => void }) {
  return (
    <label className="text-sm text-slate-700">
      {lang === "bn" ? "সর্বোচ্চ সাইজ (KB, ০ = সীমা নেই)" : "Max size (KB, 0 = no limit)"}
      <input type="number" inputMode="numeric" min={0} max={50000} value={value} onChange={(e) => onChange(Math.max(0, +e.target.value || 0))} className={sel} />
    </label>
  );
}

export function ImageToPdf({ lang, kb = 0 }: { lang: Lang; kb?: number }) {
  const e = useEntries();
  const [pageSize, setPageSize] = useState<PageSize>("a4");
  const [margin, setMargin] = useState(8);
  const [limit, setLimit] = useState(kb);
  const [busy, setBusy] = useState("");
  const [res, setRes] = useState<{ blob: Blob; fits: boolean } | null>(null);
  const [err, setErr] = useState("");

  async function make() {
    setErr("");
    setRes(null);
    try {
      setBusy(ui.processing[lang]);
      const { canvasesToPdfUnder } = await import("@/lib/pdf");
      // files are decoded one at a time inside (keeps phone memory low)
      const r = await canvasesToPdfUnder(e.list.map((it) => it.file), { pageSize, marginMm: margin }, limit || undefined, (m) => setBusy(`${lang === "bn" ? "সাইজ মেলানো হচ্ছে…" : "Fitting the size…"} ${m}`));
      setRes(r);
      toastReady(lang, lang === "bn" ? "পিডিএফ তৈরি" : "PDF ready");
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }

  return (
    <section className={box}>
      <FilePick lang={lang} accept="image/*" multiple onFiles={(f) => (e.add(f, true), setRes(null))} />
      <EntryList lang={lang} e={e} />
      {e.list.length > 0 && (
        <>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <label className="text-sm text-slate-700">
              {lang === "bn" ? "পাতা" : "Page"}
              <select value={pageSize} onChange={(x) => setPageSize(x.target.value as PageSize)} className={sel}>
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
                <option value="legal">Legal</option>
                <option value="fit">{lang === "bn" ? "ছবির মাপে" : "Fit image"}</option>
              </select>
            </label>
            <label className="text-sm text-slate-700">
              {lang === "bn" ? "মার্জিন (মিমি)" : "Margin (mm)"}
              <input type="number" inputMode="numeric" min={0} max={40} value={margin} onChange={(x) => setMargin(+x.target.value || 0)} className={sel} />
            </label>
            <LimitInput lang={lang} value={limit} onChange={setLimit} />
          </div>
          <BusyButton lang={lang} busy={!!busy} busyLabel={lang === "bn" ? "পিডিএফ তৈরি হচ্ছে…" : "Creating the PDF…"} onClick={make} className={bigBtn}>
            {lang === "bn" ? `📄 পিডিএফ তৈরি করুন (${n(e.list.length, lang)} পাতা)` : `📄 Create PDF (${e.list.length} pages)`}
          </BusyButton>
          <BusyBar text={busy} hint={lang === "bn" ? `${n(e.list.length, lang)}টি ছবি এক পিডিএফে বসানো হচ্ছে। শেষ হলে নিচে ডাউনলোড বাটন আসবে।` : `Putting ${e.list.length} image${e.list.length > 1 ? "s" : ""} into one PDF. The download button appears below when done.`} />
        </>
      )}
      {res && <Result lang={lang} blob={res.blob} name="kagoj-images.pdf" fits={res.fits} limitKB={limit || undefined} />}
      <ErrorBox lang={lang} msg={err} hint={lang === "bn" ? "ছবিগুলো JPG/PNG কিনা দেখুন, বা কম ছবি দিয়ে আবার চেষ্টা করুন।" : "Check the images are JPG/PNG, or try again with fewer images."} />
    </section>
  );
}

export function PdfMerge({ lang }: { lang: Lang }) {
  const e = useEntries();
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Blob | null>(null);
  const [err, setErr] = useState("");
  async function make() {
    setErr("");
    setBusy(true);
    try {
      const { mergePdfs } = await import("@/lib/pdf");
      setRes(await mergePdfs(e.list.map((x) => x.file)));
      toastReady(lang, lang === "bn" ? "পিডিএফ যুক্ত হয়েছে" : "PDFs merged");
    } catch (x) {
      const { EncryptedPdfError } = await import("@/lib/pdf");
      setErr(
        x instanceof EncryptedPdfError
          ? lang === "bn"
            ? "একটি পিডিএফ পাসওয়ার্ড/এনক্রিপশন দিয়ে সুরক্ষিত। ফাইলটি খুলে পাসওয়ার্ড ছাড়া নতুন পিডিএফ হিসেবে সেভ/প্রিন্ট করে আবার চেষ্টা করুন।"
            : x.message
          : (lang === "bn" ? "পিডিএফ পড়া যায়নি (নষ্ট ফাইল?): " : "Couldn't read a PDF (damaged file?): ") + (x instanceof Error ? x.message : String(x)),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={box}>
      <FilePick lang={lang} accept="application/pdf,.pdf" multiple camera={false} onFiles={(f) => (e.add(f), setRes(null))} />
      <EntryList lang={lang} e={e} />
      {e.list.length > 1 && (
        <>
          <BusyButton lang={lang} busy={busy} busyLabel={lang === "bn" ? "যুক্ত করা হচ্ছে…" : "Merging…"} onClick={make} className={bigBtn}>
            {lang === "bn" ? `🧩 ${n(e.list.length, lang)}টি পিডিএফ যুক্ত করুন` : `🧩 Merge ${e.list.length} PDFs`}
          </BusyButton>
          <BusyBar text={busy && (lang === "bn" ? `${n(e.list.length, lang)}টি পিডিএফ উপরের ক্রমে জোড়া লাগানো হচ্ছে…` : `Joining ${e.list.length} PDFs in the order above…`)} hint={lang === "bn" ? "শেষ হলে নিচে ডাউনলোড বাটন আসবে।" : "The download button appears below when done."} />
        </>
      )}
      {res && <Result lang={lang} blob={res} name="kagoj-merged.pdf" fits />}
      <ErrorBox lang={lang} msg={err} hint={lang === "bn" ? "সমস্যার ফাইলটি তালিকা থেকে সরিয়ে আবার চেষ্টা করুন।" : "Remove the problem file from the list and try again."} />
    </section>
  );
}

export function PdfCompress({ lang, kb = 1000 }: { lang: Lang; kb?: number }) {
  const [file, setFile] = useState<File | null>(null);
  const [limit, setLimit] = useState(kb);
  const [gray, setGray] = useState(false);
  const [busy, setBusy] = useState("");
  const [res, setRes] = useState<{ blob: Blob; fits: boolean } | null>(null);
  const [err, setErr] = useState("");
  async function make() {
    if (!file) return;
    setErr("");
    setRes(null);
    try {
      setBusy(lang === "bn" ? "পিডিএফ পরীক্ষা করা হচ্ছে…" : "Checking the PDF…");
      const pdf = await import("@/lib/pdf");
      // lossless first: maybe it already fits
      const lossless = await pdf.resavePdf(file);
      const smallest = lossless.size < file.size ? lossless : file;
      // already fits (or no limit asked): keep the original quality and selectable text
      if ((!limit || smallest.size <= limit * 1000) && !gray) {
        setRes({ blob: smallest, fits: true });
        toastReady(lang, lang === "bn" ? "পিডিএফ তৈরি" : "PDF ready");
        return;
      }
      const { pages, sizes } = await pdf.renderPdf(file, 150, (i, t) => setBusy(`${lang === "bn" ? "পাতা ছোট করা হচ্ছে…" : "Shrinking pages…"} ${n(i, lang)}/${n(t, lang)}`), { gray });
      const r = await pdf.canvasesToPdfUnder(pages, { pageSize: "a4", marginMm: 0, pageSizes: sizes }, limit || undefined, (m) => setBusy(`${lang === "bn" ? "সাইজ মেলানো হচ্ছে…" : "Fitting the size…"} ${m}`));
      toastReady(lang, lang === "bn" ? "পিডিএফ তৈরি" : "PDF ready");
      // never hand back something bigger than what we started with
      if (r.blob.size >= smallest.size && !gray) setRes({ blob: smallest, fits: !limit || smallest.size <= limit * 1000 });
      else setRes(r);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }
  return (
    <section className={box}>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <LimitInput lang={lang} value={limit} onChange={setLimit} />
        <label className="mt-6 flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={gray} onChange={(x) => setGray(x.target.checked)} className="h-4 w-4 accent-emerald-600" />
          {lang === "bn" ? "সাদা-কালো (আরও ছোট)" : "Grayscale (smaller)"}
        </label>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {[200, 300, 500, 1000, 2000].map((k) => (
          <button key={k} type="button" onClick={() => setLimit(k)} className={`rounded-full px-3 py-1 text-sm ${limit === k ? "bg-emerald-600 text-white" : "bg-white ring-1 ring-slate-300"}`}>
            {k >= 1000 ? `${n(k / 1000, lang)} MB` : `${n(k, lang)} KB`}
          </button>
        ))}
      </div>
      <FilePick lang={lang} accept="application/pdf,.pdf" camera={false} onFiles={(f) => (setFile(f[0]), setRes(null))} />
      {file && (
        <p className="mt-3 text-sm text-slate-700">
          📕 {file.name} · {n(formatKB(file.size), lang)} KB
        </p>
      )}
      {file && (
        <>
          <BusyButton lang={lang} busy={!!busy} busyLabel={lang === "bn" ? "সাইজ কমানো হচ্ছে…" : "Compressing…"} onClick={make} className={bigBtn}>
            {lang === "bn" ? "📉 সাইজ কমান" : "📉 Compress"}
          </BusyButton>
          <BusyBar text={busy} hint={lang === "bn" ? "বড় পিডিএফে একটু সময় লাগে। শেষ হলে নিচে ডাউনলোড বাটন আসবে।" : "Big PDFs take a moment. The download button appears below when done."} />
        </>
      )}
      {res && <Result lang={lang} blob={res.blob} name={(file?.name.replace(/\.pdf$/i, "") || "kagoj") + (limit ? `-${limit}kb.pdf` : "-compressed.pdf")} fits={res.fits} limitKB={limit || undefined} />}
      <ErrorBox lang={lang} msg={err} hint={lang === "bn" ? "পিডিএফটি পাসওয়ার্ড-সুরক্ষিত বা নষ্ট কিনা দেখুন, তারপর আবার চেষ্টা করুন।" : "Check the PDF isn't password-protected or damaged, then try again."} />
    </section>
  );
}

export function PdfToImage({ lang }: { lang: Lang }) {
  const [pages, setPages] = useState<{ url: string; blob: Blob }[]>([]);
  const [busy, setBusy] = useState("");
  const [dpi, setDpi] = useState(150);
  const [name, setName] = useState("page");
  const [err, setErr] = useState("");
  const [zipping, setZipping] = useState(false);
  async function run(files: File[]) {
    setErr("");
    setPages([]);
    const f = files[0];
    setName(f.name.replace(/\.pdf$/i, ""));
    try {
      setBusy(lang === "bn" ? "পিডিএফ খোলা হচ্ছে…" : "Opening the PDF…");
      const { renderPdf } = await import("@/lib/pdf");
      const { pages: blobs } = await renderPdf(f, dpi, (i, t) => setBusy(`${lang === "bn" ? "পাতা ছবি হচ্ছে…" : "Turning pages into images…"} ${n(i, lang)}/${n(t, lang)}`), { quality: 0.88 });
      toastReady(lang, lang === "bn" ? `${n(blobs.length, lang)}টি পাতা ছবি হয়েছে` : `${blobs.length} page${blobs.length > 1 ? "s" : ""} converted`);
      setPages((old) => {
        old.forEach((p) => URL.revokeObjectURL(p.url));
        return blobs.map((b) => ({ url: URL.createObjectURL(b), blob: b }));
      });
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }
  return (
    <section className={box}>
      <label className="mb-4 block text-sm text-slate-700">
        {lang === "bn" ? "রেজোলিউশন" : "Resolution"}
        <select value={dpi} onChange={(e) => setDpi(+e.target.value)} className={sel}>
          <option value={96}>96 DPI ({lang === "bn" ? "ছোট" : "small"})</option>
          <option value={150}>150 DPI</option>
          <option value={200}>200 DPI</option>
          <option value={300}>300 DPI ({lang === "bn" ? "প্রিন্ট" : "print"})</option>
        </select>
      </label>
      <div className={busy ? "pointer-events-none opacity-50" : ""} aria-busy={!!busy}>
        <FilePick lang={lang} accept="application/pdf,.pdf" camera={false} onFiles={run} />
      </div>
      <BusyBar text={busy} hint={lang === "bn" ? "শেষ হলে নিচে প্রতিটি পাতার ছবি ও ডাউনলোড বাটন আসবে।" : "When done, every page appears below with its download button."} />
      {pages.length > 0 && (
        <Reveal glow={false}>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pages.map((p, i) => (
              <li key={i} className="rounded-xl bg-white p-2 text-center ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`page ${i + 1}`} className="mx-auto max-h-48 w-auto" />
                <button type="button" onClick={() => downloadBlob(p.blob, `${name}-${i + 1}.jpg`)} className="mt-2 w-full rounded-lg bg-emerald-600 py-1.5 text-sm font-semibold text-white">
                  ⬇ {n(i + 1, lang)} · {n(formatKB(p.blob.size), lang)} KB
                </button>
              </li>
            ))}
          </ul>
          {pages.length > 1 && (
            <BusyButton
              lang={lang}
              busy={zipping}
              busyLabel={lang === "bn" ? "ZIP তৈরি হচ্ছে…" : "Building the ZIP…"}
              className={bigBtn}
              onClick={async () => {
                setZipping(true);
                try {
                  await new Promise((r) => setTimeout(r, 30)); // let the spinner paint before the ZIP is built
                  const files: Record<string, Uint8Array> = {};
                  for (let i = 0; i < pages.length; i++) files[`${name}-${i + 1}.jpg`] = new Uint8Array(await pages[i].blob.arrayBuffer());
                  downloadBlob(new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" }), `${name}-pages.zip`);
                  toast(lang === "bn" ? "✓ ZIP তৈরি — ডাউনলোড হচ্ছে" : "✓ ZIP ready — downloading", { vibrate: true });
                } finally {
                  setZipping(false);
                }
              }}
            >
              ⬇ {ui.downloadAll[lang]}
            </BusyButton>
          )}
        </Reveal>
      )}
      <ErrorBox lang={lang} msg={err} hint={lang === "bn" ? "পিডিএফটি পাসওয়ার্ড-সুরক্ষিত বা নষ্ট কিনা দেখুন, বা কম রেজোলিউশন বেছে আবার চেষ্টা করুন।" : "Check the PDF isn't password-protected or damaged, or try a lower resolution."} />
    </section>
  );
}
