import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES, check, type Input } from "../src/data/admission-rules";
import { calendarEvents, CAL_NAMES, EXTRA } from "../src/data/calendar";
import { toIcs } from "../src/lib/ics";
import { getKit } from "../src/data/kits";
import { getPreset } from "../src/data/presets";

const rule = (id: string) => {
  const r = RULES.find((x) => x.id === id);
  assert.ok(r, id);
  return r!;
};
const sci = (ssc: number, hsc: number, extra: Partial<Input> = {}): Input => ({ stream: "science", ssc, hsc, sscYear: 2024, hscYear: 2026, subj: {}, ...extra });

test("every rule points at an existing kit", () => {
  for (const r of RULES) assert.ok(getKit(r.slug), r.slug);
});

test("GST unit A: 3.00 each and 6.50 total", () => {
  assert.equal(check(rule("gst-a"), sci(3.5, 3.0)).ok, true);
  assert.equal(check(rule("gst-a"), sci(3.5, 2.9)).ok, false);
  assert.equal(check(rule("gst-a"), sci(3.2, 3.2)).ok, false); // total 6.40
  assert.equal(check(rule("gst-a"), { ...sci(5, 5), stream: "humanities" }).ok, false); // stream
});

test("DU science unit depends on the applicant's stream", () => {
  assert.equal(check(rule("du-sci"), sci(4, 3.9)).ok, false); // science needs 8.0
  assert.equal(check(rule("du-sci"), { ...sci(4, 3.6), stream: "commerce" }).ok, true); // others 7.5
  assert.equal(check(rule("du-sci"), sci(4.5, 4.5, { sscYear: 2020 })).ok, false); // SSC year
});

test("BUET needs subject grades; missing grades are reported, not failed", () => {
  const v = check(rule("buet"), sci(5, 5));
  assert.equal(v.ok, false);
  assert.deepEqual(v.reasons, []);
  assert.deepEqual(v.missing.sort(), ["chem", "hmath", "phy"]);
  assert.equal(check(rule("buet"), sci(5, 5, { subj: { hmath: 5, phy: 5, chem: 5 } })).ok, true);
  assert.equal(check(rule("buet"), sci(5, 5, { subj: { hmath: 5, phy: 4, chem: 5 } })).ok, false);
});

test("RUET sum rule", () => {
  assert.equal(check(rule("ruet"), sci(5, 4.5, { subj: { hmath: 4, phy: 4, chem: 5 } })).ok, true); // 13.0
  assert.equal(check(rule("ruet"), sci(5, 4.5, { subj: { hmath: 4, phy: 4, chem: 4 } })).ok, false); // 12.0
});

test("medical needs total 8.50 and biology 3.50", () => {
  assert.equal(check(rule("med"), sci(4.5, 4, { subj: { bio: 3.5 } })).ok, true);
  assert.equal(check(rule("med"), sci(4.5, 3.9, { subj: { bio: 4 } })).ok, false);
});

test("calendar: valid ISO dates, sorted, every slug named and linkable", () => {
  const ev = calendarEvents();
  assert.ok(ev.length > 40);
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(e.date)), e.date);
    if (e.until) assert.ok(e.until >= e.date);
    if (i) assert.ok(ev[i - 1].date <= e.date);
    assert.ok(CAL_NAMES[e.slug], e.slug);
    assert.ok(getKit(e.slug) || getPreset(e.slug), e.slug);
  }
  for (const x of EXTRA) assert.match(x.source, /^https:\/\//);
});

test("ics export: timed events in Dhaka time (UTC+6), all-day ranges end the day after", () => {
  const ics = toIcs(
    [
      { slug: "x", date: "2026-12-18", time: "10:00", kind: "exam", label: { bn: "পরীক্ষা", en: "Exam" } },
      { slug: "x", date: "2027-01-10", until: "2027-01-21", kind: "exam", label: { bn: "পরীক্ষা", en: "Exam" } },
    ],
    () => "Test",
    () => "https://example.com/x",
    "en",
  );
  assert.match(ics, /DTSTART:20261218T040000Z/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270110\r\nDTEND;VALUE=DATE:20270122/);
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
});
