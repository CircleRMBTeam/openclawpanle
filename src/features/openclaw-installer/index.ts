import { listen } from "@tauri-apps/api/event";
import { invoke } from "@tauri-apps/api/core";

export type OpenClawInstallLogEvent = {
  phase: string;
  level: string;
  message: string;
  done: boolean;
  success: boolean;
};

export async function startOpenClawSetup() {
  return invoke("start_openclaw_setup");
}

export async function startOpenClawGateway() {
  return invoke("start_openclaw_gateway");
}

export async function listenOpenClawInstallLogs(
  callback: (event: OpenClawInstallLogEvent) => void,
) {
  return listen<OpenClawInstallLogEvent>("openclaw-install-log", (event) => {
    callback(event.payload);
  });
}
