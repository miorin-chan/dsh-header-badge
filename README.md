# @miorin/dsh-header-badge

English | [中文](README.zh.md)

Shared session-header badge layout and hover-reveal action button mechanism for DeepSeek Harness client plugins.

Positioning, invariants, and acceptance criteria live in [DESIGN.md](DESIGN.md).

## Install & Usage

Consumers add this package to `devDependencies`; esbuild bundles it inline into `client.js`
while keeping `react` external.

```sh
pnpm add -D @miorin/dsh-header-badge
```

- `useHeaderBadgeReveal(options)`: manages pointer hover, visible keyboard focus (excluding `data-dsh-automatic-focus`),
  popup-open reveal, and post-close hover sync for portaled menus.
- `renderHeaderBadge(reveal, props)` / `HeaderBadge`:
  renders the unified icon + truncated text + collapsible 24×24px slide-out action slot (`4px` gap, `overflow: clip`,
  `160ms` slide, `120ms` opacity fade), with an optional `wrapButton` hook for native `<Menu>` anchors.
- `isHoverCapable(win?)` / `isVisibleKeyboardFocus(target)`: shared pointer-capability and focus helpers.
- `HEADER_BADGE_*`: shared style constants used by `renderHeaderBadge` (including `--dsh-header-badge-max-width`,
  defaulting to `12em`).
- `HEADER_BADGE_CSS`: shared stylesheet that keeps the session title ahead
  of `header.actions` badges (pushing overflowing badges into the header cluster's fade clip
  and preventing hover-reveal title jumps) and respects `prefers-reduced-motion: reduce`.
