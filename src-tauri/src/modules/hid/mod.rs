//! HID feature: list connected HID devices and emit hotplug events.
//!
//! hidapi has no hotplug API, so a background thread polls every
//! `POLL_INTERVAL`, diffs by device path, and emits connect/disconnect events.

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

use hidapi::{BusType, DeviceInfo, HidApi};
use tauri::{AppHandle, Emitter, Manager, State};

pub const EVENT_CONNECTED: &str = "hid://device-connected";
pub const EVENT_DISCONNECTED: &str = "hid://device-disconnected";
const POLL_INTERVAL: Duration = Duration::from_millis(1000);

/// One HID interface/collection. A single physical device can show up as
/// several entries (one per interface/usage), each with a unique `path`.
#[derive(Debug, Clone, PartialEq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HidDevice {
    pub path: String,
    pub vendor_id: u16,
    pub product_id: u16,
    pub serial_number: Option<String>,
    pub manufacturer: Option<String>,
    pub product: Option<String>,
    pub release_number: u16,
    pub interface_number: i32,
    pub usage_page: u16,
    pub usage: u16,
    pub bus_type: &'static str,
}

impl From<&DeviceInfo> for HidDevice {
    fn from(d: &DeviceInfo) -> Self {
        Self {
            path: d.path().to_string_lossy().into_owned(),
            vendor_id: d.vendor_id(),
            product_id: d.product_id(),
            serial_number: non_empty(d.serial_number()),
            manufacturer: non_empty(d.manufacturer_string()),
            product: non_empty(d.product_string()),
            release_number: d.release_number(),
            interface_number: d.interface_number(),
            usage_page: d.usage_page(),
            usage: d.usage(),
            bus_type: match d.bus_type() {
                BusType::Usb => "usb",
                BusType::Bluetooth => "bluetooth",
                BusType::I2c => "i2c",
                BusType::Spi => "spi",
                _ => "unknown",
            },
        }
    }
}

fn non_empty(s: Option<&str>) -> Option<String> {
    s.filter(|s| !s.is_empty()).map(str::to_owned)
}

/// Shared hidapi context (managed Tauri state).
pub struct HidState(Arc<Mutex<HidApi>>);

fn enumerate(api: &Mutex<HidApi>) -> Result<Vec<HidDevice>, String> {
    let mut api = api.lock().map_err(|e| e.to_string())?;
    api.refresh_devices().map_err(|e| e.to_string())?;
    Ok(api.device_list().map(HidDevice::from).collect())
}

#[tauri::command]
pub fn get_connected_hid_devices(state: State<'_, HidState>) -> Result<Vec<HidDevice>, String> {
    enumerate(&state.0)
}

/// Disconnect a device by vendor/product ID. Returns `Ok(())` even if the
/// device is not currently attached (hidapi treats that as a no-op success).
#[tauri::command]
pub fn disconnect_device(
    state: State<'_, HidState>,
    vendor_id: u16,
    product_id: u16,
) -> Result<(), String> {
    let api = state.0.lock().map_err(|e| e.to_string())?;
    // hidapi 2.6.7 has no disconnect_device(). Opening the device handle and
    // dropping it closes it (HidApi::drop -> hid_close), which is a no-op if
    // the device is not attached — so this resolves Ok even for a stale pair.
    api
        .open(vendor_id, product_id)
        .map_err(|e| e.to_string())?;
    Ok(())
}

/// Create the hidapi context, register it as state, and start the hotplug watcher.
/// Call once from `Builder::setup`.
pub fn init(app: &AppHandle) -> Result<(), String> {
    let api = Arc::new(Mutex::new(HidApi::new().map_err(|e| e.to_string())?));
    app.manage(HidState(api.clone()));

    let app = app.clone();
    thread::Builder::new()
        .name("hid-watcher".into())
        .spawn(move || watch(app, api))
        .map_err(|e| e.to_string())?;
    Ok(())
}

fn watch(app: AppHandle, api: Arc<Mutex<HidApi>>) {
    let to_map = |list: Vec<HidDevice>| -> HashMap<String, HidDevice> {
        list.into_iter().map(|d| (d.path.clone(), d)).collect()
    };
    // Devices present at startup are not reported as "connected".
    let mut known = to_map(enumerate(&api).unwrap_or_default());

    loop {
        thread::sleep(POLL_INTERVAL);
        let current = match enumerate(&api) {
            Ok(list) => to_map(list),
            Err(e) => {
                eprintln!("[hid] enumerate failed: {e}");
                continue;
            }
        };

        for (path, dev) in &current {
            if !known.contains_key(path) {
                let _ = app.emit(EVENT_CONNECTED, dev);
            }
        }
        for (path, dev) in &known {
            if !current.contains_key(path) {
                let _ = app.emit(EVENT_DISCONNECTED, dev);
            }
        }
        known = current;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn enumerates_devices() {
        let api = Mutex::new(HidApi::new().expect("hidapi init"));
        let devices = enumerate(&api).expect("enumerate");
        for d in &devices {
            println!("{:04X}:{:04X} {:?} {:?} [{}]", d.vendor_id, d.product_id, d.manufacturer, d.product, d.bus_type);
        }
    }
}
