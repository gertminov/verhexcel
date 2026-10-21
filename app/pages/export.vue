<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
});

const { data: years } = useFetch("/api/export/years");
</script>

<template>
  <OnyxPageLayout no-padding class="px-4 md:px-8 py-4">
    <div class="max-w-xl mx-auto">
      <h2 class="pb-4">Export</h2>
      <ul
          v-if="years?.length"
          class="divide-y divide-slate-200"
      >
        <OnyxListItem
            v-for="year in years"
            :key="year"
            class="flex items-center justify-between"
        >
          {{ year }}
          <OnyxButton
              label="Excel herunterladen"
              @click="navigateTo(`/api/export?year=${year}`, { external: true })"
          />
        </OnyxListItem>
      </ul>
      <p v-else>Keine Einträge vorhanden</p>
    </div>
  </OnyxPageLayout>
</template>
