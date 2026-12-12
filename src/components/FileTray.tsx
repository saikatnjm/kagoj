"use client";
import { useEffect, useRef, useState } from "react";
import { zipSync } from "fflate";
import type { Lang } from "@/lib/site";
import { n } from "@/lib/i18n";
import { downloadBlob, FILE_EVENT, formatKB } from "@/lib/image";
import { BusyButton } from "./ui/feedback";
import { toast } from "./ui/toast";

type F = { name: string; blob: Blob; v: number };
let version = 0;

/**
 * "My files" tray for kit pages: every file a tool on the page saves is collected here (same name =
 * replaced), so the applicant can download everything as one ZIP at the end. Lives only in memory.
 */
export default function FileTray({ lang, zipName }: { lang: Lang; zipName: string }) {
  const bn = lang === "bn";
  const [files, setFiles] = useState<F[]>([]);
  const [open, setOpen] = useState(false);
  const [zipping, setZipping] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const shown = files.length > 0;

  useEffect(() => {
    const on = (e: Event) => {
      const { blob, filename } = (e as CustomEvent<{ blob: Blob; filename: string }>).detail;
      setFiles((fs) => [...fs.filter((f) => f.name !== filename), { name: filename, blob, v: ++version }]);
    };
    window.addEventListener(FILE_EVENT, on);
    return () => window.removeEventListener(FILE_EVENT, on);
  }, []);

  // tell the toast and the install card that this page has a tray, and how tall it is right now,
  // so nothing that slides up from the bottom ever covers it
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-kagoj-tray", "");
    return () => html.removeAttribute("data-kagoj-tray");
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!shown || !el) return;
    const set = () => html.style.setProperty("--kagoj-tray-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      html.style.removeProperty("--kagoj-tray-h");
    };
  }, [shown]);

  if (!shown) return null;
  const total = files.reduce((a, f) => a + f.blob.size, 0);

  async function zipAll() {
    setZipping(true);
    try {
      await new Promise((r) => setTimeout(r, 30)); // let the spinner paint before the ZIP is built
      const z: Record<string, Uint8Array> = {};
      for (const f of files) z[f.name] = new Uint8Array(await f.blob.arrayBuffer());
      downloadBlob(new Blob([zipSync(z, { level: 0 }) as BlobPart], { type: "application/zip" }), `${zipName}.zip`);
      toast(bn ? `✓ ZIP তৈরি — ${n(files.length, lang)}টি ফাইল ডাউনলোড হচ্ছে` : `✓ ZIP ready — downloading ${files.length} file${files.length > 1 ? "s" : ""}`, { vibrate: true });
    } finally {
      setZipping(false);
    }
  }

  return (
    <div ref={root} style={{ bottom: "var(--kg-nav-h)" }} className="no-print kg-up fixed inset-x-0 z-40 border-t border-emerald-200 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur">
      <div className="mx-auto max-w-5xl xl:max-w-6xl 2xl:max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5">
        {open && (
          <ul className="kg-in mb-2 max-h-48 space-y-1 overflow-auto text-sm">
            {files.map((f) => (
              <li key={`${f.name}:${f.v}`} className="kg-in flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5">
                <span className="truncate">📄 {f.name}</span>
                <span className="flex shrink-0 items-center gap-2 text-slate-500">
                  {n(formatKB(f.blob.size), lang)} KB
                  <button type="button" aria-label={bn ? "সরান" : "Remove"} onClick={() => setFiles((fs) => fs.filter((x) => x.name !== f.name))} className="text-red-600">
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center gap-2">
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-slate-700">
            🗂️ {bn ? "আমার ফাইল" : "My files"}:{" "}
            {/* re-mounted on every new/replaced file, so the count bumps */}
            <span key={files[files.length - 1].v} className="kg-bump rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
              {n(files.length, lang)}
            </span>{" "}
            {bn ? "টি" : files.length > 1 ? "files" : "file"} · {n(formatKB(total), lang)} KB {open ? "▾" : "▴"}
          </button>
          <BusyButton lang={lang} busy={zipping} busyLabel={bn ? "ZIP হচ্ছে…" : "Zipping…"} onClick={zipAll} className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
            ⬇ {bn ? "সব একসাথে (ZIP)" : "All as ZIP"}
          </BusyButton>
        </div>
      </div>
    </div>
  );
}
