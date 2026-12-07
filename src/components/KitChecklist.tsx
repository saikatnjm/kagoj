"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";
import { n } from "@/lib/i18n";

export type CheckItem = { id: string; text: string; note?: string; href?: string; cta?: string };

/** Tick-off list of what to have ready; ticks are remembered on this device only. */
export default function KitChecklist({ lang, storeKey, items }: { lang: Lang; storeKey: string; items: CheckItem[] }) {
  const bn = lang === "bn";
  const [done, setDone] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`kit:${storeKey}`);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setDone(JSON.parse(raw));
    } catch {
      /* storage blocked */
    }
  }, [storeKey]);
  const toggle = (id: string) =>
    setDone((d) => {
      const next = { ...d, [id]: !d[id] };
      try {
        localStorage.setItem(`kit:${storeKey}`, JSON.stringify(next));
      } catch {
        /* storage blocked */
      }
      return next;
    });
  const count = items.filter((i) => done[i.id]).length;
  return (
    <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">✅ {bn ? "যা যা লাগবে" : "What you need"}</h2>
        <span className="text-sm text-slate-500">
          {n(count, lang)}/{n(items.length, lang)} {bn ? "প্রস্তুত" : "ready"}
        </span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${items.length ? (count / items.length) * 100 : 0}%` }} />
      </div>
      <ul className="space-y-1.5">
        {items.map((it) => (
          <li key={it.id} className="flex items-start gap-3 rounded-xl p-2 hover:bg-slate-50">
            <input id={`ck-${it.id}`} type="checkbox" checked={!!done[it.id]} onChange={() => toggle(it.id)} className="mt-1 h-5 w-5 shrink-0 accent-emerald-600" />
            <label htmlFor={`ck-${it.id}`} className={`min-w-0 flex-1 text-[15px] ${done[it.id] ? "text-slate-400 line-through" : "text-slate-800"}`}>
              {it.text}
              {it.note && <span className="block text-xs text-slate-500 no-underline">{it.note}</span>}
            </label>
            {it.href && (
              <a href={it.href} className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100">
                {it.cta ?? (bn ? "বানান ↓" : "Make ↓")}
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
