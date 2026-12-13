# home (frontend)

Landing tab: framework logos + a "greet" form that calls the Rust backend.

- **Entry:** `HomeTab.tsx` (exported from `index.ts`), mounted by `src/App.tsx` tab `"home"`.
- **State:** local `name`, `greetMsg` (useState).
- **Backend:** `invoke("greet", { name })` → `src-tauri/src/modules/greet`.
- **Styles:** `home.css` (`.logo*`). Shared `.row`, `.content` stay in `src/App.css`.
