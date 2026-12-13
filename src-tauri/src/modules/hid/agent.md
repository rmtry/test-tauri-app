# hid (backend)

Lists connected HID devices and emits hotplug events. Uses the `hidapi` crate.

- **File:** `mod.rs`
- **Setup:** `hid::init(app.handle())` in `lib.rs` `.setup(...)`: creates a shared
  `HidApi` (managed state `HidState`) and starts the `hid-watcher` thread.
- **Command:** `get_connected_hid_devices() -> Result<Vec<HidDevice>, String>`
  (refreshes the device list every time it is called).
- **Events** (payload = one `HidDevice`):
  - `hid://device-connected`
  - `hid://device-disconnected`
- **Hotplug:** hidapi has no hotplug API, so the watcher polls every 1s and diffs by `path`.
  Devices already plugged in at startup are not emitted.
- **HidDevice** (camelCase JSON): `path, vendorId, productId, serialNumber?, manufacturer?,
  product?, releaseNumber, interfaceNumber, usagePage, usage, busType` ("usb"|"bluetooth"|...).
- **Gotcha:** one physical device can show up as several entries (one per interface/usage
  page), so plugging in one device can fire several events.
- **Frontend:** `src/modules/hid`.
