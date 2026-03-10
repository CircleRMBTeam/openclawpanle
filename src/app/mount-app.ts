import {
  listenOpenClawInstallLogs,
  startOpenClawGateway,
  startOpenClawSetup,
} from "../features/openclaw-installer";
import { invoke } from "@tauri-apps/api/core";
import { checkOpenClawStatus, type OpenClawStatus } from "../features/openclaw-status";
import { renderGatewayFallbackPage } from "../pages/gateway-fallback-page";

export async function mountApp(container: HTMLDivElement) {
  container.className = "app-shell";
  container.innerHTML = renderGatewayFallbackPage();
  await invoke("set_fallback_url", { url: window.location.href });
  await bindInstallEvents(container);

  await refreshGatewayState(container);
}

async function refreshGatewayState(container: HTMLDivElement) {
  setStatus(container, "正在检测本机 OpenClaw 和 Gateway 状态...");
  setInstalling(container, false);

  try {
    const status = await checkOpenClawStatus();

    if (status.running && status.gatewayUrl) {
      window.location.replace(status.gatewayUrl);
      return;
    }

    renderStatus(container, status);
  } catch (error) {
    renderError(container, String(error));
  }
}

function renderStatus(container: HTMLDivElement, status: OpenClawStatus) {
  const title = container.querySelector<HTMLElement>("[data-role='title']");
  const detail = container.querySelector<HTMLElement>("[data-role='detail']");
  const version = container.querySelector<HTMLElement>("[data-role='version']");
  const command = container.querySelector<HTMLElement>("[data-role='command']");
  const retryButton = container.querySelector<HTMLButtonElement>("[data-action='retry']");
  const primaryButton = container.querySelector<HTMLButtonElement>("[data-action='primary']");

  if (!title || !detail || !version || !command || !retryButton || !primaryButton) {
    return;
  }

  version.textContent = status.version ?? "未检测到";
  retryButton.onclick = () => {
    void refreshGatewayState(container);
  };

  if (!status.installed) {
    title.textContent = "本机未安装 OpenClaw";
    detail.textContent = "点击安装按钮后会调用官方安装器，自动准备 OpenClaw 并尝试启动 Gateway。";
    command.textContent = "iwr -useb https://openclaw.ai/install.ps1 | iex";
    primaryButton.textContent = "安装 OpenClaw";
    primaryButton.dataset.label = "安装 OpenClaw";
    primaryButton.dataset.mode = "install";
    return;
  }

  title.textContent = "OpenClaw 已安装，但 Gateway 未启动";
  detail.textContent = status.note ?? "点击启动按钮后会直接尝试后台拉起 Gateway。";
  command.textContent = "openclaw gateway start";
  primaryButton.textContent = "启动 Gateway";
  primaryButton.dataset.label = "启动 Gateway";
  primaryButton.dataset.mode = "start";
}

function renderError(container: HTMLDivElement, error: string) {
  const title = container.querySelector<HTMLElement>("[data-role='title']");
  const detail = container.querySelector<HTMLElement>("[data-role='detail']");
  const command = container.querySelector<HTMLElement>("[data-role='command']");
  const retryButton = container.querySelector<HTMLButtonElement>("[data-action='retry']");

  if (!title || !detail || !command || !retryButton) {
    return;
  }

  title.textContent = "状态检测失败";
  detail.textContent = error;
  command.textContent = "openclaw --version";
  retryButton.onclick = () => {
    void refreshGatewayState(container);
  };
}

async function bindInstallEvents(container: HTMLDivElement) {
  const primaryButton = container.querySelector<HTMLButtonElement>("[data-action='primary']");
  const logs = container.querySelector<HTMLElement>("[data-role='logs']");

  if (!primaryButton || !logs) {
    return;
  }

  primaryButton.onclick = async () => {
    const mode = primaryButton.dataset.mode ?? "install";
    logs.textContent = mode === "start" ? "正在启动 Gateway...\n" : "正在启动安装任务...\n";
    setInstalling(container, true);

    try {
      if (mode === "start") {
        await startOpenClawGateway();
      } else {
        await startOpenClawSetup();
      }
    } catch (error) {
      appendLog(container, `启动失败：${String(error)}`);
      setInstalling(container, false);
    }
  };

  await listenOpenClawInstallLogs(async (event) => {
    appendLog(container, `[${event.phase}] ${event.message}`);

    if (!event.done) {
      return;
    }

    setInstalling(container, false);

    if (event.success) {
      setStatus(container, "命令已完成，正在等待 Gateway 启动...");
      await waitForGateway(container);
      return;
    }

    setStatus(container, "OpenClaw 自动安装失败，请查看下方日志。");
  });
}

function setStatus(container: HTMLDivElement, message: string) {
  const title = container.querySelector<HTMLElement>("[data-role='title']");
  const detail = container.querySelector<HTMLElement>("[data-role='detail']");

  if (!title || !detail) {
    return;
  }

  title.textContent = "正在准备 OpenClaw";
  detail.textContent = message;
}

function appendLog(container: HTMLDivElement, message: string) {
  const logs = container.querySelector<HTMLElement>("[data-role='logs']");

  if (!logs) {
    return;
  }

  const next = logs.textContent ? `${logs.textContent.trimEnd()}\n${message}` : message;
  logs.textContent = next;
  logs.scrollTop = logs.scrollHeight;
}

function setInstalling(container: HTMLDivElement, installing: boolean) {
  const primaryButton = container.querySelector<HTMLButtonElement>("[data-action='primary']");
  const retryButton = container.querySelector<HTMLButtonElement>("[data-action='retry']");

  if (primaryButton) {
    primaryButton.disabled = installing;
    primaryButton.textContent = installing
      ? "处理中..."
      : (primaryButton.dataset.label ?? "安装 OpenClaw");
  }

  if (retryButton) {
    retryButton.disabled = installing;
  }
}

async function waitForGateway(container: HTMLDivElement) {
  for (let attempt = 0; attempt < 45; attempt += 1) {
    await delay(1000);

    try {
      const status = await checkOpenClawStatus();

      if (status.running && status.gatewayUrl) {
        window.location.replace(status.gatewayUrl);
        return;
      }
    } catch {
      // Keep waiting until timeout.
    }
  }

  setStatus(container, "安装完成，但暂时还没检测到 Gateway 监听，请手动点重新检测。");
}

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
