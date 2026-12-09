import assert from "node:assert/strict";
import test from "node:test";
import { calculate } from "../src/calculator.js";

test("calculates each supported operator", () => {
  assert.equal(calculate(7, 3, "+"), 10);
  assert.equal(calculate(7, 3, "-"), 4);
  assert.equal(calculate(7, 3, "*"), 21);
  assert.equal(calculate(7, 2, "/"), 3.5);
});

test("supports decimals and negative results", () => {
  assert.equal(calculate(1.25, 2.5, "+"), 3.75);
  assert.equal(calculate(2, 5, "-"), -3);
  assert.equal(calculate(-3, 2, "*"), -6);
});

test("can use a previous result as an operand", () => {
  const firstResult = calculate(2, 3, "+");
  assert.equal(calculate(firstResult, 4, "*"), 20);
});

test("preserves JavaScript division by zero", () => {
  assert.equal(calculate(1, 0, "/"), Infinity);
  assert.equal(calculate(-1, 0, "/"), -Infinity);
  assert.ok(Number.isNaN(calculate(0, 0, "/")));
});

test("returns NaN for an unknown operator", () => {
  assert.ok(Number.isNaN(calculate(1, 2, "%")));
});
