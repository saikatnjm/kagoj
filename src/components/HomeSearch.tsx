"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Lang } from "@/lib/site";
import { ui, toEnDigits } from "@/lib/i18n";

export type SearchItem = { href: string; icon: string; name: string; hay: string };

export default function HomeSearch({ lang, items }: { lang: Lang; items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const s = toEnDigits(q.trim().toLowerCase());
    if (!s) return [];
    const words = s.split(/\s+/);
    return items.filter((i) => words.every((w) => i.hay.includes(w))).slice(0, 8);
  }, [q, items]);
  return (
    <div className="relative mx-auto mt-6 max-w-xl">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={ui.searchPlaceholder[lang]}
        className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-4 text-base shadow-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        aria-label={ui.searchPlaceholder[lang]}
      />
      {q && (
        <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl">
          {hits.length ? (
            hits.map((h) => (
              <li key={h.href}>
                <Link href={h.href} className="flex items-center gap-3 px-4 py-3 hover:bg-emerald-50">
                  <span className="text-xl">{h.icon}</span>
                  <span>{h.name}</span>
                </Link>
              </li>
            ))
          ) : (
            <li className="px-4 py-3 text-slate-500">{ui.noResults[lang]}</li>
          )}
        </ul>
      )}
    </div>
  );
}
