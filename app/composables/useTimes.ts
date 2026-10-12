import type {TimeEntry, TimesQuery} from "#shared/types/time-entry.ts";
import {filterByDay, toISODate} from "~~/utils/date.ts";
import {type DateValue, type TimeRange, useToast} from "sit-onyx";
import {calcBreaks, parseHours, type SimpleTimeEntry, sumHours} from "~~/utils/time.ts";
import {inspect} from "~~/utils/inspect.ts";

export function useTimes(selectedDate: Ref<Date>, viewMonth: Ref<DateValue>) {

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
        key: () => `times-${query.value.from}/${query.value.to}`
    });

    const serverTimes = computed<Record<string, TimeEntry[]>>(() => {
        const timesByDate: Record<string, TimeEntry[]> = {}
        for (let x of savedTimes.data.value ?? []) {
            let atDate = timesByDate[x.date];
            if (!atDate) {
                atDate = []
            }
            atDate.push(x)
            timesByDate[x.date] = atDate

        }
        return timesByDate
    });

    const selectedTimes = useState<(SimpleTimeEntry)[]>(() =>
        [...getTimesForDate(selectedDate.value, serverTimes.value, true), emptyTimeEntry(selectedDate.value)]
    );

    const workingTime = computed(() =>
        selectedTimes.value.map((t) => parseHours(t.start, t.end)).reduce(sumHours, 0),
    );

    const breakTime = computed(() => calcBreaks(selectedTimes.value).reduce(sumHours, 0));

    function getHoursForDay(date: Date) {
        const entry = getTimesForDate(date, serverTimes.value)
            .map((t) => parseHours(t.start, t.end))
            .reduce(sumHours, 0);

        return entry > 0 ? entry.toFixed(2) : undefined;
    }


    function addEmptyTimeEntry() {
        selectedTimes.value.push({...emptyTimeEntry(selectedDate.value)});
    }


    const toast = useToast();

    watch(selectedDate, saveDay);

    async function saveDay(newDate: Date, oldDate: Date){

        const oldTimes = deepClone(selectedTimes.value);
        selectedTimes.value = [...getTimesForDate(newDate, serverTimes.value, true), emptyTimeEntry(newDate)]

        if (timesEqual(oldTimes, getTimesForDate(oldDate, serverTimes.value))) return

        try {
            await $fetch("/api/times", {
                method: "PUT",
                body: {
                    date: toISODate(oldDate),
                    entries: cleanTimes(oldTimes),
                },
                onRequest () {
                    const date = toISODate(oldDate);
                    savedTimes.data.value = [
                        ...(savedTimes.data.value ?? []).filter((t) => t.date !== date),
                        ...cleanTimes(oldTimes).map((t) => ({...t, date}) as TimeEntry),
                    ];
                },
            });
        } catch (e: any) {
            toast.show({
                headline: `Saving ${toISODate(oldDate)} failed`,
                description: e.data?.message ?? e.message,
                color: "danger",
            });
        } finally {
            await savedTimes.refresh();
        }
    }

    inspect(savedTimes.data)




    return {
        times: selectedTimes,
        workingTime,
        breakTime,
        getHoursForDay,
        addEmptyTimeEntry,
    }
}

const emptyTimeEntry = (date: Date) => ({
    start: "",
    end: "",
    date: toISODate(date),
});

function deepClone<T>(input: T): T {
    return JSON.parse(JSON.stringify(input));
}

function getTimesForDate(date: Date, timesRecord: Record<string, TimeEntry[]>, deep: boolean = false) {
    return deepClone(timesRecord[toISODate(date)] ?? [])
}

function cleanTimes(dirtyTimes: SimpleTimeEntry[]) {
    return dirtyTimes.filter((t) => t.start && t.end);
}


function timesEqual(local: SimpleTimeEntry[], server: SimpleTimeEntry[]) {
    const cleanLocal = cleanTimes(local);
    return cleanLocal.length === server.length
        && cleanLocal.every((t, i) => t.start === server[i]!.start && t.end === server[i]!.end);
}
