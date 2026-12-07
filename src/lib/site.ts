// Site-wide constants. Set NEXT_PUBLIC_SITE_URL at build time (no trailing slash),
// e.g. https://kagoj.app; production runs on Cloudflare Pages at https://kagoj.pages.dev
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://kagoj.pages.dev").replace(/\/$/, "");
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const SITE_NAME = { bn: "কাগজ", en: "Kagoj" } as const;
export const REPO_URL = "https://github.com/saikatnjm/kagoj";

// Optional monetisation. Leave empty to hide. Filled in later by the owner.
export const SPONSOR: { name: string; url: string; text: { bn: string; en: string } } | null = null;
/** Maker info: shown in the footer (coffee link) and printed in the browser console. */
export const AUTHOR = {
  name: "Saikat",
  /** portfolio site; falls back to GitHub until one is set */
  portfolio: "https://saikatroy.netlify.app/",
  github: "https://github.com/saikatnjm",
  coffee: "https://buymeacoffee.com/njmsaikat",
};
export const DONATE_URL = AUTHOR.coffee;

export type Lang = "bn" | "en";

/** Path inside the site for a slug in a language ("" = home). Always ends with "/". */
export function href(lang: Lang, slug = ""): string {
  const parts = [lang === "en" ? "en" : "", slug].filter(Boolean);
  return "/" + parts.join("/") + (parts.length ? "/" : "");
}

/** Absolute URL for sitemap / canonical / JSON-LD. */
export function absUrl(lang: Lang, slug = ""): string {
  return SITE_URL + href(lang, slug);
}

/** Prefix a public asset path with the basePath (for <img>, fetch, workers). */
export function asset(p: string): string {
  return BASE_PATH + p;
}

/** Google Search Console HTML-tag verification for https://kagoj.pages.dev (public by design). */
export const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || "276Sv_IONvRZdVlnNPs99A_nGS5O3Sn4w9RyAmufPQA";

/** The updates/alerts Worker (workers/watch), no trailing slash. */
export const WATCH_API = (process.env.NEXT_PUBLIC_WATCH_API || "https://kagoj-watch.saikathub95.workers.dev").replace(/\/$/, "");
