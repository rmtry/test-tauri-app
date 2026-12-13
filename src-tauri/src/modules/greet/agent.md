# greet (backend)

Demo command used by the frontend `home` module.

- **File:** `mod.rs`
- **Command:** `greet(name: &str) -> String`
  - Returns `"Hello, {name}! ... [backendEnv: {ENV}]"`; `ENV` env var, or `"not set"`.
- **Registered in:** `src-tauri/src/lib.rs` as `greet::greet`.
- **Frontend caller:** `src/modules/home/HomeTab.tsx` via `invoke("greet", { name })`.
