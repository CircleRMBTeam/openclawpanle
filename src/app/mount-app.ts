import { renderDashboardPage } from "../pages/dashboard-page";

export function mountApp(container: HTMLDivElement) {
  container.className = "app-shell";
  container.innerHTML = renderDashboardPage();
}
