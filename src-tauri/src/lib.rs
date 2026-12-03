// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

#[derive(Debug, serde::Serialize, serde::Deserialize)]
struct Note {
    id: u64,
    title: String,
    content: String,
}

#[tauri::command]
fn greet(name: &str) -> String {
    let env_value = std::env::var("ENV").unwrap_or_else(|_| "not set".to_string());

    format!("Hello, {}! You've been greeted from Rust! [backendEnv: {}]", name, env_value)
}

#[tauri::command]
fn create_note(_title: String, _content: String) -> Result<u64, String> {
    // Notes are stored in frontend localStorage for simplicity
    // This is a placeholder to satisfy the API contract
    Ok(0)
}

#[tauri::command]
fn get_notes() -> Result<Vec<Note>, String> {
    // Notes are stored in frontend localStorage for simplicity
    // Return empty vector - frontend manages state
    Ok(Vec::new())
}

#[tauri::command]
fn update_note(_id: u64, _title: String, _content: String) -> Result<(), String> {
    // Notes are stored in frontend localStorage for simplicity
    Ok(())
}

#[tauri::command]
fn delete_note(_id: u64) -> Result<(), String> {
    // Notes are stored in frontend localStorage for simplicity
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet, create_note, get_notes, update_note, delete_note])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
