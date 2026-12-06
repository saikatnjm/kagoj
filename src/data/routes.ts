import { PRESETS } from "./presets";
import { TOOLS } from "./tools";

export const STATIC_PAGES = ["about"] as const;

/** Every slug that gets a page in both languages. */
export function allSlugs(): string[] {
  return [...PRESETS.map((p) => p.slug), ...TOOLS.map((t) => t.slug), ...STATIC_PAGES];
}
