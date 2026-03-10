---
name: tauri-dashboard-dev
description: Project-local skill for the `daijupanle` Vite + Tauri desktop dashboard. Use when editing this repository's frontend UI structure, dashboard layout, Tauri window configuration, Rust command modules, or repo-specific engineering conventions. Prefer layered frontend architecture, feature-based Rust modules, and avoid running build/test commands unless the user explicitly asks.
---

# Tauri Dashboard Dev

## Overview

Use this skill to work inside this repository without re-discovering the project's architecture each turn.
Follow the repo's UI layering conventions, keep Tauri backend code modular, and keep execution conservative unless the user requests otherwise.

## Workflow

1. Read `.codex/project-rules.md` for repo-local defaults.
2. Read `references/frontend-architecture.md` when changing UI structure.
3. Read `references/rust-backend-architecture.md` when changing Tauri or Rust backend code.
4. Keep `src/main.ts` and `src-tauri/src/lib.rs` thin and use them as wiring layers.
5. Do not run build, test, dev, or preview commands unless the user explicitly asks.

## Frontend Rules

- Use `src/app`, `src/pages`, `src/widgets`, `src/features`, `src/shared`, and `src/styles` consistently.
- Add new dashboard sections as widgets or features instead of growing one large render file.
- Keep mutable copy and navigation data in feature model files when practical.
- Put shared icons, types, and utilities in `src/shared`.

## Backend Rules

- Keep `src-tauri/src/main.rs` as a minimal binary entry.
- Keep `src-tauri/src/lib.rs` focused on builder setup, plugin registration, and command wiring.
- Add backend features under `src-tauri/src/<feature>/mod.rs`.
- Group Tauri commands by feature and return serializable payloads.

## Window And Shell

- Adjust window size in `src-tauri/tauri.conf.json`.
- Treat the current product as a desktop dashboard panel, not a generic demo app.

## References

- `references/frontend-architecture.md`
- `references/rust-backend-architecture.md`
