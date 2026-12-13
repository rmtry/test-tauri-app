import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type { HidDevice } from "./types";

export const HID_EVENT_CONNECTED = "hid://device-connected";
export const HID_EVENT_DISCONNECTED = "hid://device-disconnected";

export function getConnectedHidDevices(): Promise<HidDevice[]> {
  return invoke<HidDevice[]>("get_connected_hid_devices");
}

export function onHidDeviceConnected(cb: (d: HidDevice) => void): Promise<UnlistenFn> {
  return listen<HidDevice>(HID_EVENT_CONNECTED, (e) => cb(e.payload));
}

export function onHidDeviceDisconnected(cb: (d: HidDevice) => void): Promise<UnlistenFn> {
  return listen<HidDevice>(HID_EVENT_DISCONNECTED, (e) => cb(e.payload));
}

/** "046D:C52B Logitech USB Receiver" */
export function describeDevice(d: HidDevice): string {
  const hex = (n: number) => n.toString(16).toUpperCase().padStart(4, "0");
  const name = [d.manufacturer, d.product].filter(Boolean).join(" ") || "Unknown device";
  return `${hex(d.vendorId)}:${hex(d.productId)} ${name}`;
}
