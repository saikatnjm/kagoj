"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Spec } from "@/data/presets";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";
import {
  adjust,
  cleanPaper,
  defaultRect,
  downloadBlob,
  encodeUnder,
  setJpegDpi,
  formatKB,
  loadImageFile,
  renderCrop,
  rotate90,
  type Rect,
} from "@/lib/image";
import Cropper from "./Cropper";
import FilePick from "./FilePick";
import BatchTool from "./BatchTool";
import SignaturePad from "./SignaturePad";
import { BusyBar, ErrorBox, ProgressBar, Reveal, Spinner, StepIndicator } from "./ui/feedback";
import { toast } from "./ui/toast";

type Kind = "photo" | "signature";

type Props = {
  lang: Lang;
  photo?: Spec;
  signature?: Spec;
  /** file name prefix, e.g. "teletalk" */
  prefix: string;
  /** show editable width/height/KB inputs */
  custom?: boolean;
  initialKind?: Kind;
  initialCustom?: { kind: Kind; width: number; height: number; maxKB: number; white?: boolean };
};

export default function PhotoTool({ lang, photo, signature, prefix, custom, initialKind, initialCustom }: Props) {
  const [customSpec, setCustomSpec] = useState(() => {
    const s = { photo: { width: 300, height: 300, maxKB: 100 }, signature: { width: 300, height: 80, maxKB: 60 } };
    if (initialCustom) s[initialCustom.kind] = { width: initialCustom.width, height: initialCustom.height, maxKB: initialCustom.maxKB };
    return s;
  });
  const kinds: Kind[] = custom ? ["photo", "signature"] : ([photo && "photo", signature && "signature"].filter(Boolean) as Kind[]);
  const [kind, setKind] = useState<Kind>(initialKind && kinds.includes(initialKind) ? initialKind : kinds[0]);
  const [batch, setBatch] = useState(false);

  const specFor = (k: Kind): Spec | undefined =>
    custom ? { ...customSpec[k], format: "jpeg", ...(k === "photo" && initialCustom?.white ? { bg: "white" as const } : {}) } : k === "photo" ? photo : signature;

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-50 p-3 shadow-sm sm:p-5" aria-label="tool">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {kinds.length > 1 &&
          kinds.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              aria-pressed={kind === k}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${kind === k ? "bg-emerald-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300"}`}
            >
              {k === "photo" ? "🧑 " + ui.photo[lang] : "✍️ " + ui.signature[lang]}
            </button>
          ))}
        <label className="ml-auto flex min-h-10 items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={batch} onChange={(e) => setBatch(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
          {ui.batch[lang]}
        </label>
      </div>

      {custom && (
        <div className="mb-4 grid grid-cols-3 gap-2">
          {(["width", "height", "maxKB"] as const).map((f) => (
            <label key={f} className="text-xs text-slate-600">
              {f === "width" ? ui.width[lang] + " (px)" : f === "height" ? ui.height[lang] + " (px)" : ui.maxSize[lang] + " (KB)"}
              <input
                type="number"
                inputMode="numeric"
                min={f === "maxKB" ? 5 : 16}
                max={f === "maxKB" ? 20000 : 4000}
                value={customSpec[kind][f]}
                onChange={(e) => {
                  const v = Math.max(1, Math.min(f === "maxKB" ? 20000 : 4000, Math.round(+e.target.value || 0)));
                  setCustomSpec((s) => ({ ...s, [kind]: { ...s[kind], [f]: v } }));
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-base"
              />
            </label>
          ))}
        </div>
      )}

      {kinds.map((k) => {
        const spec = specFor(k);
        if (!spec) return null;
        return (
          <div key={k} hidden={k !== kind}>
            {batch ? (
              <BatchTool lang={lang} spec={spec} kind={k} prefix={prefix} />
            ) : (
              <Editor lang={lang} spec={spec} kind={k} prefix={prefix} />
            )}
          </div>
        );
      })}
    </section>
  );
}

type Result = { url: string; blob: Blob; bytes: number; quality: number; fits: boolean; tooSmall: boolean };

function Editor({ lang, spec, kind, prefix }: { lang: Lang; spec: Spec; kind: Kind; prefix: string }) {
  const [src, setSrc] = useState<HTMLCanvasElement | null>(null);
  // white-background cutout, tagged with the exact source canvas it was made from (stale results are ignored)
  const [bgPair, setBgPair] = useState<{ for: HTMLCanvasElement; canvas: HTMLCanvasElement } | null>(null);
  // crop rect is tied to the aspect it was made for; a new aspect (custom size) falls back to the default crop
  const [crop, setCrop] = useState<{ r: Rect; a: number } | null>(null);
  const [whiteBg, setWhiteBg] = useState(false);
  const [bg, setBg] = useState<{ status: "idle" | "loading" | "running" | "error"; pct: number; msg?: string }>({ status: "idle", pct: 0 });
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [clean, setClean] = useState(kind === "signature");
  const [strength, setStrength] = useState(55);
  const [inkBlack, setInkBlack] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [drawPad, setDrawPad] = useState(false);
  const [encoding, setEncoding] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const bn = lang === "bn";
  const steps = bn ? [kind === "photo" ? "ছবি বাছুন" : "সই দিন", "ঠিক করুন", "ডাউনলোড"] : [kind === "photo" ? "Choose photo" : "Add signature", "Adjust", "Download"];
  const aspect = spec.width / spec.height;
  const job = useRef(0);
  // memoised: a fresh object every render would re-trigger the encode effect forever
  const rect = useMemo(
    () => (src ? (crop && crop.a === aspect ? crop.r : defaultRect(src.width, src.height, aspect, kind === "photo")) : null),
    [src, crop, aspect, kind],
  );
  const setRect = (r: Rect) => setCrop({ r, a: aspect });
  const bgSrc = bgPair && bgPair.for === src ? bgPair.canvas : null;
  const bgBusy = bg.status === "loading" || bg.status === "running";

  async function onFiles(files: File[]) {
    setErr("");
    try {
      setBusy(true);
      const c = await loadImageFile(files[0]);
      setDownloaded(false);
      setBgPair(null);
      setWhiteBg(false);
      setBg({ status: "idle", pct: 0 });
      setSrc(c);
      setCrop(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function toggleWhite(on: boolean) {
    setWhiteBg(on);
    if (!on || bgSrc || !src) return;
    const forSrc = src;
    setBg({ status: "loading", pct: 0 });
    try {
      const { whiteBackground } = await import("@/lib/bg");
      const out = await whiteBackground(forSrc, (pct, phase) => setBg({ status: phase === "run" ? "running" : "loading", pct }));
      setBgPair({ for: forSrc, canvas: out });
      setBg({ status: "idle", pct: 100 });
      toast(bn ? "✓ ব্যাকগ্রাউন্ড সাদা হয়েছে — ফলাফল দেখে ডাউনলোড করুন" : "✓ Background is white — check the result and download", { vibrate: true });
    } catch (e) {
      setWhiteBg(false);
      setBg({ status: "error", pct: 0, msg: e instanceof Error ? e.message : String(e) });
    }
  }

  function rotate() {
    if (!src || bgBusy) return;
    const r = rotate90(src);
    setSrc(r);
    setBgPair(bgSrc ? { for: r, canvas: rotate90(bgSrc) } : null);
    setCrop(null);
  }

  // render + compress (debounced)
  useEffect(() => {
    if (!src || !rect) return;
    const id = ++job.current;
    const timer = setTimeout(async () => {
      setEncoding(true);
      try {
        const base = whiteBg && bgSrc ? bgSrc : src;
        let out: HTMLCanvasElement;
        if (kind === "signature" && clean) {
          // clean at up to 2x for smoother ink edges, then downscale (capped to stay under phone canvas limits)
          const k = Math.max(1, Math.min(2, Math.sqrt(12e6 / (spec.width * spec.height))));
          const big = renderCrop(base, rect, spec.width * k, spec.height * k);
          adjust(big, brightness, contrast);
          cleanPaper(big, strength, inkBlack);
          out = renderCrop(big, { x: 0, y: 0, w: big.width, h: big.height }, spec.width, spec.height);
        } else {
          out = renderCrop(base, rect, spec.width, spec.height);
          adjust(out, brightness, contrast);
        }
        const enc = spec.maxKB
          ? await encodeUnder(out, { maxKB: spec.maxKB, minKB: spec.minKB })
          : { ...(await encodeUnder(out, { maxKB: 100000 })), fits: true, tooSmall: false };
        // mm-based specs: write the DPI so the file prints at the stated millimetres
        if (spec.mm) enc.blob = await setJpegDpi(enc.blob, spec.mm.dpi);
        if (id !== job.current) return;
        setResult((old) => {
          if (old) URL.revokeObjectURL(old.url);
          return { url: URL.createObjectURL(enc.blob), blob: enc.blob, bytes: enc.blob.size, quality: enc.quality, fits: enc.fits, tooSmall: enc.tooSmall };
        });
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        if (id === job.current) setEncoding(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [src, bgSrc, whiteBg, rect, brightness, contrast, clean, strength, inkBlack, spec.width, spec.height, spec.maxKB, spec.minKB, spec.mm, kind]);

  const filename = useMemo(() => `${prefix}-${kind}-${spec.width}x${spec.height}.jpg`, [prefix, kind, spec.width, spec.height]);

  if (!src || !rect) {
    if (drawPad)
      return (
        <div>
          <StepIndicator lang={lang} steps={steps} current={0} className="mb-3" />
          <SpecLine lang={lang} spec={spec} kind={kind} />
          <SignaturePad
            lang={lang}
            onCancel={() => setDrawPad(false)}
            onDone={(c) => {
              setDrawPad(false);
              setSrc(c);
              setCrop(null);
            }}
          />
        </div>
      );
    return (
      <div>
        <StepIndicator lang={lang} steps={steps} current={0} className="mb-3" />
        <SpecLine lang={lang} spec={spec} kind={kind} />
        <FilePick
          lang={lang}
          accept="image/*"
          camera={kind === "photo" ? "user" : "environment"}
          onFiles={onFiles}
          label={ui.choosePhoto[lang]}
          sub={kind === "signature" ? (lang === "bn" ? "সাদা কাগজে কালো কালিতে স্বাক্ষর করে ছবি তুলুন" : "Sign on white paper in black ink, then take a photo") : undefined}
        />
        {kind === "signature" && (
          <button type="button" onClick={() => setDrawPad(true)} className="mt-3 w-full rounded-xl bg-white py-3 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
            ✍️ {lang === "bn" ? "কাগজ নেই? স্ক্রিনে সই করুন" : "No paper? Sign on screen"}
          </button>
        )}
        <BusyBar text={busy && (bn ? "ছবি খোলা হচ্ছে… একটু অপেক্ষা করুন" : "Opening the image… one moment")} />
        <ErrorBox lang={lang} msg={err} hint={bn ? "JPG বা PNG ছবি দিন। iPhone-এর HEIC ছবি হলে আগে JPG হিসেবে সেভ করে নিন।" : "Use a JPG or PNG. For an iPhone HEIC photo, save it as JPG first."} />
      </div>
    );
  }

  return (
    <div className="kg-in grid gap-5 md:grid-cols-2">
      <div>
        <StepIndicator
          lang={lang}
          steps={steps}
          current={downloaded ? 3 : 1}
          className="mb-3"
          onNext={() => resultRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}
        />
        <SpecLine lang={lang} spec={spec} kind={kind} />
        <div className="relative">
          <Cropper
            src={whiteBg && bgSrc ? bgSrc : src}
            aspect={aspect}
            guide={kind === "photo" ? (aspect > 1.6 ? "none" : "face") : "signature"}
            rect={rect}
            onChange={setRect}
            zoomLabel={ui.zoom[lang]}
            hint={ui.dragToMove[lang]}
          />
          {bgBusy && (
            <p className="kg-in pointer-events-none absolute inset-x-0 top-2 z-10 mx-auto flex w-fit max-w-[92%] items-center gap-2 rounded-full bg-slate-900/85 px-3 py-1.5 text-xs font-medium text-white shadow">
              <Spinner className="h-3.5 w-3.5" />
              {bg.status === "running" ? (bn ? "AI এই ছবির ব্যাকগ্রাউন্ড সাদা করছে…" : "AI is whitening this photo's background…") : bn ? "AI মডেল নামছে…" : "AI model downloading…"}
            </p>
          )}
        </div>
        <div className="mx-auto mt-3 flex max-w-[360px] flex-wrap gap-2">
          <button type="button" onClick={rotate} disabled={bgBusy} className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 hover:bg-slate-100 disabled:opacity-50">
            ↻ {ui.rotate[lang]}
          </button>
          <button
            type="button"
            onClick={() => {
              job.current++; // drop any encode still in flight
              setEncoding(false);
              setDownloaded(false);
              setSrc(null);
              setBgPair(null);
              setWhiteBg(false);
              setResult((old) => {
                if (old) URL.revokeObjectURL(old.url);
                return null;
              });
            }}
            className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 hover:bg-slate-100"
          >
            ✕ {ui.startOver[lang]}
          </button>
        </div>

        <div className="mx-auto mt-4 max-w-[360px] space-y-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
          {kind === "photo" && (
            <div>
              <label className="flex min-h-10 items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={whiteBg} onChange={(e) => toggleWhite(e.target.checked)} className="h-5 w-5 accent-emerald-600" disabled={bg.status === "loading" || bg.status === "running"} />
                {ui.whiteBg[lang]}
                {spec.bg && spec.bg !== "any" && <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-800">{lang === "bn" ? "প্রয়োজন" : "required"}</span>}
              </label>
              <p className="mt-1 text-xs text-slate-500">{ui.whiteBgHint[lang]}</p>
              {bg.status === "loading" && (
                <ProgressBar
                  className="mt-2"
                  value={bg.pct > 0 ? bg.pct : null}
                  label={bg.pct > 0 ? `${bn ? "AI মডেল নামানো হচ্ছে…" : "Downloading the AI model…"} ${n(Math.round(bg.pct), lang)}%` : bn ? "AI প্রস্তুত হচ্ছে…" : "Getting the AI ready…"}
                  hint={bn ? "শুধু প্রথমবার নামে। ততক্ষণ পাতা খোলা রাখুন; শেষ হলে ছবি নিজে থেকেই বদলে যাবে।" : "Only the first time. Keep this page open; the photo updates by itself when it is done."}
                />
              )}
              {bg.status === "running" && (
                <ProgressBar
                  className="mt-2"
                  label={bn ? "AI ব্যাকগ্রাউন্ড সাদা করছে…" : "AI is making the background white…"}
                  hint={bn ? "কয়েক সেকেন্ড লাগবে। শেষ হলে উপরের ছবি ও নিচের ফলাফল বদলে যাবে।" : "A few seconds. The photo above and the result below will update when it is done."}
                />
              )}
              {bg.status === "error" && (
                <ErrorBox
                  lang={lang}
                  msg={bg.msg}
                  className="mt-2"
                  hint={bn ? "ইন্টারনেট সংযোগ দেখে আবার টিক দিন। প্রথমবার AI ফাইল নামাতে নেট লাগে।" : "Check your internet and tick the box again. The first use needs to download the AI files."}
                />
              )}
            </div>
          )}
          {kind === "signature" && (
            <div>
              <label className="flex min-h-10 items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} className="h-5 w-5 accent-emerald-600" />
                {ui.cleanPaper[lang]}
              </label>
              {clean && (
                <>
                  <Slider label={ui.strength[lang]} value={strength} min={0} max={100} onChange={setStrength} />
                  <label className="mt-1 flex min-h-10 items-center gap-2 text-sm">
                    <input type="checkbox" checked={inkBlack} onChange={(e) => setInkBlack(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                    {ui.inkBlack[lang]}
                  </label>
                </>
              )}
            </div>
          )}
          <Slider label={ui.brightness[lang]} value={brightness} min={-60} max={60} onChange={setBrightness} />
          <Slider label={ui.contrast[lang]} value={contrast} min={-60} max={60} onChange={setContrast} />
        </div>
      </div>

      <div ref={resultRef} className="scroll-mt-20 md:sticky md:top-4 md:self-start">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
          {ui.result[lang]}
          {result && (encoding || bgBusy) && (
            <span className="kg-in inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
              <Spinner className="h-3 w-3" />
              {bgBusy ? (bn ? "AI শেষ হলে বদলাবে" : "updates when AI is done") : bn ? "আপডেট হচ্ছে…" : "updating…"}
            </span>
          )}
        </h3>
        <div className="flex min-h-40 items-center justify-center rounded-xl bg-[repeating-conic-gradient(#e2e8f0_0_25%,#fff_0_50%)] bg-[length:16px_16px] p-3 ring-1 ring-slate-200">
          {result ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result.url} alt={ui.result[lang]} width={spec.width} height={spec.height} className="h-auto max-w-full shadow" style={{ width: Math.min(spec.width, 320) }} />
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-sm text-slate-600">
              <Spinner className="h-4 w-4 text-emerald-600" />
              {bn ? "ফাইল তৈরি হচ্ছে…" : "Making your file…"}
            </span>
          )}
        </div>
        {result && (
          <Reveal scroll={false} glow={false}>
            <ul className="mt-3 space-y-1 text-sm">
              <Check ok lang={lang} text={`${n(spec.width, lang)} × ${n(spec.height, lang)} ${ui.px[lang]}`} />
              <Check
                ok={result.fits}
                lang={lang}
                text={`${n(formatKB(result.bytes), lang)} KB${spec.maxKB ? ` (≤ ${n(spec.maxKB, lang)} KB)` : ""} · JPG · ${ui.quality[lang]} ${n(Math.round(result.quality * 100), lang)}%`}
              />
              {result.tooSmall && <Check ok={false} lang={lang} text={`${ui.minSize[lang]}: ${n(spec.minKB ?? 0, lang)} KB`} />}
              {kind === "photo" && rect.w < spec.width * 0.9 && (
                <Check ok={false} lang={lang} text={lang === "bn" ? "ছবির রেজোলিউশন কম — ঝাপসা দেখাতে পারে। জুম কমান বা ভালো ছবি দিন।" : "Low resolution — may look blurry. Zoom out or use a sharper photo."} />
              )}
            </ul>
            <button
              type="button"
              onClick={() => {
                downloadBlob(result.blob, filename);
                setDownloaded(true);
              }}
              className="mt-4 w-full rounded-xl bg-emerald-600 px-5 py-4 text-lg font-bold text-white shadow hover:bg-emerald-700"
            >
              ⬇ {ui.download[lang]} ({n(formatKB(result.bytes), lang)} KB)
            </button>
            {result.fits && <p className="mt-2 text-center text-sm font-medium text-emerald-700">✓ {ui.ready[lang]}</p>}
          </Reveal>
        )}
        <ErrorBox lang={lang} msg={err} hint={bn ? "‘নতুন ছবি’ চেপে আবার চেষ্টা করুন, বা অন্য ছবি দিন।" : "Press New photo and try again, or use another photo."} />
      </div>
    </div>
  );
}

function Check({ ok, text }: { ok: boolean; text: string; lang: Lang }) {
  return (
    <li className={`flex items-center gap-2 ${ok ? "text-emerald-700" : "text-red-700"}`}>
      <span aria-hidden>{ok ? "✅" : "⚠️"}</span>
      <span>{text}</span>
    </li>
  );
}

export function Slider({ label, value, min, max, onChange, step = 1 }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-24 shrink-0 text-slate-600">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-emerald-600" />
    </label>
  );
}

function SpecLine({ lang, spec, kind }: { lang: Lang; spec: Spec; kind: Kind }) {
  return (
    <p className="mb-3 flex flex-wrap items-center gap-1.5 text-sm">
      <span className="font-semibold">{kind === "photo" ? ui.photo[lang] : ui.signature[lang]}:</span>
      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800">
        {n(spec.width, lang)}×{n(spec.height, lang)} px
      </span>
      {spec.maxKB && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800">≤ {n(spec.maxKB, lang)} KB</span>}
      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-slate-700">JPG</span>
      {spec.bg && spec.bg !== "any" && (
        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-800">{lang === "bn" ? "সাদা ব্যাকগ্রাউন্ড" : "white background"}</span>
      )}
    </p>
  );
}
