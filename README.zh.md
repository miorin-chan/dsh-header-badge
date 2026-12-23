# @miorin/dsh-header-badge

[English](README.md) | 中文

供 DeepSeek Harness 客户端插件复用的会话标题栏徽章布局与交互机制（默认支持本体直接左键 / 右键打开菜单，
亦保留可选的右侧悬停滑出按钮模式）。

定位、不变量与验收标准见 [DESIGN.md](DESIGN.md)。

## 安装与用法

消费者插件将本包列为 `devDependencies`，由 esbuild 在构建时内联进 `client.js`，`react` 保持外置。

```sh
pnpm add -D @miorin/dsh-header-badge
```

- **默认直接点击模式（`trigger`）**：
  直接调用 `renderHeaderBadge(props)` 或 `<HeaderBadge {...props} />` 并传入 `trigger`，
  将整枚徽章渲染为 24px 高的安静 `<button>`，支持左键与右键打开对应菜单，
  悬停 / 展开 / 活跃态与键盘聚焦由 `HEADER_BADGE_CSS` 驱动且无布局位移，支持 `wrapTrigger` 包裹原生 `<Menu>` 锚点。
- **可选滑出按钮模式（`action` + `useHeaderBadgeReveal`）**：供需要独立右侧操作按钮的徽章选用；
  `useHeaderBadgeReveal(options)` 管理标签悬停、可见键盘焦点（自动排除 `data-dsh-automatic-focus`）、
  弹层打开保持及 portaled 弹层关闭后的 `:hover` 回收，`renderHeaderBadge(reveal, props)` 渲染可折叠 24×24px 滑出槽位。
- **工具与样式常量**：`isHoverCapable(win?)`、`isVisibleKeyboardFocus(target)`、
  `HEADER_BADGE_TRIGGER_STYLE` 与 `HEADER_BADGE_*`（文字上限通过 `--dsh-header-badge-max-width` 调整，
  默认 `12em`；左右内边距可通过 `--dsh-header-badge-pad-x` 调整，默认 `6px`）。
- **`HEADER_BADGE_CSS`**：共享样式表，优先保留会话标题（将超宽标签自然推进标题区右侧淡出裁剪）、
  提供直接触发器的悬停 / 活跃 / 聚焦与零权重默认负外边距，并统一遵循 `prefers-reduced-motion: reduce`。
