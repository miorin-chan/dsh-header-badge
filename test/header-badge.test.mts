import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  HEADER_BADGE_ACTION_BUTTON_DISABLED_STYLE,
  HEADER_BADGE_ACTION_BUTTON_HOVER_ACCENTS,
  HEADER_BADGE_ACTION_BUTTON_REVEALED_STYLE,
  HEADER_BADGE_ACTION_BUTTON_STYLE,
  HEADER_BADGE_ACTION_SLOT_REVEALED_STYLE,
  HEADER_BADGE_ACTION_SLOT_STYLE,
  HEADER_BADGE_STYLE,
  HEADER_BADGE_TEXT_STYLE,
  isHoverCapable,
  isVisibleKeyboardFocus,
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

test('exports unified badge layout and slide-out geometry tokens', () => {
  assert.equal(HEADER_BADGE_STYLE.gap, '4px')
  assert.equal(HEADER_BADGE_TEXT_STYLE.maxWidth, '14em')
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

test('published declarations do not leak @deepseek-ai or Node ambient references', async () => {
  const dts = await readFile(fileURLToPath(new URL('../dist/header-badge.d.ts', import.meta.url)), 'utf8')
  assert.doesNotMatch(dts, /@deepseek-ai\//)
  assert.doesNotMatch(dts, /reference types="node"/)
})
