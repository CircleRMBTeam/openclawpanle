import type { SidebarGroup } from "../../shared/types/dashboard";
import { renderIcon } from "../../shared/ui/icon";

function renderSidebarItem(group: SidebarGroup) {
  const items = group.items
    .map(
      (item) => `
        <button class="app-sidebar__item${item.active ? " is-active" : ""}">
          <span class="app-sidebar__item-icon">${renderIcon(item.icon)}</span>
          <span class="app-sidebar__item-label">${item.label}</span>
        </button>
      `,
    )
    .join("");

  return `
    <section class="app-sidebar__group">
      <div class="app-sidebar__group-header">
        <span>${group.title}</span>
        <span class="app-sidebar__group-dash">-</span>
      </div>
      <div class="app-sidebar__group-items">${items}</div>
    </section>
  `;
}

export function renderAppSidebar(groups: SidebarGroup[]) {
  return `
    <aside class="app-sidebar">
      <div class="app-sidebar__topbar">
        <button class="app-sidebar__menu-button" aria-label="打开菜单">
          ${renderIcon("menu")}
        </button>
        <div class="app-sidebar__brand">
          <div class="app-sidebar__brand-mark">
            <span></span>
          </div>
          <div class="app-sidebar__brand-text">
            <strong>OPENCLAW</strong>
            <span>GATEWAY DASHBOARD</span>
          </div>
        </div>
      </div>
      <div class="app-sidebar__content">
        ${groups.map(renderSidebarItem).join("")}
      </div>
    </aside>
  `;
}
