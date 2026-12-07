import assert from "node:assert/strict";
import test from "node:test";
import { records, rules } from "../web/demo.mjs";
import { evaluate, select, exportCsv } from "../web/engine.mjs";

test("uses inclusive thresholds in either direction", () => {
  for (const [direction, values] of [
    ["at_least", [[34, "clear"], [35, "triggered"], [36, "triggered"]]],
    ["at_most", [[34, "triggered"], [35, "triggered"], [36, "clear"]]],
  ]) {
    for (const [value, expected] of values) assert.equal(evaluate(value, 35, direction), expected);
  }
  assert.equal(evaluate(0, 0, "at_most"), "triggered");
});

test("preserves missing and rejects invalid numeric input", () => {
  assert.equal(evaluate(null, 35, "at_least"), "missing");
  for (const value of [true, "35", Infinity, -Infinity, NaN]) {
    assert.throws(() => evaluate(value, 35, "at_least"), RangeError);
    assert.throws(() => evaluate(null, value, "at_least"), RangeError);
  }
  assert.throws(() => evaluate(null, 35, "above"), RangeError);
});

test("filters source, inclusive dates and computed status", () => {
  const filter = { source: "B", from: "2026-12-03", to: "2026-12-04", status: "triggered" };
  assert.deepEqual(select(records, rules, filter).map(row => row.date), ["2026-12-03"]);
  const custom = { ...rules, rainfall: { limit: 1, direction: "at_most" } };
  assert.deepEqual(select(records, custom, filter), []);
});

test("exports filtered rows with provenance, quotes and blank confidence", () => {
  const rows = select(records, rules, { source: "B", status: "missing" });
  const csv = exportCsv([{ ...rows[0], source: 'Fixture "B", daily' }]);
  assert.match(csv, /"Fixture ""B"", daily"/);
  assert.match(csv, /"demo".*"missing","synthetic_fixture",""\r\n$/);
});
