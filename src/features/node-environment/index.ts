import { invoke } from "@tauri-apps/api/core";

export type NodeEnvironmentStatus = {
  available: boolean;
  version: string | null;
  error: string | null;
};

export async function checkNodeEnvironment() {
  return invoke<NodeEnvironmentStatus>("check_node_environment");
}
