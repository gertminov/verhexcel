import { monthRange, toISODate } from "~~/utils/date.ts";
import type { DateValue } from "sit-onyx";

export function useAbsences(viewMonth: Ref<DateValue>) {
  const query = computed(() => monthRange(viewMonth.value));
  const savedAbsences = useFetch("/api/absences", { query });
  const absenceByDate = computed(
    () => new Map(savedAbsences.data.value?.map((a) => [a.date, a.type])),
  );
  const getAbsence = (date: Date) => absenceByDate.value.get(toISODate(date));
  const isAbsent = (date: Date) => {
    const type = getAbsence(date);
    return !!type && type != "UH" && type != "KR";
  };

  return {
    getAbsence,
    isAbsent,
    refresh: savedAbsences.refresh,
  };
}
