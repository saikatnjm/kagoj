"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { FILE_EVENT } from "@/lib/image";

const TOAST_EVENT = "kagoj:toast";
type ToastDetail = { text: string; vibrate?: boolean };

/** Short buzz on phones that support it (Android); silently nothing elsewhere. */
export function buzz(ms = 30) {
  try {
    if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    // browsers ignore (and log) vibration before the first tap, so don't even ask
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate(ms);
  } catch {
    /* not allowed without a user gesture */
  }
}

/** Flash a success message, e.g. toast("✓ ফাইল তৈরি — নিচে ডাউনলোড করুন", { vibrate: true }). */
export function toast(text: string, opts: { vibrate?: boolean } = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail: { text, ...opts } }));
}

/** Ready-made "result is ready" flash used by the tools. */
export function toastReady(lang: Lang, what?: string) {
  const bn = lang === "bn";
  toast(`✓ ${what ?? (bn ? "ফাইল তৈরি" : "File ready")} — ${bn ? "নিচে ডাউনলোড করুন" : "download it below"}`, { vibrate: true });
}

/**
 * Mounted once (RootLayout). Shows one toast at a time under the header; also confirms every
 * download (downloadBlob fires FILE_EVENT), so a tap on "Download" always gets an answer.
 */
export default function Toaster({ lang }: { lang: Lang }) {
  const [item, setItem] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let id = 0;
    const show = (text: string, vibrate?: boolean) => {
      if (timer.current) clearTimeout(timer.current);
      setItem({ id: ++id, text });
      if (vibrate) buzz();
      timer.current = setTimeout(() => setItem(null), 2800);
    };
    const onToast = (e: Event) => {
      const d = (e as CustomEvent<ToastDetail>).detail;
      if (d?.text) show(d.text, d.vibrate);
    };
    const onFile = (e: Event) => {
      const name = (e as CustomEvent<{ filename: string }>).detail?.filename ?? "";
      const tray = document.documentElement.hasAttribute("data-kagoj-tray");
      const bn = lang === "bn";
      show(`✓ ${bn ? "ডাউনলোড হচ্ছে" : "Downloading"}: ${name}${tray ? (bn ? " · ‘আমার ফাইল’-এ যোগ হয়েছে" : " · added to My files") : ""}`);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    window.addEventListener(FILE_EVENT, onFile);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      window.removeEventListener(FILE_EVENT, onFile);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [lang]);

  return (
    <div role="status" aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4">
      {item && (
        <div key={item.id} className="kg-toast max-w-md rounded-2xl bg-slate-900/95 px-4 py-2.5 text-center text-sm leading-snug font-medium [overflow-wrap:anywhere] text-white shadow-lg ring-1 ring-emerald-400/40">
          {item.text}
        </div>
      )}
    </div>
  );
}
