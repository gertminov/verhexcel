# Replace Onyx with Nuxt UI

Status: ready-for-agent

## Goal

Remove `sit-onyx`, `@sit-onyx/nuxt` and `@sit-onyx/icons` and rebuild the UI with `@nuxt/ui` v4. Behaviour stays the same. Calendar dates move to `CalendarDate` from `@internationalized/date`.

Use the `nuxt-ui` skill (`.claude/skills/nuxt-ui`) for component APIs.

## Setup

- Install `@nuxt/ui`, `@internationalized/date` and `@iconify-json/lucide`. Remove `sit-onyx`, `@sit-onyx/nuxt`, `@sit-onyx/icons` and `@tailwindcss/vite` (Nuxt UI brings Tailwind).
- `nuxt.config.ts`: replace `@sit-onyx/nuxt` with `@nuxt/ui` in `modules`, drop the `vite.plugins` tailwind entry.
- `app/assets/css/main.css`: `@import "tailwindcss";` + `@import "@nuxt/ui";`. Keep the Source Sans 3 / Source Code Pro fonts via `--font-sans` / `--font-mono` in `@theme`.
- Wrap the app in `<UApp :locale="de">` (German calendar and ARIA labels; `de` from `@nuxt/ui/locale`).

## Component mapping

| Onyx | Nuxt UI | Notes |
|---|---|---|
| `OnyxAppLayout` + `OnyxNavBar` + `OnyxNavItem` (`app/app.vue`) | `UApp` + `UHeader` + `UNavigationMenu` | `app-name`/`logoUrl` go in `#title`, user name in `#right`, mobile menu in `#body` (Onyx did this automatically). Nav items only when logged in. |
| `OnyxPageLayout` (`times`, `absence`, `export`) | `UMain` + container div | No footer slot. Build the pinned "Speichern" footer with a `sticky bottom-0` div using semantic background/border classes. |
| `OnyxButton` | `UButton` | `link` → `to`, `mode="outline"` → `variant="outline"`. |
| `OnyxIconButton` (`absence.vue`) | `UButton` | `icon="i-lucide-trash"`, `square`, `color="error"`, `aria-label`. |
| `OnyxInput` (`login`, `register`) | `UFormField` + `UInput` | Label lives on `UFormField`. Password inputs get a show/hide toggle in `#trailing` (Onyx had it built in). Keep `type="email"`; add `required` where sensible. |
| `OnyxForm` (`AuthForm.vue`) | native `<form>` | No schema validation needed. |
| `OnyxSelect` (`absence.vue`) | `USelect` | `options` → `items`. "Gemischt" display via `#default` slot (no `value-label`). Verify the `null` model value ("Arbeiten" placeholder) works; Reka Select rejects empty item values. |
| `OnyxListItem` (`export.vue`) | plain `<li>` | |
| `OnyxUnstableTimePicker` (`times.vue`) | `<UInput type="time">` | Keeps `"HH:mm"` strings, so `SimpleTimeEntry` and `setTime` stay as they are. Drop the `TimeRange` guard in `setTime`. |
| `OnyxCalendar` (`times`, `absence`) | `UCalendar` | See below. |
| `useToast` from `sit-onyx` | Nuxt UI `useToast` | `toast.show({ headline, color: "danger" })` → `toast.add({ title, color: "error" })`. |

## Calendar → `CalendarDate`

- Replace `DateValue` / `DateRange` (from `sit-onyx`) with `CalendarDate` and `{ start: CalendarDate, end?: CalendarDate }`.
- `viewMonth` becomes a `CalendarDate` bound with `v-model:placeholder`.
- `selectedDate` in `useTimes.ts` becomes a `CalendarDate`. Its `:key` in `times.vue` uses `toString()` instead of `getTime()`.
- `useTimes.ts`, `useAbsences.ts` and `utils/date.ts` (`toISODate`, `getMonthRange`, `getNextWorkingDay`, `filterByDay`) take `CalendarDate`. `CalendarDate.toString()` is already the ISO date, so `toISODate` may go away. Use `startOfMonth` / `endOfMonth` / `getDayOfWeek` from `@internationalized/date` instead of hand-rolled `Date` math.
- `:disabled="isAbsent"` → `:is-date-disabled="isAbsent"`. `selection-mode="range"` → `range`.
- `#day` replaces the whole cell in Nuxt UI. Render `day.day` yourself and the hours/absence label under it. Override the cell sizes via the `ui` prop so the calendar fills `max-w-xl` and the label fits (see `.nuxt/ui/calendar.ts` for slot names).
- `absence.vue` passes `small`, which is not an Onyx prop. Use `size="sm"` on both calendars if the result looks right.

## Cleanup

- Replace raw palette classes with semantic ones (`text-gray-400` → `text-dimmed`, `divide-slate-200` → `divide-default`).
- No remaining imports from `sit-onyx` or `@sit-onyx/*`.

## Acceptance

- `nuxt build` passes, no type errors.
- Login, register, times (select day, edit times, save jumps to next working day, absent days disabled, hours shown per day) and absence (range select, mixed state, delete, save) work as before.
- Toasts appear when saving fails.
- Nav collapses to a menu on mobile.
- Small assert-based check for the rewritten `utils/date.ts` functions (month range, next working day over a weekend).

## Out of scope

- Clear button on inputs (Onyx had one, not needed here).
- Schema validation on the auth forms.
