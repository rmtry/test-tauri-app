# notes (backend)

CRUD command **stubs** for sticky notes. They do nothing yet: the frontend
`notes` module stores notes in `localStorage` and does not call these.

- **File:** `mod.rs`
- **Type:** `Note { id: u64, title: String, content: String }` (serde)
- **Commands** (all no-ops):
  - `create_note(title, content) -> Result<u64, String>` → `Ok(0)`
  - `get_notes() -> Result<Vec<Note>, String>` → `Ok(vec![])`
  - `update_note(id, title, content) -> Result<(), String>`
  - `delete_note(id) -> Result<(), String>`
- **Registered in:** `src-tauri/src/lib.rs` as `notes::<command>`.
- **Gotcha:** frontend note ids are `string` (`Date.now().toString()`), backend uses `u64`.
  Reconcile before wiring real persistence.
