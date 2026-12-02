<script lang="ts" setup>
defineProps<{
  start: string;
  end: string;
}>();

const emit = defineEmits<{
  "update:start": [value: string];
  "update:end": [value: string];
  remove: [];
}>();
</script>

<template>
  <div class="flex gap-4">
    <UFormField label="Start" class="flex-1">
      <UInput
        type="time"
        :model-value="start"
        class="w-full"
        @update:model-value="(v) => emit('update:start', v)"
      />
    </UFormField>
    <UFormField label="Ende" class="flex-1">
      <UInput
        type="time"
        :model-value="end"
        class="w-full"
        @update:model-value="(v) => emit('update:end', v)"
      />
    </UFormField>
    <div class="w-8 flex items-center">
      <template v-if="start || end">
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          aria-label="Eintrag löschen"
          class="self-end"
          @click="emit('remove')"
        />
      </template>
    </div>
  </div>
</template>
