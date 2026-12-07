"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { n, toBnDigits, ui } from "@/lib/i18n";
import { downloadBlob, formatKB, loadImageFile } from "@/lib/image";
import { signatureToTransparent, textAspect, type EditItem } from "@/lib/pdfedit";
import FilePick from "../FilePick";
import SignaturePad from "../SignaturePad";
import { BusyBar, BusyButton, ErrorBox } from "../ui/feedback";

const box = "rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5";
const tbtn = "flex flex-col items-center gap-0.5 rounded-xl bg-white px-2 py-2 text-xs font-medium ring-1 ring-slate-200 hover:bg-emerald-50 hover:ring-emerald-400 active:scale-95 transition";
const bigBtn = "w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-lg font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50";

export type EditorMode = "edit" | "sign" | "text";
type PdfDoc = { numPages: number; getPage: (i: number) => Promise<unknown> };
let uid = 0;

/**
 * PDF editor: add signature, text, date, tick/cross, white-out boxes and images on top of any page.
 * Works with PDFs and with photos of documents (turned into a 1-page PDF first). Nothing is uploaded.
 */
export default function PdfEditor({ lang, mode = "edit" }: { lang: Lang; mode?: EditorMode }) {
  const bn = lang === "bn";
  const [file, setFile] = useState<Blob | null>(null);
  const [name, setName] = useState("document");
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [pageNo, setPageNo] = useState(0);
  const [aspect, setAspect] = useState(1.414); // view height / width of current page
  const [items, setItems] = useState<EditItem[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [sigOpen, setSigOpen] = useState(false);
  const [pagePx, setPagePx] = useState(600);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const taskRef = useRef<{ destroy: () => Promise<void> } | null>(null);
  const sigInput = useRef<HTMLInputElement>(null);
  const imgInput = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      taskRef.current?.destroy();
    },
    [],
  );

  // track on-screen page width (for text sizing)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPagePx(el.clientWidth || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc]);

  async function open(f: File) {
    setErr("");
    setBusy(ui.processing[lang]);
    setItems([]);
    setSel(null);
    try {
      let pdf: Blob = f;
      if (!(f.type === "application/pdf" || /\.pdf$/i.test(f.name))) {
        // photo of a document → one-page PDF at its natural size
        const { canvasesToPdf } = await import("@/lib/pdf");
        pdf = await canvasesToPdf([f], { pageSize: "fit", marginMm: 0, quality: 0.9, maxSide: 2400 });
      }
      await taskRef.current?.destroy();
      const { loadPdfjs } = await import("@/lib/pdf");
      const pdfjs = await loadPdfjs();
      const task = pdfjs.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) });
      taskRef.current = task;
      const d = (await task.promise) as unknown as PdfDoc;
      setFile(pdf);
      setName(f.name.replace(/\.[^.]+$/, "") || "document");
      setDoc(d);
      setPageNo(0);
      if (mode === "sign") setTimeout(() => setSigOpen(true), 50);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }

  // render the current page
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!doc || !canvasRef.current) return;
      const page = (await doc.getPage(pageNo + 1)) as {
        getViewport: (o: { scale: number }) => { width: number; height: number };
        render: (o: object) => { promise: Promise<void> };
      };
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(2.2, 1400 / base.width);
      const vp = page.getViewport({ scale });
      const c = canvasRef.current;
      if (cancelled || !c) return;
      c.width = Math.round(vp.width);
      c.height = Math.round(vp.height);
      const g = c.getContext("2d")!;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: g, viewport: vp, canvas: c }).promise;
      if (!cancelled) setAspect(base.height / base.width);
    })().catch((x) => setErr(x instanceof Error ? x.message : String(x)));
    return () => {
      cancelled = true;
    };
  }, [doc, pageNo]);

  const add = useCallback(
    (it: Omit<EditItem, "id" | "page">) => {
      const id = ++uid;
      setItems((xs) => [...xs, { ...it, id, page: pageNo }]);
      setSel(id);
    },
    [pageNo],
  );

  /** add a text item whose box keeps the text's proportions; hFrac = height as a fraction of page height */
  const addText = (text: string, hFrac = 0.025, extra: Partial<EditItem> = {}) => {
    const w = hFrac * aspect * textAspect(text, extra.bold);
    add({ kind: "text", text, color: "#111827", x: 0.5 - Math.min(0.9, w) / 2, y: 0.45, w: Math.min(0.9, w), h: hFrac, ...extra });
  };

  const addImage = (img: HTMLCanvasElement, wFrac = 0.3) => {
    const hFrac = (wFrac * (img.height / img.width)) / aspect;
    add({ kind: "image", img, url: img.toDataURL("image/png"), x: 0.5 - wFrac / 2, y: 0.6, w: wFrac, h: hFrac });
  };

  async function onSigFile(f?: File) {
    if (!f) return;
    try {
      const c = await loadImageFile(f);
      addImage(signatureToTransparent(c), 0.28);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    }
  }

  async function onImgFile(f?: File) {
    if (!f) return;
    try {
      addImage(await loadImageFile(f), 0.25);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    }
  }

  const today = () => {
    const d = new Date();
    const s = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    return bn ? toBnDigits(s) : s;
  };

  const update = (id: number, patch: Partial<EditItem>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const selected = items.find((x) => x.id === sel) ?? null;

  // drag / resize with pointer events (fractions of the page box)
  function startDrag(e: React.PointerEvent, it: EditItem, resize: boolean) {
    e.preventDefault();
    e.stopPropagation();
    setSel(it.id);
    const el = wrapRef.current!;
    const rect = el.getBoundingClientRect();
    const sx = e.clientX;
    const sy = e.clientY;
    const start = { ...it };
    const ratio = it.w / it.h;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / rect.width;
      const dy = (ev.clientY - sy) / rect.height;
      if (resize) {
        let w = Math.max(0.02, Math.min(1, start.w + dx));
        let h = it.kind === "rect" ? Math.max(0.01, Math.min(1, start.h + dy)) : w / ratio;
        if (it.kind !== "rect" && h > 1) {
          h = 1;
          w = h * ratio;
        }
        update(it.id, { w, h });
      } else {
        update(it.id, { x: Math.max(-start.w * 0.5, Math.min(1 - start.w * 0.5, start.x + dx)), y: Math.max(-start.h * 0.5, Math.min(1 - start.h * 0.5, start.y + dy)) });
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  async function save() {
    if (!file) return;
    setErr("");
    setBusy(bn ? "পিডিএফ তৈরি হচ্ছে…" : "Building PDF…");
    try {
      const { applyEdits } = await import("@/lib/pdfedit");
      const out = await applyEdits(file, items);
      downloadBlob(out, `${name}-${mode === "sign" ? "signed" : "edited"}.pdf`);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy("");
    }
  }

  const pageItems = items.filter((x) => x.page === pageNo);
  const total = doc?.numPages ?? 0;

  return (
    <section className={box}>
      {!doc ? (
        <FilePick
          lang={lang}
          accept="application/pdf,.pdf,image/*"
          label={bn ? "পিডিএফ বা ডকুমেন্টের ছবি দিন" : "Choose a PDF or a photo of a document"}
          onFiles={(f) => f[0] && open(f[0])}
        />
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="truncate">
              📕 {name} · {n(total, lang)} {bn ? "পাতা" : total > 1 ? "pages" : "page"}
              {file && ` · ${n(formatKB(file.size), lang)} KB`}
            </span>
            <button type="button" onClick={() => (taskRef.current?.destroy(), setDoc(null), setFile(null), setItems([]))} className="shrink-0 rounded-lg bg-white px-2 py-1 ring-1 ring-slate-300">
              {bn ? "অন্য ফাইল" : "Other file"}
            </button>
          </div>

          <div className="sticky top-14 z-20 -mx-1 mb-3 grid grid-cols-6 gap-1 rounded-2xl bg-slate-50/95 p-1 backdrop-blur">
            <button type="button" className={tbtn} onClick={() => setSigOpen(true)}>
              <span className="text-lg">✍️</span>
              {bn ? "স্বাক্ষর" : "Sign"}
            </button>
            <button type="button" className={tbtn} onClick={() => addText(bn ? "এখানে লিখুন" : "Type here")}>
              <span className="text-lg">🔤</span>
              {bn ? "লেখা" : "Text"}
            </button>
            <button type="button" className={tbtn} onClick={() => addText(today())}>
              <span className="text-lg">📅</span>
              {bn ? "তারিখ" : "Date"}
            </button>
            <button type="button" className={tbtn} onClick={() => addText("✓", 0.03, { bold: true })}>
              <span className="text-lg">✔️</span>
              {bn ? "টিক" : "Tick"}
            </button>
            <button type="button" className={tbtn} onClick={() => add({ kind: "rect", x: 0.35, y: 0.45, w: 0.3, h: 0.04 })}>
              <span className="text-lg">⬜</span>
              {bn ? "ঢেকে দিন" : "White-out"}
            </button>
            <button type="button" className={tbtn} onClick={() => imgInput.current?.click()}>
              <span className="text-lg">🖼️</span>
              {bn ? "ছবি/সিল" : "Image"}
            </button>
          </div>

          {sigOpen && (
            <div className="mb-3 rounded-2xl bg-white p-3 ring-1 ring-emerald-300">
              <p className="mb-2 text-sm font-semibold">{bn ? "স্বাক্ষর যোগ করুন" : "Add your signature"}</p>
              <SignaturePad
                lang={lang}
                onDone={(c) => {
                  setSigOpen(false);
                  addImage(signatureToTransparent(c), 0.28);
                }}
                onCancel={() => setSigOpen(false)}
              />
              <button type="button" onClick={() => sigInput.current?.click()} className="mt-2 w-full rounded-xl bg-slate-100 px-3 py-2 text-sm ring-1 ring-slate-300">
                📷 {bn ? "অথবা কাগজে করা স্বাক্ষরের ছবি দিন (ব্যাকগ্রাউন্ড আপনাআপনি সরবে)" : "Or use a photo of your signature on paper (background removed automatically)"}
              </button>
            </div>
          )}
          <input ref={sigInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => (setSigOpen(false), onSigFile(e.target.files?.[0]), (e.target.value = ""))} />
          <input ref={imgInput} type="file" accept="image/*" className="hidden" onChange={(e) => (onImgFile(e.target.files?.[0]), (e.target.value = ""))} />

          {selected && (
            <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-white p-2 text-sm ring-1 ring-emerald-300">
              {selected.kind === "text" && (
                <>
                  <input
                    value={selected.text ?? ""}
                    onChange={(e) => {
                      const t = e.target.value;
                      update(selected.id, { text: t, w: Math.min(1, selected.h * aspect * textAspect(t || " ", selected.bold)) });
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-1.5"
                    aria-label={bn ? "লেখা" : "Text"}
                  />
                  {["#111827", "#1d4ed8", "#dc2626"].map((c) => (
                    <button key={c} type="button" aria-label={c} onClick={() => update(selected.id, { color: c })} className={`h-7 w-7 rounded-full ring-2 ${selected.color === c ? "ring-emerald-500" : "ring-transparent"}`} style={{ background: c }} />
                  ))}
                  <button type="button" onClick={() => update(selected.id, { bold: !selected.bold, w: Math.min(1, selected.h * aspect * textAspect(selected.text || " ", !selected.bold)) })} className={`rounded-lg px-2 py-1 font-bold ring-1 ${selected.bold ? "bg-slate-800 text-white" : "bg-white ring-slate-300"}`}>
                    B
                  </button>
                </>
              )}
              <button type="button" onClick={() => (setItems((xs) => xs.filter((x) => x.id !== selected.id)), setSel(null))} className="ml-auto rounded-lg bg-red-50 px-3 py-1.5 text-red-700 ring-1 ring-red-200">
                🗑 {bn ? "মুছুন" : "Delete"}
              </button>
            </div>
          )}

          <div ref={wrapRef} className="relative mx-auto w-full touch-none select-none bg-white shadow ring-1 ring-slate-200" style={{ aspectRatio: `1 / ${aspect}` }} onPointerDown={() => setSel(null)}>
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
            {pageItems.map((it) => (
              <div
                key={it.id}
                onPointerDown={(e) => startDrag(e, it, false)}
                className={`absolute cursor-move ${sel === it.id ? "outline outline-2 outline-emerald-500" : "outline outline-1 outline-dashed outline-slate-400/60"}`}
                style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%`, width: `${it.w * 100}%`, height: `${it.h * 100}%` }}
              >
                {it.kind === "rect" && <div className="h-full w-full bg-white" />}
                {it.kind === "image" && it.url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.url} alt="" draggable={false} className="pointer-events-none h-full w-full" />
                )}
                {it.kind === "text" && (
                  <span className="pointer-events-none block whitespace-nowrap leading-none" style={{ color: it.color, fontWeight: it.bold ? 700 : 400, fontSize: `${it.h * aspect * pagePx * 0.78}px`, lineHeight: `${it.h * aspect * pagePx}px` }}>
                    {it.text}
                  </span>
                )}
                {sel === it.id && <span onPointerDown={(e) => startDrag(e, it, true)} className="absolute -bottom-3 -right-3 h-6 w-6 cursor-nwse-resize rounded-full border-2 border-white bg-emerald-600 shadow" aria-label="resize" />}
              </div>
            ))}
          </div>

          {total > 1 && (
            <div className="mt-3 flex items-center justify-center gap-3 text-sm">
              <button type="button" disabled={pageNo === 0} onClick={() => (setPageNo((p) => p - 1), setSel(null))} className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-300 disabled:opacity-40">
                ← {bn ? "আগের" : "Prev"}
              </button>
              <span>
                {bn ? "পাতা" : "Page"} {n(pageNo + 1, lang)}/{n(total, lang)}
              </span>
              <button type="button" disabled={pageNo >= total - 1} onClick={() => (setPageNo((p) => p + 1), setSel(null))} className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-300 disabled:opacity-40">
                {bn ? "পরের" : "Next"} →
              </button>
            </div>
          )}

          <p className="mt-3 text-center text-xs text-slate-500">
            {bn ? "যোগ করা জিনিস আঙুলে টেনে সরান, সবুজ বিন্দু টেনে ছোট-বড় করুন। আসল লেখা অক্ষত থাকে।" : "Drag items to move them, drag the green dot to resize. The original content stays intact."}
          </p>
          <BusyButton lang={lang} busy={!!busy} busyLabel={busy} disabled={!items.length} onClick={save} className={`${bigBtn} mt-3`}>
            ⬇ {mode === "sign" ? (bn ? "স্বাক্ষরসহ পিডিএফ ডাউনলোড" : "Download signed PDF") : bn ? "সম্পাদিত পিডিএফ ডাউনলোড" : "Download edited PDF"}
            {items.length > 0 && ` (${n(items.length, lang)})`}
          </BusyButton>
          {!items.length && <p className="mt-2 text-center text-xs text-slate-500">{bn ? "আগে উপরের বোতাম থেকে কিছু যোগ করুন" : "Add something with the buttons above first"}</p>}
        </>
      )}
      {!doc && <BusyBar text={busy} />}
      <ErrorBox lang={lang} msg={err} hint={bn ? "পাসওয়ার্ডযুক্ত পিডিএফ হলে আগে পাসওয়ার্ড ছাড়া নতুন কপি সেভ করুন, তারপর আবার চেষ্টা করুন।" : "If the PDF is password-protected, save a copy without the password first, then try again."} />
    </section>
  );
}
