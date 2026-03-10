# Project Rules

This file stores repo-local working rules for `daijupanle`.

## Scope

Apply these conventions when editing this repository.

## Working Defaults

- Do not run build, test, preview, or dev commands unless the user explicitly asks.
- Do not replace layered UI structure with a single large file.
- Keep edits incremental and preserve the user's existing direction.
- Prefer project-local skills under `.codex/skills/` for repeated workflows.

## Frontend Structure

- `src/app`: application bootstrap and root composition.
- `src/pages`: route or page-level composition.
- `src/widgets`: reusable page sections.
- `src/features`: feature-specific models or logic.
- `src/shared`: shared types, ui helpers, utilities, constants.
- `src/styles`: theme, base styles, and feature/page stylesheets.

## Frontend Conventions

- Keep static data and copy outside of large rendering files when it is likely to change.
- Add new UI sections as widgets or features, not by expanding `main.ts`.
- Keep shared icon, type, and helper code in `src/shared`.

## Rust Backend Structure

- `src-tauri/src/main.rs`: binary entry only.
- `src-tauri/src/lib.rs`: app builder, plugin registration, command wiring only.
- `src-tauri/src/<feature>/mod.rs`: feature-specific command and logic modules.

## Rust Conventions

- Keep Tauri commands grouped by feature.
- Avoid putting business logic directly in `lib.rs`.
- Add new backend capabilities as separate feature modules and wire them from `lib.rs`.

## Current Product Direction

- The current app is a Tauri desktop dashboard panel.
- The current UI target is a dark control panel layout similar to the provided reference screenshot.
- Window sizing can be tuned in `src-tauri/tauri.conf.json`.
