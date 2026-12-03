// Run: node utils/time.check.ts
import assert from "node:assert/strict";
import { templateTitle } from "./time.ts";

assert.equal(
  templateTitle({
    days: ["Fr", "Mo", "Di", "Mi"],
    times: [
      { start: "13:00", end: "16:00" },
      { start: "08:30", end: "12:30" },
    ],
  }),
  "Mo-Mi, Fr 08:30-16:00",
);
assert.equal(templateTitle({ days: ["Mo", "Di"], times: [] }), "Mo, Di");
assert.equal(templateTitle({ days: [], times: [{ start: "", end: "" }] }), "");
console.log("ok");
