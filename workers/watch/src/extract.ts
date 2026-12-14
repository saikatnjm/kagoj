// Pulls notice-like items out of an official page (HTML or a JSON notice feed). Pure: no Worker APIs,
// so tests and the site's type-check can import it without Cloudflare types.
// strong words only: menus ("তালিকা", "আবেদন", "admission") would otherwise flood the list
const KEYWORDS = /বিজ্ঞপ্তি|নোটিশ|নোটিস|ফলাফল|রেজাল্ট|নিয়োগ|সার্কুলার|প্রবেশপত্র|ভর্তি পরীক্ষা|মেধা ?তালিকা|অপেক্ষমাণ|result|notice|circular|admit card|recruitment|merit list|vacanc/i;
const SKIP = /^(home|হোম|login|লগইন|contact|যোগাযোগ|about|faq|sitemap|english|বাংলা|more|আরও|details|বিস্তারিত|read more|click here|download|ডাউনলোড|view|দেখুন|vice chancellor)$/i;
export const MAX_ITEMS = 40;
const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/\s+/g, " ")
    .trim();

/** Notice-like links (and dated <option>s, e.g. result exam/year lists) in page order. */
export function extractItems(html: string, base: string): { t: string; u: string }[] {
  const out: { t: string; u: string }[] = [];
  const seen = new Set<string>();
  const add = (t: string, u: string) => {
    const key = `${t}|${u}`;
    if (seen.has(key) || out.length >= MAX_ITEMS) return;
    seen.add(key);
    out.push({ t: t.slice(0, 220), u });
  };
  // JSON notice feeds (single-page admission portals, e.g. KU): any object with a title is a notice
  const raw = html.trimStart();
  if (raw.startsWith("{") || raw.startsWith("[")) {
    const walk = (v: unknown, depth: number): void => {
      if (depth > 6 || out.length >= MAX_ITEMS || !v || typeof v !== "object") return;
      if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
      const o = v as Record<string, unknown>;
      const t = [o.title_bn, o.title].find((x) => typeof x === "string" && x.trim().length >= 4) as string | undefined;
      if (t) {
        const date = typeof o.published_on === "string" ? ` (${o.published_on})` : "";
        const href = [o.document_url, o.url, o.link, o.file].find((x) => typeof x === "string" && x) as string | undefined;
        let u = base;
        try {
          if (href) u = new URL(href, base).href;
        } catch {
          /* keep base */
        }
        return add(decode(t) + date, u);
      }
      for (const x of Object.values(o)) walk(x, depth + 1);
    };
    try {
      walk(JSON.parse(raw), 0);
    } catch {
      /* not JSON after all */
    }
    return out;
  }
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  // national portal (gov.bd V2) notice tables: <td data-column="title">…</td> … <a href="…pdf">
  for (const row of body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const r = row[1].replace(/<!--[\s\S]*?-->/g, " ");
    const title = r.match(/data-column="title"[^>]*>([\s\S]*?)<\/td>/i);
    if (!title) continue;
    const t = decode(title[1]);
    const date = r.match(/data-column="publish_date"[^>]*>([\s\S]*?)<\/td>/i);
    const link = r.match(/href\s*=\s*["']([^"'#]+)["']/i);
    let u = base;
    try {
      if (link) u = new URL(link[1], base).href;
    } catch {
      /* keep base */
    }
    if (t.length >= 4) add(date ? `${t} (${decode(date[1])})` : t, u);
  }
  if (out.length) return out;
  const re = /<a\b[^>]*?href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (let m; (m = re.exec(body)); ) {
    const text = decode(m[2]);
    const href = m[1].trim();
    if (text.length < 6 || text.length > 300 || SKIP.test(text) || /^(javascript|mailto|tel):/i.test(href)) continue;
    const hrefHint = /\.pdf(\?|$)|\/notices?\/|circular|\/results?\b|recruit|admit/i.test(href);
    if (!KEYWORDS.test(text) && !hrefHint) continue;
    let u: string;
    try {
      u = new URL(href, base).href;
    } catch {
      continue;
    }
    add(text, u);
  }
  // exam/year pickers (education board results): a new year appearing = new results published
  for (const m of body.matchAll(/<option\b[^>]*>([^<]{2,80})<\/option>/gi)) {
    const t = decode(m[1]);
    if (/20\d\d/.test(t)) add(t, base);
  }
  return out;
}
