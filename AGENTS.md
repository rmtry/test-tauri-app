# AGENTS.md

Tauri 2 + React 19 + TypeScript (Vite) desktop app. Package manager: yarn.

## Layout

- `src/App.tsx` — app shell (tab list only). No feature logic here.
- `src/modules/<name>/` — frontend features.
- `src-tauri/src/lib.rs` — Tauri builder; registers commands only.
- `src-tauri/src/modules/<name>/` — backend features (`mod.rs`), listed in `modules/mod.rs`.
- `externals/` — third-party code (UniKey); has its own AGENTS.md. Not part of the build.

## Rule: every feature is a module with an agent.md

When adding or changing a feature:

1. Put it in its own folder: `src/modules/<name>/` and/or `src-tauri/src/modules/<name>/`.
   - Frontend: `index.ts` (public exports), components, hooks, `types.ts`, `<name>.css`.
   - Backend: `mod.rs` with `#[tauri::command] pub fn ...`; add `pub mod <name>;` to
     `modules/mod.rs` and the commands to `generate_handler!` in `lib.rs`.
2. Write/update `agent.md` in that folder (keep it short, ~10–20 lines):
   purpose, entry file, public API (commands / exports), state & storage,
   link to the matching module on the other side, gotchas.
3. Keep `agent.md` in sync whenever the module changes.

Start by reading the `agent.md` of the module you are touching instead of scanning all code.

## Current modules

| Module | Frontend | Backend |
|--------|----------|---------|
| home / greet | `src/modules/home` | `src-tauri/src/modules/greet` |
| notes | `src/modules/notes` | `src-tauri/src/modules/notes` (stubs) |
| hid | `src/modules/hid` | `src-tauri/src/modules/hid` |

## Checks

- Frontend: `yarn build` (tsc + vite)
- Backend: `cargo check` in `src-tauri/`
- Tests: `yarn test` (Node built-in runner, files `src/**/*.test.mjs`; no Deno APIs)
- Backend tests: `cargo test` in `src-tauri/`
