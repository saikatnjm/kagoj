import { test } from "node:test";
import assert from "node:assert/strict";
import { computeGpa, gradeOf, letterOfGpa } from "../src/lib/gpa.ts";

test("grades", () => {
  assert.deepEqual(gradeOf(80), { letter: "A+", gp: 5 });
  assert.deepEqual(gradeOf(79), { letter: "A", gp: 4 });
  assert.deepEqual(gradeOf(33), { letter: "D", gp: 1 });
  assert.deepEqual(gradeOf(32), { letter: "F", gp: 0 });
});

test("gpa with 4th subject", () => {
  assert.deepEqual(computeGpa([5, 5, 5, 4, 4, 4], 5), { gpa: 5, failed: false }); // (27+3)/6 = 5
  assert.deepEqual(computeGpa([4, 4, 4, 4, 4, 4], 3.5), { gpa: 4.25, failed: false }); // (24+1.5)/6
  assert.deepEqual(computeGpa([4, 4, 4, 4, 4, 4], 2), { gpa: 4, failed: false });
  assert.deepEqual(computeGpa([4, 4, 0, 4, 4, 4], 5), { gpa: 0, failed: true });
  assert.equal(letterOfGpa(4.25), "A");
});
