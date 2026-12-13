# hid (frontend)

HID Devices tab: lists connected HID devices and logs connect/disconnect events
to the page and to the devtools console.

- **Entry:** `HidTab.tsx` (exported from `index.ts`), mounted by `src/App.tsx` tab `"hid"`.
- **API** (`api.ts`, reuse these in other modules):
  - `getConnectedHidDevices(): Promise<HidDevice[]>` → invokes `get_connected_hid_devices`
  - `onHidDeviceConnected(cb): Promise<UnlistenFn>` → event `hid://device-connected`
  - `onHidDeviceDisconnected(cb): Promise<UnlistenFn>` → event `hid://device-disconnected`
  - `describeDevice(d)` → `"VID:PID Manufacturer Product"`
- **Types:** `types.ts` → `HidDevice` (mirrors the Rust struct, camelCase).
- **State:** a log list in `HidTab`, capped at 200 entries, newest first.
- **Listeners:** registered in `useEffect` and removed on unmount (`listen` is async).
- **Styles:** `hid.css`.
- **Backend:** `src-tauri/src/modules/hid` (polls every 1s; one device can fire several events).
