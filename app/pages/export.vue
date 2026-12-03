<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
});

const { data: years } = useFetch("/api/export/years");
</script>

<template>
  <UMain>
    <div class="max-w-xl mx-auto px-4 md:px-8 py-4">
      <h2 class="pb-4 text-2xl font-semibold">Export</h2>
      <template v-if="years?.length">
        <ul class="divide-y divide-default">
          <template v-for="year in years" :key="year">
            <li class="flex items-center justify-between py-2">
              {{ year }}
              <UButton
                label="Excel herunterladen"
                :to="`/api/export?year=${year}`"
                external
              />
            </li>
          </template>
        </ul>
      </template>
      <template v-else>
        <p>Keine Einträge vorhanden</p>
      </template>
    </div>
  </UMain>
</template>
