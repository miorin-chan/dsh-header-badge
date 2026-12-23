import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import * as React from 'react'
import {
  HEADER_BADGE_ACTION_BUTTON_DISABLED_STYLE,
  HEADER_BADGE_ACTION_BUTTON_HOVER_ACCENTS,
  HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE,
  HEADER_BADGE_ACTION_BUTTON_STYLE,
  HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE,
  HEADER_BADGE_ACTION_SLOT_STYLE,
  HEADER_BADGE_CSS,
  HEADER_BADGE_STYLE,
  HEADER_BADGE_TEXT_STYLE,
  HEADER_BADGE_TRIGGER_STYLE,
  isHoverCapable,
  isVisibleKeyboardFocus,
  renderHeaderBadge,
} from '../dist/index.js'

test('isHoverCapable defaults to true and respects explicit non-hover devices', () => {
  assert.equal(isHoverCapable({ matchMedia: undefined as unknown as Window['matchMedia'] }), true)
  assert.equal(isHoverCapable({ matchMedia: query => ({ matches: query === '(hover: hover)' }) as MediaQueryList }), true)
  assert.equal(isHoverCapable({ matchMedia: () => ({ matches: false }) as MediaQueryList }), false)
  assert.equal(isHoverCapable({ matchMedia: () => { throw new Error('blocked') } }), true)
})

test('isVisibleKeyboardFocus accepts genuine :focus-visible and rejects automatic focus', () => {
  assert.equal(isVisibleKeyboardFocus(null), false)
  assert.equal(isVisibleKeyboardFocus(undefined), false)
  assert.equal(isVisibleKeyboardFocus({ matches: () => false }), false)
  assert.equal(isVisibleKeyboardFocus({ matches: selector => selector === ':focus-visible' }), true)
  assert.equal(isVisibleKeyboardFocus({
    matches: selector => selector === ':focus-visible',
    hasAttribute: name => name === 'data-dsh-automatic-focus',
  }), false)
  assert.equal(isVisibleKeyboardFocus({
    matches: selector => selector === ':focus-visible',
    hasAttribute: () => false,
  }), true)
})

test('exports unified badge layout, direct-trigger, and opt-in slide-out geometry tokens', () => {
  assert.equal(HEADER_BADGE_STYLE.gap, '4px')
  assert.equal(HEADER_BADGE_TEXT_STYLE.maxWidth, 'var(--dsh-header-badge-max-width, 12em)')
  assert.equal(HEADER_BADGE_TRIGGER_STYLE.height, '24px')
  assert.equal(HEADER_BADGE_TRIGGER_STYLE.padding, '0 var(--dsh-header-badge-pad-x, 6px)')
  assert.equal(HEADER_BADGE_TRIGGER_STYLE.borderRadius, 'var(--dsw-radius-md)')
  assert.equal(HEADER_BADGE_TRIGGER_STYLE.background, 'var(--dsh-header-badge-bg, transparent)')
  assert.equal(HEADER_BADGE_TRIGGER_STYLE.color, 'var(--dsh-header-badge-ink, var(--dsh-header-badge-color, inherit))')
  assert.equal(HEADER_BADGE_ACTION_SLOT_STYLE.width, 0)
  assert.equal(HEADER_BADGE_ACTION_SLOT_STYLE.marginInlineStart, '-4px')
  assert.equal(HEADER_BADGE_ACTION_SLOT_STYLE.overflow, 'clip')
  assert.equal(HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE.width, '24px')
  assert.equal(HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE.marginInlineStart, 0)
  assert.equal(HEADER_BADGE_ACTION_BUTTON_STYLE.width, '24px')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_STYLE.height, '24px')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_STYLE.opacity, 0)
  assert.equal(HEADER_BADGE_ACTION_BUTTON_STYLE.transform, 'translateX(-10px)')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_STYLE.pointerEvents, 'none')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE.opacity, 1)
  assert.equal(HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE.transform, 'none')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE.pointerEvents, 'auto')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_HOVER_ACCENTS.background, 'var(--dsw-alias-interactive-bg-hover)')
  assert.equal(HEADER_BADGE_ACTION_BUTTON_DISABLED_STYLE.color, 'var(--dsw-alias-label-dimmed)')
})

test('exports shared CSS for title protection, direct triggers, and reduced motion', () => {
  assert.match(HEADER_BADGE_CSS, /nav:has\(\+ div > \[data-slot="conversation\.session\.header\.actions"\] \[data-header-badge\]\)/)
  assert.match(HEADER_BADGE_CSS, /flex-shrink:\s*0/)
  assert.match(HEADER_BADGE_CSS, /max-width:\s*100%/)
  assert.match(HEADER_BADGE_CSS, /:where\(\[data-header-badge-trigger\]\)\s*\{[\s\S]*margin-inline:\s*-3px/)
  assert.match(HEADER_BADGE_CSS, /\[data-header-badge-trigger\]\s*\{[\s\S]*cursor:\s*pointer/)
  assert.match(HEADER_BADGE_CSS, /\[data-header-badge-trigger\]:disabled\s*\{[\s\S]*cursor:\s*default/)
  assert.match(HEADER_BADGE_CSS, /\[data-header-badge-trigger\]:focus-visible:not\(\[data-dsh-automatic-focus\]\)/)
  assert.match(HEADER_BADGE_CSS, /\[data-header-badge-trigger\]:hover:not\(:disabled\)/)
  assert.match(HEADER_BADGE_CSS, /\[data-header-badge-trigger\]\[aria-expanded="true"\]/)
  assert.match(HEADER_BADGE_CSS, /\[data-header-badge-trigger\]\[data-header-badge-active="true"\]/)
  assert.match(HEADER_BADGE_CSS, /@media \(prefers-reduced-motion: reduce\)/)

  const readOnly = renderHeaderBadge({ label: 'Workspace' })
  assert.equal(readOnly.type, 'span')
  assert.equal((readOnly.props as Record<string, unknown>)['data-header-badge'], '')
  assert.equal((readOnly.props as Record<string, unknown>)['data-header-badge-trigger'], undefined)
})

test('renders direct-click trigger badge by default with left- and right-click menu activation', () => {
  const clicks: string[] = []
  const node = renderHeaderBadge({
    className: 'custom-badge custom-trigger',
    style: { color: 'var(--dsw-alias-label-secondary)' },
    icon: React.createElement('svg'),
    label: 'Standard',
    rootProps: { 'data-example': '' },
    trigger: {
      label: 'Switch mode',
      title: 'Default tools.',
      expanded: true,
      active: true,
      onClick: () => { clicks.push('click') },
    },
  })
  assert.equal(node.type, 'button')
  const props = node.props as Record<string, unknown>
  assert.equal(props.type, 'button')
  assert.equal(props['data-header-badge'], '')
  assert.equal(props['data-header-badge-trigger'], '')
  assert.equal(props['data-header-badge-active'], 'true')
  assert.equal(props['data-example'], '')
  assert.equal(props.className, 'custom-badge custom-trigger')
  assert.equal(props['aria-label'], 'Switch mode')
  assert.equal(props['aria-haspopup'], 'menu')
  assert.equal(props['aria-expanded'], true)
  assert.equal(props.title, 'Default tools.')
  const style = props.style as Record<string, unknown>
  assert.equal(style['--dsh-header-badge-color'], 'var(--dsw-alias-label-secondary)')
  assert.equal(style.color, 'var(--dsh-header-badge-ink, var(--dsh-header-badge-color, inherit))')
  assert.equal(style.marginInlineStart, undefined)
  assert.equal(Array.isArray(props.children) ? props.children.length : 0, 2)

  // Left-click invokes onClick.
  ;(props.onClick as (event: unknown) => void)({})
  assert.deepEqual(clicks, ['click'])

  // Default right-click prevents native menu, focuses button, and invokes onClick.
  let prevented = 0
  let stopped = 0
  let focused = 0
  ;(props.onContextMenu as (event: unknown) => void)({
    preventDefault() { prevented += 1 },
    stopPropagation() { stopped += 1 },
    currentTarget: { focus() { focused += 1 } },
  })
  assert.equal(prevented, 1)
  assert.equal(stopped, 1)
  assert.equal(focused, 1)
  assert.deepEqual(clicks, ['click', 'click'])
})

test('respects custom contextmenu handlers, buttonProps gestures, disabled state, and opt-out', () => {
  const calls: string[] = []
  const withCustom = renderHeaderBadge({
    label: 'Preset',
    trigger: {
      label: 'Switch',
      onClick: () => { calls.push('click') },
      onContextMenu: () => { calls.push('custom-context') },
    },
  })
  ;(withCustom.props as { onContextMenu: (ev: unknown) => void }).onContextMenu({})
  assert.deepEqual(calls, ['custom-context'])

  const withGesture = renderHeaderBadge({
    label: 'Workspace',
    trigger: {
      label: 'Actions',
      buttonProps: { onContextMenu: () => { calls.push('gesture') } },
      onClick: () => { calls.push('click') },
    },
  })
  ;(withGesture.props as { onContextMenu: (ev: unknown) => void }).onContextMenu({})
  assert.deepEqual(calls, ['custom-context', 'gesture'])

  const optedOut = renderHeaderBadge({
    label: 'Workspace',
    trigger: {
      label: 'Actions',
      onContextMenu: false,
      buttonProps: { onContextMenu: () => { calls.push('should-not-run') } },
      onClick: () => { calls.push('click') },
    },
  })
  assert.equal((optedOut.props as Record<string, unknown>).onContextMenu, undefined)

  const disabled = renderHeaderBadge({
    label: 'Preset',
    trigger: {
      label: 'Switch',
      disabled: true,
      onClick: () => { calls.push('disabled-click') },
    },
  })
  assert.equal((disabled.props as Record<string, unknown>).disabled, true)
  assert.equal(((disabled.props as Record<string, unknown>).style as Record<string, unknown>).cursor, undefined)
  let prevented = 0
  ;(disabled.props as { onContextMenu: (ev: unknown) => void }).onContextMenu({
    preventDefault() { prevented += 1 },
    stopPropagation() {},
  })
  assert.equal(prevented, 1)
  assert.deepEqual(calls, ['custom-context', 'gesture'])

  const wrapped = renderHeaderBadge({
    label: 'Preset',
    trigger: {
      label: 'Switch',
      onClick: () => {},
      wrapTrigger: button => React.createElement('div', { 'data-menu-wrap': '' }, button),
    },
  })
  assert.equal(wrapped.type, 'div')
  assert.equal((wrapped.props as Record<string, unknown>)['data-menu-wrap'], '')
})

test('preserves opt-in trailing slide-out action mode via renderHeaderBadge(reveal, props)', () => {
  const node = renderHeaderBadge({
    revealed: false,
    buttonHovered: false,
    rootRef: { current: null },
    slotStyle: HEADER_BADGE_ACTION_SLOT_STYLE,
    buttonStyle: HEADER_BADGE_ACTION_BUTTON_STYLE,
    rootPointerProps: {},
    buttonInteractionProps: {
      onFocus: () => {},
      onBlur: () => {},
      onKeyDown: () => {},
      onPointerDown: () => {},
      onPointerEnter: () => {},
      onPointerLeave: () => {},
    },
  }, {
    label: 'Workspace',
    action: {
      icon: React.createElement('svg'),
      label: 'More',
      onClick: () => {},
    },
  })
  assert.equal(node.type, 'span')
  assert.equal((node.props as Record<string, unknown>)['data-header-badge'], '')
  const children = (node.props as { children: React.ReactElement[] }).children
  assert.equal(children.length, 2)
  assert.equal((children[1].props as Record<string, unknown>)['data-header-badge-action-slot'], '')
})

test('published declarations do not leak @deepseek-ai or Node ambient references', async () => {
  for (const file of ['../dist/index.d.ts', '../dist/header-badge.d.ts', '../dist/reveal.d.ts']) {
    const dts = await readFile(fileURLToPath(new URL(file, import.meta.url)), 'utf8')
    assert.doesNotMatch(dts, /@deepseek-ai\//)
    assert.doesNotMatch(dts, /reference types="node"/)
  }
})
