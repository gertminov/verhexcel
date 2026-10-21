<script lang="ts" setup>
import {type DateRange, type DateValue} from "sit-onyx";
import {iconTrash} from "@sit-onyx/icons";
import {type SaveAbsencesBody, typeOptions} from "#shared/types/absence.ts";

definePageMeta({
  middleware: ["auth"],
});

const viewMonth = useState<DateValue>(() => new Date());
const { getAbsence, getAbsencesBetween, saveAbsences } = useAbsences(viewMonth);

const selectedRange = useState<DateRange | null>(() => null);
const type = ref<SaveAbsencesBody["type"]>(null);

const mixed = ref(false);
const selectedTypes = computed(() => {
  const range = selectedRange.value;
  return new Set(
    range ? getAbsencesBetween(range.start, range.end ?? range.start) : [],
  );
});
watch(selectedTypes, (types) => {
  mixed.value = types.size > 1;
  type.value = types.size == 1 ? [...types][0]! : null;
});


const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" });
const selectedRangeLabel = computed(() => {
  if (!selectedRange.value) return "Kein Zeitraum ausgewählt";
  const { start, end = start } = selectedRange.value;
  return dateFormat.formatRange(start, end);
});

async function save() {
  if (!selectedRange.value) return;
  const { start, end = start } = selectedRange.value;
  const saved = await saveAbsences(start, end, type.value);
  if (!saved) return;
  selectedRange.value = null;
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
        <div class="pb-2">Auswahl: {{ selectedRangeLabel }}</div>
        <div class="flex items-end gap-2">
          <OnyxSelect
            v-model="type"
            class="grow"
            label="Abwesenheits Typ"
            placeholder="Arbeiten"
            list-label="Abwesenheits typen"
            :options="typeOptions"
            :disabled="!selectedRange"
            :value-label="mixed ? 'Gemischt' : undefined"
            @update:model-value="mixed = false"
          />
          <OnyxIconButton
            label="Abwesenheiten löschen"
            :icon="iconTrash"
            color="danger"
            :disabled="!selectedTypes.size"
            @click="
              type = null;
              mixed = false;
            "
          />
        </div>
      </div>
    </div>
    <template #footer>
      <div class="max-w-xl mx-auto">
        <OnyxButton
          label="Speichern"
          :disabled="!selectedRange || mixed"
          @click="save"
          class="w-full"
        />
      </div>
    </template>
  </OnyxPageLayout>
</template>
