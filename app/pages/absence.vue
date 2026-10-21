<script lang="ts" setup>
import { type DateRange, type DateValue } from "sit-onyx";
import { absenceTypes } from "~~/server/db/schema";
import type { SaveAbsencesBody } from "#shared/types/absence.ts";

definePageMeta({
  middleware: ["auth"],
});

const viewMonth = useState<DateValue>(() => new Date());
const { getAbsence, saveAbsences } = useAbsences(viewMonth);

const selectedRange = useState<DateRange>(() => ({
  start: new Date(),
  end: new Date(),
}));
const type = ref<SaveAbsencesBody["type"]>(null);
const typeLabels: Record<(typeof absenceTypes)[number], string> = {
  U: "Urlaub",
  UH: "Urlaub ½ Tag",
  K: "Krank",
  KR: "Krank Restzeit",
  G: "Gleittag",
};
const typeOptions = absenceTypes.map((t) => ({
  value: t,
  label: `${t} – ${typeLabels[t]}`,
}));

async function save() {
  const { start, end = start } = selectedRange.value;
  const saved = await saveAbsences(start, end, type.value);
  if (!saved) return;
  selectedRange.value = { start: new Date(), end: new Date() };
  type.value = null;
}
</script>

<template>
  <OnyxPageLayout no-padding class="px-4 md:px-8 py-4">
    <div class="max-w-xl mx-auto">
      <div class="flex flex-col items-center">
        <h2>Abwesenheit</h2>
        <OnyxCalendar
          v-model="selectedRange"
          v-model:view-month="viewMonth"
          small
          selectionMode="range"
          class="w-full max-w-xl"
        >
          <template #day="{ date }">
            <div class="w-full flex justify-center items-center relative">
              <span class="h-1 -top-1 absolute text-gray-400 text-xs">
                {{ getAbsence(date) }}
              </span>
            </div>
          </template>
        </OnyxCalendar>
      </div>
      <div class="mt-4">
        <OnyxSelect
          v-model="type"
          label="Abwesenheits Typ"
          placeholder="Arbeiten"
          list-label="Abwesenheits typen"
          :options="typeOptions"
        />
      </div>
    </div>
    <template #footer>
      <div class="max-w-xl mx-auto">
        <OnyxButton label="Speichern" @click="save" class="w-full" />
      </div>
    </template>
  </OnyxPageLayout>
</template>
