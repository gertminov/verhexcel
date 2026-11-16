# Bottom navigation bar on mobile

Status: needs-triage

## Goal

On mobile, replace the burger menu in `UHeader` (`app/app.vue`) with a fixed bottom navigation bar, following the Nuxt UI `UNavigationMenu` mobile example. Desktop keeps the horizontal menu in the header.

Reference (Nuxt UI docs example):

```vue
<UNavigationMenu
  :items="items"
  :ui="{
    root: 'justify-around border-t border-default py-2',
    item: 'py-0',
    link: 'flex-col gap-1 px-3',
    linkLeadingIcon: 'size-5',
    linkLabel: 'text-[10px]/3 font-normal'
  }"
  class="w-full"
/>
```

## Changes

- Add an `icon` to each item in `navItems` (`@iconify-json/lucide` is installed):
  - Zeiten: `i-lucide-clock`
  - Abwesenheit: `i-lucide-calendar-off`
  - Export: `i-lucide-file-spreadsheet`
- Remove the `#body` slot from `UHeader`. Hide the burger toggle (`:toggle="false"`; **verify** prop name against the installed version).
- Render the bottom `UNavigationMenu` with the `ui` classes above, fixed to the bottom of the viewport, `bg-default`, only below the `lg` breakpoint (same breakpoint at which `UHeader` hides its center slot). Render it only when `navItems` is non-empty.
- Respect the iOS safe area: `pb-[env(safe-area-inset-bottom)]`.
- Add bottom padding to the page content below `lg` so the bar does not cover it.
- Active state comes from `to` + router; no manual `active` flags.

## Acceptance

- Below `lg`: no burger icon, bottom bar with icon + label for all three routes, current route highlighted, page content not hidden behind the bar.
- `lg` and up: header nav unchanged, no bottom bar.
- Logged out (`/login`, `/register`): no bottom bar.
- Readable in light and dark mode.
- `pnpm typecheck` passes.

## Out of scope

- Moving the user name or adding a logout action to the bottom bar.
