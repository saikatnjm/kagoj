"use client";
import { useEffect, useRef } from "react";
import type { Lang } from "@/lib/site";
import { makeCanvas } from "@/lib/image";

/** Draw a signature with finger/mouse. Produces a white canvas trimmed to the ink with padding. */
export default function SignaturePad({ lang, onDone, onCancel }: { lang: Lang; onDone: (c: HTMLCanvasElement) => void; onCancel: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const hasInk = useRef(false);

  useEffect(() => {
    const c = ref.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr * 2; // extra resolution for a crisp downscale
    c.height = h * dpr * 2;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
  }, []);

  const pos = (e: React.PointerEvent) => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };

  const line = (a: { x: number; y: number }, b: { x: number; y: number }, pressure: number) => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    g.strokeStyle = "#0b1f4d";
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = (c.width / 160) * (0.7 + (pressure || 0.5) * 0.6);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    hasInk.current = true;
  };

  function clear() {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    hasInk.current = false;
  }

  function done() {
    const c = ref.current!;
    if (!hasInk.current) return;
    const g = c.getContext("2d")!;
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width,
      y0 = c.height,
      x1 = 0,
      y1 = 0;
    for (let y = 0; y < c.height; y += 2)
      for (let x = 0; x < c.width; x += 2) {
        if (d[(y * c.width + x) * 4] < 200) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    const pad = Math.round(c.width * 0.03);
    const w = x1 - x0 + 2 * pad;
    const h = y1 - y0 + 2 * pad;
    const out = makeCanvas(w, h);
    const og = out.getContext("2d")!;
    og.fillStyle = "#fff";
    og.fillRect(0, 0, w, h);
    og.drawImage(c, x0 - pad, y0 - pad, w, h, 0, 0, w, h);
    onDone(out);
  }

  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
      <p className="mb-2 text-sm text-slate-600">{lang === "bn" ? "নিচের সাদা জায়গায় আঙুল বা মাউস দিয়ে সই করুন" : "Sign in the white box with your finger or mouse"}</p>
      <canvas
        ref={ref}
        className="h-44 w-full touch-none rounded-xl border-2 border-dashed border-slate-300 bg-white"
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture(e.pointerId);
          drawing.current = true;
          last.current = pos(e);
        }}
        onPointerMove={(e) => {
          if (!drawing.current || !last.current) return;
          const p = pos(e);
          line(last.current, p, e.pressure);
          last.current = p;
        }}
        onPointerUp={() => {
          drawing.current = false;
          last.current = null;
        }}
        onPointerCancel={() => {
          drawing.current = false;
          last.current = null;
        }}
      />
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" onClick={onCancel} className="rounded-xl bg-white min-h-10 py-2.5 text-sm ring-1 ring-slate-300">
          {lang === "bn" ? "বাতিল" : "Cancel"}
        </button>
        <button type="button" onClick={clear} className="rounded-xl bg-white min-h-10 py-2.5 text-sm ring-1 ring-slate-300">
          {lang === "bn" ? "মুছুন" : "Clear"}
        </button>
        <button type="button" onClick={done} className="rounded-xl bg-emerald-600 min-h-10 py-2.5 text-sm font-semibold text-white">
          ✓ {lang === "bn" ? "হয়েছে" : "Done"}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {lang === "bn"
          ? "কিছু ফর্মে কাগজে কালো কালিতে করা স্বাক্ষর চায় — সেক্ষেত্রে কাগজে সই করে ছবি তোলাই নিরাপদ।"
          : "Some forms ask for a signature in black ink on paper — if so, signing on paper and photographing it is safer."}
      </p>
    </div>
  );
}
