<script lang="ts" setup>
import {type DateValue, type TimeRange} from "sit-onyx";
import {getNextWorkingDay} from "~~/utils/date.ts";
import {useTimes} from "~/composables/useTimes.ts";
import {useAbsences} from "~/composables/useAbsences.ts";

definePageMeta({
  middleware: ["auth"],
});

const viewMonth = useState<DateValue>(() => new Date());
const selectedDate = useState<Date>(() => new Date());

const {times, workingTime, breakTime, addEmptyTimeEntry, getHoursForDay}  = useTimes(selectedDate, viewMonth)

const {isAbsent, getAbsence} = useAbsences(viewMonth)

function handleEndTimeChange(idx: number, value?: string | TimeRange) {
  if (value && idx == times.value.length - 1)
    addEmptyTimeEntry();
}

async function handleSave() {
  let next = getNextWorkingDay(selectedDate.value);
  while (isAbsent(next)) next = getNextWorkingDay(next);
  selectedDate.value = next;
  viewMonth.value = next
}

</script>

<template>
  <OnyxPageLayout no-padding class="px-4 md:px-8 py-4">
    <div class="flex flex-col items-center">
      <h2>Zeiten</h2>
      <OnyxCalendar
        v-model="selectedDate"
        v-model:view-month="viewMonth"
        size="small"
        selection-mode="single"
        :disabled="isAbsent"
        class="w-full max-w-xl"
      >
        <template #day="{ date }">
          <div class="w-full flex justify-center items-center relative">
            <span class="h-1 -top-1 absolute text-gray-400 text-sm">
              {{ [getAbsence(date), getHoursForDay(date)].filter(Boolean).join(" ") }}
            </span>
          </div>
        </template>
      </OnyxCalendar>
    </div>
    <div class="pt-4 grow max-w-xl mx-auto">
      <div class="flex gap-4 justify-between">
        <span> Arbeitszeit: {{ workingTime.toFixed(2) }} </span>
        <span> Pause: {{ breakTime.toFixed(2) }} </span>
      </div>
      <div class="flex flex-col gap-2">
          <template
              v-for="(time, index) in times"
              :key="selectedDate.getTime() + index"
          >
            <div class="flex gap-4">
              <OnyxUnstableTimePicker
                  v-model="time.start"
                  label="Start"
                  class="flex-1"
              />
              <OnyxUnstableTimePicker
                  v-model="time.end"
                  label="Ende"
                  class="flex-1"
                  @update:model-value="(e) => handleEndTimeChange(index, e)"
              />

            </div>
<!--          </template>-->
        </template>
      </div>
    </div>
    <template #footer>
      <div class="max-w-xl mx-auto">
        <OnyxButton label="Speichern" class="w-full" @click="handleSave()"
          />
      </div>
    </template>
  </OnyxPageLayout>
</template>
