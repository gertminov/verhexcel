# Absence page: derived state and template cleanup

Status: needs-triage

## Goal

Clean up state handling in `app/pages/absence.vue` per Vue best practices and AGENTS.md.

## Changes

- `mixed` (line 28-35) is set by a watcher, which makes it derived state written by hand. Make it a `computed` from `selectedTypes` plus a flag for "user picked a type". Keep the watcher only for seeding `selectedType`, which the user can override.
- The inline multi-statement handlers at lines 89-92 and 103-106 both set the type and reset `mixed`. Replace them with one `setType(type)` function in script.
- Line 97: `v-if` sits on the `UButton`. Move it onto a `<template>` (AGENTS.md rule).
- Primitive refs (`selectedType`, `mixed` if it stays a ref) → `shallowRef`.

## Acceptance

- Behaviour unchanged: selecting a range with one type preselects it, mixed ranges show "Gemischt" and block saving until a type is picked, trash button clears the type.
- `pnpm typecheck` passes.
