use serde::Serialize;
use serde_json::Value;
use std::env;
use std::fs;
use std::net::{SocketAddr, TcpStream, ToSocketAddrs};
use std::path::Path;
use std::process::Command;
use std::time::Duration;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OpenClawStatus {
    pub(crate) installed: bool,
    pub(crate) running: bool,
    pub(crate) version: Option<String>,
    pub(crate) gateway_status: Option<String>,
    pub(crate) health_status: Option<String>,
    pub(crate) note: Option<String>,
    pub(crate) error: Option<String>,
    pub(crate) gateway_url: Option<String>,
}

#[tauri::command]
pub async fn check_openclaw_status() -> OpenClawStatus {
    tauri::async_runtime::spawn_blocking(check_openclaw_status_blocking)
        .await
        .unwrap_or_else(|error| OpenClawStatus {
            installed: false,
            running: false,
            version: None,
            gateway_status: None,
            health_status: None,
            note: Some("OpenClaw 状态检测任务执行失败。".to_string()),
            error: Some(error.to_string()),
            gateway_url: None,
        })
}

pub(crate) fn check_openclaw_status_blocking() -> OpenClawStatus {
    let command = resolve_openclaw_command();
    let config_path = openclaw_config_path();
    let config_json = read_openclaw_config(&config_path);
    let cli_version = run_openclaw_command(&command, &["--version"])
        .ok()
        .and_then(|stdout| parse_openclaw_version(&stdout));

    let config_exists = config_json.is_some();
    let cli_exists = command_exists(&command);
    let installed = config_exists || cli_exists;

    if !installed {
        return OpenClawStatus {
            installed: false,
            running: false,
            version: None,
            gateway_status: None,
            health_status: None,
            note: Some("未检测到 OpenClaw 配置或 CLI。".to_string()),
            error: None,
            gateway_url: None,
        };
    }

    let version = config_json
        .as_ref()
        .and_then(read_meta_version)
        .or(cli_version);

    let bind_host = config_json
        .as_ref()
        .and_then(read_gateway_bind_host)
        .unwrap_or_else(|| "127.0.0.1".to_string());
    let port = config_json.as_ref().and_then(read_gateway_port).unwrap_or(18789);

    let running = is_port_open(&bind_host, port, Duration::from_millis(220))
        || (bind_host != "127.0.0.1"
            && is_port_open("127.0.0.1", port, Duration::from_millis(220)));

    let gateway_status = Some(if running { "running" } else { "stopped" }.to_string());
    let health_status = Some(if running { "ok" } else { "offline" }.to_string());
    let gateway_url = build_gateway_url(config_json.as_ref(), &bind_host, port);

    let note = if running {
        Some(format!("通过本地配置端口 {port} 检测到 Gateway 正在监听。"))
    } else if config_exists {
        Some(format!("已读取本地配置端口 {port}，但当前未检测到监听。"))
    } else {
        Some("已检测到 OpenClaw CLI，但尚未发现本地配置文件。".to_string())
    };

    OpenClawStatus {
        installed,
        running,
        version,
        gateway_status,
        health_status,
        note,
        error: None,
        gateway_url,
    }
}

pub(crate) fn resolve_openclaw_command() -> String {
    #[cfg(target_os = "windows")]
    {
        if let Ok(app_data) = env::var("APPDATA") {
            let candidate = format!("{app_data}\\npm\\openclaw.cmd");

            if Path::new(&candidate).exists() {
                return candidate;
            }
        }
    }

    #[cfg(target_os = "windows")]
    {
        if let Ok(output) = Command::new("where.exe").arg("openclaw").output() {
            if output.status.success() {
                let stdout = String::from_utf8_lossy(&output.stdout);

                for line in stdout.lines() {
                    let candidate = line.trim();

                    if candidate.ends_with("openclaw.cmd") {
                        return candidate.to_string();
                    }
                }

                if let Some(first) = stdout.lines().next() {
                    let candidate = first.trim();

                    if !candidate.is_empty() {
                        return candidate.to_string();
                    }
                }
            }
        }
    }

    "openclaw".to_string()
}

pub(crate) fn command_exists(command: &str) -> bool {
    if let Ok(output) = Command::new(command).arg("--version").output() {
        return output.status.success();
    }

    false
}

fn run_openclaw_command(command: &str, args: &[&str]) -> Result<String, String> {
    let output = Command::new(command)
        .args(args)
        .output()
        .map_err(|error| error.to_string())?;

    if output.status.success() {
        return Ok(String::from_utf8_lossy(&output.stdout).trim().to_string());
    }

    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();

    if stderr.is_empty() {
        return Err(format!("{command} {:?} 执行失败", args));
    }

    Err(stderr)
}

fn parse_openclaw_version(stdout: &str) -> Option<String> {
    let trimmed = stdout.trim();

    if trimmed.is_empty() {
        return None;
    }

    Some(trimmed.to_string())
}

pub(crate) fn openclaw_config_path() -> String {
    let home = env::var("USERPROFILE")
        .or_else(|_| env::var("HOME"))
        .unwrap_or_else(|_| ".".to_string());
    format!("{home}\\.openclaw\\openclaw.json")
}

pub(crate) fn openclaw_config_exists() -> bool {
    Path::new(&openclaw_config_path()).exists()
}

fn read_openclaw_config(path: &str) -> Option<Value> {
    let content = fs::read_to_string(path).ok()?;
    serde_json::from_str::<Value>(&content).ok()
}

fn read_meta_version(value: &Value) -> Option<String> {
    value.get("meta")?.get("lastTouchedVersion")?.as_str().map(ToString::to_string)
}

fn read_gateway_port(value: &Value) -> Option<u16> {
    let raw = value.get("gateway")?.get("port")?.as_u64()?;
    u16::try_from(raw).ok()
}

fn read_gateway_bind_host(value: &Value) -> Option<String> {
    if let Some(host) = value
        .get("gateway")
        .and_then(|gateway| gateway.get("bindHost"))
        .and_then(Value::as_str)
    {
        return Some(host.to_string());
    }

    let bind_mode = value
        .get("gateway")
        .and_then(|gateway| gateway.get("bind"))
        .and_then(Value::as_str)?;

    match bind_mode {
        "loopback" => Some("127.0.0.1".to_string()),
        _ => None,
    }
}

fn build_gateway_url(config_json: Option<&Value>, bind_host: &str, port: u16) -> Option<String> {
    let host = if bind_host.is_empty() { "127.0.0.1" } else { bind_host };
    let mut url = format!("http://{host}:{port}/");

    let token = config_json
        .and_then(read_gateway_token)
        .filter(|value| !value.is_empty());

    if let Some(token) = token {
        url.push('#');
        url.push_str("token=");
        url.push_str(&token);
    }

    Some(url)
}

fn read_gateway_token(value: &Value) -> Option<String> {
    value
        .get("gateway")?
        .get("auth")?
        .get("token")?
        .as_str()
        .map(str::trim)
        .filter(|token| !token.is_empty())
        .map(ToString::to_string)
}

fn is_port_open(host: &str, port: u16, timeout: Duration) -> bool {
    let target = format!("{host}:{port}");
    let addrs: Vec<SocketAddr> = match target.to_socket_addrs() {
        Ok(addrs) => addrs.collect(),
        Err(_) => return false,
    };

    for addr in addrs {
        if TcpStream::connect_timeout(&addr, timeout).is_ok() {
            return true;
        }
    }

    false
}
