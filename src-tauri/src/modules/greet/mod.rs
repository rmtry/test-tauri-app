//! Greet feature: demo command that echoes a name plus the backend `ENV` var.

#[tauri::command]
pub fn greet(name: &str) -> String {
    let env_value = std::env::var("ENV").unwrap_or_else(|_| "not set".to_string());

    format!("Hello, {}! You've been greeted from Rust! [backendEnv: {}]", name, env_value)
}
