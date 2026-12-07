// Search index for the home page box. Served as static JSON (/search-bn.json, /search-en.json) and
// fetched only when someone focuses the search box, so it isn't embedded in every home-page load.
import { PRESETS, type Category } from "./presets";
import { TOOLS } from "./tools";
import { HUBS } from "./hubs";
import { GUIDES } from "./guides";
import { href, type Lang } from "@/lib/site";

export type SearchItem = { href: string; icon: string; name: string; hay: string };

const CAT_ICON: Record<Category, string> = { "govt-job": "🏛️", admission: "🎓", visa: "✈️", id: "🪪" };

export function searchItems(lang: Lang): SearchItem[] {
  const row = (slug: string, icon: string, name: { bn: string; en: string }, extra: string[]) => ({
    href: href(lang, slug),
    icon,
    name: name[lang],
    hay: [name.bn, name.en, slug, ...extra].join(" ").toLowerCase(),
  });
  return [
    { href: href(lang, "updates"), icon: "🔔", name: lang === "bn" ? "সার্কুলার ও ভর্তির আপডেট" : "Circulars & admission notices", hay: "updates আপডেট circular সার্কুলার result ফলাফল notice নোটিশ alert" },
    ...PRESETS.map((p) => row(p.slug, CAT_ICON[p.category], p.name, p.keywords)),
    ...TOOLS.map((t) => row(t.slug, t.icon, t.name, t.keywords)),
    ...HUBS.map((h) => row(h.slug, h.icon, h.name, h.keywords)),
    ...GUIDES.map((g) => row(g.slug, g.icon, g.name, g.keywords)),
  ];
}
