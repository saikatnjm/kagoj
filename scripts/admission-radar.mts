// Daily admission radar. Fetches every official admission page (src/data/radar.ts), finds notice links
// that weren't there yesterday, and posts them as a comment on one rolling GitHub issue — whose body also
// stores the state, so nothing is committed and the site isn't redeployed. It never edits the site.
//
// In CI (GH_TOKEN + GITHUB_REPOSITORY set): reads/writes the issue.
// Locally: npm run radar -- --state /tmp/radar.json   → dry run, prints the report, keeps state in that file.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { radarSites, extractNotices, linkId, diffNotices, kitNudges, emptyState, type RadarState, type NoticeLink } from "../src/data/radar.ts";
import { CAL_NAMES } from "../src/data/calendar.ts";

const TITLE = "🎓 ভর্তি রাডার — অফিসিয়াল সাইটে নতুন নোটিশ (Admission radar)";
const SITE = "https://kagoj.pages.dev";
const token = process.env.GH_TOKEN;
const repo = process.env.GITHUB_REPOSITORY;
const stateArg = process.argv.indexOf("--state");
const stateFile = stateArg > 0 ? process.argv[stateArg + 1] : undefined;
// Bangladesh time, so "today" matches what applicants see
const today = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);

// ---------- GitHub issue (state lives in a hidden comment in its body) ----------
async function gh(path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "content-type": "application/json", ...(init.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`GitHub ${init.method ?? "GET"} ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}
const STATE_RE = /<!-- radar-state:([A-Za-z0-9+/=]+) -->/;
function bodyFor(state: RadarState) {
  return [
    "কাগজের ভর্তি রাডার প্রতিদিন সকালে অফিসিয়াল ভর্তির সাইটগুলো দেখে। নতুন নোটিশের লিংক পেলে এখানে মন্তব্য করে। মন্তব্য এলে সার্কুলার পড়ে কিট, ক্যালেন্ডার ও যোগ্যতার নিয়ম হালনাগাদ করুন — রাডার নিজে সাইটে কিছু বদলায় না।",
    "",
    "The admission radar checks official admission sites every morning and comments here when a new notice link appears. Read the circular, then update the kit, calendar and eligibility rules — the radar never changes the site itself. Keep this issue open: its body stores the radar's memory.",
    "",
    `<!-- radar-state:${Buffer.from(JSON.stringify(state)).toString("base64")} -->`,
  ].join("\n");
}
async function loadState(): Promise<{ state: RadarState; issue?: number }> {
  if (token && repo) {
    const issues: { number: number; title: string; body: string | null; pull_request?: unknown }[] = await gh("/issues?state=open&per_page=100");
    const it = issues.find((i) => !i.pull_request && i.title === TITLE);
    if (!it) return { state: emptyState() };
    const m = it.body?.match(STATE_RE);
    return { state: m ? JSON.parse(Buffer.from(m[1], "base64").toString("utf8")) : emptyState(), issue: it.number };
  }
  if (stateFile && existsSync(stateFile)) return { state: JSON.parse(readFileSync(stateFile, "utf8")) };
  return { state: emptyState() };
}
async function saveState(state: RadarState, issue: number | undefined, comment: string | null) {
  if (token && repo) {
    let n = issue;
    if (n === undefined) n = (await gh("/issues", { method: "POST", body: JSON.stringify({ title: TITLE, body: bodyFor(state) }) })).number;
    else await gh(`/issues/${n}`, { method: "PATCH", body: JSON.stringify({ body: bodyFor(state) }) });
    if (comment) await gh(`/issues/${n}/comments`, { method: "POST", body: JSON.stringify({ body: comment }) });
    console.log(`issue #${n} updated${comment ? " with a comment" : ""}`);
  } else if (stateFile) writeFileSync(stateFile, JSON.stringify(state));
}

// ---------- fetch every site, a few at a time ----------
// Several official sites serve an incomplete certificate chain (browsers repair it, Node doesn't).
// Certificate checks stay on; for such a site the same public page is read over plain http instead.
async function fetchPage(url: string): Promise<string> {
  try {
    return await get(url);
  } catch (e) {
    if (!url.startsWith("https://") || !/fetch failed/.test((e as Error).message)) throw e;
    return get("http://" + url.slice(8));
  }
}
async function get(url: string): Promise<string> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(25000),
    redirect: "follow",
    headers: { "user-agent": "Mozilla/5.0 (compatible; KagojAdmissionRadar/1.0; +https://kagoj.pages.dev/about/)", "accept-language": "bn,en;q=0.8" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

const sites = radarSites();
const { state, issue } = await loadState();
const results: { id: string; name: string; url: string; covered: boolean; fresh: NoticeLink[]; error?: string; firstSeen: boolean }[] = [];
const queue = [...sites];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let s; (s = queue.shift()); ) {
      try {
        const notices = extractNotices(await fetchPage(s.url), s.url);
        const firstSeen = !state.sites[s.id];
        const fresh = diffNotices(state.sites[s.id], notices);
        // remember what we saw now plus recent history, so a link that blinks in and out isn't reported twice
        state.sites[s.id] = [...new Set([...notices.map(linkId), ...(state.sites[s.id] ?? [])])].slice(0, 300);
        results.push({ ...s, fresh, firstSeen });
      } catch (e) {
        results.push({ ...s, fresh: [], error: (e as Error).message.slice(0, 80), firstSeen: false });
      }
    }
  }),
);
results.sort((a, b) => sites.findIndex((s) => s.id === a.id) - sites.findIndex((s) => s.id === b.id));

const nudges = kitNudges(today, state.flagged);
state.flagged = [...state.flagged, ...nudges.map((n) => n.key)].slice(-200);

// ---------- report ----------
const md = (s: string) => s.replace(/([[\]|*_`<>])/g, "\\$1");
const lines: string[] = [];
const fresh = results.filter((r) => r.fresh.length);
for (const r of fresh) {
  lines.push(`### ${r.covered ? "📦" : "🆕"} ${r.name} — ${r.fresh.length}টি নতুন লিংক`);
  lines.push(`[অফিসিয়াল পাতা](${r.url})${r.covered ? ` · [কাগজের কিট](${SITE}/${r.id}/)` : " · _কাগজে এখনো কিট নেই_"}`);
  for (const l of r.fresh.slice(0, 12)) lines.push(`- [${md(l.text)}](${l.href})`);
  if (r.fresh.length > 12) lines.push(`- …আরও ${r.fresh.length - 12}টি`);
  lines.push("");
}
if (nudges.length) {
  lines.push("### 🗓️ কিটের তারিখ");
  for (const n of nudges) {
    const name = CAL_NAMES[n.slug]?.name.bn ?? n.slug;
    lines.push(
      n.kind === "opened"
        ? `- **${name}**: আবেদন শুরু হয়েছে ${n.date} — [কিট](${SITE}/${n.slug}/) ঠিক আছে কিনা দেখুন`
        : `- **${name}**: আবেদনের শেষ দিন (${n.date}) পেরিয়েছে — শেয়ারের ছবির "শেষ দিন" ব্যাজ সরাতে \`npm run og\` চালিয়ে পুশ করুন; পরের ধাপ (প্রবেশপত্র/পরীক্ষা) কিটে আছে কিনা দেখুন`,
    );
  }
  lines.push("");
}
const down = results.filter((r) => r.error);
const baseline = results.filter((r) => r.firstSeen && !r.error);
let comment: string | null = null;
if (lines.length) {
  comment = [`## ${today} — রাডারের খবর`, "", ...lines, "_নতুন লিংক মানেই নতুন তথ্য নয় — সার্কুলার খুলে পড়ে, শুধু অফিসিয়াল তথ্য দিয়ে কিট হালনাগাদ করুন।_"].join("\n");
  if (down.length) comment += `\n\n<details><summary>${down.length}টি সাইট আজ খোলেনি</summary>\n\n${down.map((d) => `- ${d.name}: ${d.error} — ${d.url}`).join("\n")}\n</details>`;
} else if (issue === undefined) {
  comment = `## ${today} — রাডার চালু হলো\n\n${baseline.length}টি অফিসিয়াল সাইটের এখনকার নোটিশগুলো মনে রাখা হলো; কাল থেকে নতুন কিছু এলে এখানে জানাবে।${down.length ? `\n\n${down.length}টি সাইট খোলেনি: ${down.map((d) => d.name).join(", ")}` : ""}`;
}

console.log(`radar ${today}: ${sites.length} sites, ${fresh.length} with new links, ${nudges.length} kit nudges, ${baseline.length} new baselines, ${down.length} unreachable`);
for (const d of down) console.log(`  unreachable: ${d.id} ${d.url} — ${d.error}`);
if (comment && !(token && repo)) console.log("\n" + comment);
await saveState(state, issue, comment);
