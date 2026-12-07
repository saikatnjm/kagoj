"use client";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/site";
import { n, ui } from "@/lib/i18n";

/**
 * Shared feedback primitives: whenever something works in the background the user sees where,
 * what, and what to do next. Animations live in globals.css (kg-*): transform/opacity only,
 * 150–250 ms, and they fall back to a calm pulse under prefers-reduced-motion.
 */

/** Small ring spinner; takes the text colour of its parent. */
export function Spinner({ className = "h-4 w-4", label }: { className?: string; label?: string }) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`kg-spin inline-block shrink-0 rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}

const bnDigits = "০১২৩৪৫৬৭৮৯";
/** Read "3/10", "৩/১০" or "42%" out of a progress text → 0..100, or null when there is no number. */
export function progressOf(text: string): number | null {
  const s = text.replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)));
  const f = s.match(/(\d+)\s*\/\s*(\d+)/);
  if (f && +f[2] > 0) return Math.max(0, Math.min(100, (+f[1] / +f[2]) * 100));
  const p = s.match(/(\d+)\s*%/);
  return p ? Math.max(0, Math.min(100, +p[1])) : null;
}

/**
 * Progress bar with a label. `value` 0..100 = determinate; null/undefined = indeterminate
 * (a segment sliding across). The label is announced politely to screen readers.
 */
export function ProgressBar({ value, label, hint, className = "" }: { value?: number | null; label?: ReactNode; hint?: ReactNode; className?: string }) {
  const det = typeof value === "number";
  const v = det ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div className={`kg-in ${className}`}>
      {label && (
        <p aria-live="polite" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
          <Spinner className="h-3.5 w-3.5 text-emerald-600" />
          <span className="min-w-0">{label}</span>
        </p>
      )}
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={det ? Math.round(v) : undefined} className="h-2 overflow-hidden rounded-full bg-slate-200">
        {det ? (
          <div className="h-full w-full rounded-full bg-emerald-500 transition-transform duration-200 ease-out" style={{ transform: `translateX(${v - 100}%)` }} />
        ) : (
          <div className="kg-indet h-full w-2/5 rounded-full bg-emerald-500" />
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/**
 * Drop-in for the tools' `busy` text: shows nothing when empty, otherwise a labelled bar that is
 * determinate when the text carries "X/Y" or "N%" (or `value` is given) and indeterminate if not.
 */
export function BusyBar({ text, value, hint, className = "mt-3" }: { text: string | false | null | undefined; value?: number | null; hint?: ReactNode; className?: string }) {
  if (!text) return null;
  return <ProgressBar className={className} label={text} value={value !== undefined ? value : progressOf(text)} hint={hint} />;
}

/** Grey placeholder block with a soft shimmer. Size it with className. */
export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return <div aria-hidden className={`kg-shimmer rounded-xl bg-slate-200/80 ${className}`} />;
}

/** Placeholder with the outline of a tool card, shown while a tool's code is loading. */
export function ToolSkeleton() {
  const en = usePathname()?.startsWith("/en");
  return (
    <div role="status" aria-busy="true" className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-9 w-24 rounded-full" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Skeleton className="h-13 w-full sm:w-48" />
          <Skeleton className="h-13 w-full sm:w-40" />
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-slate-600">
          <Spinner className="h-4 w-4 text-emerald-600" />
          {en ? "Loading the tool…" : "টুল লোড হচ্ছে…"}
        </p>
      </div>
      <Skeleton className="mt-4 h-3 w-2/3" />
    </div>
  );
}

type BusyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  /** shown next to the spinner while busy; pass "" for a spinner only (small buttons) */
  busyLabel?: ReactNode;
  lang?: Lang;
};

/**
 * Button with a busy state: spinner + "প্রসেস হচ্ছে…", not clickable, and the idle label keeps
 * its space (both labels share one grid cell), so nothing around it moves.
 */
export function BusyButton({ busy = false, busyLabel, lang = "bn", children, className = "", disabled, onClick, ...rest }: BusyButtonProps) {
  const label = busyLabel ?? ui.processing[lang];
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled && !busy}
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      onClick={busy ? undefined : onClick}
      className={`${className} ${busy ? "cursor-progress" : ""}`}
    >
      <span className="grid place-items-center">
        <span className={`[grid-area:1/1] ${busy ? "invisible" : ""}`}>{children}</span>
        {busy && (
          <span className="kg-in inline-flex items-center justify-center gap-2 [grid-area:1/1]">
            <Spinner className="h-[1em] w-[1em]" />
            {label}
          </span>
        )}
      </span>
    </button>
  );
}

/**
 * "ধাপ ২/৩" with the steps as a row: done ✓, current highlighted, and a line naming the next step.
 * `current` is 0-based; `current === steps.length` means everything is done. With `onNext` the
 * "next" hint becomes a button (e.g. to scroll down to the result on a phone).
 */
export function StepIndicator({ lang, steps, current, onNext, className = "" }: { lang: Lang; steps: string[]; current: number; onNext?: () => void; className?: string }) {
  const bn = lang === "bn";
  const total = steps.length;
  const done = current >= total;
  const cur = Math.min(current, total - 1);
  const next = steps[cur + 1];
  return (
    <nav aria-label={bn ? "ধাপ" : "Steps"} className={`rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200 ${className}`}>
      <ol className="flex items-center gap-1.5">
        {steps.map((s, i) => {
          const state = done || i < cur ? "done" : i === cur ? "now" : "todo";
          const dot = (
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-200 ${
                state === "done" ? "bg-emerald-100 text-emerald-700" : state === "now" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              {state === "done" ? "✓" : n(i + 1, lang)}
            </span>
          );
          const text = <span className={`truncate text-xs sm:text-sm ${state === "now" ? "font-bold text-slate-900" : state === "done" ? "text-emerald-700" : "text-slate-500"}`}>{s}</span>;
          return (
            <li key={s} aria-current={state === "now" ? "step" : undefined} className="flex min-w-0 flex-1 items-center gap-1.5 last:flex-none">
              <span className="flex min-w-0 items-center gap-1.5">
                {dot}
                {text}
              </span>
              {i < total - 1 && <span aria-hidden className={`h-0.5 min-w-2 flex-1 rounded ${i < cur || done ? "bg-emerald-400" : "bg-slate-200"}`} />}
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="mt-1.5 text-xs text-slate-600">
        {done ? (
          <span className="font-semibold text-emerald-700">✓ {bn ? "সব ধাপ শেষ" : "All steps done"}</span>
        ) : (
          <>
            <span className="font-semibold text-emerald-700">
              {bn ? "ধাপ" : "Step"} {n(cur + 1, lang)}/{n(total, lang)}: {steps[cur]}
            </span>
            {next &&
              (onNext ? (
                <>
                  {" · "}
                  <button type="button" onClick={onNext} className="rounded font-medium text-slate-700 underline decoration-slate-300 underline-offset-2">
                    {bn ? "এরপর" : "Next"}: {next} ↓
                  </button>
                </>
              ) : (
                <>
                  {" "}
                  · {bn ? "এরপর" : "Next"}: {next} →
                </>
              ))}
          </>
        )}
      </p>
    </nav>
  );
}

/** The one red error box: what went wrong + a short "what to do" hint. Renders nothing without a message. */
export function ErrorBox({ lang, msg, hint, className = "mt-3" }: { lang: Lang; msg?: string | null; hint?: ReactNode | false; className?: string }) {
  if (!msg) return null;
  const tip = hint === false ? null : (hint ?? (lang === "bn" ? "আবার চেষ্টা করুন। না হলে অন্য ফাইল দিন বা পাতাটি রিফ্রেশ করুন।" : "Try again. If it keeps failing, use another file or refresh the page."));
  return (
    <div role="alert" className={`kg-in flex gap-2.5 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200 ${className}`}>
      <span aria-hidden className="mt-0.5">
        ⚠️
      </span>
      <div className="min-w-0">
        <p className="font-semibold break-words">
          {ui.error[lang]}: <span className="font-normal">{msg}</span>
        </p>
        {tip && <p className="mt-1 text-xs text-red-700">👉 {tip}</p>}
      </div>
    </div>
  );
}

/**
 * Wrap a fresh result: it fades/slides in with a brief emerald ring, and is scrolled into view
 * when it landed off-screen (typical on phones). Give it a `key` to replay for a new result.
 */
export function Reveal({ children, className = "", scroll = true, glow = true }: { children: ReactNode; className?: string; scroll?: boolean; glow?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!scroll || !el) return;
    const t = setTimeout(() => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // enough of it already visible → leave the page where it is
      if (r.top < vh - Math.min(160, r.height) && r.bottom > 80) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
    }, 60);
    return () => clearTimeout(t);
  }, [scroll]);
  return (
    <div ref={ref} className={`kg-in scroll-mt-20 scroll-mb-28 ${glow ? "kg-glow" : ""} ${className}`}>
      {children}
    </div>
  );
}
