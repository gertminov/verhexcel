# TimeEntryRow v-model and useTimes contract

Status: needs-triage

## Goal

Simplify the data flow between `app/pages/times.vue`, `app/components/TimeEntryRow.vue` and `app/composables/useTimes.ts`.

## Changes

- `TimeEntryRow.vue`: replace the `start`/`end` props and `update:start`/`update:end` emits with `defineModel<string>("start", { required: true })` and `defineModel<string>("end", { required: true })`. Keep the `remove` emit. `settings.vue` already uses `v-model:start`/`v-model:end` and keeps working.
- `times.vue`: drop the `updateStart`/`updateEnd` forwarders (lines 42-45). Call `setTime(index, 'start', $event)` inline. Keep the explicit handlers: entries are readonly and `setTime` creates the trailing empty row.
- `useTimes.ts`: return `readonly(selectedDate)`. A writable ref lets consumers skip `selectDay()` and its save.
- `times.vue`: remove the explicit imports of `useTimes`/`useAbsences` (Nuxt auto-imports them) and the commented-out `<h2>` (line 64).

## Acceptance

- Editing, adding, removing entries and switching days on `/times` work as before, including save on day switch.
- Template editing on `/settings` works as before.
- `pnpm typecheck` passes.
