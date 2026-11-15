// Run: node utils/date.check.ts
import assert from "node:assert/strict";
import { parseDate } from "@internationalized/date";
import { getMonthRange, getNextWorkingDay, isWeekend } from "./date.ts";

assert.deepEqual(getMonthRange(parseDate("2028-02-14")), {
  from: "2028-02-01",
  to: "2028-02-29",
});

// Fri -> Mon, Sat -> Mon, Mon -> Tue
assert.equal(
  getNextWorkingDay(parseDate("2026-10-02")).toString(),
  "2026-10-05",
);
assert.equal(
  getNextWorkingDay(parseDate("2026-10-03")).toString(),
  "2026-10-05",
);
assert.equal(
  getNextWorkingDay(parseDate("2026-10-05")).toString(),
  "2026-10-06",
);
assert.ok(isWeekend(parseDate("2026-10-04")));
assert.ok(!isWeekend(parseDate("2026-10-05")));
console.log("ok");
