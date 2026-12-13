# notes (frontend)

Sticky Notes tab: add / edit / delete notes. State in a module-local Redux Toolkit store,
persisted to `localStorage`.

- **Entry:** `NotesTab.tsx` (exported from `index.ts`), mounted by `src/App.tsx` tab `"notes"`.
  It wraps the UI in `<Provider store={notesStore}>`. The store is local to this module, not app-wide.
- **Redux Toolkit** (`@reduxjs/toolkit` 2 + `react-redux` 9):
  - `notesSlice.ts`: `createSlice({ name: "notes" })`, state `Note[]` (newest first). Actions:
    `noteAdded(partial?)` (id via `nanoid`, defaults "New Note"/""), `noteUpdated({ id, field, value })`,
    `noteDeleted(id)`, `notesLoaded(notes)`. Exports `notesReducer`.
  - `store.ts`: `notesStore = configureStore({ reducer: { notes } })`, preloaded from and saved to
    `localStorage["sticky-notes"]` (subscribe). Types: `NotesRootState`, `NotesDispatch`.
  - `useNotes.ts`: typed hooks → `{ notes, addNote(), updateNote(id, field, value), deleteNote(id) }`.
    Only works inside the Provider.
- **Async/await dispatcher** (`asyncDispatch.ts`): the reducer's dispatcher wrapped in an
  async/await module. `sleep(ms = 2000)` yields a promise delay (default 2000ms);
  `dispatchAfter(dispatch, action, delayMs)` awaits that promise, then dispatches the action and
  returns the result. `useAsyncDispatch(delayMs)` returns `{ addNoteAsync, updateNoteAsync,
  deleteNoteAsync }` — async action creators that resolve the promise, then dispatch.
- **Types:** `types.ts` → `Note { id; title; content }` (all strings).
- **Styles:** `notes.css`.
- **Tests:** `notesSlice.test.mjs` (Node `node:test`, imports the `.ts` directly) and
  `asyncDispatch.test.mjs` (awaits the 2000ms promise delay, asserts dispatch order + result).
  Run `yarn test`. Do not use `Deno.*` APIs; tests run on Node.
- **Backend:** none used. Stubs exist in `src-tauri/src/modules/notes` (id is `u64` there).

## Async dispatch usage

```ts
import { useAsyncDispatch } from "./asyncDispatch";

const { addNoteAsync, deleteNoteAsync } = useAsyncDispatch();

await addNoteAsync(); // resolves after 2000ms, then dispatches noteAdded()
await deleteNoteAsync(noteId);
```

The store's synchronous API is untouched; this is a pure async bridge over `dispatch`.