import {
  type CalendarDate,
  type DateValue,
  endOfMonth,
  getDayOfWeek,
  startOfMonth,
} from "@internationalized/date";

/** first and last day of the dates Month
 */
export function getMonthRange(date: CalendarDate) {
  return {
    from: startOfMonth(date).toString(),
    to: endOfMonth(date).toString(),
  };
}

export type IsoDate = `${number}-${string}-${string}`;

export const isWeekend = (date: DateValue) => getDayOfWeek(date, "de-DE") > 4;

export function getNextWorkingDay(today: CalendarDate) {
  let next = today.add({ days: 1 });
  while (isWeekend(next)) next = next.add({ days: 1 });
  return next;
}
