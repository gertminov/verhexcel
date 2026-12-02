# Save time templates to the database

Status: needs-triage

## Goal

`app/pages/settings.vue` lets the user build time templates (time ranges + weekdays) but keeps them only in memory. Persist them per user, load them on page open.

## Steps

1. **Schema** (`server/db/schema.ts`): add `timeTemplates` table: `id`, `userId` (FK `users.id`, cascade), `days` and `times` as `text({ mode: "json" }).$type<…>()`. Move `weekdays` const there (like `absenceTypes`). Run `pnpm db:generate`.
2. **Shared types** (`shared/types/timeTemplate.ts`): `TimeTemplate` from `$inferSelect`, zod `saveTimeTemplatesBody` = array of `{ days: z.enum(weekdays).array(), times: { start, end }[] }`. Times `HH:MM`, `start < end`. Refine: no weekday in more than one template.
3. **API**: `server/api/time-templates.get.ts` returns the user's templates. `server/api/time-templates.put.ts` replaces all of them in one `db.batch` (delete + insert), same pattern as `absences.put.ts`.
4. **Page**: load with `useFetch("/api/time-templates")`, drop local `Template` type and `createTemplate` ids in favour of the shared type. Add a "Speichern" button that PUTs the list. Error toast like `useAbsences.saveAbsences`. Empty time rows are dropped before saving.

## Acceptance

- `pnpm typecheck` and `pnpm build` pass.
- Templates survive a reload and are per user.
- Server rejects a weekday used in two templates and invalid times.

## Out of scope

- Applying templates on the times page.
