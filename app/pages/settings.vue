<script lang="ts" setup>
import { extractErrorMessage } from "~~/utils/error.ts";
import { formatTimeRange } from "~~/utils/time.ts";
import {
  type SaveTimeTemplatesBody,
  type TimeTemplate,
  type Weekday,
  weekdays,
} from "#shared/types/time-template.ts";
definePageMeta({
  middleware: ["auth"],
});

type Template = Pick<TimeTemplate, "days" | "times"> & { key: number };

let nextKey = 0;
function createTemplate(
  { days, times }: Pick<TimeTemplate, "days" | "times"> = {
    days: [],
    times: [{ start: "", end: "" }],
  },
): Template {
  return { key: nextKey++, days, times };
}

const { data, error } = await useFetch("/api/time-templates");
const templates = ref<Template[]>(
  data.value?.length ? data.value.map(createTemplate) : [],
);

const toast = useToast();
const saving = shallowRef(false);
async function saveTemplates() {
  const body: SaveTimeTemplatesBody = templates.value
    .map((t) => ({
      days: t.days,
      times: t.times.filter((time) => time.start || time.end),
    }))
    .filter((t) => t.times.length > 0)
  saving.value = true;
  try {
    await $fetch("/api/time-templates", { method: "PUT", body });
    toast.add({ title: "Vorlagen gespeichert", color: "success" });
  } catch (e) {
    toast.add({
      title: "Vorlagen konnten nicht gespeichert werden",
      description: extractErrorMessage(e),
      color: "error",
    });
  } finally {
    saving.value = false;
  }
}

function toggleDay(template: Template, day: Weekday) {
  const wasAssigned = template.days.includes(day);
  //Clear all  templates of this day
  for (const t of templates.value) {
    t.days = t.days.filter((d) => d !== day);
  }
  if (!wasAssigned) {
    template.days.push(day);
  }
}
/** "Mo-Mi, Fr 08:30-12:30": days in week order, runs of 3+ collapsed; earliest start to latest end. */
function templateTitle(template: Template) {
  const runs: Weekday[][] = [];
  weekdays.forEach((day, i) => {
    if (!template.days.includes(day)) return;
    if (i > 0 && template.days.includes(weekdays[i - 1]!)) runs.at(-1)!.push(day);
    else runs.push([day]);
  });
  const days = runs
    .map((r) => (r.length >= 3 ? `${r[0]}-${r.at(-1)}` : r.join(", ")))
    .join(", ");

  const times = formatTimeRange(template.times);

  return [days, times].filter(Boolean).join(" ");
}
</script>

<template>
  <UMain class="flex flex-col">
    <div class="flex flex-1 flex-col w-full max-w-xl mx-auto px-4 md:px-8 py-4">
      <h2 class="pb-4 text-2xl font-semibold">Vorlagen</h2>
      <template v-if="error">
        <UAlert
          color="error"
          icon="i-lucide-circle-alert"
          title="Vorlagen konnten nicht geladen werden"
          :description="extractErrorMessage(error)"
        />
      </template>
      <template v-else>
        <div class="flex flex-1 flex-col gap-4">
          <template v-for="(template, idx) in templates" :key="template.key">
            <UCard class="relative">
                <template #header>
                <div class="flex justify-between">
                    <div class="font-bold">{{ templateTitle(template) || `Vorlage ${idx + 1}` }}</div>
                    <UButton
                      icon="i-lucide-trash"
                      variant="ghost"
                      color="neutral"
                      aria-label="Vorlage löschen"
                      @click="templates.splice(idx, 1)"
                    />
                </div>
                </template>
              <template
                v-for="(time, timeIdx) in template.times"
                :key="timeIdx"
              >
                <TimeEntryRow
                  v-model:start="time.start"
                  v-model:end="time.end"
                  @remove="template.times.splice(timeIdx, 1)"
                />
              </template>
              <UButton
                icon="i-lucide-plus"
                variant="outline"
                color="neutral"
                class="mt-4"
                block
                aria-label="Zeit hinzufügen"
                @click="template.times.push({ start: '', end: '' })"
                >Zeit hinzufügen</UButton>

              <div class="pt-4">
                <h3>Für Tage:</h3>
                <div class="flex gap-4 pt-2 justify-center">
                  <template v-for="day in weekdays" :key="day">
                    <UButton
                      :variant="
                        template.days.includes(day) ? 'solid' : 'outline'
                      "
                      color="neutral"
                      class="rounded-full size-10 padding-2 text-center"
                      size="sm"
                      block
                      @click="toggleDay(template, day)"
                      >{{ day }}</UButton
                    >
                  </template>
                </div>
              </div>
            </UCard>
          </template>
          <UButton
            icon="i-lucide-plus"
            label="Vorlage hinzufügen"
            variant="outline"
            block
            @click="templates.push(createTemplate())"
          />
          <div class="mt-auto pt-4 fixed left-0 right-0 px-4 max-w-xl mx-auto bottom-[calc(var(--bottom-nav-h)+0.5rem)] lg:bottom-4 z-10">
              <UButton
              class=""
                icon="i-lucide-save"
                label="Speichern"
                color="primary"
                block
                :loading="saving"
                @click="saveTemplates"
              />
          </div>
        </div>
      </template>
    </div>
  </UMain>
</template>
