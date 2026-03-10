import { invoke } from "@tauri-apps/api/core";

export type OpenClawStatus = {
  installed: boolean;
  running: boolean;
  version: string | null;
  gatewayStatus: string | null;
  healthStatus: string | null;
  note: string | null;
  error: string | null;
  gatewayUrl: string | null;
};

export async function checkOpenClawStatus() {
  return invoke<OpenClawStatus>("check_openclaw_status");
}
