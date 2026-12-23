# @miorin/dsh-header-badge

English | [中文](README.zh.md)

Shared session-header badge layout and menu-trigger mechanism
for DeepSeek Harness client plugins (direct left/right-click badge by default,
with an opt-in hover-reveal trailing action button mode).

Positioning, invariants, and acceptance criteria live in [DESIGN.md](DESIGN.md).

## Install & Usage

Consumers add this package to `devDependencies`; esbuild bundles it inline into `client.js`
while keeping `react` external.

```sh
pnpm add -D @miorin/dsh-header-badge
```

- **Default direct-click mode (`trigger`)**: pass `trigger` to `renderHeaderBadge(props)`
  or `<HeaderBadge {...props} />` to render the whole badge as a quiet 24px `<button>`
  that opens its menu on both left-click and right-click with zero layout shift and an optional `wrapTrigger` hook
  for native `<Menu>` anchors.
- **Opt-in slide-out action mode (`action` + `useHeaderBadgeReveal`)**:
  for badges needing a separate trailing 24×24px button, `useHeaderBadgeReveal(options)` manages pointer hover,
  visible keyboard focus (excluding `data-dsh-automatic-focus`), popup-open reveal,
  and post-close hover sync for portaled menus, paired with `renderHeaderBadge(reveal, props)`.
- **Helpers and style tokens**: `isHoverCapable(win?)`, `isVisibleKeyboardFocus(target)`,
  `HEADER_BADGE_TRIGGER_STYLE`, and `HEADER_BADGE_*` (`--dsh-header-badge-max-width` defaults to `12em`;
  `--dsh-header-badge-pad-x` defaults to `6px`).
- **`HEADER_BADGE_CSS`**: shared stylesheet that keeps the session title ahead of `header.actions` badges,
  styles direct-click trigger hover/open/focus states with zero-specificity `:where()` default margin,
  and respects `prefers-reduced-motion: reduce`.
