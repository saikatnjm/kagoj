import { test } from "node:test";
import assert from "node:assert/strict";
import { PRESETS } from "../src/data/presets.ts";
import { TOOLS } from "../src/data/tools.ts";

test("every preset has an official source with a date", () => {
  for (const p of PRESETS) {
    assert.ok(p.sources.length > 0, p.slug);
    for (const s of p.sources) {
      assert.match(s.url, /^https?:\/\//, p.slug);
      assert.match(s.checkedOn, /^\d{4}-\d{2}-\d{2}$/, p.slug);
    }
    if (!p.infoOnly) assert.ok(p.photo || p.signature, p.slug);
    for (const sp of [p.photo, p.signature]) {
      if (!sp) continue;
      assert.ok(sp.width >= 50 && sp.height >= 30, p.slug);
      if (sp.maxKB && sp.minKB) assert.ok(sp.minKB < sp.maxKB, p.slug);
    }
  }
});

test("slugs are unique and url-safe across presets and tools", () => {
  const all = [...PRESETS.map((p) => p.slug), ...TOOLS.map((t) => t.slug)];
  assert.equal(new Set(all).size, all.length);
  for (const s of all) assert.match(s, /^[a-z0-9-]+$/);
});

test("both languages present", () => {
  for (const p of [...PRESETS, ...TOOLS]) {
    for (const k of ["name", "title", "h1", "desc"] as const) {
      assert.ok(p[k].bn && p[k].en, `${p.slug}.${k}`);
    }
  }
});
