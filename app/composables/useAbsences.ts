import {
  type CalendarDate,
  type DateValue,
  toCalendarDate,
} from "@internationalized/date";
import { getMonthRange } from "~~/utils/date.ts";
import { extractErrorMessage } from "~~/utils/error.ts";
import type { SaveAbsencesBody } from "#shared/types/absence.ts";

export function useAbsences(viewMonth: Ref<CalendarDate>) {
  const query = computed(() => getMonthRange(viewMonth.value));
  const savedAbsences = useFetch("/api/absences", { query });
  const absenceByDate = computed(
    () => new Map(savedAbsences.data.value?.map((a) => [a.date, a.type])),
  );
  const getAbsence = (date: DateValue) =>
    absenceByDate.value.get(toCalendarDate(date).toString());
  const isAbsent = (date: DateValue) => {
    const type = getAbsence(date);
    return !!type && type != "UH" && type != "KR";
  };
  const getAbsencesBetween = ({ start, end }: CalendarRange) =>
    (savedAbsences.data.value ?? [])
      .filter((a) => a.date >= start.toString() && a.date <= end.toString())
      .map((a) => a.type);

  const toast = useToast();
  /** @returns false if saving failed */
  async function saveAbsences(
    { start, end }: CalendarRange,
    type: SaveAbsencesBody["type"],
  ) {
    try {
      await $fetch("/api/absences", {
        method: "PUT",
        body: {
          from: start.toString(),
          to: end.toString(),
          type,
        } satisfies SaveAbsencesBody,
      });
    } catch (e) {
      toast.add({
        title: "Abwesenheit konnte nicht gespeichert werden",
        description: extractErrorMessage(e),
        color: "error",
      });
      return false;
    }
    await savedAbsences.refresh();
    return true;
  }

  return {
    getAbsence,
    getAbsencesBetween,
    isAbsent,
    saveAbsences,
  };
}

export type CalendarRange = { start: CalendarDate; end: CalendarDate };
