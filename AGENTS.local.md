# AGENTS.local

Project rules for `@miorin/dsh-header-badge`.
This file supplements [AGENTS.md](AGENTS.md); read that file first.
Where the two conflict, this file wins.

## Scope

- This package is a build-time client library
  for DeepSeek Harness session-header badges (direct left/right-click menu trigger by default,
  plus an opt-in hover-reveal action button mode), not a DSH plugin.
  Keep it within the scope and invariants recorded in [DESIGN.md](DESIGN.md).
- Keep the badge geometry, direct-trigger styling, slide-out timing, hover capability check,
  and visible-keyboard-focus rule in this single home so all header-badge plugins stay visually
  and behaviorally aligned.

## Project documentation

- `README.md` is for consumers and prefers English; `README.zh.md` is its Chinese version.
- [DESIGN.md](DESIGN.md) is the product design entry point in Chinese.
- `CHANGELOG.md` records changes for each release.

## Implementation

- Use TypeScript and `React.createElement` (no `react/jsx-runtime` dependency)
  and keep `react` external (`peerDependencies`); never bundle `react` or depend on `@deepseek-ai/*`.
- Published type declarations must not leak `@deepseek-ai/*` or Node ambient declarations to consumers.

## Markdown

- From the workspace root, run `python3 -B tools/reflow/src md <path>` to format edited Markdown.
- Keep the generated `AGENTS.md` byte-for-byte identical to the shared template.
