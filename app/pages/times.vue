<script lang="ts" setup>
import {
  type CalendarDate,
  getLocalTimeZone,
  today,
} from "@internationalized/date";
import { getNextWorkingDay } from "~~/utils/date.ts";
import { useTimes } from "~/composables/useTimes.ts";
import { useAbsences } from "~/composables/useAbsences.ts";

definePageMeta({
  middleware: ["auth"],
});


const viewMonth = shallowRef(today(getLocalTimeZone()));

const {
  selectedDate,
  displayTimeEntries,
  workingTime,
  breakTime,
  setTime,
  removeTime,
  selectDay,
  getWorkingHoursForDate,
} = useTimes(viewMonth);

const { isAbsent, getAbsence } = useAbsences(viewMonth);

const updateStart = (index: number, value: string) =>
  setTime(index, "start", value);
const updateEnd = (index: number, value: string) =>
  setTime(index, "end", value);

function handleSave() {
  let next = getNextWorkingDay(selectedDate.value);
  while (isAbsent(next)) next = getNextWorkingDay(next);
  selectDay(next);
  viewMonth.value = next;
}
</script>

<template>
  <UMain class="px-4 md:px-8 py-4 flex flex-col">
    <div class="flex flex-col items-center">
      <!-- <h2 class="text-2xl font-semibold">Zeiten</h2> -->
      <UCalendar
        v-model:placeholder="viewMonth"
        :model-value="selectedDate"
        prevent-deselect
        :is-date-disabled="isAbsent"
        :ui="{ cellTrigger: 'size-11 flex-col rounded-md' }"
        @update:model-value="(d) => selectDay(d as CalendarDate)"
      >
        <template #day="{ day }">
          {{ day.day }}
          <span class="text-dimmed text-xs leading-none">
            {{
              [getAbsence(day), getWorkingHoursForDate(day)]
                .filter(Boolean)
                .join(" ")
            }}
          </span>
        </template>
      </UCalendar>
    </div>
    <div class="pt-4 grow max-w-xl mx-auto min-h-0 w-full flex flex-col">
      <div class="flex gap-4 justify-between">
        <span> Arbeitszeit: {{ workingTime.toFixed(2) }} </span>
        <span> Pause: {{ breakTime.toFixed(2) }} </span>
      </div>
      <div class="flex flex-col gap-2 grow pt-2">
        <template
          v-for="(time, index) in displayTimeEntries"
          :key="selectedDate.toString() + index"
        >
          <TimeEntryRow
            :start="time.start"
            :end="time.end"
            @update:start="updateStart(index, $event)"
            @update:end="updateEnd(index, $event)"
            @remove="removeTime(index)"
          />
        </template>
      </div>
      <div class="mt-4">

          <UButton label="Vorlagen"  variant="outline"  class=""/>
      </div>
      <div class="flex gap-2 my-8 ">
          <UButton label="Speichern" class="grow" block   @click="handleSave()" />
      </div>
    </div>
  </UMain>
</template>
