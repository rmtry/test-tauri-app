// Finnish Telex Keyboard Hook for Tauri
// This module handles system-wide keyboard input conversion

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
