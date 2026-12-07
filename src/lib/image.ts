// Client-side image helpers. Everything here runs in the browser (canvas only).

export type Rect = { x: number; y: number; w: number; h: number };

const MAX_SOURCE_SIDE = 3200; // keep memory sane on phones with 50 MP cameras

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const x = c.getContext("2d", { willReadFrequently: false });
  if (!x) throw new Error("Canvas not supported");
  return x;
}

/** Decode a file into an upright canvas (EXIF orientation applied), capped in size. */
export async function loadImageFile(file: Blob): Promise<HTMLCanvasElement> {
  let bmp: ImageBitmap | HTMLImageElement;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    bmp = await new Promise<HTMLImageElement>((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Cannot read this image. Try a JPG or PNG."));
      };
      img.src = url;
    });
  }
  const w = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const k = Math.min(1, MAX_SOURCE_SIDE / Math.max(w, h));
  const c = makeCanvas(w * k, h * k);
  const g = ctx2d(c);
  g.fillStyle = "#fff"; // flatten transparent PNGs onto white
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = "high";
  g.drawImage(bmp, 0, 0, c.width, c.height);
  if ("close" in bmp) bmp.close();
  return c;
}

export function rotate90(src: HTMLCanvasElement, clockwise = true): HTMLCanvasElement {
  const c = makeCanvas(src.height, src.width);
  const g = ctx2d(c);
  g.translate(c.width / 2, c.height / 2);
  g.rotate(((clockwise ? 1 : -1) * Math.PI) / 2);
  g.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

/** Halve repeatedly so the final drawImage never shrinks more than 2x (much sharper results). */
function stepDown(src: HTMLCanvasElement, scale: number): { img: HTMLCanvasElement; scale: number } {
  let img = src;
  let s = scale;
  while (s < 0.5 && img.width > 2 && img.height > 2) {
    const c = makeCanvas(img.width / 2, img.height / 2);
    const g = ctx2d(c);
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, c.width, c.height);
    s *= img.width / c.width;
    img = c;
  }
  return { img, scale: s };
}

/** Render `rect` (in source pixels, may extend outside the image) into an outW x outH canvas on white. */
export function renderCrop(src: HTMLCanvasElement, rect: Rect, outW: number, outH: number, fill = "#ffffff"): HTMLCanvasElement {
  const out = makeCanvas(outW, outH);
  const g = ctx2d(out);
  g.fillStyle = fill;
  g.fillRect(0, 0, outW, outH);
  const scale = outW / rect.w;
  const { img, scale: s2 } = stepDown(src, scale);
  const k = img.width / src.width; // how much the source shrank
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.setTransform(s2, 0, 0, s2, -rect.x * k * s2, -rect.y * k * s2);
  g.drawImage(img, 0, 0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  return out;
}

/** Simple resize of a whole canvas to fit inside maxW x maxH (keeps aspect). */
export function fitInside(src: HTMLCanvasElement, maxW: number, maxH: number): HTMLCanvasElement {
  const k = Math.min(1, maxW / src.width, maxH / src.height);
  if (k === 1) return src;
  return renderCrop(src, { x: 0, y: 0, w: src.width, h: src.height }, src.width * k, src.height * k);
}

/** Brightness/contrast in -100..100. Mutates and returns the canvas. */
export function adjust(c: HTMLCanvasElement, brightness: number, contrast: number): HTMLCanvasElement {
  if (!brightness && !contrast) return c;
  const g = ctx2d(c);
  const im = g.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  const b = brightness * 1.5;
  const f = (259 * (contrast + 255)) / (255 * (259 - contrast));
  for (let i = 0; i < d.length; i += 4) {
    d[i] = f * (d[i] - 128) + 128 + b;
    d[i + 1] = f * (d[i + 1] - 128) + 128 + b;
    d[i + 2] = f * (d[i + 2] - 128) + 128 + b;
  }
  g.putImageData(im, 0, 0);
  return c;
}

function percentile(hist: Uint32Array, total: number, p: number): number {
  const target = total * p;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= target) return i;
  }
  return 255;
}

/**
 * Whiten paper behind a signature or a phone-scanned page.
 * strength 0..100: higher removes more grey (shadows, paper texture).
 * inkBlack: turn ink into pure dark grey/black (good for faint blue pens).
 */
export function cleanPaper(c: HTMLCanvasElement, strength = 60, inkBlack = false): HTMLCanvasElement {
  const g = ctx2d(c);
  const im = g.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  const hist = new Uint32Array(256);
  const lum = new Uint8ClampedArray(d.length / 4);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    const L = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    lum[j] = L;
    hist[lum[j]]++;
  }
  const total = lum.length;
  const paper = Math.max(percentile(hist, total, 0.6), 40); // most pixels are paper
  const ink = Math.min(percentile(hist, total, 0.01), paper - 20);
  const cut = 0.92 - (strength / 100) * 0.42; // 0.92 .. 0.50 of the ink→paper range
  const range = Math.max(1, paper - ink);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    const t = (lum[j] - ink) / range; // 0 = ink, 1 = paper
    if (t >= cut) {
      d[i] = d[i + 1] = d[i + 2] = 255;
      continue;
    }
    const u = Math.max(0, t / cut); // 0..1 inside the ink band
    if (inkBlack) {
      const v = Math.round(255 * u * u * 0.85);
      d[i] = d[i + 1] = d[i + 2] = v;
    } else {
      // stretch each channel so faint ink gets darker but keeps its colour
      for (let k = 0; k < 3; k++) {
        const ch = (d[i + k] - ink) / range;
        d[i + k] = Math.max(0, Math.min(255, 255 * Math.pow(Math.max(0, ch / cut), 1.15)));
      }
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}

export function toGrayscale(c: HTMLCanvasElement): HTMLCanvasElement {
  const g = ctx2d(c);
  const im = g.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const L = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    d[i] = d[i + 1] = d[i + 2] = L;
  }
  g.putImageData(im, 0, 0);
  return c;
}

export function canvasToBlob(c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Encoding failed"))), type, quality),
  );
}

export type Encoded = { blob: Blob; quality: number; fits: boolean; tooSmall: boolean };

/**
 * Encode as JPEG with the highest quality whose size is <= maxBytes (binary search).
 * 1 KB is treated as 1000 bytes so the file also passes sites that use 1024.
 */
/** Grow a JPEG to about `target` bytes by inserting COM (comment) segments after SOI. Pixels are untouched. */
export async function padJpeg(blob: Blob, target: number): Promise<Blob> {
  const src = new Uint8Array(await blob.arrayBuffer());
  if (src[0] !== 0xff || src[1] !== 0xd8 || src.length >= target) return blob;
  // keep the JFIF APP0 header first (setJpegDpi edits it in place), insert padding after it
  const at = src[2] === 0xff && src[3] === 0xe0 ? 4 + ((src[4] << 8) | src[5]) : 2;
  const parts: Uint8Array[] = [src.subarray(0, at)];
  let need = target - src.length;
  while (need > 4) {
    const body = Math.min(65533, need - 4); // segment length field counts itself (2 bytes)
    const seg = new Uint8Array(body + 4);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (body + 2) >> 8;
    seg[3] = (body + 2) & 255;
    seg.fill(0x20, 4); // spaces
    parts.push(seg);
    need -= seg.length;
  }
  parts.push(src.subarray(at));
  return new Blob(parts as BlobPart[], { type: "image/jpeg" });
}

export async function encodeUnder(
  c: HTMLCanvasElement,
  opts: { maxKB: number; minKB?: number; type?: "image/jpeg" | "image/png" | "image/webp" },
): Promise<Encoded> {
  const type = opts.type ?? "image/jpeg";
  const maxBytes = opts.maxKB * 1000;
  const minBytes = (opts.minKB ?? 0) * 1024;
  if (type === "image/png") {
    const blob = await canvasToBlob(c, type);
    return { blob, quality: 1, fits: blob.size <= maxBytes, tooSmall: blob.size < minBytes };
  }
  const top = await canvasToBlob(c, type, 0.95);
  if (top.size <= maxBytes) {
    // very plain images can't reach a form's minimum KB even at top quality: pad the JPEG with a
    // comment segment (image pixels unchanged) so the file meets the minimum without passing the max
    if (top.size < minBytes && type === "image/jpeg" && minBytes <= maxBytes) {
      const padded = await padJpeg(top, Math.min(maxBytes, minBytes + 2048));
      return { blob: padded, quality: 0.95, fits: padded.size <= maxBytes, tooSmall: padded.size < minBytes };
    }
    return { blob: top, quality: 0.95, fits: true, tooSmall: top.size < minBytes };
  }
  let lo = 0.05;
  let hi = 0.95;
  let best: Blob | null = null;
  let bestQ = lo;
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    const b = await canvasToBlob(c, type, mid);
    if (b.size <= maxBytes) {
      best = b;
      bestQ = mid;
      lo = mid;
    } else hi = mid;
  }
  if (!best) {
    const b = await canvasToBlob(c, type, 0.05);
    return { blob: b, quality: 0.05, fits: b.size <= maxBytes, tooSmall: false };
  }
  return { blob: best, quality: bestQ, fits: true, tooSmall: best.size < minBytes };
}

/**
 * Compress an image to a size target, shrinking dimensions if quality alone is not enough.
 * Used by the generic "compress to X KB" tool where the pixel size is free.
 */
export async function compressToTarget(src: HTMLCanvasElement, maxKB: number, maxSide?: number): Promise<{ blob: Blob; width: number; height: number; quality: number }> {
  let c = maxSide ? fitInside(src, maxSide, maxSide) : src;
  for (let attempt = 0; attempt < 12; attempt++) {
    const r = await encodeUnder(c, { maxKB });
    if (r.fits && r.quality >= 0.4) return { blob: r.blob, width: c.width, height: c.height, quality: r.quality };
    if (c.width < 80 || c.height < 80) return { blob: r.blob, width: c.width, height: c.height, quality: r.quality };
    c = renderCrop(c, { x: 0, y: 0, w: c.width, h: c.height }, c.width * 0.85, c.height * 0.85);
  }
  const r = await encodeUnder(c, { maxKB });
  return { blob: r.blob, width: c.width, height: c.height, quality: r.quality };
}

/** Put the subject on white using an alpha mask (any size; it is scaled to the source). */
export function compositeOnWhite(src: HTMLCanvasElement, mask: { data: Uint8ClampedArray | Uint8Array; width: number; height: number; channels: number }, color = "#ffffff"): HTMLCanvasElement {
  const m = makeCanvas(mask.width, mask.height);
  const mg = ctx2d(m);
  const im = mg.createImageData(mask.width, mask.height);
  const ch = mask.channels;
  for (let i = 0, j = 0; j < mask.width * mask.height; i += ch, j++) {
    im.data[j * 4 + 3] = ch === 4 ? mask.data[i + 3] : mask.data[i];
  }
  mg.putImageData(im, 0, 0);

  const cut = makeCanvas(src.width, src.height);
  const cg = ctx2d(cut);
  cg.drawImage(src, 0, 0);
  cg.globalCompositeOperation = "destination-in";
  cg.imageSmoothingQuality = "high";
  cg.drawImage(m, 0, 0, src.width, src.height);

  const out = makeCanvas(src.width, src.height);
  const og = ctx2d(out);
  og.fillStyle = color;
  og.fillRect(0, 0, out.width, out.height);
  og.drawImage(cut, 0, 0);
  return out;
}

export function formatKB(bytes: number): string {
  const kb = bytes / 1024;
  return kb < 10 ? kb.toFixed(1) : String(Math.round(kb));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  // let a "My files" tray (kit pages) collect every file the user saves; ZIPs are bundles, not files
  if (!/\.zip$/i.test(filename)) window.dispatchEvent(new CustomEvent(FILE_EVENT, { detail: { blob, filename } }));
}

/** Window event fired for every downloaded file: detail = { blob, filename }. */
export const FILE_EVENT = "kagoj:file";

/** Default crop: cover the frame, centred; for portraits bias upwards so the face lands in the guide. */
export function defaultRect(imgW: number, imgH: number, aspect: number, portrait: boolean): Rect {
  let w = imgW;
  let h = w / aspect;
  if (h > imgH) {
    h = imgH;
    w = h * aspect;
  }
  const x = (imgW - w) / 2;
  const y = portrait ? Math.max(0, (imgH - h) * 0.25) : (imgH - h) / 2;
  return { x, y, w, h };
}

/** Write print resolution (DPI) into a JPEG's JFIF header so it prints at the intended mm size. */
export async function setJpegDpi(blob: Blob, dpi: number): Promise<Blob> {
  const b = new Uint8Array(await blob.arrayBuffer());
  // SOI FFD8, APP0 FFE0, len(2), "JFIF\0", version(2), units, Xdensity(2), Ydensity(2)
  const isJfif = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff && b[3] === 0xe0 && b[6] === 0x4a && b[7] === 0x46 && b[8] === 0x49 && b[9] === 0x46;
  if (!isJfif) return blob;
  const d = Math.max(1, Math.min(65535, Math.round(dpi)));
  b[13] = 1; // dots per inch
  b[14] = d >> 8;
  b[15] = d & 255;
  b[16] = d >> 8;
  b[17] = d & 255;
  return new Blob([b], { type: "image/jpeg" });
}

/** mm → px at a given DPI. */
export const mmToPx = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);
