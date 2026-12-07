"use client";
// PDF helpers (pdf-lib for writing, pdf.js for reading/rendering). Loaded on demand.
// Memory: phones crash when many full-size canvases are alive at once, so pages travel as
// JPEG/PNG Blobs and are decoded one at a time only while a PDF is being written.
import { asset } from "./site";
import { canvasToBlob, fitInside, loadImageFile, makeCanvas, toGrayscale } from "./image";

export type PageSize = "a4" | "letter" | "legal" | "fit";
const SIZES: Record<Exclude<PageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
};

/** A page image: a canvas already in memory, or an encoded image decoded on demand. */
export type PageSource = HTMLCanvasElement | Blob;

type PdfjsModule = typeof import("pdfjs-dist/legacy/build/pdf.mjs");
let pdfjsP: Promise<PdfjsModule> | null = null;

export function loadPdfjs(): Promise<PdfjsModule> {
  if (!pdfjsP) {
    pdfjsP = import("pdfjs-dist/legacy/build/pdf.mjs").then((m) => {
      m.GlobalWorkerOptions.workerSrc = asset(`/vendor/pdf.worker.${m.version}.min.mjs`);
      return m;
    });
  }
  return pdfjsP;
}

export class EncryptedPdfError extends Error {
  constructor(name: string) {
    super(`"${name}" is password-protected or encrypted. Open it, save/print it as a new PDF without a password, then try again.`);
  }
}

/**
 * Render each page of a PDF at `dpi` and return it as a JPEG Blob (one page in memory at a time).
 * `sizes` are the original page sizes in PDF points.
 */
export async function renderPdf(
  file: Blob,
  dpi = 150,
  onPage?: (i: number, total: number) => void,
  opts: { quality?: number; gray?: boolean } = {},
): Promise<{ pages: Blob[]; sizes: [number, number][] }> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  const doc = await task.promise;
  const pages: Blob[] = [];
  const sizes: [number, number][] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      sizes.push([base.width, base.height]);
      // cap each page at ~8 MP (A4 at 300 DPI ≈ 8.7 MP) to stay within phone canvas limits
      let scale = dpi / 72;
      const maxPx = 8e6;
      if (base.width * base.height * scale * scale > maxPx) scale = Math.sqrt(maxPx / (base.width * base.height));
      const vp = page.getViewport({ scale });
      const c = makeCanvas(vp.width, vp.height);
      const g = c.getContext("2d")!;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: g, viewport: vp, canvas: c }).promise;
      if (opts.gray) toGrayscale(c);
      pages.push(await canvasToBlob(c, "image/jpeg", opts.quality ?? 0.92));
      c.width = c.height = 0; // free the backing store now
      page.cleanup();
      onPage?.(i, doc.numPages);
    }
  } finally {
    await task.destroy();
  }
  return { pages, sizes };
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

async function decode(src: PageSource): Promise<HTMLCanvasElement> {
  return src instanceof HTMLCanvasElement ? src : loadImageFile(src);
}

/** Build a PDF from page images (one per page), decoding one page at a time. */
export async function canvasesToPdf(sources: PageSource[], o: ImgPdfOptions): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setProducer("Kagoj (in-browser)");
  pdf.setCreator("Kagoj");
  for (let i = 0; i < sources.length; i++) {
    const full = await decode(sources[i]);
    const c = fitInside(full, o.maxSide, o.maxSide);
    const jpg = await canvasToBlob(c, "image/jpeg", o.quality);
    const img = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    let pw: number;
    let ph: number;
    if (o.pageSizes?.[i]) [pw, ph] = o.pageSizes[i];
    else if (o.pageSize === "fit") {
      // physical size from the original image at 150 dpi, independent of the size-target downscale
      pw = (full.width / 150) * 72;
      ph = (full.height / 150) * 72;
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
    // release decoded pixels (only ones we created)
    if (!(sources[i] instanceof HTMLCanvasElement)) full.width = full.height = 0;
    if (c !== full) c.width = c.height = 0;
  }
  const bytes = await pdf.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/**
 * Build a PDF that fits under maxKB: binary-search JPEG quality, then reduce resolution if needed.
 * Returns the best attempt.
 */
export async function canvasesToPdfUnder(
  sources: PageSource[],
  base: Omit<ImgPdfOptions, "quality" | "maxSide">,
  maxKB: number | undefined,
  onTry?: (msg: string) => void,
): Promise<{ blob: Blob; quality: number; maxSide: number; fits: boolean }> {
  const sides = [2200, 1754, 1400, 1100, 900, 700];
  if (!maxKB) {
    const blob = await canvasesToPdf(sources, { ...base, quality: 0.85, maxSide: 2200 });
    return { blob, quality: 0.85, maxSide: 2200, fits: true };
  }
  const limit = maxKB * 1000;
  let last: { blob: Blob; quality: number; maxSide: number } | null = null;
  for (const side of sides) {
    onTry?.(`${side}px`);
    const top = await canvasesToPdf(sources, { ...base, quality: 0.85, maxSide: side });
    if (top.size <= limit) return { blob: top, quality: 0.85, maxSide: side, fits: true };
    let lo = 0.3;
    let hi = 0.85;
    let best: Blob | null = null;
    let bestQ = lo;
    for (let i = 0; i < 5; i++) {
      const q = (lo + hi) / 2;
      const b = await canvasesToPdf(sources, { ...base, quality: q, maxSide: side });
      if (b.size <= limit) {
        best = b;
        bestQ = q;
        lo = q;
      } else hi = q;
    }
    if (best) return { blob: best, quality: bestQ, maxSide: side, fits: true };
    last = { blob: await canvasesToPdf(sources, { ...base, quality: 0.3, maxSide: side }), quality: 0.3, maxSide: side };
  }
  return { ...(last as { blob: Blob; quality: number; maxSide: number }), fits: false };
}

/** Merge PDFs (keeps text/vector content). Throws EncryptedPdfError for protected files. */
export async function mergePdfs(files: File[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();
  for (const f of files) {
    const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
    if (src.isEncrypted) throw new EncryptedPdfError(f.name);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  const bytes = await out.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/** Re-save a PDF with object streams (lossless, sometimes smaller). Encrypted files are returned unchanged. */
export async function resavePdf(file: Blob): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  if (src.isEncrypted) return file;
  const bytes = await src.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/** One output page: index into the source PDF and extra clockwise rotation (0/90/180/270). */
export type PagePick = { i: number; rot: number };

/** Build a new PDF from chosen pages of `file` (reorder, delete, rotate). Lossless: text stays text. */
export async function organizePdf(file: Blob, picks: PagePick[]): Promise<Blob> {
  const { PDFDocument, degrees } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  if (src.isEncrypted) throw new EncryptedPdfError((file as File).name ?? "PDF");
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, picks.map((p) => p.i));
  pages.forEach((pg, k) => {
    const rot = (((pg.getRotation().angle + picks[k].rot) % 360) + 360) % 360;
    pg.setRotation(degrees(rot));
    out.addPage(pg);
  });
  const bytes = await out.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/** Split into several PDFs, one per group of 0-based page indices. */
export async function splitPdf(file: Blob, groups: number[][]): Promise<Blob[]> {
  const res: Blob[] = [];
  for (const g of groups) res.push(await organizePdf(file, g.map((i) => ({ i, rot: 0 }))));
  return res;
}

/** Page count without rendering. */
export async function pdfPageCount(file: Blob): Promise<number> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  if (src.isEncrypted) throw new EncryptedPdfError((file as File).name ?? "PDF");
  return src.getPageCount();
}
