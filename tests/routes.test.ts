import { test } from "node:test";
import assert from "node:assert/strict";
import { allSlugs } from "../src/data/routes.ts";
import { TOOLS } from "../src/data/tools.ts";
import { GUIDES } from "../src/data/guides.ts";
import { HUBS } from "../src/data/hubs.ts";
import { PRESETS } from "../src/data/presets.ts";

test("every slug is unique and URL-safe", () => {
  const s = allSlugs();
  assert.equal(new Set(s).size, s.length, "duplicate slug");
  for (const x of s) assert.match(x, /^[a-z0-9-]+$/, x);
});

test("guides link only to existing tools and cite dated sources", () => {
  const tools = new Set(TOOLS.map((t) => t.slug));
  for (const g of GUIDES) {
    for (const t of g.tools) assert.ok(tools.has(t), `${g.slug} → ${t}`);
    for (const u of g.uploads ?? []) if (u.tool) assert.ok(tools.has(u.tool), `${g.slug} upload → ${u.tool}`);
    for (const s of g.sources) assert.match(s.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    if (g.fees) assert.ok(g.sources.length > 0, `${g.slug} has fees but no source`);
  }
});

test("each hub has at least two presets", () => {
  for (const h of HUBS) assert.ok(PRESETS.filter((p) => p.category === h.category && !p.infoOnly).length >= 2, h.slug);
});

import { KITS } from "../src/data/kits.ts";
import { getGuide } from "../src/data/guides.ts";
import { getPreset } from "../src/data/presets.ts";

test("kits attach to an existing page and link only to real tools", () => {
  const tools = new Set(TOOLS.map((t) => t.slug));
  for (const k of KITS) {
    const p = getPreset(k.slug);
    assert.ok(p || getGuide(k.slug), `${k.slug} has no preset or guide page`);
    for (const t of k.tools) {
      if (t.kind === "tool") assert.ok(tools.has(t.slug), `${k.slug} → ${t.slug}`);
      else assert.ok(p && !p.infoOnly, `${k.slug} preset tool needs an upload preset`);
    }
    for (const h of k.haveReady) if (h.tool !== undefined) assert.ok(h.tool < k.tools.length, `${k.slug}:${h.id} tool index`);
    assert.ok(k.sources.length + (p?.sources.length ?? 0) + (getGuide(k.slug)?.sources.length ?? 0) > 0, `${k.slug} has no source`);
  }
});
