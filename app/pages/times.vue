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
      <div class="flex flex-col gap-2 grow">
        <template
          v-for="(time, index) in displayTimeEntries"
          :key="selectedDate.toString() + index"
        >
          <div class="flex gap-4">
            <UFormField label="Start" class="flex-1">
              <UInput
                type="time"
                :model-value="time.start"
                class="w-full"
                @update:model-value="(v) => setTime(index, 'start', v)"
              />
            </UFormField>
            <UFormField label="Ende" class="flex-1">
              <UInput
                type="time"
                :model-value="time.end"
                class="w-full"
                @update:model-value="(v) => setTime(index, 'end', v)"
              />
            </UFormField>
            <div class="w-8 flex items-center">
              <template v-if="time.start || time.end">
                <UButton
                  icon="i-lucide-trash-2"
                  color="error"
                  variant="ghost"
                  aria-label="Eintrag löschen"
                  class="self-end"
                  @click="removeTime(index)"
                />
              </template>
            </div>
          </div>
        </template>
      </div>
      <UButton label="Speichern" block class="my-8" @click="handleSave()" />
    </div>
  </UMain>
</template>
