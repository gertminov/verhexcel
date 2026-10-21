import { getMonthRange, toISODate } from "~~/utils/date.ts";
import { type DateValue, useToast } from "sit-onyx";
import type { SaveAbsencesBody } from "#shared/types/absence.ts";

export function useAbsences(viewMonth: Ref<DateValue>) {
  const query = computed(() => getMonthRange(viewMonth.value));
  const savedAbsences = useFetch("/api/absences", { query });
  const absenceByDate = computed(
    () => new Map(savedAbsences.data.value?.map((a) => [a.date, a.type])),
  );
  const getAbsence = (date: Date) => absenceByDate.value.get(toISODate(date));
  const isAbsent = (date: Date) => {
    const type = getAbsence(date);
    return !!type && type != "UH" && type != "KR";
  };
  const getAbsencesBetween = (from: Date, to: Date) =>
    (savedAbsences.data.value ?? [])
      .filter((a) => a.date >= toISODate(from) && a.date <= toISODate(to))
      .map((a) => a.type);

  const toast = useToast();
  // returns false if saving failed
  async function saveAbsences(
    from: Date,
    to: Date,
    type: SaveAbsencesBody["type"],
  ) {
    try {
      await $fetch("/api/absences", {
        method: "PUT",
        body: {
          from: toISODate(from),
          to: toISODate(to),
          type,
        } satisfies SaveAbsencesBody,
      });
    } catch (e: any) {
      toast.show({
        headline: "Saving absence failed",
        description: e.data?.message ?? e.message,
        color: "danger",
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
