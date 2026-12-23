import * as React from 'react'
import type { HeaderBadgeReveal } from './reveal.js'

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
 *   native hover/open/focus feedback and zero-specificity default margin.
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
  cursor: pointer;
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
}

/**
 * Default interactive mode: renders the badge itself as a clickable button
 * opening its menu on both left-click and right-click.
 */
export interface HeaderBadgeTriggerProps {
  readonly label: string
  readonly title?: string | undefined
  readonly expanded?: boolean | undefined
  /** Keep the highlighted active look while a follow-up dialog is open. */
  readonly active?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
  /**
   * Right-click (`contextmenu`) behavior: custom handler, `false` to leave
   * native browser menu, or omitted to use `buttonProps.onContextMenu` if
   * supplied and otherwise prevent default and invoke `onClick`.
   */
  readonly onContextMenu?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | false | undefined
  readonly buttonRef?: React.Ref<HTMLButtonElement> | undefined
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

/** Props for {@link renderHeaderBadge} and `HeaderBadge`. */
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

function isHeaderBadgeReveal(value: HeaderBadgeReveal | Omit<HeaderBadgeProps, 'action'>): value is HeaderBadgeReveal {
  return 'rootRef' in value && 'slotStyle' in value && 'buttonStyle' in value
}

function buildTriggerStyle(style: React.CSSProperties | undefined): React.CSSProperties {
  if (style === undefined) return HEADER_BADGE_TRIGGER_STYLE
  const { color, ...rest } = style
  return {
    ...HEADER_BADGE_TRIGGER_STYLE,
    ...rest,
    ...(color !== undefined && !('--dsh-header-badge-color' in rest) ? { '--dsh-header-badge-color': color } : {}),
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
  const { onContextMenu: extraOnContextMenu, ...restExtra }: Readonly<Record<string, unknown>> = {
    ...(props.rootProps ?? {}),
    ...(trigger.buttonProps ?? {}),
  }
  const onContextMenu = trigger.onContextMenu === false
    ? undefined
    : trigger.onContextMenu ?? (typeof extraOnContextMenu === 'function'
        ? extraOnContextMenu as (event: React.MouseEvent<HTMLButtonElement>) => void
        : (event: React.MouseEvent<HTMLButtonElement>) => {
            event.preventDefault()
            event.stopPropagation()
            if (trigger.disabled === true) return
            event.currentTarget?.focus?.({ preventScroll: true })
            trigger.onClick(event)
          })

  const button = h('button', {
    ...restExtra,
    type: 'button',
    ...(trigger.buttonRef !== undefined ? { ref: trigger.buttonRef } : {}),
    'data-header-badge': '',
    'data-header-badge-trigger': '',
    ...(trigger.active === true ? { 'data-header-badge-active': 'true' } : {}),
    ...(props.className !== undefined ? { className: props.className } : {}),
    style: buildTriggerStyle(props.style),
    'aria-label': trigger.label,
    'aria-haspopup': 'menu',
    'aria-expanded': trigger.expanded === true,
    title: trigger.title ?? trigger.label,
    ...(trigger.disabled !== undefined ? { disabled: trigger.disabled } : {}),
    onClick: trigger.onClick,
    ...(onContextMenu !== undefined ? { onContextMenu } : {}),
  }, ...renderBadgeContent(props))

  return trigger.wrapTrigger !== undefined ? trigger.wrapTrigger(button) : button
}

/**
 * Render a session-header badge directly.
 * - Pass `props` alone for the default direct-click trigger mode or a read-only badge.
 * - Pass `(reveal, props)` from `useHeaderBadgeReveal` for the opt-in
 *   trailing slide-out action button mode.
 */
export function renderHeaderBadge(props: Omit<HeaderBadgeProps, 'action'>): React.ReactElement
export function renderHeaderBadge(reveal: HeaderBadgeReveal, props: HeaderBadgeProps): React.ReactElement
export function renderHeaderBadge(
  first: HeaderBadgeReveal | Omit<HeaderBadgeProps, 'action'>,
  second?: HeaderBadgeProps,
): React.ReactElement {
  const [reveal, props] = isHeaderBadgeReveal(first)
    ? [first, second as HeaderBadgeProps] as const
    : [undefined, first as HeaderBadgeProps] as const
  if (props.trigger !== undefined) return renderDirectTriggerBadge(props, props.trigger)

  const h = React.createElement
  const children = renderBadgeContent(props)
  const { action } = props
  if (reveal !== undefined && action !== undefined) {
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
  const onPointerEnter = chainPointerHandler(extra.onPointerEnter, reveal?.rootPointerProps.onPointerEnter)
  const onPointerLeave = chainPointerHandler(extra.onPointerLeave, reveal?.rootPointerProps.onPointerLeave)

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
