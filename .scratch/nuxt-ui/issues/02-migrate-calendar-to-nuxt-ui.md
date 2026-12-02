# Migrate the calendar to Nuxt UI and remove Onyx

Status: resolved

Depends on: `01-replace-onyx-with-nuxt-ui.md` (Nuxt UI is set up, `OnyxCalendar` is the last Onyx usage).

## Goal

Replace `OnyxCalendar` in `times.vue` and `absence.vue` with `UCalendar`, move calendar dates from `Date` to `CalendarDate` from `@internationalized/date`, and remove Onyx from the project. Functionality stays the same. The look may change.

Use the `nuxt-ui` skill (`.claude/skills/nuxt-ui`) for component APIs. Items marked **verify** were written without Nuxt UI installed; check them against the installed version and take the stated fallback if they do not hold.

## Setup

- Install `@internationalized/date` as a direct dependency.
- Remove `sit-onyx` and `@sit-onyx/nuxt`. Drop `@sit-onyx/nuxt` from `modules` in `nuxt.config.ts`.

## Calendar → `UCalendar`

- Replace `DateValue` / `DateRange` (from `sit-onyx`) with `CalendarDate` and `{ start: CalendarDate, end?: CalendarDate }`.
- `viewMonth`, `selectedDate` and `selectedRange` are `useState` today. `CalendarDate` is a class instance and cannot be serialised into the Nuxt payload. Use `shallowRef` for all three.
- `viewMonth` is bound with `v-model:placeholder`.
- `selectedDate`'s `:key` in `times.vue` uses `toString()` instead of `getTime()`.
- Clicking the selected day in `UCalendar` deselects it and emits `undefined`. Add `prevent-deselect` on the times calendar (**verify** the prop name; fallback: keep the `d && selectDay(d)` guard). Then bind `@update:model-value="selectDay"` directly.
- `:disabled="isAbsent"` → `:is-date-disabled="isAbsent"`. `selection-mode="range"` → `range`.
- `#day` replaces the day number. Render `day.day` yourself and the hours/absence label under it. The calendar does not have to fill `max-w-xl`; the only requirement is that number and label are readable and do not overlap. Use `size` or the `ui` prop as needed (see `.nuxt/ui/calendar.ts` for slot names).
- The labels in the `#day` slots use `text-dimmed` instead of `text-gray-400`.
- The range label in `absence.vue` uses `Intl.DateTimeFormat.formatRange`, which needs `Date`. Convert with `start.toDate(getLocalTimeZone())`.

## Date utils and composables

- `useTimes.ts`, `useAbsences.ts` and `utils/date.ts` (`getMonthRange`, `getNextWorkingDay`) take `CalendarDate`. Use `startOfMonth` / `endOfMonth` / `getDayOfWeek` from `@internationalized/date` instead of hand-rolled `Date` math.
- `CalendarDate.toString()` is already the ISO date. Delete `toISODate`.
- `weekdays` in `utils/time.ts` (used by `server/api/absences.put.ts`) also calls `toISODate`. It iterates in UTC but formats with local getters, which gives wrong dates on a server west of UTC. Rewrite it with `parseDate`, `.add({ days: 1 })` and `getDayOfWeek`. Its signature (ISO strings in, ISO strings out) stays.
- Delete `filterByDay`; it has no callers.
- `saveAbsences` and `getAbsencesBetween` take the calendar's `{ start, end }` range instead of separate `from` / `to` arguments.
- Files in `utils/` import each other with relative paths, not `~~/`. Plain `node` cannot resolve `~~`, which is why `node server/utils/xlsx.check.ts` fails today with `Cannot find package '~~'`.

## Acceptance

- `pnpm build` and `pnpm typecheck` pass.
- No remaining imports from `sit-onyx` or `@sit-onyx/*`; the packages are gone from `package.json`.
- Times: select a day, edit times, save jumps to the next working day (skipping weekends and absent days), absent days are disabled, hours and absence type are shown per day.
- Absence: range select, mixed state, delete and save work as before; the absence type is shown per day.
- Changing the month loads that month's times and absences.
- The calendar shows German month and weekday names and is readable in light and dark mode.
- `node utils/date.check.ts` passes: a small assert-based check for month range and next working day over a weekend.
- `node server/utils/xlsx.check.ts` passes again (it covers `weekdays`).

## Out of scope

- Any non-calendar component (done in ticket 01).
