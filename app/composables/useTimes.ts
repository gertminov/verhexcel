import {
  type CalendarDate,
  type DateValue,
  getLocalTimeZone,
  toCalendarDate,
  today,
} from "@internationalized/date";
import { type IsoDate, getMonthRange } from "~~/utils/date.ts";
import { extractErrorMessage } from "~~/utils/error.ts";
import {
  calcBreaks,
  parseHours,
  type SimpleTimeEntry,
  sumHours,
} from "~~/utils/time.ts";

export function useTimes(viewMonth: Ref<CalendarDate>) {
  const query = computed(() => getMonthRange(viewMonth.value));
  const savedTimes = useFetch("/api/times", {
    query,
    key: () => `times-${query.value.from}/${query.value.to}`,
  });

  const serverTimes = computed(() =>
    Object.groupBy(savedTimes.data.value ?? [], (t) => t.date as IsoDate),
  );
  const getServerTimes = (date: IsoDate): SimpleTimeEntry[] =>
    serverTimes.value[date] ?? [];

  const selectedDate = shallowRef(today(getLocalTimeZone()));
  const selectedISODate = computed(
    () => selectedDate.value.toString() as IsoDate,
  );

  // days left with unsaved or failed changes, shown instead of the server state
  const overrides = ref<Record<IsoDate, SimpleTimeEntry[]>>({});
  const getTimesForDate = (date: CalendarDate): SimpleTimeEntry[] =>
    overrides.value[date.toString() as IsoDate] ??
    getServerTimes(date.toString() as IsoDate);

  const draftTimes = ref<SimpleTimeEntry[]>(
    copy(getTimesForDate(selectedDate.value)),
  );

  // data arriving late seeds the draft, unless the user already started typing
  watch(
    () => getTimesForDate(selectedDate.value),
    (now) => {
      if (!draftTimes.value.length) draftTimes.value = copy(now);
    },
  );
  const displayTimeEntries = computed(() => [
    ...draftTimes.value,
    buildEmptyTime(selectedDate.value),
  ]);

  const workingTime = computed(() =>
    draftTimes.value.map((t) => parseHours(t.start, t.end)).reduce(sumHours, 0),
  );

  const breakTime = computed(() =>
    calcBreaks(draftTimes.value).reduce(sumHours, 0),
  );

  function setTime(idx: number, field: "start" | "end", value: string) {
    if (!draftTimes.value[idx]) {
      draftTimes.value[idx] = buildEmptyTime(selectedDate.value);
    }
    draftTimes.value[idx][field] = value;
  }

  function removeTime(idx: number) {
    draftTimes.value.splice(idx, 1);
  }

  function replaceTimes(times: Pick<SimpleTimeEntry, "start" | "end">[]) {
    const date = selectedDate.value.toString();
    draftTimes.value = times.map(({ start, end }) => ({ start, end, date }));
  }

  function getWorkingHoursForDate(date: DateValue) {
    const hours = getTimesForDate(toCalendarDate(date))
      .map((t) => parseHours(t.start, t.end))
      .reduce(sumHours, 0);

    return hours > 0 ? hours.toFixed(2) : undefined;
  }

  function selectDay(date: CalendarDate) {
    saveTimes();
    selectedDate.value = date;
    draftTimes.value = copy(getTimesForDate(date));
  }

  const toast = useToast();
  async function saveTimes() {
    const cleanedDraft = cleanUp(draftTimes.value);
    const date = selectedISODate.value;

    const serverTimes = getServerTimes(date);
    if (timesEqual(cleanedDraft, serverTimes)) {
      Reflect.deleteProperty(overrides.value, date);
      return;
    }

    overrides.value[date] = cleanedDraft;
    try {
      await $fetch("/api/times", {
        method: "PUT",
        body: { date, entries: cleanedDraft },
      });
      await savedTimes.refresh();
      // a newer edit of this day may have replaced the entries meanwhile
      if (overrides.value[date] === cleanedDraft) Reflect.deleteProperty(overrides.value, date);
    } catch (e) {
      toast.add({
        title: `Speichern für ${new Date(date).toLocaleDateString("de-DE", { timeZone: "UTC" })} fehlgeschlagen`,
        description: extractErrorMessage(e),
        color: "error",
      });
    }
  }

  onBeforeRouteLeave(() => void saveTimes());

  return {
    displayTimeEntries: readonly(displayTimeEntries),
    workingTime,
    breakTime,
    getWorkingHoursForDate,
    setTime,
    removeTime,
    replaceTimes,
    selectDay,
    selectedDate: computed(() => selectedDate.value),
  };
}

const buildEmptyTime = (date: CalendarDate): SimpleTimeEntry => ({
  start: "",
  end: "",
  date: date.toString(),
});

const copy = (entries: SimpleTimeEntry[]) => entries.map((t) => ({ ...t }));

// complete entries only, sorted like the server returns them
const cleanUp = (entries: SimpleTimeEntry[]) =>
  entries
    .filter((t) => t.start && t.end)
    .sort((a, b) => a.start.localeCompare(b.start));

const timesEqual = (a: SimpleTimeEntry[], b: SimpleTimeEntry[]) =>
  a.length === b.length &&
  a.every((t, i) => t.start === b[i]!.start && t.end === b[i]!.end);
