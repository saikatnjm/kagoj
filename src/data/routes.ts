import { PRESETS } from "./presets";
import { TOOLS } from "./tools";
import { HUBS } from "./hubs";
import { GUIDES } from "./guides";

export const STATIC_PAGES = ["about", "updates", "admission-calendar", "admission-eligibility-checker", "forms", "tools"] as const;

/** Every slug that gets a page in both languages. */
export function allSlugs(): string[] {
  return [...PRESETS.map((p) => p.slug), ...TOOLS.map((t) => t.slug), ...HUBS.map((h) => h.slug), ...GUIDES.map((g) => g.slug), ...STATIC_PAGES];
}
