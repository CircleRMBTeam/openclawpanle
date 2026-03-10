use std::sync::{Arc, Mutex};
use std::time::Duration;
use tauri::{Manager, State, Url};

mod node_environment;
mod openclaw_installer;
mod openclaw_status;

#[derive(Default, Clone)]
struct AppNavigationState {
    fallback_url: Arc<Mutex<Option<Url>>>,
}

#[tauri::command]
fn set_fallback_url(
    url: String,
    navigation_state: State<'_, AppNavigationState>,
) -> Result<(), String> {
    let parsed = Url::parse(&url).map_err(|error| error.to_string())?;
    let mut fallback_url = navigation_state
        .fallback_url
        .lock()
        .map_err(|_| "fallback url lock failed".to_string())?;
    *fallback_url = Some(parsed);
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppNavigationState::default())
        .manage(openclaw_installer::OpenClawInstallerState::default())
        .setup(|app| {
            let navigation_state = app.state::<AppNavigationState>().inner().clone();

            spawn_gateway_recovery_monitor(app.handle().clone(), navigation_state);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            set_fallback_url,
            node_environment::check_node_environment,
            openclaw_status::check_openclaw_status,
            openclaw_installer::start_openclaw_setup,
            openclaw_installer::start_openclaw_gateway
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn spawn_gateway_recovery_monitor(app: tauri::AppHandle, navigation_state: AppNavigationState) {
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_secs(2));

        let Some(window) = app.get_webview_window("main") else {
            continue;
        };

        let fallback_url = navigation_state
            .fallback_url
            .lock()
            .ok()
            .and_then(|value| value.clone());

        let Some(fallback_url) = fallback_url else {
            continue;
        };

        let current_url = match window.url() {
            Ok(url) => url,
            Err(_) => continue,
        };

        if same_navigation_target(&current_url, &fallback_url) {
            continue;
        }

        let status = openclaw_status::check_openclaw_status_blocking();

        if status.running {
            continue;
        }

        let _ = window.navigate(fallback_url);
    });
}

fn same_navigation_target(current_url: &Url, fallback_url: &Url) -> bool {
    current_url.scheme() == fallback_url.scheme()
        && current_url.host_str() == fallback_url.host_str()
        && current_url.port_or_known_default() == fallback_url.port_or_known_default()
        && current_url.path() == fallback_url.path()
}
