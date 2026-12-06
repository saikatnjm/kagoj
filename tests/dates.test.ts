import { test } from "node:test";
import assert from "node:assert/strict";
import { diffYMD, parseISO, toBangla, fromBangla, toISO } from "../src/lib/dates.ts";

test("age diff", () => {
  assert.deepEqual(diffYMD(parseISO("1996-01-31")!, parseISO("2026-03-01")!), { y: 30, m: 1, d: 1 });
  assert.deepEqual(diffYMD(parseISO("2000-02-29")!, parseISO("2026-02-27")!), { y: 25, m: 11, d: 29 });
  assert.deepEqual(diffYMD(parseISO("1994-12-07")!, parseISO("2026-12-07")!), { y: 32, m: 0, d: 0 });
  assert.equal(diffYMD(parseISO("2026-12-08")!, parseISO("2026-12-07")!), null);
});

test("bangla calendar known dates", () => {
  const d = (s: string) => toBangla(parseISO(s)!);
  assert.deepEqual([d("2026-04-14").year, d("2026-04-14").month, d("2026-04-14").day], [1433, 0, 1]);
  assert.deepEqual([d("2026-02-21").month, d("2026-02-21").day], [10, 8]); // 8 Falgun
  assert.deepEqual([d("2025-12-16").month, d("2025-12-16").day], [8, 1]); // 1 Poush
  assert.deepEqual([d("2026-03-26").month, d("2026-03-26").day], [11, 12]); // 12 Chaitra
  assert.equal(d("2026-04-13").year, 1432);
  assert.deepEqual([d("2026-04-13").month, d("2026-04-13").day], [11, 30]);
  assert.deepEqual([d("2024-03-14").month, d("2024-03-14").day], [10, 30]); // leap: Falgun 30
});

test("round trip", () => {
  for (let t = Date.UTC(2019, 0, 1); t < Date.UTC(2031, 0, 1); t += 86400000 * 3) {
    const g = new Date(t);
    const b = toBangla(g);
    assert.equal(toISO(fromBangla(b.year, b.month, b.day)!), toISO(g));
  }
});
