//! Notes feature: CRUD command stubs. Real storage is in the frontend
//! (localStorage); these exist only to define the API contract.

#[derive(Debug, serde::Serialize, serde::Deserialize)]
pub struct Note {
    pub id: u64,
    pub title: String,
    pub content: String,
}

#[tauri::command]
pub fn create_note(_title: String, _content: String) -> Result<u64, String> {
    Ok(0)
}

#[tauri::command]
pub fn get_notes() -> Result<Vec<Note>, String> {
    Ok(Vec::new())
}

#[tauri::command]
pub fn update_note(_id: u64, _title: String, _content: String) -> Result<(), String> {
    Ok(())
}

#[tauri::command]
pub fn delete_note(_id: u64) -> Result<(), String> {
    Ok(())
}
