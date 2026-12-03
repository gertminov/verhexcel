# Move schema constants to shared

Status: resolved

## Goal

`app/` and `shared/` imported runtime values (`absenceTypes`, `weekdays`) from `~~/server/db/schema`, which pulled `drizzle-orm/sqlite-core` into the client bundle. Reverses the placement decided in `settings/01`.

## Changes

- `absenceTypes` → `shared/types/absence.ts`.
- `weekdays`, `Weekday` → `shared/types/time-template.ts`.
- `server/db/schema.ts` and `server/db/import-xlsx.ts` import them via relative paths (drizzle-kit and plain `node` don't resolve Nuxt aliases).
- `shared/types/*` import only types from the schema (`import type`).
- `times.vue`, `settings.vue` import from `#shared/types/time-template.ts`.

## Acceptance

- `grep -rn "~~/server" app` is empty.
- `pnpm typecheck` passes.
- `pnpm db:generate` reports no schema changes.
