# Project AGENTS

Apply these rules when working in `C:\Users\HUAWEI\Desktop\daijupanle`.

## Priority

- Follow this file for repo-specific behavior.
- Use `.codex/project-rules.md` for detailed local conventions.
- Use project skills under `.codex/skills/` when they match the task.
- Use global Rust skills from `C:\Users\HUAWEI\.codex\skills\` for Rust-specific work.

## Execution Policy

- Do not run build, test, dev, preview, or verification commands unless the user explicitly asks.
- Prefer code edits and structural cleanup over speculative execution.
- If environment facts are needed, prefer read-only inspection commands.

## Frontend Architecture

- Keep the frontend layered: `src/app`, `src/pages`, `src/widgets`, `src/features`, `src/shared`, `src/styles`.
- Do not collapse the UI into a single render file.
- Put reusable view sections in `widgets`.
- Put changing static data or feature-specific models in `features`.
- Keep `src/main.ts` thin.

## Rust Architecture

- Keep `src-tauri/src/main.rs` minimal.
- Keep `src-tauri/src/lib.rs` as a wiring layer only.
- Add Rust features under `src-tauri/src/<feature>/mod.rs`.
- Group Tauri commands by feature and return serializable payloads.

## Rust Skill Usage

- Use `rust-router` for broad Rust questions.
- Use focused skills such as `m01-ownership`, `m06-error-handling`, `m07-concurrency`, `unsafe-checker`, and `rust-refactor-helper` for specialized Rust tasks.
- Treat Rust `edition = "2024"` as the default for new modules or new Rust projects unless this repo declares otherwise.
- Treat `rust-version = "1.85"` as the upstream minimum recommended baseline, not as the current local compiler version.
- The current local toolchain is newer than that baseline: `rustc 1.91.1`, `cargo 1.91.1`.

## Multi-Agent Collaboration

- Split work by role when the task gets large: planner, frontend, backend, integration, review.
- Use handoff notes when work spans multiple turns.
- Prefer lightweight repo-local handoff files instead of hidden assumptions.
