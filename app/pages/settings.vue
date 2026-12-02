<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
});
const weekdays = ["Mo", "Di", "Mi", "Do", "Fr"] as const;
type Template = {
  id: string;
  times: { start: string; end: string }[];
  days: (typeof weekdays)[number][];
};

function createTemplate(): Template {
  return {
    id: crypto.randomUUID(),
    days: [],
    times: [{ start: "", end: "" }],
  };
}

const templates = ref<Template[]>([createTemplate(), createTemplate()]);

/** Toggles `day` on the template at `idx`. Enabling it removes `day` from all other templates. */
function toggleDay(idx: number, day: (typeof weekdays)[number]) {
  const template = templates.value[idx];
  if (!template) return;

  if (template.days.includes(day)) {
    template.days = template.days.filter((d) => d !== day);
    return;
  }
  for (const other of templates.value) {
    other.days = other.days.filter((d) => d !== day);
  }
  template.days.push(day);
}
</script>

<template>
  <UMain>
    <div class="max-w-xl mx-auto px-4 md:px-8 py-4">
      <h2 class="pb-4 text-2xl font-semibold">Einstellungen</h2>
      <div class="">
        <h3 class="font-bold">Zeiten Vorlagen</h3>
        <div class="flex flex-col gap-4">
          <template v-for="(template, idx) in templates" :key="template.id">
            <UCard class="relative">
                <div class="absolute top-0 right-0 p-2">
                    <UButton
                      icon="i-lucide-x"
                      variant="ghost"
                      color="neutral"
                      aria-label="Vorlage löschen"
                      @click="templates.splice(idx, 1)"
                    />
                </div>
                <div class="h-2"></div>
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
              />

              <div class="pt-4">
                <h3>Für Tage:</h3>
                <div class="flex gap-4 pt-2 justify-center">
                  <template v-for="day in weekdays" :key="day">
                    <UButton
                      :variant="
                        template.days.includes(day) ? 'solid' : 'outline'
                      "
                      color="neutral"
                      class="rounded-full size-10 padding-4 text-center"
                      block
                      @click="toggleDay(idx, day)"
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
            block
            @click="templates.push(createTemplate())"
          />
        </div>
      </div>
    </div>
  </UMain>
</template>
