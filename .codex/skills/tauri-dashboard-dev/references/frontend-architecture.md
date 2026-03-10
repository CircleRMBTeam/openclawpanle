# Frontend Architecture

Use this structure when extending the dashboard UI:

- `src/app`: app mount and root-level composition
- `src/pages`: page entry points
- `src/widgets`: reusable page regions such as sidebar, topbar, composer, chat area
- `src/features`: feature data, state shaping, feature-specific render helpers
- `src/shared`: icons, types, utilities, constants
- `src/styles`: theme, base, and page/widget styles

## Rules

- Keep `src/main.ts` thin.
- Move hard-coded page data into `features/*/model.ts` when it is likely to change.
- Split large visual sections into widgets before they become hard to edit.
- Keep global CSS tokens in `styles/theme.css`.
- Keep layout or page-specific CSS in dedicated files under `styles/`.

## Current Entry Points

- App mount: `src/app/mount-app.ts`
- Dashboard page: `src/pages/dashboard-page/index.ts`

## Preferred Expansion Path

When the chat area becomes dynamic, split it further into:

- session switcher widget
- message list widget
- composer widget
- feature state/model files
