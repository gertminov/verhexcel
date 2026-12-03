<script lang="ts" setup>
import { templateTitle } from "~~/utils/time.ts";
import { type TimeTemplate, type Weekday, weekdays } from "#shared/types/time-template.ts";

type Time = TimeTemplate["times"][number];

const times = defineModel<TimeTemplate["times"]>("times", { required: true });

const props = defineProps<{
  days: Weekday[];
}>();

const title = computed(
  () => templateTitle({ days: props.days, times: times.value }) || "Vorlage",
);

const emit = defineEmits<{
  "toggle-day": [day: Weekday];
  remove: [];
}>();

function updateTime(idx: number, patch: Partial<Time>) {
  times.value = times.value.with(idx, { ...times.value[idx]!, ...patch });
}
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex justify-between">
        <div class="font-bold">{{ title }}</div>
        <UButton
          icon="i-lucide-trash"
          variant="ghost"
          color="neutral"
          aria-label="Vorlage löschen"
          @click="emit('remove')"
        />
      </div>
    </template>
    <template v-for="(time, idx) in times" :key="idx">
      <TimeEntryRow
        :start="time.start"
        :end="time.end"
        @update:start="updateTime(idx, { start: $event })"
        @update:end="updateTime(idx, { end: $event })"
        @remove="times = times.toSpliced(idx, 1)"
      />
    </template>
    <UButton
      icon="i-lucide-plus"
      variant="outline"
      color="neutral"
      class="mt-4"
      block
      @click="times = [...times, { start: '', end: '' }]"
    >
      Zeit hinzufügen
    </UButton>

    <div class="pt-4">
      <h3>Für Tage:</h3>
      <div class="flex gap-4 pt-2 justify-center">
        <template v-for="day in weekdays" :key="day">
          <UButton
            :variant="days.includes(day) ? 'solid' : 'outline'"
            color="neutral"
            class="rounded-full size-10 padding-2 text-center"
            size="sm"
            block
            @click="emit('toggle-day', day)"
          >
            {{ day }}
          </UButton>
        </template>
      </div>
    </div>
  </UCard>
</template>
