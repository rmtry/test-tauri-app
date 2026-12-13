import { configureStore } from "@reduxjs/toolkit";
import type { Note } from "./types";
import { notesReducer } from "./notesSlice";

const STORAGE_KEY = "sticky-notes";

function loadNotes(): Note[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

/** Redux store for the notes module, provided by `NotesTab`. */
export const notesStore = configureStore({
  reducer: { notes: notesReducer },
  preloadedState: { notes: loadNotes() },
});

// Persist on every change.
notesStore.subscribe(() => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notesStore.getState().notes));
});

export type NotesRootState = ReturnType<typeof notesStore.getState>;
export type NotesDispatch = typeof notesStore.dispatch;
