import { dashboardHero, sidebarGroups, toolbarActions, topBadges } from "../../features/dashboard/model";
import { renderAppSidebar } from "../../widgets/app-sidebar";
import { renderChatWorkspace } from "../../widgets/chat-workspace";
import { renderWorkspaceTopbar } from "../../widgets/workspace-topbar";

export function renderDashboardPage() {
  return `
    <div class="dashboard-layout">
      ${renderAppSidebar(sidebarGroups)}
      <main class="dashboard-layout__workspace">
        ${renderWorkspaceTopbar(topBadges)}
        ${renderChatWorkspace({
          hero: dashboardHero,
          actions: toolbarActions,
        })}
      </main>
    </div>
  `;
}
