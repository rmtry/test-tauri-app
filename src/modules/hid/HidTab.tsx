import { useEffect, useState } from "react";
import {
  describeDevice,
  disconnectDevice,
  getConnectedHidDevices,
  onHidDeviceConnected,
  onHidDeviceDisconnected,
} from "./api";
import type { HidDevice } from "./types";
import "./hid.css";

interface LogEntry {
  time: string;
  kind: "list" | "connected" | "disconnected" | "error";
  text: string;
}

export function HidTab() {
  const [log, setLog] = useState<LogEntry[]>([]);

  const append = (kind: LogEntry["kind"], text: string) =>
    setLog((prev) => [{ time: new Date().toLocaleTimeString(), kind, text }, ...prev].slice(0, 200));

  const [selected, setSelected] = useState<HidDevice | null>(null);

  async function refresh() {
    try {
      const devices = await getConnectedHidDevices();
      console.log("[hid] connected devices", devices);
      append("list", `${devices.length} device(s): ` + devices.map(describeDevice).join(", "));
    } catch (e) {
      console.error("[hid] get_connected_hid_devices failed", e);
      append("error", String(e));
    }
  }

  async function disconnect() {
    if (!selected) return;
    try {
      await disconnectDevice(selected.vendorId, selected.productId);
      append("connected", `disconnected ${describeDevice(selected)}`);
      setSelected(null);
    } catch (e) {
      console.error("[hid] disconnect_device failed", e);
      append("error", String(e));
    }
  }

  useEffect(() => {
    // listen() is async: unlisten once each promise resolves (safe under StrictMode double mount).
    const unlisteners = [
      onHidDeviceConnected((d: HidDevice) => {
        console.log("[hid] device connected", d);
        append("connected", describeDevice(d));
      }),
      onHidDeviceDisconnected((d: HidDevice) => {
        console.log("[hid] device disconnected", d);
        append("disconnected", describeDevice(d));
      }),
    ];
    refresh();
    return () => {
      unlisteners.forEach((p) => p.then((un) => un()));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="content hid-app">
      <h1>HID Devices</h1>
      <div className="row hid-actions">
        <button onClick={refresh}>List connected devices</button>
        <button onClick={() => setLog([])}>Clear log</button>
        <button onClick={disconnect}>Disconnect selected device</button>
      </div>
      <p className="hid-hint">Plug or unplug a device. Full payloads are logged to the devtools console.</p>
      <ul className="hid-log">
        {log.map((e, i) => (
          <li key={i} className={`hid-log-${e.kind}`}>
            <span className="hid-log-time">{e.time}</span> [{e.kind}] {e.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
