import * as React from 'react'
import { renderHeaderBadge, type HeaderBadgeProps } from './header-badge.js'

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
 * session-header badge's opt-in trailing action button.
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

/** Component wrapper over {@link useHeaderBadgeReveal} and {@link renderHeaderBadge}. */
export function HeaderBadge(props: HeaderBadgeProps): React.ReactElement {
  const reveal = useHeaderBadgeReveal({
    enabled: props.trigger === undefined && props.action !== undefined,
    alwaysVisible: props.action?.alwaysVisible,
    expanded: props.action?.expanded,
    keepRevealed: props.action?.keepRevealed,
    disabled: props.action?.disabled,
  })
  return renderHeaderBadge(reveal, props)
}
