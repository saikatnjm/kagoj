import { test } from "node:test";
import assert from "node:assert/strict";
import { extractNotices, diffNotices, linkId, kitNudges, radarSites, addDays } from "../src/data/radar.ts";
import { KITS } from "../src/data/kits.ts";

const HTML = `
<ul>
  <li><a href="/notice/12">ভর্তি বিজ্ঞপ্তি ২০২৬-২৭</a></li>
  <li><a href="https://x.ac.bd/files/seat-plan.pdf"><span>Seat plan</span></a></li>
  <li><a href="/about">About us</a></li>
  <li><a href="#top">Admission</a></li>
  <li><a href="mailto:a@b.c">Admission office</a></li>
  <li><a href="https://admission.x.ac.bd/en/abc">English</a></li>
  <li><a href="/cdn-cgi/l/email-protection#ab">[email protected]</a></li>
</ul>`;

test("radar: keeps only notice-like links, resolves relative URLs", () => {
  const n = extractNotices(HTML, "https://x.ac.bd/home");
  assert.deepEqual(
    n.map((l) => l.href),
    ["https://x.ac.bd/notice/12", "https://x.ac.bd/files/seat-plan.pdf"],
  );
  assert.equal(n[0].text, "ভর্তি বিজ্ঞপ্তি ২০২৬-২৭");
});

test("radar: first visit is a baseline, later only new links are reported", () => {
  const before = extractNotices(HTML, "https://x.ac.bd/");
  assert.deepEqual(diffNotices(undefined, before), []);
  const after = extractNotices(HTML + `<a href="/r.pdf">Result</a>`, "https://x.ac.bd/");
  const fresh = diffNotices(before.map(linkId), after);
  assert.deepEqual(
    fresh.map((l) => l.href),
    ["https://x.ac.bd/r.pdf"],
  );
});

test("radar: link ids are short and stable", () => {
  const l = { text: "a", href: "https://x/" };
  assert.match(linkId(l), /^[0-9a-f]{8}$/);
  assert.equal(linkId(l), linkId({ ...l }));
});

test("radar: every admission kit is watched, sites have http(s) URLs and unique ids", () => {
  const sites = radarSites();
  const ids = sites.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of sites) assert.match(s.url, /^https?:\/\//);
  assert.ok(sites.some((s) => s.id === "du-admission-photo"));
});

test("radar: kit nudges fire once for a window that just closed", () => {
  const k = KITS.find((x) => x.window?.closes);
  assert.ok(k);
  const day = addDays(k.window!.closes!, 1);
  const mine = kitNudges(day, []).find((n) => n.slug === k.slug && n.kind === "closed");
  assert.ok(mine);
  assert.equal(
    kitNudges(day, [mine.key]).some((n) => n.key === mine.key),
    false,
  );
});
