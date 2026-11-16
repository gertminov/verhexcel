# Replace Onyx with Nuxt UI (all but the calendar)

Status: ready-for-agent

## Goal

Set up `@nuxt/ui` v4 and rebuild every Onyx component with it, except `OnyxCalendar`. Functionality stays the same. The look may change: prefer Nuxt UI defaults over recreating the Onyx layout.

`OnyxCalendar` and everything `Date`-based around it (`utils/date.ts`, the date handling in `useTimes.ts` / `useAbsences.ts`) stay untouched. Ticket `02-migrate-calendar-to-nuxt-ui.md` migrates them and removes Onyx. Until then `sit-onyx` and `@sit-onyx/nuxt` stay installed next to Nuxt UI. The Onyx calendar may look off in the meantime; it only has to keep working. If Onyx and Nuxt UI cannot run side by side, stop and report instead of pulling the calendar into this ticket.

Use the `nuxt-ui` skill (`.claude/skills/nuxt-ui`) for component APIs. Items marked **verify** were written without Nuxt UI installed; check them against the installed version and take the stated fallback if they do not hold.

## Setup

- Install `@nuxt/ui` and `@iconify-json/lucide`. Add `vue-tsc` as a dev dependency and a `"typecheck": "nuxt typecheck"` script.
- Remove `@sit-onyx/icons`, `@tailwindcss/vite` (Nuxt UI brings Tailwind) and both `@fontsource-variable/*` packages (see fonts below).
- `nuxt.config.ts`: add `@nuxt/ui` to `modules` (keep `@sit-onyx/nuxt` for now), drop the `vite.plugins` tailwind entry and the two `@fontsource-variable/*` entries in `css`.
- `app/assets/css/main.css`: `@import "tailwindcss";` + `@import "@nuxt/ui";`. Set `--font-sans: 'Source Sans 3', ...` and `--font-mono: 'Source Code Pro', ...` in `@theme`. `@nuxt/fonts` (bundled with Nuxt UI) loads them from there.
- Wrap the app in `<UApp :locale="de">` (German ARIA labels, and the calendar in ticket 02; `de` from `@nuxt/ui/locale`).
- Dark mode follows the system setting. That is the Nuxt UI default, so no config is needed. Use semantic colour classes only, so both modes work. No colour mode toggle.
- `@import "tailwindcss"` adds preflight, which the current CSS does not load. Headings lose their default styling: give every `h1` / `h2` explicit classes (for example `text-2xl font-semibold`).

## Component mapping

| Onyx | Nuxt UI | Notes |
|---|---|---|
| `OnyxAppLayout` + `OnyxNavBar` + `OnyxNavItem` (`app/app.vue`) | `UApp` + `UHeader` + `UNavigationMenu` | `app-name`/`logoUrl` go in `#title`, user name in `#right`, mobile menu in `#body` (Onyx did this automatically). Nav items only when logged in. |
| `OnyxPageLayout` (`times`, `absence`, `export`) | `UMain` + container div | The "Speichern" button is a normal full-width button below the content. It does not need to be pinned. |
| `OnyxButton` | `UButton` | `link` → `to`, `mode="outline"` → `variant="outline"`. |
| `OnyxButton` + `navigateTo` (`export.vue`) | `UButton` | ``:to="`/api/export?year=${year}`"`` with `external` replaces the click handler. |
| `OnyxIconButton` (`absence.vue`) | `UButton` | `icon="i-lucide-trash"`, `square`, `color="error"`, `aria-label`. |
| `AuthForm.vue` + `OnyxForm` + `OnyxInput` (`login`, `register`) | `UPageCard` + `UAuthForm` | See "Auth forms" below. Delete `AuthForm.vue`. |
| `OnyxSelect` (`absence.vue`) | `USelect` | `options` → `items`. See "Absence select" below. |
| `OnyxListItem` (`export.vue`) | plain `<li>` | |
| `OnyxUnstableTimePicker` (`times.vue`) | `<UInput type="time">` in a `UFormField` | Keeps `"HH:mm"` strings, so `SimpleTimeEntry` stays as it is. Do not use `UInputTime`; it would force `Time` objects through the model. `setTime` becomes `(idx, field, value: string)`; drop the `TimeRange` guard. |
| `OnyxCalendar` (`times`, `absence`) | stays | Ticket 02. |
| `useToast` from `sit-onyx` | Nuxt UI `useToast` (auto-imported) | `toast.show({ headline, color: "danger" })` → `toast.add({ title, color: "error" })`. |

## Auth forms

- `login.vue` and `register.vue` each render `UAuthForm` inside a centred `UPageCard`. Pass `title`, `fields` (`name`, `type`, `label`, `required`) and `submit`. The `@submit` event carries the form data; the local `reactive` form goes away.
- Show the server error with a `UAlert` in the `#validation` slot. The "Not registered yet?" link goes in `#footer`.
- Keep `type="email"` on the email field and mark all fields `required`.
- `register.vue` prefills the invite code from `route.query.invite`. **Verify** that `AuthFormField` supports a default value. Fallback for that page: `UForm` + `UFormField` + `UInput` with own state.
- **Verify** that `UAuthForm` password fields have the show/hide toggle built in. Fallback: none, the toggle is not required.

## Absence select

- `type` is already `null` when the selection is mixed or empty. Use `:placeholder="mixed ? 'Gemischt' : 'Arbeiten'"`. No `#default` slot or value label is needed.
- **Verify** that a `null` model value shows the placeholder (Reka Select rejects empty-string item values, so do not add an "Arbeiten" item with `value: ""`). The trash button keeps resetting `type` to `null`.

## Cleanup

- Replace raw palette classes with semantic ones (`divide-slate-200` → `divide-default`). The `text-gray-400` labels inside the calendar `#day` slots belong to ticket 02.
- The only remaining Onyx usages are `OnyxCalendar` and the `DateValue` / `DateRange` type imports from `sit-onyx`. No imports from `@sit-onyx/icons`.

## Acceptance

- `pnpm build` and `pnpm typecheck` pass.
- Login, register (invite code prefilled from the query), times (select day, edit times, save jumps to next working day, absent days disabled, hours shown per day) and absence (range select, mixed state, delete, save) work as before.
- Toasts appear when saving fails.
- Nav collapses to a menu on mobile.
- The UI is readable in light and dark mode.

## Out of scope

- Clear button on inputs (Onyx had one, not needed here).
- Schema validation on the auth forms.
- Colour mode toggle.
- Pinned footer for the "Speichern" button.
- Calendar, `CalendarDate` and the date utils (ticket 02).
