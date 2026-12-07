"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";
import { isStandalone, useInstallPrompt } from "./useInstallPrompt";

const KEY = "kagoj:install-card"; // value: the local date (YYYY-MM-DD) the card was last shown

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "ios" = show Add-to-Home-Screen steps; "prompt" = wait for beforeinstallprompt; null = don't show. */
function eligible(): "ios" | "prompt" | null {
  try {
    if (isStandalone()) return null;
    const ua = navigator.userAgent;
    // iPadOS reports itself as a Mac, but has a touch screen
    const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const touch = navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches;
    const narrow = Math.min(window.innerWidth, window.screen?.width || window.innerWidth) <= 820;
    const mobile = ios || /Android|Mobile|Opera Mini|IEMobile/i.test(ua) || (touch && narrow);
    if (!mobile) return null;
    if (localStorage.getItem(KEY) === today()) return null; // once per calendar day
    return ios ? "ios" : "prompt";
  } catch {
    return null; // storage blocked: without a way to remember, never nag
  }
}

/**
 * Small "install as an app" card for phone browsers where Kagoj isn't installed. Shown at most
 * once per calendar day, slides up above the "My files" tray, never blocks anything and goes away
 * with one tap. Android/Chromium uses the real install prompt; iOS gets two-step instructions.
 */
export default function InstallCard({ lang }: { lang: Lang }) {
  const bn = lang === "bn";
  const { canInstall, promptInstall } = useInstallPrompt();
  const [mode, setMode] = useState<"ios" | "prompt" | null>(null);
  const [state, setState] = useState<"open" | "closing" | "closed">("open");

  // let the page settle first; the card is never the first thing a visitor sees
  useEffect(() => {
    const t = setTimeout(() => setMode(eligible()), 3000);
    return () => clearTimeout(t);
  }, []);

  const visible = state !== "closed" && (mode === "ios" || (mode === "prompt" && canInstall));

  useEffect(() => {
    if (!visible) return;
    try {
      localStorage.setItem(KEY, today());
    } catch {
      /* storage blocked */
    }
  }, [visible]);

  if (!visible) return null;

  const close = () => {
    setState("closing");
    setTimeout(() => setState("closed"), 180);
  };

  return (
    <aside
      aria-label={bn ? "অ্যাপ ইনস্টল" : "Install app"}
      className={`no-print fixed inset-x-3 z-40 mx-auto max-w-md rounded-2xl bg-white p-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.18)] ring-1 ring-emerald-200 ${state === "closing" ? "kg-down" : "kg-up"}`}
      style={{ bottom: "calc(var(--kagoj-tray-h, 0px) + env(safe-area-inset-bottom, 0px) + 0.75rem)" }}
    >
      <div className="flex items-start gap-3">
        <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xl font-extrabold text-white">
          ক
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-snug font-bold text-slate-900">{bn ? "কাগজ অ্যাপের মতো ইনস্টল করুন" : "Install Kagoj like an app"}</p>
          <p className="mt-0.5 text-sm leading-snug text-slate-600">{bn ? "অফলাইনেও চলবে, এক ট্যাপে খুলবে। ফ্রি, কোনো স্টোর লাগবে না।" : "Works offline, opens in one tap. Free, no app store needed."}</p>
        </div>
        <button type="button" onClick={close} aria-label={bn ? "বন্ধ করুন" : "Close"} className="-mt-1 -mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100">
          ✕
        </button>
      </div>

      {mode === "ios" ? (
        <>
          <ol className="mt-3 space-y-1 rounded-xl bg-slate-50 p-2.5 text-sm text-slate-700">
            <li>
              {bn ? "১. নিচের/উপরের " : "1. Tap the "}
              <b>
                Share <span aria-hidden>⎋</span>
              </b>
              {bn ? " বাটনে চাপুন" : " button"}
            </li>
            <li>
              {bn ? "২. " : "2. Choose "}
              <b>“Add to Home Screen”</b>
              {bn ? " বাছুন" : ""}
            </li>
          </ol>
          <button type="button" onClick={close} className="mt-3 w-full rounded-xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-700">
            {bn ? "ঠিক আছে, পরে" : "OK, later"}
          </button>
        </>
      ) : (
        <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2">
          <button type="button" onClick={close} className="rounded-xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-700">
            {bn ? "পরে" : "Later"}
          </button>
          <button
            type="button"
            onClick={async () => {
              close();
              await promptInstall();
            }}
            className="rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            📲 {bn ? "ইনস্টল" : "Install"}
          </button>
        </div>
      )}
    </aside>
  );
}
