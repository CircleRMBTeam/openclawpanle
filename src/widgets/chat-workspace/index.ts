import type { DashboardAction, DashboardHero } from "../../shared/types/dashboard";
import { renderIcon } from "../../shared/ui/icon";

type RenderChatWorkspaceOptions = {
  hero: DashboardHero;
  actions: DashboardAction[];
};

function renderToolbarActions(actions: DashboardAction[]) {
  return actions
    .map(
      (action) => `
        <button class="chat-workspace__action${action.accent ? " is-accent" : ""}" aria-label="${action.label}">
          ${renderIcon(action.icon)}
        </button>
      `,
    )
    .join("");
}

export function renderChatWorkspace(options: RenderChatWorkspaceOptions) {
  const { hero, actions } = options;

  return `
    <section class="chat-workspace">
      <div class="chat-workspace__hero">
        <div>
          <h1>${hero.title}</h1>
          <p>${hero.description}</p>
        </div>

        <div class="chat-workspace__toolbar">
          <div class="chat-workspace__session">
            <span>${hero.sessionLabel}</span>
            <span class="chat-workspace__session-caret">⌄</span>
          </div>
          <div class="chat-workspace__toolbar-divider"></div>
          <div class="chat-workspace__toolbar-actions">
            ${renderToolbarActions(actions)}
          </div>
        </div>
      </div>

      <div class="chat-workspace__canvas"></div>

      <footer class="chat-composer">
        <label class="chat-composer__field">
          <textarea class="chat-composer__input" placeholder="${hero.composerPlaceholder}"></textarea>
        </label>
        <div class="chat-composer__actions">
          <button class="chat-composer__secondary">${hero.secondaryActionLabel}</button>
          <button class="chat-composer__primary">${hero.primaryActionLabel}</button>
        </div>
      </footer>
    </section>
  `;
}
