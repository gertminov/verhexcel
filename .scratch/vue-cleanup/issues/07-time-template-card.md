# Extract TimeTemplateCard from settings page

Status: needs-triage

## Goal

`app/pages/settings.vue` renders each template card inline: header with title and delete, the time rows, "Zeit hinzufügen", and the weekday toggles. Move the card into `app/components/TimeTemplateCard.vue`. The page keeps the list, loading, saving and the cross-template rules.

## Contract

- `v-model:times`: the card owns editing its time rows (add, remove, edit via `TimeEntryRow`).
- Prop `days: Weekday[]` (read-only). The rule "a weekday belongs to at most one template" spans all templates, so `toggleDay` stays in the page.
- Prop `title: string`. The page passes `templateTitle(template) || \`Vorlage ${idx + 1}\``.
- Emits `toggle-day: [day: Weekday]` and `remove: []`.

`templateTitle` is a pure formatter. Move it to `utils/time.ts` next to `formatTimeRange` if that keeps the page smaller.

## Acceptance

- Behaviour on `/settings` unchanged: add/remove templates and rows, toggle days (toggling a day moves it away from another template), save.
- The card does not mutate its props.
- `pnpm typecheck` passes.

## Order

After `01`, `05` and `06` (all touch `settings.vue`).
