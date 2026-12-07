"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BASE_PATH, type Lang } from "@/lib/site";
import { ui, toEnDigits } from "@/lib/i18n";
import type { SearchItem } from "@/data/search";

const cache: Partial<Record<Lang, Promise<SearchItem[]>>> = {};
function loadIndex(lang: Lang) {
  cache[lang] ??= fetch(`${BASE_PATH}/search-${lang}.json`)
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      delete cache[lang];
      return [];
    });
  return cache[lang]!;
}

/** Search box; its index (~all pages) downloads only when the box is focused or typed into. */
export default function HomeSearch({ lang }: { lang: Lang }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const warm = () => {
    if (!items) loadIndex(lang).then(setItems);
  };
  const hits = useMemo(() => {
    const s = toEnDigits(q.trim().toLowerCase());
    if (!s || !items) return [];
    const words = s.split(/\s+/);
    return items.filter((i) => words.every((w) => i.hay.includes(w))).slice(0, 8);
  }, [q, items]);
  return (
    <div className="relative mx-auto mt-6 max-w-xl">
      <input
        type="search"
        value={q}
        onFocus={warm}
        onChange={(e) => (setQ(e.target.value), warm())}
        placeholder={ui.searchPlaceholder[lang]}
        className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-4 text-base shadow-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        aria-label={ui.searchPlaceholder[lang]}
      />
      {q && (
        <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl">
          {!items ? (
            <li className="px-4 py-3 text-slate-500">{ui.processing[lang]}</li>
          ) : hits.length ? (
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
