<script lang="ts" setup>
import {
  type DateValue,
  getLocalTimeZone,
  toCalendarDate,
  today,
} from "@internationalized/date";
import { isWeekend } from "~~/utils/date.ts";
import { type SaveAbsencesBody, typeOptions } from "#shared/types/absence.ts";

definePageMeta({
  middleware: ["auth"],
});

const viewMonth = shallowRef(today(getLocalTimeZone()));
const { getAbsence, getAbsencesBetween, saveAbsences } = useAbsences(viewMonth);

type DateRange = {start: DateValue, end: DateValue}

const selectedRange = shallowRef<DateRange | null>(null);
const range = computed(() => {
  const { start, end } = selectedRange.value ?? {};
  if (!start) return null;
  return { start: toCalendarDate(start), end: toCalendarDate(end ?? start) };
});
const selectedType = shallowRef<SaveAbsencesBody["type"]>(null);
const typePicked = shallowRef(false);

const selectedTypes = computed(() => {
  return new Set(range.value ? getAbsencesBetween(range.value) : []);
});
const mixed = computed(() => selectedTypes.value.size > 1 && !typePicked.value);
watch(selectedTypes, (types) => {
  typePicked.value = false;
  selectedType.value = types.size == 1 ? [...types][0]! : null;
});

function setType(type: SaveAbsencesBody["type"]) {
  selectedType.value = type;
  typePicked.value = true;
}

const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" });
const selectedRangeLabel = computed(() => {
  if (!range.value) return "Kein Zeitraum ausgewählt";
  const { start, end } = range.value;
  const tz = getLocalTimeZone();
  return dateFormat.formatRange(start.toDate(tz), end.toDate(tz));
});

async function save() {
  if (!range.value) return;
  const saved = await saveAbsences(range.value, selectedType.value);
  if (!saved) return;
  selectedRange.value = null;
}
const typePlaceHolder = computed(() => {
  if (!selectedRange.value) return "Datum auswählen"
  if (mixed.value) return "Gemischt"
    else return "Arbeiten"
})
</script>

<template>
  <UMain class="px-4 md:px-8 py-4 flex flex-col">
    <div class="grow max-w-xl mx-auto min-h-0 w-full flex flex-col">
      <div class="flex flex-col items-center">
        <h2 class="text-2xl font-semibold">Abwesenheit</h2>
        <UCalendar
          v-model="selectedRange"
          v-model:placeholder="viewMonth"
          range
          :is-date-disabled="isWeekend"
          :is-date-highlightable="isWeekend"
          :ui="{ cellTrigger: 'size-11 flex-col rounded-md data-disabled:data-selected:bg-primary/15 data-disabled:data-selected:text-muted' }"
        >
          <template #day="{ day }">
            {{ day.day }}
            <span class="text-dimmed text-xs leading-none">
              {{ getAbsence(day) }}
            </span>
          </template>
        </UCalendar>
      </div>
      <div class="mt-4 grow">
        <div class="pb-2">Auswahl: {{ selectedRangeLabel }}</div>
        <div class="flex items-end gap-2">
          <UFormField label="Abwesenheitstyp" class="grow">
            <USelect
              :model-value="selectedType ?? undefined"
              class="w-full"
              :placeholder="typePlaceHolder"
              :items="typeOptions"
              :disabled="!range"
              @update:model-value="setType"
            />
          </UFormField>
          <div class="w-8">
            <template v-if="selectedType">
              <UButton
                aria-label="Abwesenheiten löschen"
                icon="i-lucide-trash"
                square
                color="error"
                :disabled="!selectedTypes.size"
                @click="setType(null)"
              />
            </template>
          </div>
        </div>
      </div>
      <UButton
        label="Speichern"
        block
        class="my-8"
        :disabled="!range || mixed"
        @click="save"
      />
    </div>
  </UMain>
</template>
