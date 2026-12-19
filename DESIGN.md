# dsh-header-badge 设计

本文记录 `@miorin/dsh-header-badge` 的定位、共享机制与不变量。

## 动机

会话标题栏（`conversation.session.header.actions`）中的上下文标签——
例如所属工作区（`dsh-workspace-title-badge`）与智能体预设（`dsh-agent-preset-switch`）——共享同一种交互形态：
静息时只展示图标与单行文字，指针悬停、键盘可见聚焦或弹出层打开时在文字紧邻右侧滑出一枚 24×24px 操作按钮，
无悬停能力的触屏设备常驻显示。

此前两个插件各自维护实现：`dsh-workspace-title-badge` 在单个组件内控制布局与滑出状态，
而 `dsh-preset-switch` 在官方只读预设标签旁另挂独立兄弟项并用负外边距和跨条目 CSS 选择器补齐悬停。
结果导致两套机制反复漂移——DSH 0.3 引入 `[data-slot-item]` 行根后兄弟选择器失效，
且官方标签自带 `2px` 右内边距与 `Menu` 锚点外边距叠加，使预设箭头比工作区省略号多出肉眼可见的水平偏移。

随着 DSH 0.3 支持 `list` 槽按 `id` 与 `priority` 遮蔽，两个插件都可以作为完整自包含的标题栏标签渲染，
把布局、间距、滑出动画与焦点状态机收敛到同一构建期内联包，消除第二套实现与一切像素偏移。

## 定位与边界

| 提供 | 不提供 |
| --- | --- |
| 标题栏标签行布局、单行截断（默认 `12em`，支持 `--dsh-header-badge-max-width` 覆写）与 4px 间距、24px 折叠槽位（`overflow: clip`）、160ms/120ms 滑出按钮样式常量，以及共享样式 `HEADER_BADGE_CSS`（标题保底优先与 `prefers-reduced-motion` 降级） | 具体菜单组件、菜单数据、确认弹窗或上下文菜单桥接 |
| 悬停能力检测 `isHoverCapable`、可见键盘焦点判定 `isVisibleKeyboardFocus`（自动排除 `data-dsh-automatic-focus`） | 宿主 slot 注册、工作区查询或智能体预设读写 |
| 共享状态机 `useHeaderBadgeReveal`（含 portaled 弹层关闭后的 `:hover` 回收）、纯渲染器 `renderHeaderBadge` 与组件 `HeaderBadge` | 具体图标资源与多语言文案 |

## 分发：构建期内联

消费者插件将本包列为 `devDependencies`，由 esbuild 在构建时内联进各自 `client.js`，
`react` 保持外置（`peerDependencies`），不引入 `react/jsx-runtime`、不依赖 `@deepseek-ai/*` 或 `node:*`。
工作区联调期间使用 `link:../../packages/dsh-header-badge`，公开发布前改钉为已发布的 npm 版本。

## 成功标准

| 场景 | 可观察结果 |
| --- | --- |
| 几何与节奏完全统一 | 任意消费本包的标题栏标签在文字右侧与 24×24px 按钮盒之间保持严格一致的 4px 间距、0 → 24px 折叠槽位与 -10px → 0 滑出动画，不产生跨条目偏移。 |
| 标题优先与无抖动 | 窄行下会话标题 `<nav>` 保持自身宽度（受标题区 `100%` 上限约束），徽标被自然向右推进标题区淡出裁剪；悬停展开按钮时不挤压或晃动左侧标题；`prefers-reduced-motion: reduce` 下禁用滑出过渡。 |
| 焦点与弹层关闭回收 | 指针点开再关闭、按 `Escape`（触发 `data-dsh-automatic-focus`）或选择 portaled 菜单项后，只要指针不在标签上，按钮立即收回；真实键盘 `Tab` 聚焦时仍可滑出。 |
| 触屏与降级 | 非 hover 设备常驻按钮；省略 `action` 时退化为纯展示标签且不挂载悬停监听。 |
| 零宿主类型泄漏 | 编译产物与 `.d.ts` 不含 `@deepseek-ai/*` 或 Node 环境类型依赖。 |
