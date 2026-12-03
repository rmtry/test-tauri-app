import { useState, useEffect } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

interface Note {
  id: string;
  title: string;
  content: string;
}

type Tab = "home" | "notes";

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");
  
  // Notes state - using localStorage for persistence
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem("sticky-notes");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save notes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("sticky-notes", JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: "New Note",
      content: "",
    };
    setNotes([newNote, ...notes]);
  };

  const updateNote = (id: string, field: keyof Note, value: string) => {
    setNotes(notes.map(note => 
      note.id === id ? { ...note, [field]: value } : note
    ));
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  async function greet() {
    setGreetMsg(await invoke("greet", { name }));
  }

  return (
    <main className="container">
      {/* Tab Navigation */}
      <div className="tabs">
        <button 
          className={activeTab === "home" ? "tab active" : "tab"}
          onClick={() => setActiveTab("home")}
        >
          Home
        </button>
        <button 
          className={activeTab === "notes" ? "tab active" : "tab"}
          onClick={() => setActiveTab("notes")}
        >
          Notes App
        </button>
      </div>

      {/* Home Tab */}
      {activeTab === "home" && (
        <div className="content">
          <h1>Welcome to Tauri + React</h1>

          <div className="row">
            <a href="https://vite.dev" target="_blank">
              <img src="/vite.svg" className="logo vite" alt="Vite logo" />
            </a>
            <a href="https://tauri.app" target="_blank">
              <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
            </a>
            <a href="https://react.dev" target="_blank">
              <img src={reactLogo} className="logo react" alt="React logo" />
            </a>
          </div>
          <p>Click on the Tauri, Vite, and React logos to learn more.</p>

          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              greet();
            }}
          >
            <input
              id="greet-input"
              onChange={(e) => setName(e.currentTarget.value)}
              placeholder="Enter a name..."
            />
            <button type="submit">Greet</button>
          </form>
          <p>{greetMsg}</p>
        </div>
      )}

      {/* Notes App Tab */}
      {activeTab === "notes" && (
        <div className="content notes-app">
          <h1>Sticky Notes</h1>
          
          <button className="add-note-btn" onClick={addNote}>
            + Add New Note
          </button>

          <div className="notes-grid">
            {notes.map(note => (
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
                <button 
                  className="delete-note-btn"
                  onClick={() => deleteNote(note.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          {notes.length === 0 && (
            <p className="empty-state">No notes yet. Click "Add New Note" to create one!</p>
          )}
        </div>
      )}
    </main>
  );
}

export default App;
