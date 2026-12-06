"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "@/lib/image";

export type Guide = "face" | "signature" | "document" | "none";

type Props = {
  src: HTMLCanvasElement;
  aspect: number; // width / height of the output
  guide: Guide;
  rect: Rect;
  onChange: (r: Rect) => void;
  zoomLabel: string;
  hint: string;
};

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 8;

/**
 * Fixed frame, movable image. Drag (mouse/touch), pinch, wheel or slider to zoom.
 * The rect is in source pixels and may extend past the image edge (filled with white).
 */
export default function Cropper({ src, aspect, guide, rect, onChange, zoomLabel, hint }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [boxW, setBoxW] = useState(320);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; rect: Rect } | null>(null);
  const rectRef = useRef(rect);
  useLayoutEffect(() => {
    rectRef.current = rect;
  });

  // cover rect width (zoom 1)
  const coverW = Math.min(src.width, src.height * aspect);
  const zoom = coverW / rect.w;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth));
    ro.observe(el);
    setBoxW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const boxH = boxW / aspect;

  // draw
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(boxW * dpr);
    c.height = Math.round(boxH * dpr);
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    const s = (boxW * dpr) / rect.w;
    g.imageSmoothingQuality = "high";
    g.setTransform(s, 0, 0, s, -rect.x * s, -rect.y * s);
    g.drawImage(src, 0, 0);
  }, [src, rect, boxW, boxH]);

  const clamp = useCallback(
    (r: Rect): Rect => {
      // keep the frame centre inside the image
      const cx = Math.min(Math.max(r.x + r.w / 2, 0), src.width);
      const cy = Math.min(Math.max(r.y + r.h / 2, 0), src.height);
      return { x: cx - r.w / 2, y: cy - r.h / 2, w: r.w, h: r.h };
    },
    [src],
  );

  const setZoom = useCallback(
    (z: number, base: Rect = rectRef.current) => {
      const zz = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
      const w = coverW / zz;
      const h = w / aspect;
      const cx = base.x + base.w / 2;
      const cy = base.y + base.h / 2;
      onChange(clamp({ x: cx - w / 2, y: cy - h / 2, w, h }));
    },
    [coverW, aspect, onChange, clamp],
  );

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), rect: rectRef.current };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const baseZoom = coverW / pinch.current.rect.w;
      setZoom(baseZoom * (d / pinch.current.dist), pinch.current.rect);
      return;
    }
    const r = rectRef.current;
    const k = r.w / boxW; // source px per screen px
    onChange(clamp({ ...r, x: r.x - (cur.x - prev.x) * k, y: r.y - (cur.y - prev.y) * k }));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  // wheel needs a non-passive listener
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      // plain wheel scrolls the page; ctrl+wheel (and trackpad pinch, which sets ctrlKey) zooms
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = rectRef.current;
      setZoom((coverW / r.w) * Math.exp(-e.deltaY * 0.0015));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [coverW, setZoom]);

  const nudge = (dx: number, dy: number) => {
    const r = rectRef.current;
    onChange(clamp({ ...r, x: r.x + dx * r.w * 0.02, y: r.y + dy * r.h * 0.02 }));
  };

  return (
    <div className="w-full">
      <div
        ref={boxRef}
        className="relative mx-auto w-full max-w-[360px] touch-none select-none overflow-hidden rounded-lg border-2 border-emerald-600 bg-white shadow-inner"
        style={{ height: boxH }}
        tabIndex={0}
        role="application"
        aria-label={hint}
        onKeyDown={(e) => {
          const map: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
          if (map[e.key]) {
            e.preventDefault();
            nudge(...map[e.key]);
          } else if (e.key === "+" || e.key === "=") setZoom(zoom * 1.1);
          else if (e.key === "-") setZoom(zoom / 1.1);
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <GuideOverlay guide={guide} aspect={aspect} />
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">{hint}</p>
      <label className="mx-auto mt-2 flex max-w-[360px] items-center gap-3 text-sm">
        <span className="shrink-0 text-slate-600">{zoomLabel}</span>
        <input
          type="range"
          min={Math.log(MIN_ZOOM)}
          max={Math.log(MAX_ZOOM)}
          step={0.01}
          value={Math.log(zoom)}
          onChange={(e) => setZoom(Math.exp(+e.target.value))}
          className="w-full accent-emerald-600"
          aria-label={zoomLabel}
        />
      </label>
    </div>
  );
}

function GuideOverlay({ guide, aspect }: { guide: Guide; aspect: number }) {
  if (guide === "none") return null;
  const W = 100;
  const H = 100 / aspect;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      {/* rule of thirds */}
      <g stroke="rgba(255,255,255,.55)" strokeWidth={0.3} vectorEffect="non-scaling-stroke">
        <line x1={W / 3} y1={0} x2={W / 3} y2={H} />
        <line x1={(2 * W) / 3} y1={0} x2={(2 * W) / 3} y2={H} />
        <line x1={0} y1={H / 3} x2={W} y2={H / 3} />
        <line x1={0} y1={(2 * H) / 3} x2={W} y2={(2 * H) / 3} />
      </g>
      {guide === "face" && (
        <g fill="none" strokeDasharray="2 1.5" vectorEffect="non-scaling-stroke">
          {/* head oval: top ~10%, chin ~68% of height */}
          <ellipse cx={W / 2} cy={H * 0.39} rx={Math.min(W * 0.24, H * 0.22)} ry={H * 0.29} stroke="#10b981" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          <ellipse cx={W / 2} cy={H * 0.39} rx={Math.min(W * 0.24, H * 0.22)} ry={H * 0.29} stroke="rgba(0,0,0,.35)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
          {/* eye line */}
          <line x1={W * 0.3} y1={H * 0.37} x2={W * 0.7} y2={H * 0.37} stroke="#10b981" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
          {/* shoulders */}
          <path d={`M ${W * 0.08} ${H} Q ${W * 0.12} ${H * 0.76} ${W * 0.38} ${H * 0.72} M ${W * 0.62} ${H * 0.72} Q ${W * 0.88} ${H * 0.76} ${W * 0.92} ${H}`} stroke="#10b981" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
        </g>
      )}
      {guide === "signature" && (
        <g fill="none" stroke="#10b981" strokeDasharray="2 1.5" vectorEffect="non-scaling-stroke">
          <rect x={W * 0.05} y={H * 0.12} width={W * 0.9} height={H * 0.76} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
          <line x1={W * 0.05} y1={H * 0.75} x2={W * 0.95} y2={H * 0.75} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
        </g>
      )}
      {guide === "document" && (
        <rect x={W * 0.03} y={H * 0.03} width={W * 0.94} height={H * 0.94} fill="none" stroke="#10b981" strokeDasharray="2 1.5" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}
