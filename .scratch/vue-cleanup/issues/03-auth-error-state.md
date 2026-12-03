# Login/register: local error state

Status: needs-triage

## Goal

`app/pages/login.vue:6` uses `useState(() => "")` for the error message. `useState` is app-wide shared state, so an old login error still shows after navigating away and back. `app/pages/register.vue:7` uses `ref("")` for the same thing.

## Changes

- Both pages: `const error = shallowRef("")`.

## Acceptance

- Failed login, navigate to `/register` and back to `/login`: no stale error shown.
- `pnpm typecheck` passes.
