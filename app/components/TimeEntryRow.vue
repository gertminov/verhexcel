<script lang="ts" setup>
const start = defineModel<string>("start", { required: true });
const end = defineModel<string>("end", { required: true });

const emit = defineEmits<{
  remove: [];
}>();
</script>

<template>
  <div class="flex gap-4">
    <UFormField label="Start" class="flex-1">
      <UInput
        type="time"
        v-model="start"
        class="w-full"
      />
    </UFormField>
    <UFormField label="Ende" class="flex-1">
      <UInput
        type="time"
        v-model="end"
        class="w-full"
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
