import * as React from 'react'

/** Shared inline layout for a quiet session-header badge beside the title. */
export const HEADER_BADGE_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  minWidth: 0,
  verticalAlign: 'middle',
  fontSize: '12px',
  lineHeight: '1.4',
}

/** Leading 14px icon wrapper that never shrinks when the title row narrows. */
export const HEADER_BADGE_ICON_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  flex: 'none',
}

/** Single-line badge text, truncated before trailing header actions clip. */
export const HEADER_BADGE_TEXT_STYLE: React.CSSProperties = {
  minWidth: 0,
  maxWidth: 'var(--dsh-header-badge-max-width, 12em)',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}

/**
 * Shared stylesheet for session-header badges:
 * - Keeps the breadcrumb `<nav>` at its natural width (capped at 100% of the
 *   title cluster so long titles still ellipsize on very narrow rows) while
 *   pushing `header.actions` badges outward into the cluster's right-edge fade
 *   and clip instead of shrinking or jolting the title on hover.
 * - Styles direct-click trigger badges (`[data-header-badge-trigger]`) with
 *   native hover/open/focus feedback and negative inline margin to preserve
 *   compact header rhythm without shifting neighbors.
 * - Disables transitions under `prefers-reduced-motion: reduce`.
 */
export const HEADER_BADGE_CSS = `
nav:has(+ div > [data-slot="conversation.session.header.actions"] [data-header-badge]) {
  flex-shrink: 0;
  max-width: 100%;
}
:where([data-header-badge-trigger]) {
  margin-inline: -3px;
}
[data-header-badge-trigger] {
  transition: background-color 120ms ease, color 120ms ease;
}
[data-header-badge-trigger]:focus-visible:not([data-dsh-automatic-focus]) {
  outline: 2px solid var(--dsw-alias-border-selected);
  outline-offset: -2px;
}
@media (hover: hover) {
  [data-header-badge-trigger]:hover:not(:disabled) {
    --dsh-header-badge-bg: var(--dsw-alias-interactive-bg-hover);
    --dsh-header-badge-ink: var(--dsw-alias-label-primary);
  }
}
[data-header-badge-trigger][aria-expanded="true"],
[data-header-badge-trigger][data-header-badge-active="true"] {
  --dsh-header-badge-bg: var(--dsw-alias-interactive-bg-hover);
  --dsh-header-badge-ink: var(--dsw-alias-label-primary);
}
[data-header-badge-trigger]:disabled {
  cursor: default;
  --dsh-header-badge-ink: var(--dsw-alias-label-dimmed);
}
@media (prefers-reduced-motion: reduce) {
  [data-header-badge-trigger],
  [data-header-badge] > [data-header-badge-action-slot],
  [data-header-badge] [data-header-badge-action] {
    transition: none !important;
  }
}
`

/**
 * Default direct-click badge button style. Stays transparent and quiet at rest;
 * hover, open, active, and disabled accents are driven by CSS custom properties
 * in {@link HEADER_BADGE_CSS} so callers can supply a resting color without
 * blocking interactive state highlights.
 */
export const HEADER_BADGE_TRIGGER_STYLE: React.CSSProperties = {
  ...HEADER_BADGE_STYLE,
  boxSizing: 'border-box',
  height: '24px',
  padding: '0 var(--dsh-header-badge-pad-x, 6px)',
  border: 0,
  borderRadius: 'var(--dsw-radius-md)',
  background: 'var(--dsh-header-badge-bg, transparent)',
  color: 'var(--dsh-header-badge-ink, var(--dsh-header-badge-color, inherit))',
  fontFamily: 'inherit',
  fontWeight: 'inherit',
  cursor: 'pointer',
}

/**
 * Collapsible slot for the trailing 24px action button. At rest it takes zero
 * width and pulls back by the badge's 4px gap so nothing shifts until reveal.
 * `overflow: clip` (never `hidden`) avoids creating a scroll container that
 * focusing the collapsed button would scroll.
 */
export const HEADER_BADGE_ACTION_SLOT_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  flex: 'none',
  overflow: 'clip',
  height: '24px',
  width: 0,
  marginInlineStart: '-4px',
  transition: 'width 160ms ease, margin-inline-start 160ms ease',
}

export const HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE: React.CSSProperties = {
  ...HEADER_BADGE_ACTION_SLOT_STYLE,
  width: '24px',
  marginInlineStart: 0,
}

/**
 * 24×24 action button that slides out from under the label text (`-10px → 0`)
 * and fades in (`120ms`). Resting state disables pointer hits while keeping
 * the control in the keyboard tab order.
 */
export const HEADER_BADGE_ACTION_BUTTON_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 'none',
  boxSizing: 'border-box',
  width: '24px',
  height: '24px',
  padding: 0,
  border: 0,
  borderRadius: 'var(--dsw-radius-md)',
  background: 'transparent',
  color: 'var(--dsw-alias-label-tertiary)',
  cursor: 'pointer',
  opacity: 0,
  transform: 'translateX(-10px)',
  pointerEvents: 'none',
  transition: 'opacity 120ms ease, transform 160ms ease, background-color 120ms ease, color 120ms ease',
}

export const HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE: React.CSSProperties = {
  ...HEADER_BADGE_ACTION_BUTTON_STYLE,
  opacity: 1,
  transform: 'none',
  pointerEvents: 'auto',
}

export const HEADER_BADGE_ACTION_BUTTON_HOVER_ACCENTS: React.CSSProperties = {
  background: 'var(--dsw-alias-interactive-bg-hover)',
  color: 'var(--dsw-alias-label-primary)',
}

export const HEADER_BADGE_ACTION_BUTTON_DISABLED_STYLE: React.CSSProperties = {
  cursor: 'default',
  color: 'var(--dsw-alias-label-dimmed)',
}

/** Structural subset of an element tested for visible keyboard focus. */
export interface FocusVisibleTarget {
  readonly matches?: ((selector: string) => boolean) | undefined
  readonly hasAttribute?: ((name: string) => boolean) | undefined
}

/**
 * Whether the current environment supports pointer hover.
 * Defaults to `true` when `matchMedia` is unavailable; only devices that
 * explicitly report `(hover: hover)` as false keep the action permanently shown.
 */
export function isHoverCapable(win?: Pick<Window, 'matchMedia'>): boolean {
  const target = win ?? (typeof window === 'undefined' ? undefined : window)
  try {
    const media = target?.matchMedia?.('(hover: hover)')
    return media === undefined ? true : media.matches === true
  } catch {
    return true
  }
}

/**
 * Whether `target` holds genuine visible keyboard focus rather than pointer
 * focus or DSH's ring-suppressed automatic focus (`data-dsh-automatic-focus`).
 */
export function isVisibleKeyboardFocus(target: FocusVisibleTarget | null | undefined): boolean {
  if (target === null || target === undefined || typeof target.matches !== 'function') return false
  return target.matches(':focus-visible') && target.hasAttribute?.('data-dsh-automatic-focus') !== true
}

/** Options driving the badge's hover/focus/open reveal state machine. */
export interface HeaderBadgeRevealOptions {
  readonly enabled: boolean
  readonly alwaysVisible?: boolean | undefined
  readonly expanded?: boolean | undefined
  readonly keepRevealed?: boolean | undefined
  readonly disabled?: boolean | undefined
}

/** State, styles, and event bindings produced by {@link useHeaderBadgeReveal}. */
export interface HeaderBadgeReveal {
  readonly revealed: boolean
  readonly buttonHovered: boolean
  readonly rootRef: React.RefObject<HTMLSpanElement | null>
  readonly slotStyle: React.CSSProperties
  readonly buttonStyle: React.CSSProperties
  readonly rootPointerProps: {
    readonly onPointerEnter?: ((event?: React.PointerEvent<HTMLSpanElement>) => void) | undefined
    readonly onPointerLeave?: ((event?: React.PointerEvent<HTMLSpanElement>) => void) | undefined
  }
  readonly buttonInteractionProps: {
    readonly onFocus: (event: React.FocusEvent<HTMLButtonElement>) => void
    readonly onBlur: () => void
    readonly onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void
    readonly onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => void
    readonly onPointerEnter: () => void
    readonly onPointerLeave: () => void
  }
}

/**
 * Manage hover, visible keyboard focus, and popup-open reveal state for a
 * session-header badge's trailing action button.
 */
export function useHeaderBadgeReveal({
  enabled,
  alwaysVisible = false,
  expanded = false,
  keepRevealed = false,
  disabled = false,
}: HeaderBadgeRevealOptions): HeaderBadgeReveal {
  const [labelHovered, setLabelHovered] = React.useState(false)
  const [buttonHovered, setButtonHovered] = React.useState(false)
  const [buttonFocusVisible, setButtonFocusVisible] = React.useState(false)
  const rootRef = React.useRef<HTMLSpanElement | null>(null)
  const active = expanded || keepRevealed
  const prevActiveRef = React.useRef(active)

  // Portaled menus are React descendants of the badge, so moving the pointer
  // into the menu and closing it can unmount the hovered list without firing
  // `pointerleave` on the badge. Sync against `:hover` once the popup closes.
  React.useEffect(() => {
    const wasActive = prevActiveRef.current
    prevActiveRef.current = active
    if (!wasActive || active) return
    const root = rootRef.current
    if (root !== null && typeof root.matches === 'function' && !root.matches(':hover')) {
      setLabelHovered(false)
      setButtonHovered(false)
    }
  }, [active])

  const revealed = enabled && (alwaysVisible || labelHovered || buttonFocusVisible || active)
  const slotStyle = revealed ? HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE : HEADER_BADGE_ACTION_SLOT_STYLE
  const baseButtonStyle = revealed ? HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE : HEADER_BADGE_ACTION_BUTTON_STYLE
  const buttonStyle: React.CSSProperties = disabled
    ? { ...baseButtonStyle, ...HEADER_BADGE_ACTION_BUTTON_DISABLED_STYLE }
    : revealed && buttonHovered
      ? { ...baseButtonStyle, ...HEADER_BADGE_ACTION_BUTTON_HOVER_ACCENTS }
      : baseButtonStyle

  return {
    revealed,
    buttonHovered,
    rootRef,
    slotStyle,
    buttonStyle,
    rootPointerProps: enabled
      ? {
          onPointerEnter: () => { setLabelHovered(true) },
          onPointerLeave: () => { setLabelHovered(false) },
        }
      : {},
    buttonInteractionProps: {
      onFocus: (event) => {
        setButtonFocusVisible(isVisibleKeyboardFocus(event.currentTarget))
      },
      onBlur: () => { setButtonFocusVisible(false) },
      onKeyDown: (event) => {
        if (!event.altKey && !event.ctrlKey && !event.metaKey && isVisibleKeyboardFocus(event.currentTarget)) {
          setButtonFocusVisible(true)
        }
      },
      onPointerDown: (event) => {
        event.stopPropagation()
        // A pointer can take over an already focused button without another focus event.
        setButtonFocusVisible(false)
      },
      onPointerEnter: () => { setButtonHovered(true) },
      onPointerLeave: () => { setButtonHovered(false) },
    },
  }
}

/**
 * Default interactive mode: the badge itself renders as a clickable button
 * opening its menu on both left-click and right-click without sliding out a
 * trailing control.
 */
export interface HeaderBadgeTriggerProps {
  /** Accessible label (`aria-label`) describing the menu action. */
  readonly label: string
  /** Tooltip text (`title`); defaults to `label`. */
  readonly title?: string | undefined
  /** Whether the controlled menu or popup is currently open (`aria-expanded`). */
  readonly expanded?: boolean | undefined
  /** Keep the highlighted active look while a follow-up dialog is open. */
  readonly active?: boolean | undefined
  /** Disable activation and dim the badge. */
  readonly disabled?: boolean | undefined
  /** ARIA `aria-haspopup` value; defaults to `'menu'`. */
  readonly hasPopup?: React.AriaAttributes['aria-haspopup'] | undefined
  /** Primary activation handler (left-click, Enter, Space). */
  readonly onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
  /**
   * Right-click (`contextmenu`) behavior on the badge:
   * - Function: invoke that custom handler (e.g. DSH `useContextMenu`).
   * - `undefined` (default): use `buttonProps`/`rootProps`'s `onContextMenu`
   *   when supplied, otherwise prevent the browser menu and invoke `onClick`.
   * - `false`: leave right-click to the browser.
   */
  readonly onContextMenu?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | false | undefined
  readonly buttonRef?: React.Ref<HTMLButtonElement> | undefined
  readonly buttonClassName?: string | undefined
  readonly buttonProps?: Readonly<Record<string, unknown>> | undefined
  /** Wrap the rendered trigger button (e.g. pass it as `anchor` to a native `<Menu>`). */
  readonly wrapTrigger?: ((button: React.ReactElement) => React.ReactElement) | undefined
}

/** Configuration for an opt-in slide-out trailing action button. */
export interface HeaderBadgeActionProps {
  readonly icon: React.ReactNode
  readonly label: string
  readonly title?: string | undefined
  readonly expanded?: boolean | undefined
  readonly keepRevealed?: boolean | undefined
  readonly alwaysVisible?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
  readonly buttonRef?: React.Ref<HTMLButtonElement> | undefined
  readonly buttonClassName?: string | undefined
  readonly buttonProps?: Readonly<Record<string, unknown>> | undefined
  /** Wrap the rendered button inside the clipped reveal slot (e.g. a native Menu). */
  readonly wrapButton?: ((button: React.ReactElement) => React.ReactNode) | undefined
}

/** Props for {@link HeaderBadge} and {@link renderHeaderBadge}. */
export interface HeaderBadgeProps {
  readonly icon?: React.ReactNode
  readonly iconKey?: string | undefined
  readonly label: React.ReactNode
  readonly labelTitle?: string | undefined
  readonly className?: string | undefined
  readonly style?: React.CSSProperties | undefined
  readonly textStyle?: React.CSSProperties | undefined
  readonly rootProps?: Readonly<Record<string, unknown>> | undefined
  /**
   * Default interactive mode: renders the whole badge as a clickable button
   * supporting both left-click and right-click. Takes precedence over `action`.
   */
  readonly trigger?: HeaderBadgeTriggerProps | undefined
  /** Opt-in trailing slide-out action button mode. */
  readonly action?: HeaderBadgeActionProps | undefined
}

function chainPointerHandler(
  first: unknown,
  second: ((event?: React.PointerEvent<HTMLSpanElement>) => void) | undefined,
): ((event?: React.PointerEvent<HTMLSpanElement>) => void) | undefined {
  if (typeof first !== 'function') return second
  if (second === undefined) return first as (event?: React.PointerEvent<HTMLSpanElement>) => void
  return (event?: React.PointerEvent<HTMLSpanElement>) => {
    ;(first as (ev?: React.PointerEvent<HTMLSpanElement>) => void)(event)
    second(event)
  }
}

function isHeaderBadgeReveal(value: HeaderBadgeReveal | HeaderBadgeProps): value is HeaderBadgeReveal {
  return 'rootRef' in value && 'slotStyle' in value && 'buttonStyle' in value
}

function buildTriggerStyle(
  style: React.CSSProperties | undefined,
  disabled: boolean,
): React.CSSProperties {
  const base: React.CSSProperties & Record<string, string | number | undefined> = {
    ...HEADER_BADGE_TRIGGER_STYLE,
  }
  if (style !== undefined) {
    const { color, ...rest } = style
    Object.assign(base, rest)
    if (color !== undefined && base['--dsh-header-badge-color'] === undefined) {
      base['--dsh-header-badge-color'] = color
    }
  }
  if (disabled) base.cursor = 'default'
  return base
}

function staticRevealFor(action: HeaderBadgeActionProps | undefined): HeaderBadgeReveal {
  const revealed = action !== undefined
    && (action.alwaysVisible === true || action.expanded === true || action.keepRevealed === true)
  const baseButtonStyle = revealed ? HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE : HEADER_BADGE_ACTION_BUTTON_STYLE
  return {
    revealed,
    buttonHovered: false,
    rootRef: { current: null },
    slotStyle: revealed ? HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE : HEADER_BADGE_ACTION_SLOT_STYLE,
    buttonStyle: action?.disabled === true
      ? { ...baseButtonStyle, ...HEADER_BADGE_ACTION_BUTTON_DISABLED_STYLE }
      : baseButtonStyle,
    rootPointerProps: {},
    buttonInteractionProps: {
      onFocus: () => {},
      onBlur: () => {},
      onKeyDown: () => {},
      onPointerDown: (event) => { event.stopPropagation() },
      onPointerEnter: () => {},
      onPointerLeave: () => {},
    },
  }
}

function renderBadgeContent(props: HeaderBadgeProps): React.ReactNode[] {
  const h = React.createElement
  const children: React.ReactNode[] = []
  if (props.icon !== undefined && props.icon !== null && props.icon !== false) {
    children.push(h('span', {
      key: props.iconKey ?? 'icon',
      'data-header-badge-icon': '',
      style: HEADER_BADGE_ICON_STYLE,
      'aria-hidden': 'true',
    }, props.icon))
  }
  children.push(h('span', {
    key: 'text',
    'data-header-badge-text': '',
    style: props.textStyle !== undefined ? { ...HEADER_BADGE_TEXT_STYLE, ...props.textStyle } : HEADER_BADGE_TEXT_STYLE,
    ...(props.labelTitle !== undefined ? { title: props.labelTitle } : {}),
  }, props.label))
  return children
}

function renderDirectTriggerBadge(props: HeaderBadgeProps, trigger: HeaderBadgeTriggerProps): React.ReactElement {
  const h = React.createElement
  const children = renderBadgeContent(props)
  const extra: Readonly<Record<string, unknown>> = {
    ...(props.rootProps ?? {}),
    ...(trigger.buttonProps ?? {}),
  }
  const {
    onClick: extraOnClick,
    onContextMenu: extraOnContextMenu,
    ...restExtra
  } = extra
  const onClick: (event: React.MouseEvent<HTMLButtonElement>) => void = typeof extraOnClick === 'function'
    ? (event) => {
        ;(extraOnClick as (ev: React.MouseEvent<HTMLButtonElement>) => void)(event)
        trigger.onClick(event)
      }
    : trigger.onClick

  let onContextMenu: ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined
  if (trigger.onContextMenu === false) {
    onContextMenu = undefined
  } else if (typeof trigger.onContextMenu === 'function') {
    onContextMenu = trigger.onContextMenu
  } else if (typeof extraOnContextMenu === 'function') {
    onContextMenu = extraOnContextMenu as (event: React.MouseEvent<HTMLButtonElement>) => void
  } else {
    onContextMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.stopPropagation()
      if (trigger.disabled === true) return
      event.currentTarget?.focus?.({ preventScroll: true })
      onClick(event)
    }
  }

  const className = [props.className, trigger.buttonClassName].filter(Boolean).join(' ') || undefined
  const button = h('button', {
    ...restExtra,
    type: 'button',
    ...(trigger.buttonRef !== undefined ? { ref: trigger.buttonRef } : {}),
    'data-header-badge': '',
    'data-header-badge-trigger': '',
    ...(trigger.active === true ? { 'data-header-badge-active': 'true' } : {}),
    ...(className !== undefined ? { className } : {}),
    style: buildTriggerStyle(props.style, trigger.disabled === true),
    'aria-label': trigger.label,
    'aria-haspopup': trigger.hasPopup ?? 'menu',
    'aria-expanded': trigger.expanded === true,
    title: trigger.title ?? trigger.label,
    ...(trigger.disabled !== undefined ? { disabled: trigger.disabled } : {}),
    onClick,
    ...(onContextMenu !== undefined ? { onContextMenu } : {}),
  }, ...children)

  return trigger.wrapTrigger !== undefined ? trigger.wrapTrigger(button) : button
}

/**
 * Render a session-header badge directly.
 * - Pass `props` alone for the default direct-click trigger mode or a read-only badge.
 * - Pass `(reveal, props)` from {@link useHeaderBadgeReveal} for the opt-in
 *   trailing slide-out action button mode.
 */
export function renderHeaderBadge(props: HeaderBadgeProps): React.ReactElement
export function renderHeaderBadge(reveal: HeaderBadgeReveal, props: HeaderBadgeProps): React.ReactElement
export function renderHeaderBadge(
  first: HeaderBadgeReveal | HeaderBadgeProps,
  second?: HeaderBadgeProps,
): React.ReactElement {
  const reveal = isHeaderBadgeReveal(first) ? first : undefined
  const props = reveal !== undefined ? (second as HeaderBadgeProps) : (first as HeaderBadgeProps)
  if (props.trigger !== undefined) {
    return renderDirectTriggerBadge(props, props.trigger)
  }

  const h = React.createElement
  const children = renderBadgeContent(props)
  const resolvedReveal = reveal ?? staticRevealFor(props.action)
  const { action } = props
  if (action !== undefined) {
    const button = h('button', {
      key: 'menu',
      type: 'button',
      ...(action.buttonRef !== undefined ? { ref: action.buttonRef } : {}),
      ...(action.buttonClassName !== undefined ? { className: action.buttonClassName } : {}),
      'data-header-badge-action': '',
      ...(action.buttonProps ?? {}),
      'aria-label': action.label,
      'aria-haspopup': 'menu',
      'aria-expanded': action.expanded === true,
      title: action.title ?? action.label,
      ...(action.disabled !== undefined ? { disabled: action.disabled } : {}),
      style: resolvedReveal.buttonStyle,
      ...resolvedReveal.buttonInteractionProps,
      onClick: action.onClick,
    }, action.icon)
    children.push(h('span', {
      key: 'menuSlot',
      'data-header-badge-action-slot': '',
      style: resolvedReveal.slotStyle,
    }, action.wrapButton !== undefined ? action.wrapButton(button) : button))
  }

  const extra = props.rootProps ?? {}
  const onPointerEnter = chainPointerHandler(extra.onPointerEnter, resolvedReveal.rootPointerProps.onPointerEnter)
  const onPointerLeave = chainPointerHandler(extra.onPointerLeave, resolvedReveal.rootPointerProps.onPointerLeave)

  return h('span', {
    ...(reveal !== undefined ? { ref: reveal.rootRef } : {}),
    'data-header-badge': '',
    ...(props.className !== undefined ? { className: props.className } : {}),
    style: props.style !== undefined ? { ...HEADER_BADGE_STYLE, ...props.style } : HEADER_BADGE_STYLE,
    ...extra,
    ...(onPointerEnter !== undefined ? { onPointerEnter } : {}),
    ...(onPointerLeave !== undefined ? { onPointerLeave } : {}),
  }, ...children)
}

/** Component wrapper over {@link useHeaderBadgeReveal} and {@link renderHeaderBadge}. */
export function HeaderBadge(props: HeaderBadgeProps): React.ReactElement {
  const reveal = useHeaderBadgeReveal({
    enabled: props.trigger === undefined && props.action !== undefined,
    alwaysVisible: props.action?.alwaysVisible,
    expanded: props.action?.expanded,
    keepRevealed: props.action?.keepRevealed,
    disabled: props.action?.disabled,
  })
  return props.trigger !== undefined
    ? renderHeaderBadge(props)
    : renderHeaderBadge(reveal, props)
}
