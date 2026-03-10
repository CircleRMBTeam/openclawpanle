use serde::Serialize;
use std::io::{BufRead, BufReader, Read};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter, State};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

#[derive(Default)]
pub struct OpenClawInstallerState {
    running: Arc<Mutex<bool>>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct InstallLogEvent {
    phase: String,
    level: String,
    message: String,
    done: bool,
    success: bool,
}

#[tauri::command]
pub fn start_openclaw_setup(
    app: AppHandle,
    state: State<'_, OpenClawInstallerState>,
) -> Result<(), String> {
    spawn_installer_task(
        app,
        state,
        run_openclaw_setup,
        "OpenClaw 已准备完成，正在等待 Gateway 就绪。",
    )
}

#[tauri::command]
pub fn start_openclaw_gateway(
    app: AppHandle,
    state: State<'_, OpenClawInstallerState>,
) -> Result<(), String> {
    spawn_installer_task(
        app,
        state,
        run_gateway_start_only,
        "Gateway 启动命令已发出，正在等待监听端口就绪。",
    )
}

fn run_openclaw_setup(app: &AppHandle) -> Result<(), String> {
    emit_install_event(
        app.clone(),
        "prepare",
        "info",
        "开始准备 OpenClaw 环境。",
        false,
        false,
    );

    let mut command_path = crate::openclaw_status::resolve_openclaw_command();
    let mut installed = crate::openclaw_status::command_exists(&command_path);

    if !installed {
        if let Err(error) = run_windows_install_script(app) {
            command_path = crate::openclaw_status::resolve_openclaw_command();
            installed = crate::openclaw_status::command_exists(&command_path);

            if !installed {
                return Err(error);
            }

            emit_install_event(
                app.clone(),
                "install",
                "warn",
                "官方安装器在服务刷新阶段失败，但 OpenClaw 已安装完成，继续后续步骤。",
                false,
                false,
            );
        }

        command_path = crate::openclaw_status::resolve_openclaw_command();
        installed = crate::openclaw_status::command_exists(&command_path);

        if !installed {
            return Err("安装脚本执行完成，但仍未找到 openclaw 命令。".to_string());
        }
    } else {
        emit_install_event(
            app.clone(),
            "install",
            "info",
            "已检测到可用的 OpenClaw，跳过安装步骤。",
            false,
            false,
        );
    }

    if !crate::openclaw_status::openclaw_config_exists() {
        run_command_stream(
            app,
            "onboard",
            &command_path,
            &[
                "onboard",
                "--non-interactive",
                "--flow",
                "quickstart",
                "--auth-choice",
                "skip",
                "--gateway-auth",
                "token",
                "--skip-skills",
                "--accept-risk",
            ],
        )?;
    } else {
        emit_install_event(
            app.clone(),
            "onboard",
            "info",
            "已检测到本地 OpenClaw 配置，跳过初始化步骤。",
            false,
            false,
        );
    }

    ensure_minimal_gateway_config(app, &command_path)?;

    start_gateway_background(app, &command_path)?;

    Ok(())
}

fn run_gateway_start_only(app: &AppHandle) -> Result<(), String> {
    emit_install_event(
        app.clone(),
        "prepare",
        "info",
        "开始启动 Gateway。",
        false,
        false,
    );

    let command_path = crate::openclaw_status::resolve_openclaw_command();

    if !crate::openclaw_status::command_exists(&command_path) {
        return Err("未检测到 openclaw 命令，无法启动 Gateway。".to_string());
    }

    start_gateway_background(app, &command_path)?;

    Ok(())
}

fn ensure_minimal_gateway_config(app: &AppHandle, command_path: &str) -> Result<(), String> {
    emit_install_event(
        app.clone(),
        "config",
        "info",
        "正在补齐最小 Gateway 配置。",
        false,
        false,
    );

    run_command_stream(
        app,
        "config",
        command_path,
        &["config", "set", "gateway.mode", "local"],
    )?;
    run_command_stream(
        app,
        "config",
        command_path,
        &["config", "set", "gateway.auth.mode", "token"],
    )?;

    let token = generate_gateway_token();
    run_command_stream(
        app,
        "config",
        command_path,
        &["config", "set", "gateway.auth.token", token.as_str()],
    )?;

    Ok(())
}

#[cfg(target_os = "windows")]
fn run_windows_install_script(app: &AppHandle) -> Result<(), String> {
    run_command_stream(
        app,
        "install",
        "powershell",
        &[
            "-NoProfile",
            "-ExecutionPolicy",
            "Bypass",
            "-Command",
            "& { $script = Join-Path $env:TEMP 'openclaw-install.ps1'; Invoke-WebRequest -UseBasicParsing 'https://openclaw.ai/install.ps1' -OutFile $script; [Console]::OutputEncoding = [System.Text.Encoding]::UTF8; powershell -NoProfile -ExecutionPolicy Bypass -File $script -NoOnboard *>&1 }",
        ],
    )
}

#[cfg(not(target_os = "windows"))]
fn run_windows_install_script(_app: &AppHandle) -> Result<(), String> {
    Err("当前自动安装流程只实现了 Windows。".to_string())
}

fn run_command_stream(
    app: &AppHandle,
    phase: &str,
    program: &str,
    args: &[&str],
) -> Result<(), String> {
    emit_install_event(
        app.clone(),
        phase,
        "info",
        &format!("执行：{program} {}", args.join(" ")),
        false,
        false,
    );

    let mut child = Command::new(program)
        .args(args)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|error| format!("启动命令失败：{program} {error}"))?;

    let stdout = child.stdout.take();
    let stderr = child.stderr.take();
    let stdout_app = app.clone();
    let stderr_app = app.clone();
    let stdout_phase = phase.to_string();
    let stderr_phase = phase.to_string();

    let stdout_worker = stdout.map(|pipe| {
        std::thread::spawn(move || {
            stream_pipe(stdout_app, &stdout_phase, "info", pipe);
        })
    });
    let stderr_worker = stderr.map(|pipe| {
        std::thread::spawn(move || {
            stream_pipe(stderr_app, &stderr_phase, "error", pipe);
        })
    });

    let status = child
        .wait()
        .map_err(|error| format!("等待命令结束失败：{program} {error}"))?;

    if let Some(worker) = stdout_worker {
        let _ = worker.join();
    }

    if let Some(worker) = stderr_worker {
        let _ = worker.join();
    }

    if status.success() {
        emit_install_event(
            app.clone(),
            phase,
            "success",
            &format!("{phase} 阶段完成。"),
            false,
            false,
        );
        return Ok(());
    }

    Err(format!("{phase} 阶段执行失败，退出码：{:?}", status.code()))
}

fn start_gateway_background(app: &AppHandle, _command_path: &str) -> Result<(), String> {
    emit_install_event(
        app.clone(),
        "gateway",
        "info",
        "正在使用隐藏后台方式启动 Gateway。",
        false,
        false,
    );

    #[cfg(target_os = "windows")]
    {
        let node_path = resolve_openclaw_node_command();
        let entry_path = resolve_openclaw_entry_script();
        let mut command = Command::new(node_path);
        command
            .args([entry_path.as_str(), "gateway"])
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .stdin(Stdio::null())
            .creation_flags(0x08000000 | 0x00000008);

        command
            .spawn()
            .map_err(|error| format!("启动隐藏 Gateway 进程失败：{error}"))?;
    }

    #[cfg(not(target_os = "windows"))]
    {
        Command::new(command_path)
            .args(["gateway"])
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|error| format!("启动本地 Gateway 进程失败：{error}"))?;
    }

    emit_install_event(
        app.clone(),
        "gateway",
        "success",
        "Gateway 隐藏后台启动命令已发出，正在等待监听端口就绪。",
        false,
        false,
    );

    Ok(())
}

#[cfg(target_os = "windows")]
fn resolve_openclaw_node_command() -> String {
    if let Ok(app_data) = std::env::var("APPDATA") {
        let candidate = format!("{app_data}\\npm\\node.exe");

        if std::path::Path::new(&candidate).exists() {
            return candidate;
        }
    }

    "node.exe".to_string()
}

#[cfg(target_os = "windows")]
fn resolve_openclaw_entry_script() -> String {
    if let Ok(app_data) = std::env::var("APPDATA") {
        let candidate = format!("{app_data}\\npm\\node_modules\\openclaw\\openclaw.mjs");

        if std::path::Path::new(&candidate).exists() {
            return candidate;
        }
    }

    "openclaw".to_string()
}

fn stream_pipe<T>(app: AppHandle, phase: &str, level: &str, pipe: T)
where
    T: Read,
{
    let reader = BufReader::new(pipe);

    for line in reader.lines().map_while(Result::ok) {
        let trimmed = line.trim();

        if trimmed.is_empty() {
            continue;
        }

        emit_install_event(app.clone(), phase, level, trimmed, false, false);
    }
}

fn emit_install_event(
    app: AppHandle,
    phase: &str,
    level: &str,
    message: &str,
    done: bool,
    success: bool,
) {
    let _ = app.emit(
        "openclaw-install-log",
        InstallLogEvent {
            phase: phase.to_string(),
            level: level.to_string(),
            message: message.to_string(),
            done,
            success,
        },
    );
}

fn spawn_installer_task(
    app: AppHandle,
    state: State<'_, OpenClawInstallerState>,
    task: fn(&AppHandle) -> Result<(), String>,
    success_message: &str,
) -> Result<(), String> {
    let mut running = state
        .running
        .lock()
        .map_err(|_| "安装任务状态锁定失败".to_string())?;

    if *running {
        return Err("安装任务已经在运行中".to_string());
    }

    *running = true;
    drop(running);

    let app_handle = app.clone();
    let running_state = state.running.clone();
    let success_message = success_message.to_string();

    std::thread::spawn(move || {
        let result = task(&app_handle);

        if let Ok(mut running) = running_state.lock() {
            *running = false;
        }

        match result {
            Ok(_) => emit_install_event(
                app_handle,
                "complete",
                "success",
                &success_message,
                true,
                true,
            ),
            Err(error) => emit_install_event(
                app_handle,
                "complete",
                "error",
                &error,
                true,
                false,
            ),
        }
    });

    Ok(())
}

fn generate_gateway_token() -> String {
    #[cfg(target_os = "windows")]
    {
        if let Ok(output) = Command::new("powershell")
            .args([
                "-NoProfile",
                "-Command",
                "[guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')",
            ])
            .output()
        {
            if output.status.success() {
                let token = String::from_utf8_lossy(&output.stdout).trim().to_string();

                if !token.is_empty() {
                    return token;
                }
            }
        }
    }

    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or_default();
    format!("{nanos:032x}{:032x}", std::process::id())
}
