import { getDayOfWeek, parseDate } from "@internationalized/date";
import {
  type Weekday,
  weekdays as weekdayNames,
} from "../shared/types/time-template.ts";

//09:30 -> 9.5

export function toHours(value: string) {
  if (!value) return 0;
  const [h, m = "0"] = value.split(":");
  return parseFloat(h!) + parseFloat(m) / 60;
}

export function parseHours(from: string, to: string) {
  if (!from || !to) return 0;
  const h = toHours(to) - toHours(from);
  return Number.isNaN(h) ? 0 : h;
}

export function sumHours(acc: number, hours: number) {
  return acc + hours;
}

export function calcBreaks(entries: SimpleTimeEntry[]) {
  const result: number[] = [];
  for (let i = 1; i < entries.length; i++) {
    const previous = entries[i - 1]!;
    const current = entries[i]!;
    result.push(parseHours(previous.end, current.start));
  }
  return result;
}

export function formatTimeRange(times: { start: string; end: string }[]) {
  const starts = times.map((t) => t.start).filter(Boolean).sort();
  const ends = times.map((t) => t.end).filter(Boolean).sort();
  return starts.length && ends.length ? `${starts[0]}-${ends.at(-1)}` : "";
}

/** "Mo-Mi, Fr 08:30-12:30": days in week order, runs of 3+ collapsed; earliest start to latest end. */
export function templateTitle(template: {
  days: Weekday[];
  times: { start: string; end: string }[];
}) {
  const runs: Weekday[][] = [];
  weekdayNames.forEach((day, i) => {
    if (!template.days.includes(day)) return;
    if (i > 0 && template.days.includes(weekdayNames[i - 1]!)) runs.at(-1)!.push(day);
    else runs.push([day]);
  });
  const days = runs
    .map((r) => (r.length >= 3 ? `${r[0]}-${r.at(-1)}` : r.join(", ")))
    .join(", ");

  const times = formatTimeRange(template.times);

  return [days, times].filter(Boolean).join(" ");
}

export type SimpleTimeEntry = { start: string; end: string; date: string };

// Mon-Fri dates between from and to (inclusive), as YYYY-MM-DD
export function weekdays(from: string, to: string) {
  const result: string[] = [];
  const start = parseDate(from);
  const end = parseDate(to);
  for (let d = start; d.compare(end) <= 0; d = d.add({ days: 1 }))
    if (getDayOfWeek(d, "de-DE") < 5) result.push(d.toString());
  return result;
}
