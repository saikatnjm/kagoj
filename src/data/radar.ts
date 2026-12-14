// Daily admission radar (scripts/admission-radar.mts, run by .github/workflows/admission-radar.yml).
// Watches official admission pages and reports NEW notice links in one GitHub issue, so a person can
// read the circular and update the kits. It never edits the site: facts still come only from the
// official circular, checked by hand. Pure functions here, so they can be unit-tested.
import { KITS } from "./kits";
import { getPreset } from "./presets";
import { CAL_NAMES } from "./calendar";

export type RadarSite = { id: string; name: string; url: string; covered: boolean };

/** Official admission pages of institutions we don't have a kit for yet (watch for their circular). */
export const RADAR_EXTRA: RadarSite[] = [
  { id: "nu", name: "জাতীয় বিশ্ববিদ্যালয় (অনার্স)", url: "https://www.nu.ac.bd/admissions", covered: false },
  { id: "cuet", name: "চুয়েট", url: "https://www.cuet.ac.bd/", covered: false },
  { id: "iut", name: "আইইউটি", url: "https://admission.iutoic-dhaka.edu/", covered: false },
  { id: "iu", name: "ইসলামী বিশ্ববিদ্যালয়, কুষ্টিয়া", url: "https://admission.iu.ac.bd/", covered: false },
  { id: "dgnm", name: "নার্সিং ও মিডওয়াইফারি (DGNM)", url: "https://dgnm.gov.bd/", covered: false },
  { id: "mist", name: "এমআইএসটি", url: "https://www.mist.ac.bd/", covered: false },
];

/** Every admission institution on the calendar (its kit's portal, else its preset's first source), plus RADAR_EXTRA. */
export function radarSites(): RadarSite[] {
  const out: RadarSite[] = [];
  for (const [slug, m] of Object.entries(CAL_NAMES)) {
    if (m.track !== "admission") continue;
    const url = KITS.find((k) => k.slug === slug)?.portal.url ?? getPreset(slug)?.sources[0]?.url;
    if (url) out.push({ id: slug, name: m.name.bn, url, covered: true });
  }
  const seen = new Set(out.map((s) => s.url));
  for (const s of RADAR_EXTRA) if (!seen.has(s.url) && !out.some((o) => o.id === s.id)) out.push(s);
  return out;
}

// what makes a link look like a notice worth a human look
const NOTICE = /admission|ভর্তি|circular|বিজ্ঞপ্তি|notice|নোটিশ|result|ফলাফল|admit|প্রবেশপত্র|seat plan|আসন|schedule|সময়সূচি|merit|মেধা|waiting|অপেক্ষমাণ|202[6-7]|২০২[৬-৭]/i;

export type NoticeLink = { text: string; href: string };

function decode(s: string) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/** Notice-looking links on a page: link text or address mentions admission/circular/result/2026-27…, or it's a PDF. */
export function extractNotices(html: string, base: string, max = 150): NoticeLink[] {
  const out: NoticeLink[] = [];
  const seen = new Set<string>();
  const re = /<a\b[^>]*?href\s*=\s*["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (let m; (m = re.exec(html)) && out.length < max; ) {
    let href: string;
    try {
      href = new URL(decode(m[1]), base).href;
    } catch {
      continue;
    }
    if (!/^https?:/.test(href) || href.includes("/cdn-cgi/")) continue;
    const text = decode(m[2].replace(/<[^>]+>/g, " ")).slice(0, 160);
    const u = new URL(href);
    // only the path counts: on admission portals the host itself says "admission"
    const path = decodeURIComponent(u.pathname + u.search);
    const pdf = /\.pdf$/i.test(u.pathname);
    if (!pdf && !NOTICE.test(text) && !NOTICE.test(path)) continue;
    const key = href + "|" + text;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ text: text || href.split("/").pop() || href, href });
  }
  return out;
}

/** Short, stable id for a link (FNV-1a, 8 hex chars) so the stored state stays small. */
export function linkId(l: NoticeLink): string {
  let h = 0x811c9dc5;
  const s = l.href + "|" + l.text;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export type RadarState = { v: 1; sites: Record<string, string[]>; flagged: string[] };
export const emptyState = (): RadarState => ({ v: 1, sites: {}, flagged: [] });

/** Links not seen on the last run. A site seen for the first time only records a baseline (returns []). */
export function diffNotices(prev: string[] | undefined, now: NoticeLink[]): NoticeLink[] {
  if (!prev) return [];
  const old = new Set(prev);
  return now.filter((l) => !old.has(linkId(l)));
}

/** Kit date events worth a nudge today: a window that opened today, or one that closed (once each). */
export function kitNudges(today: string, flagged: string[]): { key: string; slug: string; kind: "opened" | "closed"; date: string }[] {
  const out: { key: string; slug: string; kind: "opened" | "closed"; date: string }[] = [];
  for (const k of KITS) {
    const w = k.window;
    if (w?.opens && w.opens <= today) {
      const key = `opened:${k.slug}:${w.opens}`;
      if (!flagged.includes(key) && w.opens >= addDays(today, -2)) out.push({ key, slug: k.slug, kind: "opened", date: w.opens });
    }
    if (w?.closes && w.closes < today) {
      const key = `closed:${k.slug}:${w.closes}`;
      if (!flagged.includes(key) && w.closes >= addDays(today, -7)) out.push({ key, slug: k.slug, kind: "closed", date: w.closes });
    }
  }
  return out;
}

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
