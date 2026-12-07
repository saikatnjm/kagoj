"use client";
// Overlay edits for PDFs: signature/stamp images, text, ticks, dates and white-out boxes, drawn on top of
// the original pages with pdf-lib (original text/vectors stay untouched). Text is rasterised with the
// page's Bangla web font first, because pdf-lib can't shape Bengali conjuncts.
import { pageFont } from "./watermark";
import { canvasToBlob, makeCanvas } from "./image";
import { EncryptedPdfError } from "./pdf";

export type EditKind = "image" | "text" | "rect";

/** Position/size are fractions (0..1) of the page as displayed (rotation applied), top-left origin. */
export type EditItem = {
  id: number;
  page: number;
  kind: EditKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** image items: the picture (transparent PNG source) and a cached data URL for display */
  img?: HTMLCanvasElement;
  url?: string;
  /** text items */
  text?: string;
  color?: string;
  bold?: boolean;
};

/** Render a text item to a transparent canvas, `pxH` pixels tall (font sized to fit the box height). */
export function renderTextCanvas(text: string, pxH: number, color = "#111827", bold = false): HTMLCanvasElement {
  const font = (px: number) => `${bold ? 700 : 400} ${px}px ${pageFont()}`;
  const fontPx = Math.max(6, Math.round(pxH * 0.78));
  const probe = makeCanvas(4, 4).getContext("2d")!;
  probe.font = font(fontPx);
  const w = Math.max(4, Math.ceil(probe.measureText(text || " ").width + fontPx * 0.2));
  const c = makeCanvas(w, Math.max(4, Math.round(pxH)));
  const g = c.getContext("2d")!;
  g.font = font(fontPx);
  g.fillStyle = color;
  g.textBaseline = "middle";
  g.fillText(text, fontPx * 0.1, c.height / 2);
  return c;
}

/** Width/height ratio of a text item at a given font box height (for keeping boxes snug). */
export function textAspect(text: string, bold = false): number {
  const c = renderTextCanvas(text, 100, "#000", bold);
  return c.width / c.height;
}

/**
 * Turn a photo/scan of a signature (dark ink on light paper) into a transparent PNG-ready canvas:
 * paper → transparent, ink → solid dark colour. Also crops to the ink's bounding box.
 */
export function signatureToTransparent(src: HTMLCanvasElement, ink = "#0b1f4d"): HTMLCanvasElement {
  const maxSide = 1400;
  const k = Math.min(1, maxSide / Math.max(src.width, src.height));
  const c = makeCanvas(Math.round(src.width * k), Math.round(src.height * k));
  const g = c.getContext("2d")!;
  g.drawImage(src, 0, 0, c.width, c.height);
  const im = g.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  // estimate paper brightness from the brightest 10%
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) | 0]++;
  let acc = 0;
  let paper = 255;
  for (let v = 255; v >= 0; v--) {
    acc += hist[v];
    if (acc > (d.length / 4) * 0.1) {
      paper = v;
      break;
    }
  }
  const hi = paper * 0.82; // brighter than this → paper
  const lo = paper * 0.45; // darker than this → full ink
  const r = parseInt(ink.slice(1, 3), 16);
  const gg = parseInt(ink.slice(3, 5), 16);
  const b = parseInt(ink.slice(5, 7), 16);
  let minX = c.width;
  let minY = c.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      const a0 = d[i + 3];
      const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      const a = a0 === 0 ? 0 : lum >= hi ? 0 : lum <= lo ? 255 : Math.round(((hi - lum) / (hi - lo)) * 255);
      d[i] = r;
      d[i + 1] = gg;
      d[i + 2] = b;
      d[i + 3] = a;
      if (a > 40) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  g.putImageData(im, 0, 0);
  if (maxX < 0) return c; // nothing found: return as is
  const pad = 6;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(c.width - 1, maxX + pad);
  maxY = Math.min(c.height - 1, maxY + pad);
  const out = makeCanvas(maxX - minX + 1, maxY - minY + 1);
  out.getContext("2d")!.drawImage(c, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/** Write all items into the PDF. Returns the new PDF. */
export async function applyEdits(file: Blob, items: EditItem[]): Promise<Blob> {
  const { PDFDocument, rgb, degrees } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  if (doc.isEncrypted) throw new EncryptedPdfError((file as File).name ?? "PDF");
  const pages = doc.getPages();
  for (const it of items) {
    const page = pages[it.page];
    if (!page) continue;
    const box = page.getCropBox();
    const W = box.width;
    const H = box.height;
    const rot = (((page.getRotation().angle % 360) + 360) % 360) as 0 | 90 | 180 | 270;
    const sideways = rot === 90 || rot === 270;
    const Vw = sideways ? H : W;
    const Vh = sideways ? W : H;
    const vx = it.x * Vw;
    const vy = it.y * Vh;
    const vw = it.w * Vw;
    const vh = it.h * Vh;
    // anchor = the item's view bottom-left corner in PDF user space; rotate so it looks upright in view
    let ax: number;
    let ay: number;
    if (rot === 0) [ax, ay] = [vx, H - vy - vh];
    else if (rot === 90) [ax, ay] = [vy + vh, vx];
    else if (rot === 180) [ax, ay] = [W - vx, vy + vh];
    else [ax, ay] = [W - vy - vh, H - vx];
    ax += box.x;
    ay += box.y;
    const rotate = degrees(rot);
    if (it.kind === "rect") {
      page.drawRectangle({ x: ax, y: ay, width: vw, height: vh, color: rgb(1, 1, 1), rotate });
      continue;
    }
    // images and text both go in as PNG; render text at ~3× the point size for crisp print
    const pic = it.kind === "text" ? renderTextCanvas(it.text ?? "", Math.max(24, vh * 3), it.color, it.bold) : it.img;
    if (!pic) continue;
    const png = await doc.embedPng(new Uint8Array(await (await canvasToBlob(pic, "image/png")).arrayBuffer()));
    page.drawImage(png, { x: ax, y: ay, width: vw, height: vh, rotate });
  }
  const bytes = await doc.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
