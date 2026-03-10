import { invoke } from "@tauri-apps/api/core";

export type NodeEnvironmentStatus = {
  available: boolean;
  version: string | null;
  error: string | null;
};

export async function checkNodeEnvironment() {
  return invoke<NodeEnvironmentStatus>("check_node_environment");
}

export async function renderNodeEnvironment(container: HTMLDivElement) {
  container.className = "node-environment";
  container.innerHTML = `
    <h1>Node Environment Check</h1>
    <p class="node-environment__message">Checking...</p>
  `;

  const message = container.querySelector<HTMLParagraphElement>(
    ".node-environment__message",
  );

  if (!message) {
    return;
  }

  try {
    const status = await checkNodeEnvironment();

    message.textContent = status.available
      ? `Node is available: ${status.version ?? "unknown version"}`
      : `Node is unavailable: ${status.error ?? "unknown error"}`;
    message.dataset.state = status.available ? "ok" : "error";
  } catch (error) {
    message.textContent = `Node check failed: ${String(error)}`;
    message.dataset.state = "error";
  }
}
