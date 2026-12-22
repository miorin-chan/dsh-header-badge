# @miorin/dsh-header-badge

[English](README.md) | 中文

供 DeepSeek Harness 客户端插件复用的会话标题栏标签布局与悬停滑出操作按钮机制。

定位、不变量与验收标准见 [DESIGN.md](DESIGN.md)。

## 安装与用法

消费者插件将本包列为 `devDependencies`，由 esbuild 在构建时内联进 `client.js`，`react` 保持外置。

```sh
pnpm add -D @miorin/dsh-header-badge
```

- `useHeaderBadgeReveal(options)`：统一管理标签悬停、可见键盘焦点（自动排除 `data-dsh-automatic-focus`）、
  弹层打开保持以及 portaled 弹层关闭后的 `:hover` 状态回收。
- `renderHeaderBadge(reveal, props)` / `HeaderBadge`：
  渲染统一的「14px 图标 + 单行截断文案 + 可折叠 24×24px 滑出按钮槽」（4px 间距、`overflow: clip`、160ms 滑出、
  120ms 淡入淡出），支持通过 `wrapButton` 在按钮外包裹原生 `<Menu>` 锚点。
- `isHoverCapable(win?)` / `isVisibleKeyboardFocus(target)`：共享悬停能力与焦点判定工具。
- `HEADER_BADGE_*`：`renderHeaderBadge` 使用的统一样式常量（文字上限通过 `--dsh-header-badge-max-width` 调整，
  默认 `12em`）。
- `HEADER_BADGE_CSS`：共享样式表，优先保留会话标题（将超宽标签自然推进标题区右侧淡出裁剪，
  避免悬停展开时晃动标题）并统一遵循 `prefers-reduced-motion: reduce`。
