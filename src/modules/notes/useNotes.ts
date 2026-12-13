import { useDispatch, useSelector } from "react-redux";
import { noteAdded, noteDeleted, noteUpdated } from "./notesSlice";
import { useAsyncDispatch } from "./asyncDispatch";
import type { NotesDispatch, NotesRootState } from "./store";

const useNotesDispatch = useDispatch.withTypes<NotesDispatch>();
const useNotesSelector = useSelector.withTypes<NotesRootState>();

/** Notes state + actions from the notes store. Must be inside `NotesTab`'s Provider. */
export function useNotes() {
  const notes = useNotesSelector((state) => state.notes);
  const dispatch = useNotesDispatch();
  const { addNoteAsync, updateNoteAsync, deleteNoteAsync } = useAsyncDispatch();

  return {
    notes,
    addNote: () => dispatch(noteAdded()),
    updateNote: (id: string, field: "title" | "content", value: string) =>
      dispatch(noteUpdated({ id, field, value })),
    deleteNote: (id: string) => dispatch(noteDeleted(id)),
    addNoteAsync,
    updateNoteAsync,
    deleteNoteAsync,
  };
}
