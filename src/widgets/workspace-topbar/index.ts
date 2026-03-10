import type { DashboardStatusBadge } from "../../shared/types/dashboard";
import { renderIcon } from "../../shared/ui/icon";

function renderBadge(badge: DashboardStatusBadge) {
  return `
    <div class="workspace-topbar__badge workspace-topbar__badge--${badge.tone}">
      <span class="workspace-topbar__badge-dot"></span>
      <span class="workspace-topbar__badge-label">${badge.label}</span>
      <strong>${badge.value}</strong>
    </div>
  `;
}

export function renderWorkspaceTopbar(badges: DashboardStatusBadge[]) {
  return `
    <header class="workspace-topbar">
      <div></div>
      <div class="workspace-topbar__status">
        ${badges.map(renderBadge).join("")}
        <button class="workspace-topbar__control is-danger" aria-label="关闭窗口"></button>
        <button class="workspace-topbar__control" aria-label="设置">${renderIcon("cog")}</button>
        <button class="workspace-topbar__control" aria-label="夜间">${renderIcon("moon")}</button>
      </div>
    </header>
  `;
}
