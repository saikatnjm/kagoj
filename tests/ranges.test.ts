import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRanges } from "../src/lib/ranges.ts";

test("single pages and ranges", () => {
  assert.deepEqual(parseRanges("1-3, 5", 10), [[0, 1, 2], [4]]);
  assert.deepEqual(parseRanges("8-", 10), [[7, 8, 9]]);
  assert.deepEqual(parseRanges("-2", 10), [[0, 1]]);
  assert.deepEqual(parseRanges("3-1", 5), [[2, 1, 0]]);
});
test("bangla digits and dashes", () => {
  assert.deepEqual(parseRanges("১–২; ৪", 5), [[0, 1], [3]]);
});
test("empty and errors", () => {
  assert.deepEqual(parseRanges("  ", 5), []);
  assert.throws(() => parseRanges("0", 5));
  assert.throws(() => parseRanges("6", 5));
  assert.throws(() => parseRanges("a-b", 5));
});
