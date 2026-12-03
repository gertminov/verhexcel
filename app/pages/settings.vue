<script lang="ts" setup>
import { extractErrorMessage } from "~~/utils/error.ts";
import { templateTitle } from "~~/utils/time.ts";
import {
  type SaveTimeTemplatesBody,
  type TimeTemplate,
  type Weekday,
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
            <TimeTemplateCard
              v-model:times="template.times"
              :days="template.days"
              :title="templateTitle(template) || `Vorlage ${idx + 1}`"
              @toggle-day="toggleDay(template, $event)"
              @remove="templates.splice(idx, 1)"
            />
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
