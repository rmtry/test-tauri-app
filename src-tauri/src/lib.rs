// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use windows::Win32::Foundation::HANDLE;
use windows::Win32::Devices::{
    SetupDiGetClassDevsA, SetupDiEnumDeviceInfo, SetupDiGetDeviceRegistryPropertyW,
    SetupDiDestroyDeviceInfoList, SPDRP_HARDWAREID, SPDRP_FRIENDLYNAME, SPDRP_MFG,
    SPDRP_LOCATION_INFORMATION, SPDRP_SERIALNUMBER, SPDRP_PHYSICAL_DEVICE_OBJECT_NAME,
    DIGCF_DEVICEINTERFACE, DIGCF_PRESENT, PDSIID_IPROPERTY, PROPSPEC_INIT,
};
use std::os::windows::ffi::{OsStringExt, WideStrExt};

#[derive(Debug, serde::Serialize, serde::Deserialize)]
struct Note {
    id: u64,
    title: String,
    content: String,
}

#[derive(Debug, serde::Serialize, serde::Deserialize)]
struct UsbDevice {
    vendor_id: u16,
    product_id: u16,
    manufacturer: Option<String>,
    product_name: Option<String>,
    serial_number: Option<String>,
    device_path: Option<String>,
}

#[tauri::command]
fn greet(name: &str) -> String {
    let env_value = std::env::var("ENV").unwrap_or_else(|_| "not set".to_string());
    format!("Hello, {}! You've been greeted from Rust! [backendEnv: {}]", name, env_value)
}

#[tauri::command]
fn create_note(_title: String, _content: String) -> Result<u64, String> {
    Ok(0)
}

#[tauri::command]
fn get_notes() -> Result<Vec<Note>, String> {
    Ok(Vec::new())
}

#[tauri::command]
fn update_note(_id: u64, _title: String, _content: String) -> Result<(), String> {
    Ok(())
}

#[tauri::command]
fn delete_note(_id: u64) -> Result<(), String> {
    Ok(())
}

/// List all USB HID devices using SetupAPI
fn list_usb_devices() -> Result<Vec<UsbDevice>, String> {
    let mut devices: Vec<UsbDevice> = Vec::new();
    
    // Get device information set for all USB devices
    unsafe {
        let handle = SetupDiGetClassDevsA(
            None,
            Some(SPDRP_HARDWAREID),
            HANDLE::default(),
            DIGCF_DEVICEINTERFACE | DIGCF_PRESENT,
        );
        
        if handle.0 == 0 || handle.is_null() {
            return Err("Failed to get device information set".to_string());
        }
        
        // Enumerate devices
        let mut i: u32 = 0;
        loop {
            let dev_info_data_size: usize = 1024;
            let mut dev_info_data: Vec<u16> = vec![0u16; dev_info_data_size];
            
            let result = SetupDiEnumDeviceInfo(handle, i, None);
            
            if result.0 == 0 {
                // No more devices
                break;
            }
            
            // Get hardware ID to check for USB VID:PID
            let mut hardware_id_buffer: [u16; 256] = [0; 256];
            let hwid_result = SetupDiGetDeviceRegistryPropertyW(
                handle,
                i,
                Some(SPDRP_HARDWAREID),
                None,
                Some(hardware_id_buffer.as_mut_ptr()),
                hardware_id_buffer.len() as u32 * 2,
                None,
            );
            
            if hwid_result.0 == 0 {
                let hwid_bytes: Vec<u16> = hardware_id_buffer.iter().copied().take_while(|&c| c != 0).collect();
                let hwid_str = String::from_utf16(&hwid_bytes).unwrap_or_default();
                
                if hwid_str.starts_with("USB\\VID_") {
                    if let Some((vid, pid)) = extract_vid_pid_from_hwid(&hwid_str) {
                        // Get friendly name
                        let mut friendly_name_buffer: [u16; 256] = [0; 256];
                        
                        let name_result = SetupDiGetDeviceRegistryPropertyW(
                            handle,
                            i,
                            Some(SPDRP_FRIENDLYNAME),
                            None,
                            Some(friendly_name_buffer.as_mut_ptr()),
                            friendly_name_buffer.len() as u32 * 2,
                            None,
                        );
                        
                        let product_name = if name_result.0 == 0 {
                            let bytes: Vec<u16> = friendly_name_buffer.iter().copied().take_while(|&c| c != 0).collect();
                            String::from_utf16(&bytes).unwrap_or_default()
                        } else {
                            String::new()
                        };
                        
                        // Get manufacturer
                        let mut mfg_buffer: [u16; 256] = [0; 256];
                        let mfg_result = SetupDiGetDeviceRegistryPropertyW(
                            handle,
                            i,
                            Some(SPDRP_MFG),
                            None,
                            Some(mfg_buffer.as_mut_ptr()),
                            mfg_buffer.len() as u32 * 2,
                            None,
                        );
                        
                        let manufacturer = if mfg_result.0 == 0 {
                            let bytes: Vec<u16> = mfg_buffer.iter().copied().take_while(|&c| c != 0).collect();
                            String::from_utf16(&bytes).unwrap_or_default()
                        } else {
                            String::new()
                        };
                        
                        // Get serial number
                        let mut serial_buffer: [u16; 256] = [0; 256];
                        let serial_result = SetupDiGetDeviceRegistryPropertyW(
                            handle,
                            i,
                            Some(SPDRP_SERIALNUMBER),
                            None,
                            Some(serial_buffer.as_mut_ptr()),
                            serial_buffer.len() as u32 * 2,
                            None,
                        );
                        
                        let serial_number = if serial_result.0 == 0 {
                            let bytes: Vec<u16> = serial_buffer.iter().copied().take_while(|&c| c != 0).collect();
                            String::from_utf16(&bytes).unwrap_or_default()
                        } else {
                            String::new()
                        };
                        
                        devices.push(UsbDevice {
                            vendor_id: vid,
                            product_id: pid,
                            manufacturer: Some(manufacturer),
                            product_name: Some(product_name),
                            serial_number: Some(serial_number),
                            device_path: None,
                        });
                    }
                }
            }
            
            i += 1;
        }
        
        // Clean up device information set
        let _ = SetupDiDestroyDeviceInfoList(handle);
    }
    
    Ok(devices)
}

/// Extract VID and PID from hardware ID string
fn extract_vid_pid_from_hwid(hwid: &str) -> Option<(u16, u16)> {
    // Hardware ID format: USB\VID_046E&PID_081D... or USB\VID_046E&REV_10&...&PID_081D...
    
    let vid_match = hwid.split_whitespace()
        .find(|part| part.starts_with("VID_"));
    
    let pid_match = hwid.split_whitespace()
        .find(|part| part.starts_with("&PID_") || part.starts_with("PID_"));

    vid_match.and_then(|vid_part| {
        let vid_hex: String = vid_part[4..].chars().take(4).collect();
        let vid = u16::from_str_radix(&vid_hex, 16).ok()?;
        
        pid_match.and_then(|pid_part| {
            let clean_pid = pid_part.replace('&', "").replace(' ', "");
            let pid_hex: String = clean_pid[4..].chars().take(4).collect();
            let pid = u16::from_str_radix(&pid_hex, 16).ok()?;
            Some((vid, pid))
        })
    })
}

/// Tauri command to list USB devices
#[tauri::command]
fn list_usb_devices_async() -> Result<Vec<UsbDevice>, String> {
    list_usb_devices()
}

/// Tauri command for device added event - lists all current devices
#[tauri::command]
fn on_device_added() -> Result<Vec<UsbDevice>, String> {
    // For now, re-list all devices - in a full implementation, we'd use device notification API
    list_usb_devices()
}

/// Tauri command for device removed event - returns empty for now
#[tauri::command]
fn on_device_removed() -> Result<Vec<UsbDevice>, String> {
    // Device removal detection would require:
    // 1. Registering for WPD_DEVICE events or USB notify changes
    // 2. Comparing current device list with previous snapshot
    // For now, return empty - implement proper event handling in a future step
    Ok(Vec::new())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet, 
            create_note, 
            get_notes, 
            update_note, 
            delete_note,
            list_usb_devices_async,
            on_device_added,
            on_device_removed
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
