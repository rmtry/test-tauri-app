// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
// Features live in `modules/<name>/` — see each module's agent.md.

mod modules;

use modules::{greet, hid, notes};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            hid::init(app.handle())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet::greet,
            hid::get_connected_hid_devices,
            hid::disconnect_device,
            notes::create_note,
            notes::get_notes,
            notes::update_note,
            notes::delete_note,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
