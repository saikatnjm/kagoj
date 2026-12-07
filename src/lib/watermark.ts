"use client";
// Diagonal, repeated text watermark for ID/certificate copies ("শুধুমাত্র ব্যাংক হিসাব খোলার জন্য").
// Draws in place on the canvas. Font = the page's Bangla web font, so conjuncts render correctly.

export type WatermarkOpts = {
  text: string;
  /** 0..1 */
  opacity: number;
  color: string;
  /** font size as % of the shorter image side */
  sizePct: number;
  /** degrees, negative = rising to the right */
  angle: number;
  tiled: boolean;
};

export function pageFont(): string {
  if (typeof document === "undefined") return "sans-serif";
  return getComputedStyle(document.body).fontFamily || "sans-serif";
}

export function drawWatermark(c: HTMLCanvasElement, o: WatermarkOpts): void {
  const text = o.text.trim();
  if (!text) return;
  const g = c.getContext("2d")!;
  const short = Math.min(c.width, c.height);
  const size = Math.max(10, Math.round((short * o.sizePct) / 100));
  g.save();
  g.globalAlpha = o.opacity;
  g.fillStyle = o.color;
  g.font = `700 ${size}px ${pageFont()}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.translate(c.width / 2, c.height / 2);
  g.rotate((o.angle * Math.PI) / 180);
  if (!o.tiled) {
    g.fillText(text, 0, 0, c.width * 1.2);
  } else {
    const tw = g.measureText(text).width + size * 2;
    const th = size * 3.2;
    const diag = Math.hypot(c.width, c.height);
    let row = 0;
    for (let y = -diag / 2; y <= diag / 2; y += th, row++) {
      const off = row % 2 ? tw / 2 : 0;
      for (let x = -diag / 2 - tw; x <= diag / 2 + tw; x += tw) g.fillText(text, x + off, y);
    }
  }
  g.restore();
}
