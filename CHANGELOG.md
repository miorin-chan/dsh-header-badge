# Changelog

All notable changes to `@miorin/dsh-header-badge` will be documented in this file.

## 0.1.1 — 2026-12-22

- Mark the rendered badge root with `data-header-badge` and tighten the default label cap
  to `var(--dsh-header-badge-max-width, 12em)`.
- Export `HEADER_BADGE_CSS` to keep the session breadcrumb `<nav>` ahead
  of `header.actions` badges (`flex-shrink: 0; max-width: 100%`) and disable slide-out transitions
  under `prefers-reduced-motion: reduce`.

## 0.1.0 — 2026-12-17

- Initial shared session-header badge layout, hover/focus reveal hook (`useHeaderBadgeReveal`),
  renderer (`renderHeaderBadge`, `HeaderBadge`), and pointer/focus helpers (`isHoverCapable`,
  `isVisibleKeyboardFocus`) unified from `dsh-workspace-title-badge` and `dsh-preset-switch`.
