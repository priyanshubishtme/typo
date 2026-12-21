import { describe, expect, it } from 'vitest'
import {
  ALL_KEYS,
  CHAR_KEYS,
  FINGERS,
  KEYBOARD_LAYOUT,
  fingerForChar,
  keyIdForChar,
  rowWidth,
  shiftSideForChar,
  statKeyForChar,
} from '../src/engine/keyboard'

describe('keyboard layout', () => {
  it('every row is 15 key units wide', () => {
    expect(KEYBOARD_LAYOUT).toHaveLength(5)
    for (const row of KEYBOARD_LAYOUT) expect(rowWidth(row)).toBeCloseTo(15, 5)
  })

  it('key ids are unique', () => {
    const ids = ALL_KEYS.map((k) => k.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('maps every letter, digit and shifted symbol to a key and a finger', () => {
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
      expect(fingerForChar(ch), ch).not.toBeNull()
      expect(fingerForChar(ch.toUpperCase()), ch.toUpperCase()).toBe(fingerForChar(ch))
    }
    for (const ch of '1234567890') expect(fingerForChar(ch), ch).not.toBeNull()
    for (const ch of '!@#$%^&*()_+{}|:"<>?~') expect(fingerForChar(ch), ch).not.toBeNull()
    expect(fingerForChar(' ')).toBe('th')
    expect(fingerForChar('€')).toBeNull()
  })

  it('follows standard touch-typing finger assignment', () => {
    expect(fingerForChar('a')).toBe('l1')
    expect(fingerForChar('s')).toBe('l2')
    expect(fingerForChar('d')).toBe('l3')
    expect(fingerForChar('f')).toBe('l4')
    expect(fingerForChar('g')).toBe('l4')
    expect(fingerForChar('h')).toBe('r4')
    expect(fingerForChar('j')).toBe('r4')
    expect(fingerForChar('k')).toBe('r3')
    expect(fingerForChar('l')).toBe('r2')
    expect(fingerForChar(';')).toBe('r1')
    expect(fingerForChar('q')).toBe('l1')
    expect(fingerForChar('p')).toBe('r1')
    expect(fingerForChar('1')).toBe('l1')
    expect(fingerForChar('5')).toBe('l4')
    expect(fingerForChar('6')).toBe('r4')
    expect(fingerForChar('0')).toBe('r1')
    expect(fingerForChar('/')).toBe('r1')
    expect(fingerForChar(',')).toBe('r3')
    expect(fingerForChar('.')).toBe('r2')
    expect(fingerForChar('v')).toBe('l4')
    expect(fingerForChar('n')).toBe('r4')
    expect(fingerForChar('z')).toBe('l1')
  })

  it('maps characters to physical keys and shift state', () => {
    expect(keyIdForChar('a')).toEqual({ key: 'a', shift: false })
    expect(keyIdForChar('A')).toEqual({ key: 'a', shift: true })
    expect(keyIdForChar('?')).toEqual({ key: '/', shift: true })
    expect(keyIdForChar('!')).toEqual({ key: '1', shift: true })
    expect(keyIdForChar(' ')).toEqual({ key: 'Space', shift: false })
    expect(keyIdForChar('€')).toBeNull()
  })

  it('puts Shift on the opposite hand', () => {
    expect(shiftSideForChar('a')).toBeNull()
    expect(shiftSideForChar('A')).toBe('ShiftRight')
    expect(shiftSideForChar('J')).toBe('ShiftLeft')
    expect(shiftSideForChar('!')).toBe('ShiftRight')
    expect(shiftSideForChar('(')).toBe('ShiftLeft')
  })

  it('normalises stats keys and has a colour for every finger', () => {
    expect(statKeyForChar('A')).toBe('a')
    expect(statKeyForChar('!')).toBe('!')
    expect(Object.keys(FINGERS)).toHaveLength(9)
    for (const finger of Object.values(FINGERS)) expect(finger.color).toMatch(/^#[0-9a-f]{6}$/i)
    expect(CHAR_KEYS.length).toBeGreaterThan(45)
  })
})
