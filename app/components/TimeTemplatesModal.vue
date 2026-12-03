<script lang="ts" setup>
import type { TimeTemplate } from "#shared/types/time-template.ts";
import { formatTimeRange } from "~~/utils/time";

defineProps<{
  templates: TimeTemplate[] | undefined;
}>();

const emit = defineEmits<{
  apply: [times: TimeTemplate["times"]];
}>();

const open = shallowRef(false);

function applyTemplate(times: TimeTemplate["times"]) {
  emit("apply", times);
  open.value = false;
}
</script>

<template>
  <UModal v-model:open="open" title="Vorlagen">
    <UButton
      label="Vorlagen"
      variant="outline"
      color="neutral"
      class="shrink-0 grow justify-center"
    />
    <template #body>
      <div class="flex flex-col gap-1">
        <template v-for="template in templates" :key="template.id">
          <UButton
            variant="ghost"
            color="neutral"
            :label="formatTimeRange(template.times)"
            @click="applyTemplate(template.times)"
          />
        </template>
        <template v-if="!templates?.length">
          <span class="text-dimmed text-sm p-2">Keine Vorlagen gespeichert</span>
        </template>
      </div>
    </template>
    <template #footer>
      <UButton
        to="/settings"
        label="Vorlagen verwalten"
        icon="i-lucide-settings"
        variant="link"
        color="neutral"
      />
    </template>
  </UModal>
</template>
