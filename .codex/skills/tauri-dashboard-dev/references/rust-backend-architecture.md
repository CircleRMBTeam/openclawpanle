# Rust Backend Architecture

Use feature modules for backend growth.

## Layout

- `src-tauri/src/main.rs`: start binary only
- `src-tauri/src/lib.rs`: configure Tauri builder and register commands
- `src-tauri/src/<feature>/mod.rs`: feature commands and related logic

## Rules

- Keep command registration centralized in `lib.rs`.
- Put each new backend capability in its own feature module.
- Avoid mixing unrelated commands in one module.
- Return serializable structs for UI-facing status payloads.

## Current Feature Module

- `src-tauri/src/node_environment/mod.rs`

## Preferred Expansion Path

Examples of future backend modules:

- `src-tauri/src/chat_gateway/mod.rs`
- `src-tauri/src/session_manager/mod.rs`
- `src-tauri/src/system_status/mod.rs`
