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
 * - Disables slide-out transitions under `prefers-reduced-motion: reduce`.
 */
export const HEADER_BADGE_CSS = `
nav:has(+ div > [data-slot="conversation.session.header.actions"] [data-header-badge]) {
  flex-shrink: 0;
  max-width: 100%;
}
@media (prefers-reduced-motion: reduce) {
  [data-header-badge] > [data-header-badge-action-slot],
  [data-header-badge] [data-header-badge-action] {
    transition: none !important;
  }
}
`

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

/** Configuration for a header badge's slide-out action button. */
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

/**
 * Render a session-header badge directly using state from {@link useHeaderBadgeReveal}.
 * Useful when a host component wants the `<span>` root as its direct return value.
 */
export function renderHeaderBadge(reveal: HeaderBadgeReveal, props: HeaderBadgeProps): React.ReactElement {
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
      style: reveal.buttonStyle,
      ...reveal.buttonInteractionProps,
      onClick: action.onClick,
    }, action.icon)
    children.push(h('span', {
      key: 'menuSlot',
      'data-header-badge-action-slot': '',
      style: reveal.slotStyle,
    }, action.wrapButton !== undefined ? action.wrapButton(button) : button))
  }

  const extra = props.rootProps ?? {}
  const onPointerEnter = chainPointerHandler(extra.onPointerEnter, reveal.rootPointerProps.onPointerEnter)
  const onPointerLeave = chainPointerHandler(extra.onPointerLeave, reveal.rootPointerProps.onPointerLeave)

  return h('span', {
    ref: reveal.rootRef,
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
    enabled: props.action !== undefined,
    alwaysVisible: props.action?.alwaysVisible,
    expanded: props.action?.expanded,
    keepRevealed: props.action?.keepRevealed,
    disabled: props.action?.disabled,
  })
  return renderHeaderBadge(reveal, props)
}
