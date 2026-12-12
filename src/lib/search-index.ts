import { BASE_PATH, type Lang } from "@/lib/site";
import { toEnDigits } from "@/lib/i18n";
import type { SearchItem } from "@/data/search";

const cache: Partial<Record<Lang, Promise<SearchItem[]>>> = {};

/** The search index (~every page) is fetched once per language, on first use only. */
export function loadIndex(lang: Lang) {
  cache[lang] ??= fetch(`${BASE_PATH}/search-${lang}.json`)
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      delete cache[lang];
      return [];
    });
  return cache[lang]!;
}

/** Every word must appear (Bangla digits are matched as ASCII). */
export function searchItems(items: SearchItem[], q: string, limit: number) {
  const s = toEnDigits(q.trim().toLowerCase());
  if (!s) return [];
  const words = s.split(/\s+/);
  return items.filter((i) => words.every((w) => i.hay.includes(w))).slice(0, limit);
}
