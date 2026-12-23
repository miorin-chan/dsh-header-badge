# dsh-header-badge 设计

本文记录 `@miorin/dsh-header-badge` 的定位、共享机制与不变量。

## 动机

会话标题栏（`conversation.session.header.actions`）中的上下文标签——
例如所属工作区（`dsh-workspace-title-badge`）与智能体预设（`dsh-agent-preset-switch`）——
共享同一种视觉与交互形态：静息时只展示图标与单行截断文字，不额外占用标题栏宽度；当用户把指针移上去时，
不在右侧展开多余的小交互按钮，而是以 DSH 原生浅底高亮（`--dsw-alias-interactive-bg-hover`）反馈可点击性，
让用户直接**左键或右键点击徽章本体**即可弹出对应菜单。

此前两个插件各自维护悬停滑出按钮，随后收敛到本包统一布局与动画。
实际使用中，对只有单一菜单交互的标题栏徽章，悬停后再把鼠标挪到右侧滑出的小按钮上多了一步瞄准成本，
且滑出槽位会向右侧挤压相邻徽章。
因此本包将**直接点击模式（`trigger`）**确立为默认交互模式，
同时保留**悬停滑出按钮模式（`action` + `useHeaderBadgeReveal`）**作为库级可选能力，
供未来「本体主操作与右侧菜单分离」的徽章按需选用。

## 定位与边界

| 提供 | 不提供 |
| --- | --- |
| 默认直接点击模式（`trigger`）：整枚徽章渲染为 24px 高的安静 `<button>`，支持左键与右键同时打开菜单（未另传 `onContextMenu` 时默认拦截浏览器菜单并复用 `onClick`，也可接入 DSH `useContextMenu` 手势），悬停 / 菜单打开 / 活跃态与可见键盘焦点由 `HEADER_BADGE_CSS` 通过自定义属性驱动，零布局抖动 | 具体菜单组件、菜单数据、确认弹窗或上下文菜单桥接 |
| 纯展示模式（省略 `trigger` 与 `action`）：退化为静态 `<span>` 标签，不挂载交互态或悬停监听 | 宿主 slot 注册、工作区查询或智能体预设读写 |
| 可选滑出按钮模式（`action` + `useHeaderBadgeReveal`）：24px 折叠槽位（`overflow: clip`）、160ms/120ms 滑出按钮样式常量、悬停能力检测 `isHoverCapable` 与可见键盘焦点判定 `isVisibleKeyboardFocus`（自动排除 `data-dsh-automatic-focus`） | 具体图标资源与多语言文案 |
| 共享样式 `HEADER_BADGE_CSS`（标题 `<nav>` 保底优先、直接触发器悬停 / 聚焦 / 活跃态与 `:where()` 零权重默认负外边距、以及 `prefers-reduced-motion` 降级）、单行截断（默认 `12em`，支持 `--dsh-header-badge-max-width` 覆写）与共享渲染器 `renderHeaderBadge` / `HeaderBadge` | 具体窄屏断点策略 |

## 分发：构建期内联

消费者插件将本包列为 `devDependencies`，由 esbuild 在构建时内联进各自 `client.js`，
`react` 保持外置（`peerDependencies`），不引入 `react/jsx-runtime`、不依赖 `@deepseek-ai/*` 或 `node:*`。
工作区联调期间使用 `link:../../packages/dsh-header-badge`，公开发布前改钉为已发布的 npm 版本。

## 成功标准

| 场景 | 可观察结果 |
| --- | --- |
| 默认直接点击与零抖动 | 使用 `trigger` 的标题栏徽章静息时与普通文字标签一致；悬停、菜单展开或保持活跃态时呈现原生浅底高亮与前景色提升，不展开右侧滑出按钮，不改变徽章宽度或推动相邻项。 |
| 左右键直达菜单 | 默认模式下左键与右键点击徽章均可打开菜单（默认右键阻止浏览器原生菜单并聚焦触发器）；消费者也可传入自定义 `onContextMenu` 或通过 `buttonProps` 接入 DSH `useContextMenu`，或传 `onContextMenu: false` 保留原生右键。 |
| 标题优先与无冲突间距 | 窄行下会话标题 `<nav>` 保持自身宽度（受标题区 `100%` 上限约束），超宽徽标自然向右推进标题区淡出裁剪；触发器默认 `margin-inline: -3px` 使用 `:where()` 零权重，多插件重复注入 `HEADER_BADGE_CSS` 不会覆盖首位徽章的负外边距调整；`prefers-reduced-motion: reduce` 下禁用过渡动画。 |
| 可选滑出模式与降级 | 仍需独立右侧按钮的徽章可通过 `useHeaderBadgeReveal` + `action` 复用原有滑出机制（含 `data-dsh-automatic-focus` 排除、触屏常驻与弹层关闭后 `:hover` 回收）；省略 `trigger` 与 `action` 时退化为纯展示 `<span>`。 |
| 零宿主类型泄漏 | 编译产物与 `.d.ts` 不含 `@deepseek-ai/*` 或 Node 环境类型依赖。 |
