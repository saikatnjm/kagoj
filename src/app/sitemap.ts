import type { MetadataRoute } from "next";
import { allSlugs } from "@/data/routes";
import { PRESETS } from "@/data/presets";
import { absUrl } from "@/lib/site";

export const dynamic = "force-static";

const BUILD_DATE = "2026-12-07";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", ...allSlugs()];
  return pages.flatMap((slug) => {
    const preset = PRESETS.find((p) => p.slug === slug);
    const lastModified = preset ? preset.sources.map((s) => s.checkedOn).sort().at(-1) : BUILD_DATE;
    const priority = slug === "" ? 1 : preset?.popular ? 0.9 : preset ? 0.8 : 0.7;
    return (["bn", "en"] as const).map((lang) => ({
      url: absUrl(lang, slug),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: lang === "bn" ? priority : Math.max(0.5, priority - 0.1),
      alternates: { languages: { bn: absUrl("bn", slug), en: absUrl("en", slug) } },
    }));
  });
}
