import { test } from "node:test";
import assert from "node:assert/strict";
import { extractItems } from "../workers/watch/src/extract.ts";

test("watch: reads JSON notice feeds (KU admission portal shape)", () => {
  const feed = JSON.stringify({ ok: true, notices: [{ id: "6", title: "Quota", title_bn: "কোটা ও সংরক্ষিত আসন", published_on: "2026-12-11", document_url: "/api/public/notices/6/document" }, { id: "5", title: "Test dates" }] });
  const items = extractItems(feed, "https://admission.ku.ac.bd/api/public/notices");
  assert.deepEqual(items, [
    { t: "কোটা ও সংরক্ষিত আসন (2026-12-11)", u: "https://admission.ku.ac.bd/api/public/notices/6/document" },
    { t: "Test dates", u: "https://admission.ku.ac.bd/api/public/notices" },
  ]);
});

test("watch: HTML pages still use notice links", () => {
  const items = extractItems(`<a href="/notices/30/pdf">ভর্তি বিজ্ঞপ্তি ২০২৬-২৭</a><a href="/about">About us page</a>`, "https://jnuadmission.com/notices");
  assert.deepEqual(items.map((i) => i.u), ["https://jnuadmission.com/notices/30/pdf"]);
});
