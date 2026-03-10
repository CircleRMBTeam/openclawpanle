use serde::Serialize;
use std::process::Command;

const MINIMUM_NODE_MAJOR_VERSION: u32 = 22;

#[derive(Serialize)]
pub struct NodeEnvironmentStatus {
    available: bool,
    version: Option<String>,
    error: Option<String>,
}

#[tauri::command]
pub fn check_node_environment() -> NodeEnvironmentStatus {
    match Command::new("node").arg("--version").output() {
        Ok(output) if output.status.success() => {
            let version = String::from_utf8_lossy(&output.stdout).trim().to_string();
            let available = parse_node_major_version(&version)
                .map(|major| major >= MINIMUM_NODE_MAJOR_VERSION)
                .unwrap_or(false);
            let error = if available {
                None
            } else {
                Some(format!("需要 Node >= {MINIMUM_NODE_MAJOR_VERSION}"))
            };

            NodeEnvironmentStatus {
                available,
                version: Some(version),
                error,
            }
        }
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

pub(crate) fn has_supported_node_environment() -> bool {
    check_node_environment().available
}

fn parse_node_major_version(version: &str) -> Option<u32> {
    version
        .trim()
        .trim_start_matches('v')
        .split('.')
        .next()?
        .parse::<u32>()
        .ok()
}
