"use client";
// PDF helpers (pdf-lib for writing, pdf.js for reading/rendering). Loaded on demand.
import { asset } from "./site";
import { canvasToBlob, fitInside, makeCanvas } from "./image";

export type PageSize = "a4" | "letter" | "legal" | "fit";
const SIZES: Record<Exclude<PageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
};

type PdfjsModule = typeof import("pdfjs-dist/legacy/build/pdf.mjs");
let pdfjsP: Promise<PdfjsModule> | null = null;

export function loadPdfjs(): Promise<PdfjsModule> {
  if (!pdfjsP) {
    pdfjsP = import("pdfjs-dist/legacy/build/pdf.mjs").then((m) => {
      m.GlobalWorkerOptions.workerSrc = asset("/vendor/pdf.worker.min.mjs");
      return m;
    });
  }
  return pdfjsP;
}

/** Render each page of a PDF to a canvas at `dpi`. Calls onPage as pages finish. */
export async function renderPdf(
  file: Blob,
  dpi = 150,
  onPage?: (i: number, total: number) => void,
): Promise<{ canvases: HTMLCanvasElement[]; sizes: [number, number][] }> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  const doc = await task.promise;
  const canvases: HTMLCanvasElement[] = [];
  const sizes: [number, number][] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    sizes.push([base.width, base.height]);
    // cap at ~12 MP per page to stay within phone memory
    let scale = dpi / 72;
    const maxPx = 12e6;
    if (base.width * base.height * scale * scale > maxPx) scale = Math.sqrt(maxPx / (base.width * base.height));
    const vp = page.getViewport({ scale });
    const c = makeCanvas(vp.width, vp.height);
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: g, viewport: vp, canvas: c }).promise;
    canvases.push(c);
    page.cleanup();
    onPage?.(i, doc.numPages);
  }
  await task.destroy();
  return { canvases, sizes };
}

export type ImgPdfOptions = {
  pageSize: PageSize;
  marginMm: number;
  quality: number;
  /** longest side in px for each embedded image (controls file size) */
  maxSide: number;
  /** original page sizes in pt to reuse (pdf compress) */
  pageSizes?: [number, number][];
  landscapeAuto?: boolean;
};

/** Build a PDF from canvases (one per page). */
export async function canvasesToPdf(canvases: HTMLCanvasElement[], o: ImgPdfOptions): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setProducer("Kagoj (in-browser)");
  pdf.setCreator("Kagoj");
  for (let i = 0; i < canvases.length; i++) {
    const c = fitInside(canvases[i], o.maxSide, o.maxSide);
    const jpg = await canvasToBlob(c, "image/jpeg", o.quality);
    const img = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    let pw: number;
    let ph: number;
    if (o.pageSizes?.[i]) [pw, ph] = o.pageSizes[i];
    else if (o.pageSize === "fit") {
      // image at 150 dpi
      pw = (c.width / 150) * 72;
      ph = (c.height / 150) * 72;
    } else {
      [pw, ph] = SIZES[o.pageSize];
      if (o.landscapeAuto !== false && c.width > c.height) [pw, ph] = [ph, pw];
    }
    const page = pdf.addPage([pw, ph]);
    const m = o.pageSizes || o.pageSize === "fit" ? 0 : (o.marginMm / 25.4) * 72;
    const k = Math.min((pw - 2 * m) / c.width, (ph - 2 * m) / c.height);
    const w = c.width * k;
    const h = c.height * k;
    page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  const bytes = await pdf.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/**
 * Build a PDF from canvases that fits under maxKB: binary-search JPEG quality,
 * then reduce resolution if needed. Returns the best attempt.
 */
export async function canvasesToPdfUnder(
  canvases: HTMLCanvasElement[],
  base: Omit<ImgPdfOptions, "quality" | "maxSide">,
  maxKB: number | undefined,
  onTry?: (msg: string) => void,
): Promise<{ blob: Blob; quality: number; maxSide: number; fits: boolean }> {
  const sides = [2200, 1754, 1400, 1100, 900, 700];
  if (!maxKB) {
    const blob = await canvasesToPdf(canvases, { ...base, quality: 0.85, maxSide: 2200 });
    return { blob, quality: 0.85, maxSide: 2200, fits: true };
  }
  const limit = maxKB * 1000;
  let last: { blob: Blob; quality: number; maxSide: number } | null = null;
  for (const side of sides) {
    onTry?.(`${side}px`);
    const top = await canvasesToPdf(canvases, { ...base, quality: 0.85, maxSide: side });
    if (top.size <= limit) return { blob: top, quality: 0.85, maxSide: side, fits: true };
    let lo = 0.3;
    let hi = 0.85;
    let best: Blob | null = null;
    let bestQ = lo;
    for (let i = 0; i < 5; i++) {
      const q = (lo + hi) / 2;
      const b = await canvasesToPdf(canvases, { ...base, quality: q, maxSide: side });
      if (b.size <= limit) {
        best = b;
        bestQ = q;
        lo = q;
      } else hi = q;
    }
    if (best) return { blob: best, quality: bestQ, maxSide: side, fits: true };
    last = { blob: await canvasesToPdf(canvases, { ...base, quality: 0.3, maxSide: side }), quality: 0.3, maxSide: side };
  }
  return { ...(last as { blob: Blob; quality: number; maxSide: number }), fits: false };
}

/** Merge PDFs (keeps text/vector content). */
export async function mergePdfs(files: Blob[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();
  for (const f of files) {
    const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  const bytes = await out.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/** Re-save a PDF with object streams (lossless, sometimes smaller). */
export async function resavePdf(file: Blob): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const bytes = await src.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
