# Settings: failed template load must not wipe templates

Status: needs-triage

## Goal

`app/pages/settings.vue:25-28` seeds `templates` from `useFetch("/api/time-templates")`. If the fetch fails, `data` is `null`, `templates` becomes `[]`, and "Speichern" sends `PUT []`, which deletes all of the user's templates on the server.

## Changes

- Read `error` from the `useFetch` result.
- On error: show the error (e.g. `UAlert` with `extractErrorMessage`) and disable the save button. Do not render an empty editable list as if it were the real state.

## Acceptance

- With `/api/time-templates` failing (e.g. throw in the handler), the page shows an error and nothing can be saved.
- Normal load and save unchanged.
- `pnpm typecheck` passes.
