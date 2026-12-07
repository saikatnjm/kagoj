import { test } from "node:test";
import assert from "node:assert/strict";
import { convertLand } from "../src/lib/land.ts";

const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test("definitions", () => {
  const r = convertLand(1, "acre");
  near(r.decimal, 100);
  near(r.sqft, 43560);
  near(r.sqyd, 4840);
  near(r.sqlink, 100000);
  near(r.sqm, 4046.8564224);
  near(convertLand(1, "decimal").sqft, 435.6);
  near(convertLand(1, "hectare").acre, 2.4710538, 1e-6);
});
test("standard bigha/katha", () => {
  near(convertLand(1, "bigha").sqft, 14400);
  near(convertLand(1, "katha").sqft, 720);
  near(convertLand(1, "bigha").katha, 20);
  near(convertLand(1, "katha").decimal, 1.6528925, 1e-6);
});
test("regional bigha", () => {
  near(convertLand(1, "bigha", 30).decimal, 30);
  near(convertLand(1, "katha", 35).decimal, 1.75);
});
