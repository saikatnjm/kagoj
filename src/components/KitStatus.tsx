"use client";
import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/site";
import { toBnDigits } from "@/lib/i18n";

const subscribe = () => () => {};
const today = () => new Date().toISOString().slice(0, 10);

/** Live application-window badge computed from ISO dates on the visitor's device (no stale "open" text). */
export default function KitStatus({ lang, opens, closes }: { lang: Lang; opens?: string; closes?: string }) {
  const now = useSyncExternalStore(subscribe, today, () => "");
  if (!now || (!opens && !closes)) return null;
  const bn = lang === "bn";
  const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  let text: string;
  let cls: string;
  if (opens && now < opens) {
    const d = days(now, opens);
    text = bn ? `আবেদন শুরু হবে ${toBnDigits(d)} দিন পর` : `Applications open in ${d} day${d === 1 ? "" : "s"}`;
    cls = "bg-sky-100 text-sky-900 ring-sky-300";
  } else if (closes && now > closes) {
    text = bn ? "আবেদনের সময় শেষ" : "Applications closed";
    cls = "bg-slate-100 text-slate-700 ring-slate-300";
  } else {
    const d = closes ? days(now, closes) : null;
    text = bn
      ? `আবেদন চলছে${d !== null ? ` · শেষ হতে ${toBnDigits(d)} দিন বাকি` : ""}`
      : `Applications open${d !== null ? ` · ${d} day${d === 1 ? "" : "s"} left` : ""}`;
    cls = d !== null && d <= 3 ? "bg-rose-100 text-rose-900 ring-rose-300" : "bg-emerald-100 text-emerald-900 ring-emerald-300";
  }
  return <span className={`ml-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${cls}`}>{text}</span>;
}
