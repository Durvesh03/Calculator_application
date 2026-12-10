import assert from "node:assert/strict";
import test from "node:test";
import { calculate } from "./calculator.js";

test("adds", () => {
  assert.equal(calculate(7, 3, "+"), 10);
});

test("subtracts", () => {
  assert.equal(calculate(7, 3, "-"), 4);
});

test("multiplies", () => {
  assert.equal(calculate(7, 3, "*"), 21);
});

test("divides", () => {
  assert.equal(calculate(7, 2, "/"), 3.5);
});

test("returns NaN for an unsupported operator", () => {
  assert.ok(Number.isNaN(calculate(7, 3, "%")));
});

test("preserves existing nonzero division-by-zero behavior", () => {
  assert.equal(calculate(1, 0, "/"), Infinity);
});

test("preserves existing zero-over-zero behavior", () => {
  assert.ok(Number.isNaN(calculate(0, 0, "/")));
});
