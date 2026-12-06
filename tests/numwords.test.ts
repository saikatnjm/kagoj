import { test } from "node:test";
import assert from "node:assert/strict";
import { amountInWords, groupSouthAsian } from "../src/lib/numwords.ts";

test("bangla words, crore/lakh", () => {
  assert.equal(amountInWords("12503205")!.bn, "এক কোটি পঁচিশ লক্ষ তিন হাজার দুইশত পাঁচ টাকা মাত্র");
  assert.equal(amountInWords("১০০০")!.bn, "এক হাজার টাকা মাত্র");
  assert.equal(amountInWords("0")!.bn, "শূন্য টাকা মাত্র");
  assert.equal(amountInWords("99.5")!.bn, "নিরানব্বই টাকা পঞ্চাশ পয়সা মাত্র");
  assert.equal(amountInWords("1,00,00,00,000")!.bn, "একশত কোটি টাকা মাত্র");
});

test("english words", () => {
  const r = amountInWords("12503205.75")!;
  assert.equal(r.enSA, "One Crore Twenty-Five Lakh Three Thousand Two Hundred Five Taka and Seventy-Five Paisa Only");
  assert.equal(r.enIntl, "Twelve Million Five Hundred Three Thousand Two Hundred Five Taka and Seventy-Five Paisa Only");
  assert.equal(amountInWords("1001")!.enSA, "One Thousand One Taka Only");
});

test("grouping and invalid", () => {
  assert.equal(groupSouthAsian("12503205"), "1,25,03,205");
  assert.equal(groupSouthAsian("999"), "999");
  assert.equal(amountInWords("abc"), null);
  assert.equal(amountInWords("1.234"), null);
  assert.equal(amountInWords("৳ 5,000 টাকা")!.formattedBn, "৫,০০০ টাকা");
});
