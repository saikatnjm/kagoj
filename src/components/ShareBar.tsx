"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";
import { ui } from "@/lib/i18n";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Word-of-mouth is the main growth channel: make sharing to WhatsApp/Facebook one tap. */
export default function ShareBar({ lang, title, url }: { lang: Lang; title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [install, setInstall] = useState<BIPEvent | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setCanShare(typeof navigator !== "undefined" && "share" in navigator), 0);
    const onBIP = (e: Event) => {
      e.preventDefault();
      setInstall(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBIP);
    return () => {
      clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onBIP);
    };
  }, []);

  const text = lang === "bn" ? `${title} — ফ্রি, ফোনেই, ছবি আপলোড ছাড়া:` : `${title} — free, on your phone, nothing uploaded:`;
  const enc = encodeURIComponent;
  const btn = "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium";
  return (
    <div className="no-print mt-6 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <span className="mr-1 text-sm text-slate-600">{lang === "bn" ? "বন্ধুদের জানান:" : "Tell a friend:"}</span>
      <a className={`${btn} bg-[#25D366] text-white`} href={`https://wa.me/?text=${enc(text + " " + url)}`} target="_blank" rel="noopener">
        WhatsApp
      </a>
      <a className={`${btn} bg-[#1877F2] text-white`} href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener">
        Facebook
      </a>
      <button
        type="button"
        className={`${btn} bg-white ring-1 ring-slate-300`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            /* ignore */
          }
        }}
      >
        🔗 {copied ? ui.copied[lang] : lang === "bn" ? "লিংক কপি" : "Copy link"}
      </button>
      {canShare && (
        <button type="button" className={`${btn} bg-white ring-1 ring-slate-300`} onClick={() => navigator.share({ title, text, url }).catch(() => {})}>
          📤 {lang === "bn" ? "শেয়ার" : "Share"}
        </button>
      )}
      {install && (
        <button
          type="button"
          className={`${btn} ml-auto bg-emerald-600 text-white`}
          onClick={async () => {
            await install.prompt();
            setInstall(null);
          }}
        >
          📲 {ui.install[lang]}
        </button>
      )}
    </div>
  );
}
