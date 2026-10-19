import type { TimeEntry, TimesQuery } from "#shared/types/time-entry.ts";
import { type IsoDate, toISODate } from "~~/utils/date.ts";
import { type DateValue, type TimeRange, useToast } from "sit-onyx";
import {
  calcBreaks,
  parseHours,
  type SimpleTimeEntry,
  sumHours,
} from "~~/utils/time.ts";

export function useTimes(viewMonth: Ref<DateValue>) {
  const query = computed<TimesQuery>(() => {
    const d = new Date(viewMonth.value);
    const year = d.getFullYear();
    const month = d.getMonth();
    return {
      from: toISODate(new Date(year, month, 1)),
      to: toISODate(new Date(year, month + 1, 0)),
    };
  });
  const savedTimes = useFetch("/api/times", {
    query,
    key: () => `times-${query.value.from}/${query.value.to}`,
  });

  const serverTimes = computed(() => {
    const timesByDate: Record<string, TimeEntry[]> = {};
    for (const t of savedTimes.data.value ?? [])
      (timesByDate[t.date] ??= []).push(t);
    return timesByDate;
  });

  const selectedDate = useState<Date>(() => new Date());

  // server data arriving late reseeds the draftTimes, unless the user already edited it
  watch(
    () => serverTimes.value[toISODate(selectedDate.value)],
    (now, before) => {
      if (timesEqual(draftTimes.value, before ?? []))
        draftTimes.value = copy(now ?? []);
    },
  );

  // local writes (optimistic or confirmed), independent of which month is fetched
  const overrides = ref<Record<IsoDate, SimpleTimeEntry[]>>({});
  const getTimesForDate = (date: Date): SimpleTimeEntry[] =>
    overrides.value[toISODate(date)] ??
    serverTimes.value[toISODate(date)] ??
    [];

  const draftTimes = ref<SimpleTimeEntry[]>(
    copy(getTimesForDate(selectedDate.value)),
  );
  const displayTimeEntries = computed(() => [
    ...draftTimes.value,
    emptyTimeEntry(selectedDate.value),
  ]);

  const workingTime = computed(() =>
    draftTimes.value.map((t) => parseHours(t.start, t.end)).reduce(sumHours, 0),
  );

  const breakTime = computed(() =>
    calcBreaks(draftTimes.value).reduce(sumHours, 0),
  );

  function setTime(
    idx: number,
    field: "start" | "end",
    value?: string | TimeRange,
  ) {
    if (value && typeof value != "string")
      throw new Error("TimeRange not allowed");
    if (!draftTimes.value[idx])
      draftTimes.value[idx] = emptyTimeEntry(selectedDate.value);
    draftTimes.value[idx][field] = value ?? "";
  }

  function getWorkingHoursForDate(date: Date) {
    const hours = getTimesForDate(date)
      .map((t) => parseHours(t.start, t.end))
      .reduce(sumHours, 0);

    return hours > 0 ? hours.toFixed(2) : undefined;
  }

  const toast = useToast();
  let saving = false;

  async function selectDay(date: Date) {
    const success = await saveTimes();
    if (saving || !success) return false;
    selectedDate.value = date;
    draftTimes.value = copy(getTimesForDate(date));
    return true;
  }

  // saves the draftTimes of the selected day if it changed; false if the save failed
  async function saveTimes() {
    const cleanDraft = cleanUp(draftTimes.value);
    const date = toISODate(selectedDate.value);
    const prev = overrides.value[date];
    if (timesEqual(cleanDraft, getTimesForDate(selectedDate.value)))
      return true;

    overrides.value[date] = cleanDraft;
    saving = true;
    try {
      overrides.value[date] = await $fetch("/api/times", {
        method: "PUT",
        body: { date, entries: cleanDraft },
      });
      return true;
    } catch (e: any) {
      if (prev) overrides.value[date] = prev;
      else delete overrides.value[date];
      toast.show({
        headline: `Saving ${date} failed`,
        description: e.data?.message ?? e.message,
        color: "danger",
      });
      return false;
    } finally {
      saving = false;
    }
  }

  onBeforeRouteLeave(() => saveTimes());

  return {
    displayTimeEntries: readonly(displayTimeEntries),
    workingTime,
    breakTime,
    getWorkingHoursForDate,
    setTime,
    selectDay,
    selectedDate,
  };
}

const emptyTimeEntry = (date: Date): SimpleTimeEntry => ({
  start: "",
  end: "",
  date: toISODate(date),
});

const copy = (entries: SimpleTimeEntry[]) => entries.map((t) => ({ ...t }));

// complete entries only, sorted like the server returns them
const cleanUp = (entries: SimpleTimeEntry[]) =>
  entries
    .filter((t) => t.start && t.end)
    .sort((a, b) => a.start.localeCompare(b.start));

function timesEqual(a: SimpleTimeEntry[], b: SimpleTimeEntry[]) {
  const [x, y] = [cleanUp(a), cleanUp(b)];
  return (
    x.length === y.length &&
    x.every((t, i) => t.start === y[i]!.start && t.end === y[i]!.end)
  );
}
