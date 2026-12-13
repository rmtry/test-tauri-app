import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { Note } from "./types";

/** `notes` slice: the list of notes, newest first. Reducers use Immer, so "mutations" are safe. */
const notesSlice = createSlice({
  name: "notes",
  initialState: [] as Note[],
  reducers: {
    noteAdded: {
      reducer(state, action: PayloadAction<Note>) {
        state.unshift(action.payload);
      },
      prepare(note?: Partial<Omit<Note, "id">>) {
        return { payload: { id: nanoid(), title: "New Note", content: "", ...note } };
      },
    },
    noteUpdated(state, action: PayloadAction<{ id: string; field: "title" | "content"; value: string }>) {
      const note = state.find((n) => n.id === action.payload.id);
      if (note) note[action.payload.field] = action.payload.value;
    },
    noteDeleted(state, action: PayloadAction<string>) {
      return state.filter((n) => n.id !== action.payload);
    },
    notesLoaded(_state, action: PayloadAction<Note[]>) {
      return action.payload;
    },
  },
});

export const { noteAdded, noteUpdated, noteDeleted, notesLoaded } = notesSlice.actions;
export const notesReducer = notesSlice.reducer;
