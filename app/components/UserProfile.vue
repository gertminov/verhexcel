<script lang="ts" setup>
const {name} = defineProps<{
  name: string | undefined
}>()

function initials(name: string): string{
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  return (parts[0]![0]! + parts[1]![0]).toUpperCase()
}
</script>

<template>
<div class="flex items-center gap-2">
    <template v-if="name">
    <!-- <span>{{name}}</span> -->
     <UAvatar :text="initials(name)" size="lg" />
    </template>
</div>
</template>
