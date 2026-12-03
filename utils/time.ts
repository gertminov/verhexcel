import { getDayOfWeek, parseDate } from "@internationalized/date";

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
