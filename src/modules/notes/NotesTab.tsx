import { Provider } from "react-redux";
import { notesStore } from "./store";
import { useNotes } from "./useNotes";
import { noteAdded } from "./notesSlice";
import { sleep } from "./asyncDispatch";
import "./notes.css";

const PENDING_MS = 2000;

export function NotesTab() {
  return (
    <Provider store={notesStore}>
      <NotesBoard />
    </Provider>
  );
}

/**
 * Adds a note after a resolved promise (a 2000ms delay), then dispatches it.
 * Demonstrates the async/await reducer dispatcher end-to-end.
 */
export async function addNoteWithDelay() {
  await sleep(PENDING_MS);
  return notesStore.dispatch(noteAdded());
}
function NotesBoard() {
  const { notes, addNote, updateNote, deleteNote, addNoteAsync } = useNotes();

  return (
    <div className="content notes-app">
      <h1>Sticky Notes</h1>

      <button className="add-note-btn" onClick={addNote}>
        + Add New Note
      </button>

      <button className="add-note-btn" onClick={addNoteAsync}>
        + Add New Note (async, 2000ms delay)
      </button>

      <div className="notes-grid">
        {notes.map((note) => (
          <div key={note.id} className="note-card">
            <input
              type="text"
              value={note.title}
              onChange={(e) => updateNote(note.id, "title", e.target.value)}
              placeholder="Note title..."
              className="note-title"
            />
            <textarea
              value={note.content}
              onChange={(e) => updateNote(note.id, "content", e.target.value)}
              placeholder="Write your note here..."
              className="note-content"
              rows={4}
            />
            <button className="delete-note-btn" onClick={() => deleteNote(note.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>

      {notes.length === 0 && (
        <p className="empty-state">No notes yet. Click "Add New Note" to create one!</p>
      )}
    </div>
  );
}
