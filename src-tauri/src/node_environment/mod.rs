use serde::Serialize;
use std::process::Command;

#[derive(Serialize)]
pub struct NodeEnvironmentStatus {
    available: bool,
    version: Option<String>,
    error: Option<String>,
}

#[tauri::command]
pub fn check_node_environment() -> NodeEnvironmentStatus {
    match Command::new("node").arg("--version").output() {
        Ok(output) if output.status.success() => NodeEnvironmentStatus {
            available: true,
            version: Some(String::from_utf8_lossy(&output.stdout).trim().to_string()),
            error: None,
        },
        Ok(output) => NodeEnvironmentStatus {
            available: false,
            version: None,
            error: Some(String::from_utf8_lossy(&output.stderr).trim().to_string()),
        },
        Err(error) => NodeEnvironmentStatus {
            available: false,
            version: None,
            error: Some(error.to_string()),
        },
    }
}
