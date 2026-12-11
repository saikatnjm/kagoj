import type { MetadataRoute } from "next";
import { allSlugs } from "@/data/routes";
import { PRESETS } from "@/data/presets";
import { absUrl } from "@/lib/site";

export const dynamic = "force-static";

const SEASONAL = new Set(["admission-calendar", "admission-eligibility-checker"]);

const BUILD_DATE = "2026-12-11";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", ...allSlugs()];
  return pages.flatMap((slug) => {
    const preset = PRESETS.find((p) => p.slug === slug);
    const lastModified = preset ? preset.sources.map((s) => s.checkedOn).sort().at(-1) : BUILD_DATE;
    const priority = slug === "" ? 1 : SEASONAL.has(slug) || preset?.popular ? 0.9 : preset ? 0.8 : 0.7;
    return (["bn", "en"] as const).map((lang) => ({
      url: absUrl(lang, slug),
      lastModified,
      changeFrequency: (SEASONAL.has(slug) ? "daily" : "weekly") as "daily" | "weekly",
      priority: lang === "bn" ? priority : Math.max(0.5, priority - 0.1),
      alternates: { languages: { bn: absUrl("bn", slug), en: absUrl("en", slug) } },
    }));
  });
}
