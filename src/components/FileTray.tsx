"use client";
import { useEffect, useState } from "react";
import { zipSync } from "fflate";
import type { Lang } from "@/lib/site";
import { n } from "@/lib/i18n";
import { downloadBlob, FILE_EVENT, formatKB } from "@/lib/image";

type F = { name: string; blob: Blob };

/**
 * "My files" tray for kit pages: every file a tool on the page saves is collected here (same name =
 * replaced), so the applicant can download everything as one ZIP at the end. Lives only in memory.
 */
export default function FileTray({ lang, zipName }: { lang: Lang; zipName: string }) {
  const bn = lang === "bn";
  const [files, setFiles] = useState<F[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = (e: Event) => {
      const { blob, filename } = (e as CustomEvent<{ blob: Blob; filename: string }>).detail;
      setFiles((fs) => [...fs.filter((f) => f.name !== filename), { name: filename, blob }]);
    };
    window.addEventListener(FILE_EVENT, on);
    return () => window.removeEventListener(FILE_EVENT, on);
  }, []);

  if (!files.length) return null;
  const total = files.reduce((a, f) => a + f.blob.size, 0);

  async function zipAll() {
    const z: Record<string, Uint8Array> = {};
    for (const f of files) z[f.name] = new Uint8Array(await f.blob.arrayBuffer());
    downloadBlob(new Blob([zipSync(z, { level: 0 }) as BlobPart], { type: "application/zip" }), `${zipName}.zip`);
  }

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-emerald-200 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur">
      <div className="mx-auto max-w-5xl px-4 py-2.5">
        {open && (
          <ul className="mb-2 max-h-48 space-y-1 overflow-auto text-sm">
            {files.map((f) => (
              <li key={f.name} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5">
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
          <button type="button" onClick={() => setOpen((o) => !o)} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-slate-700">
            🗂️ {bn ? "আমার ফাইল" : "My files"}: {n(files.length, lang)} {bn ? "টি" : files.length > 1 ? "files" : "file"} · {n(formatKB(total), lang)} KB {open ? "▾" : "▴"}
          </button>
          <button type="button" onClick={zipAll} className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
            ⬇ {bn ? "সব একসাথে (ZIP)" : "All as ZIP"}
          </button>
        </div>
      </div>
    </div>
  );
}
