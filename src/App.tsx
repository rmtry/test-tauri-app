import { useState } from "react";
import { HidTab } from "./modules/hid";
import { HomeTab } from "./modules/home";
import { NotesTab } from "./modules/notes";
import "./App.css";

// App shell: tab navigation only. Each feature lives in src/modules/<name>/ (see its agent.md).
const TABS = [
  { id: "home", label: "Home", Component: HomeTab },
  { id: "notes", label: "Notes App", Component: NotesTab },
  { id: "hid", label: "HID Devices", Component: HidTab },
] as const;

type TabId = (typeof TABS)[number]["id"];

function App() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const Active = TABS.find((t) => t.id === activeTab)!.Component;

  return (
    <main className="container">
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={activeTab === t.id ? "tab active" : "tab"}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <Active />
    </main>
  );
}

export default App;
