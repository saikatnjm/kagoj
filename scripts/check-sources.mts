// Re-fetch every official source URL in src/data/presets.ts and report which ones changed or broke.
// Usage: npm run check-sources            → prints a Markdown report, exit 1 if something needs a look
//        npm run check-sources -- --update → also rewrites scripts/source-hashes.json (commit it)
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { PRESETS } from "../src/data/presets.ts";
import { GUIDES } from "../src/data/guides.ts";

const HASH_FILE = "scripts/source-hashes.json";
const update = process.argv.includes("--update");
const old: Record<string, string> = existsSync(HASH_FILE) ? JSON.parse(readFileSync(HASH_FILE, "utf8")) : {};
const PAGES = [...PRESETS, ...GUIDES];
const urls = [...new Set(PAGES.flatMap((p) => p.sources.map((s) => s.url)))];
// Sites that block automated fetches or have broken TLS: listed for a manual look, never alarm.
const MANUAL = new Set([
  "https://gstadmission.ac.bd/site/photo-guideline",
  "https://dgme.teletalk.com.bd/mbbs/docs/instructions.pdf",
  "https://buet.ac.bd/web/#/ugAdmission/1",
  "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
]);

function normalise(body: string): string {
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\b(csrf|nonce|token|_token)[^\s"']*/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

const rows: { url: string; status: string; note: string; slugs: string[] }[] = [];
const next: Record<string, string> = {};
for (const url of urls) {
  const slugs = PAGES.filter((p) => p.sources.some((s) => s.url === url)).map((p) => p.slug);
  if (MANUAL.has(url)) {
    rows.push({ url, status: "manual", note: "site blocks bots — check by hand", slugs });
    continue;
  }
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(25000), headers: { "user-agent": "Mozilla/5.0 (compatible; kagoj-source-check)" } });
    if (!res.ok) {
      rows.push({ url, status: `HTTP ${res.status}`, note: "fix or replace the source", slugs });
      if (old[url]) next[url] = old[url];
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const isText = /text|json|xml/.test(res.headers.get("content-type") || "");
    const hash = createHash("sha256").update(isText ? normalise(buf.toString("utf8")) : buf).digest("hex").slice(0, 16);
    next[url] = hash;
    if (!old[url]) rows.push({ url, status: "new", note: "baseline recorded", slugs });
    else if (old[url] !== hash) rows.push({ url, status: "CHANGED", note: "re-check the numbers and update checkedOn", slugs });
  } catch (e) {
    rows.push({ url, status: "unreachable", note: (e as Error).message.slice(0, 80), slugs });
    if (old[url]) next[url] = old[url];
  }
}

const attention = rows.filter((r) => r.status !== "new" && r.status !== "manual");
console.log(`# Source check — ${new Date().toISOString().slice(0, 10)}\n`);
console.log(`Checked ${urls.length} official source URLs. ${attention.length} need a look.\n`);
if (rows.length) {
  console.log("| Status | Presets | URL | Note |\n| --- | --- | --- | --- |");
  for (const r of rows) console.log(`| ${r.status} | ${r.slugs.join(", ")} | ${r.url} | ${r.note} |`);
}
if (update) {
  writeFileSync(HASH_FILE, JSON.stringify(next, null, 2) + "\n");
  console.log(`\nWrote ${HASH_FILE}`);
}
process.exit(attention.length && !update ? 1 : 0);
