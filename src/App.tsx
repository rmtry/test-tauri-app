import { useState, useEffect } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

interface Note {
  id: string;
  title: string;
  content: string;
}

type Tab = "home" | "notes" | "usb-devices";

interface UsbDevice {
  vendor_id: number;
  product_id: number;
  manufacturer?: string;
  product_name?: string;
  serial_number?: string;
}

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

  // USB devices state
  const [usbDevices, setUsbDevices] = useState<UsbDevice[]>([]);
  const [lastAddedDevice, setLastAddedDevice] = useState<UsbDevice | null>(null);
  const [lastRemovedDevice, setLastRemovedDevice] = useState<UsbDevice | null>(null);

  // Load initial USB devices on mount
  useEffect(() => {
    async function loadDevices() {
      try {
        const devices = await invoke<UsbDevice[]>("list_usb_devices");
        setUsbDevices(devices);
      } catch (error) {
        console.error("Failed to list USB devices:", error);
      }
    }
    loadDevices();
  }, []);

  // Listen for device added events
  useEffect(() => {
    const handleDeviceAdded = async () => {
      try {
        const newDevices = await invoke<UsbDevice[]>("on_device_added");
        setUsbDevices(prev => [...prev, ...newDevices]);
        
        // Find the newly added device (the last one)
        if (newDevices.length > 0) {
          setLastAddedDevice(newDevices[newDevices.length - 1]);
        }
      } catch (error) {
        console.error("Failed to handle device added:", error);
      }
    };

    const handleDeviceRemoved = async () => {
      try {
        const remainingDevices = await invoke<UsbDevice[]>("on_device_removed");
        
        // Find which device was removed by comparing with current devices
        const currentDeviceIds = new Set(usbDevices.map(d => `${d.vendor_id}:${d.product_id}`));
        const removedDevices: UsbDevice[] = [];
        
        for (const device of usbDevices) {
          if (!currentDeviceIds.has(`${device.vendor_id}:${device.product_id}`)) {
            removedDevices.push(device);
          }
        }
        
        setUsbDevices(remainingDevices);
        
        // Set the last removed device
        if (removedDevices.length > 0) {
          setLastRemovedDevice(removedDevices[removedDevices.length - 1]);
        }
      } catch (error) {
        console.error("Failed to handle device removed:", error);
      }
    };

    // Subscribe to USB events
    invoke<void>("on_device_added").then(handleDeviceAdded).catch(console.error);
    invoke<void>("on_device_removed").then(handleDeviceRemoved).catch(console.error);

    return () => {
      // Cleanup is not needed as we're using invoke which doesn't create subscriptions
    };
  }, [usbDevices]);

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
        <button 
          className={activeTab === "usb-devices" ? "tab active" : "tab"}
          onClick={() => setActiveTab("usb-devices")}
        >
          USB Devices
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

      {/* USB Devices Tab */}
      {activeTab === "usb-devices" && (
        <div className="content usb-devices-app">
          <h1>USB Device Monitor</h1>
          
          <div className="usb-monitor-container">
            {/* Current Connected Devices */}
            <div className="usb-section">
              <h2>Current Connected Devices ({usbDevices.length})</h2>
              <div className="usb-device-list">
                {usbDevices.map((device, index) => (
                  <div key={index} className="usb-device-item">
                    <span className="usb-vendor-id">VID: 0x{device.vendor_id.toString(16).toUpperCase().padStart(4, '0')}</span>
                    <span className="usb-product-id">PID: 0x{device.product_id.toString(16).toUpperCase().padStart(4, '0')}</span>
                    {device.manufacturer && (
                      <span className="usb-manufacturer">Manufacturer: {device.manufacturer}</span>
                    )}
                    {device.product_name && (
                      <span className="usb-product-name">Product: {device.product_name}</span>
                    )}
                    {device.serial_number && (
                      <span className="usb-serial-number">Serial: {device.serial_number}</span>
                    )}
                  </div>
                ))}
                {usbDevices.length === 0 && (
                  <p className="empty-state">No USB devices connected.</p>
                )}
              </div>
            </div>

            {/* Device Just Added */}
            {lastAddedDevice && (
              <div className="usb-section usb-added-section">
                <h2>🎉 Device Just Added</h2>
                <div className="usb-device-item added-highlight">
                  <span className="usb-vendor-id">VID: 0x{lastAddedDevice.vendor_id.toString(16).toUpperCase().padStart(4, '0')}</span>
                  <span className="usb-product-id">PID: 0x{lastAddedDevice.product_id.toString(16).toUpperCase().padStart(4, '0')}</span>
                  {lastAddedDevice.manufacturer && (
                    <span className="usb-manufacturer">Manufacturer: {lastAddedDevice.manufacturer}</span>
                  )}
                  {lastAddedDevice.product_name && (
                    <span className="usb-product-name">Product: {lastAddedDevice.product_name}</span>
                  )}
                  {lastAddedDevice.serial_number && (
                    <span className="usb-serial-number">Serial: {lastAddedDevice.serial_number}</span>
                  )}
                </div>
              </div>
            )}

            {/* Device Just Removed */}
            {lastRemovedDevice && (
              <div className="usb-section usb-removed-section">
                <h2>⚠️ Device Just Removed</h2>
                <div className="usb-device-item removed-highlight">
                  <span className="usb-vendor-id">VID: 0x{lastRemovedDevice.vendor_id.toString(16).toUpperCase().padStart(4, '0')}</span>
                  <span className="usb-product-id">PID: 0x{lastRemovedDevice.product_id.toString(16).toUpperCase().padStart(4, '0')}</span>
                  {lastRemovedDevice.manufacturer && (
                    <span className="usb-manufacturer">Manufacturer: {lastRemovedDevice.manufacturer}</span>
                  )}
                  {lastRemovedDevice.product_name && (
                    <span className="usb-product-name">Product: {lastRemovedDevice.product_name}</span>
                  )}
                  {lastRemovedDevice.serial_number && (
                    <span className="usb-serial-number">Serial: {lastRemovedDevice.serial_number}</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
