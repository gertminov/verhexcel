# Small Vue cleanups

Status: needs-triage

## Changes

- `app/pages/export.vue:13,15,27`: move `v-if`/`v-for`/`v-else` from `ul`/`li`/`p` onto `<template>` tags (AGENTS.md rule).
- `app/composables/useAbsences.ts:28`: turn the plain comment "returns false if saving failed" into a JsDoc on `saveAbsences`.
- `app/components/UserProfile.vue`: make `initials` a `computed` and remove the commented-out `<span>` (line 18).
- `app/components/TimeTemplatesModal.vue:13`: `open` → `shallowRef(false)`.
- `app/pages/settings.vue:31`: `saving` → `shallowRef(false)`.

## Acceptance

- No visual or behavioural change.
- `pnpm typecheck` passes.

## Order

After `01` (both touch `settings.vue`).
