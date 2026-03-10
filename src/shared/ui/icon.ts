import type { IconName } from "../types/dashboard";

const icons: Record<IconName, string> = {
  bars: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 16v-5M12 18V6M18 13V9" />
    </svg>
  `,
  book: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 5h10a2 2 0 0 1 2 2v12H8a2 2 0 0 0-2 2Z" />
      <path d="M6 5v14a2 2 0 0 1 2-2h10" />
    </svg>
  `,
  bolt: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z" />
    </svg>
  `,
  branch: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 5a2 2 0 1 0 0 4a2 2 0 0 0 0-4Zm0 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4Zm10-8a2 2 0 1 0 0 4a2 2 0 0 0 0-4Z" />
      <path d="M9 7h4a4 4 0 0 1 4 4M9 17h4a4 4 0 0 0 4-4M7 9v6" />
    </svg>
  `,
  bug: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 8a3 3 0 0 1 6 0M8 11h8v5a4 4 0 0 1-8 0Z" />
      <path d="M5 10h3M16 10h3M6 15h2M16 15h2M7 6l2 2M17 6l-2 2" />
    </svg>
  `,
  chat: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 7.5h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-11a2 2 0 0 1 1-2Z" />
    </svg>
  `,
  clock: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 7v5l3 2" />
      <path d="M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z" />
    </svg>
  `,
  code: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 8-4 4 4 4M15 8l4 4-4 4M13 5l-2 14" />
    </svg>
  `,
  cog: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 8.5A3.5 3.5 0 1 0 12 15.5A3.5 3.5 0 1 0 12 8.5Z" />
      <path d="m19 12-.9.5.1 1.1-1 1.7-1.1-.1-.8.7-.2 1.1-1.9.6-.7-.8-1.1.1-.9.9-1.9-.6-.2-1.1-.8-.7-1.1.1-1-1.7.1-1.1L5 12l-.9-.5.1-1.1 1-1.7 1.1.1.8-.7.2-1.1 1.9-.6.9.9 1.1-.1.7-.8 1.9.6.2 1.1.8.7 1.1-.1 1 1.7-.1 1.1Z" />
    </svg>
  `,
  file: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 4h6l4 4v12H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M14 4v4h4" />
    </svg>
  `,
  folder: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
    </svg>
  `,
  gear: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 8.5A3.5 3.5 0 1 0 12 15.5A3.5 3.5 0 1 0 12 8.5Z" />
      <path d="m19 12-.9.5.1 1.1-1 1.7-1.1-.1-.8.7-.2 1.1-1.9.6-.7-.8-1.1.1-.9.9-1.9-.6-.2-1.1-.8-.7-1.1.1-1-1.7.1-1.1L5 12l-.9-.5.1-1.1 1-1.7 1.1.1.8-.7.2-1.1 1.9-.6.9.9 1.1-.1.7-.8 1.9.6.2 1.1.8.7 1.1-.1 1 1.7-.1 1.1Z" />
    </svg>
  `,
  link: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 13.5 8.5 15a3 3 0 1 1-4.2-4.2l3.2-3.2A3 3 0 0 1 12 10" />
      <path d="m14 10.5 1.5-1.5a3 3 0 1 1 4.2 4.2l-3.2 3.2A3 3 0 0 1 12 14" />
    </svg>
  `,
  menu: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  `,
  monitor: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16v10H4zM9 20h6" />
    </svg>
  `,
  moon: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 4a7.5 7.5 0 1 0 5 13.1A8.5 8.5 0 0 1 15 4Z" />
    </svg>
  `,
  refresh: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 11a8 8 0 1 0 2 5.5M20 4v7h-7" />
    </svg>
  `,
  scan: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 4H6a2 2 0 0 0-2 2v2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M4 16v2a2 2 0 0 0 2 2h2" />
      <path d="M9 12h6" />
    </svg>
  `,
  spark: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 4 1.5 4.5L18 10l-4.5 1.5L12 16l-1.5-4.5L6 10l4.5-1.5Z" />
    </svg>
  `,
};

export function renderIcon(name: IconName) {
  return icons[name];
}
