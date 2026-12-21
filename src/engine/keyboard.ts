/**
 * US QWERTY layout, finger map and finger colours.
 * Shared by the 3D keyboard/hands, the 2D fallback keyboard and the typing engine.
 */

export type FingerId = 'l1' | 'l2' | 'l3' | 'l4' | 'th' | 'r4' | 'r3' | 'r2' | 'r1'

export interface FingerInfo {
  id: FingerId
  name: string
  short: string
  hand: 'left' | 'right'
  color: string
}

export const FINGERS: Record<FingerId, FingerInfo> = {
  l1: { id: 'l1', name: 'Left pinky', short: 'L pinky', hand: 'left', color: '#ff8fa3' },
  l2: { id: 'l2', name: 'Left ring', short: 'L ring', hand: 'left', color: '#ffb454' },
  l3: { id: 'l3', name: 'Left middle', short: 'L middle', hand: 'left', color: '#ffd166' },
  l4: { id: 'l4', name: 'Left index', short: 'L index', hand: 'left', color: '#7ef0b2' },
  th: { id: 'th', name: 'Thumb', short: 'Thumb', hand: 'left', color: '#9fb4d8' },
  r4: { id: 'r4', name: 'Right index', short: 'R index', hand: 'right', color: '#5ce1e6' },
  r3: { id: 'r3', name: 'Right middle', short: 'R middle', hand: 'right', color: '#7db8ff' },
  r2: { id: 'r2', name: 'Right ring', short: 'R ring', hand: 'right', color: '#c4a1ff' },
  r1: { id: 'r1', name: 'Right pinky', short: 'R pinky', hand: 'right', color: '#ff8fb1' },
}

export type ModLabel = 'tab' | 'caps' | 'shift' | 'enter' | 'bksp' | 'ctrl' | 'alt' | 'space'

export interface KeyDef {
  /** Stable id. Character keys use their base character ('a', ';', '1'); modifiers use a name. */
  id: string
  /** Unshifted legend. Empty for modifiers. */
  base: string
  /** Shifted legend, when the key has one. */
  shift?: string
  finger: FingerId
  /** Width in key units (1u = a letter key). */
  width: number
  kind: 'char' | 'mod'
  label?: ModLabel
  /** Home row anchor key. */
  home?: boolean
}

const k = (base: string, shift: string | undefined, finger: FingerId, home = false, width = 1): KeyDef => ({
  id: base,
  base,
  shift,
  finger,
  width,
  kind: 'char',
  home,
})

const mod = (id: string, label: ModLabel, finger: FingerId, width: number): KeyDef => ({
  id,
  base: '',
  finger,
  width,
  kind: 'mod',
  label,
})

/** Rows from top (number row) to bottom (space row). Each row is 15 key units wide. */
export const KEYBOARD_LAYOUT: KeyDef[][] = [
  [
    k('`', '~', 'l1'),
    k('1', '!', 'l1'),
    k('2', '@', 'l2'),
    k('3', '#', 'l3'),
    k('4', '$', 'l4'),
    k('5', '%', 'l4'),
    k('6', '^', 'r4'),
    k('7', '&', 'r4'),
    k('8', '*', 'r3'),
    k('9', '(', 'r2'),
    k('0', ')', 'r1'),
    k('-', '_', 'r1'),
    k('=', '+', 'r1'),
    mod('Backspace', 'bksp', 'r1', 2),
  ],
  [
    mod('Tab', 'tab', 'l1', 1.5),
    k('q', 'Q', 'l1'),
    k('w', 'W', 'l2'),
    k('e', 'E', 'l3'),
    k('r', 'R', 'l4'),
    k('t', 'T', 'l4'),
    k('y', 'Y', 'r4'),
    k('u', 'U', 'r4'),
    k('i', 'I', 'r3'),
    k('o', 'O', 'r2'),
    k('p', 'P', 'r1'),
    k('[', '{', 'r1'),
    k(']', '}', 'r1'),
    k('\\', '|', 'r1', false, 1.5),
  ],
  [
    mod('CapsLock', 'caps', 'l1', 1.75),
    k('a', 'A', 'l1', true),
    k('s', 'S', 'l2', true),
    k('d', 'D', 'l3', true),
    k('f', 'F', 'l4', true),
    k('g', 'G', 'l4'),
    k('h', 'H', 'r4'),
    k('j', 'J', 'r4', true),
    k('k', 'K', 'r3', true),
    k('l', 'L', 'r2', true),
    k(';', ':', 'r1', true),
    k("'", '"', 'r1'),
    mod('Enter', 'enter', 'r1', 2.25),
  ],
  [
    mod('ShiftLeft', 'shift', 'l1', 2.25),
    k('z', 'Z', 'l1'),
    k('x', 'X', 'l2'),
    k('c', 'C', 'l3'),
    k('v', 'V', 'l4'),
    k('b', 'B', 'l4'),
    k('n', 'N', 'r4'),
    k('m', 'M', 'r4'),
    k(',', '<', 'r3'),
    k('.', '>', 'r2'),
    k('/', '?', 'r1'),
    mod('ShiftRight', 'shift', 'r1', 2.75),
  ],
  [
    mod('ControlLeft', 'ctrl', 'l1', 1.75),
    mod('AltLeft', 'alt', 'th', 1.25),
    mod('Space', 'space', 'th', 9),
    mod('AltRight', 'alt', 'r4', 1.25),
    mod('ControlRight', 'ctrl', 'r1', 1.75),
  ],
]

/** Flat list of every key. */
export const ALL_KEYS: KeyDef[] = KEYBOARD_LAYOUT.flat()

/** Character keys only. */
export const CHAR_KEYS: KeyDef[] = ALL_KEYS.filter((key) => key.kind === 'char')

const fingerByChar = new Map<string, FingerId>()
const keyByChar = new Map<string, { key: KeyDef; shift: boolean }>()

for (const key of CHAR_KEYS) {
  fingerByChar.set(key.base, key.finger)
  keyByChar.set(key.base, { key, shift: false })
  if (key.shift) {
    fingerByChar.set(key.shift, key.finger)
    keyByChar.set(key.shift, { key, shift: true })
    // Upper-case letters are typed on the same physical key.
    if (key.shift.length === 1 && key.shift >= 'A' && key.shift <= 'Z') {
      fingerByChar.set(key.shift.toLowerCase(), key.finger)
      keyByChar.set(key.shift.toLowerCase(), { key, shift: false })
    }
  }
}
// Space bar is the thumb.
fingerByChar.set(' ', 'th')

export const HOME_KEYS: string[] = ['a', 's', 'd', 'f', 'j', 'k', 'l', ';']

/** Finger that should press a character. Returns null for characters not on the layout. */
export function fingerForChar(ch: string): FingerId | null {
  return fingerByChar.get(ch) ?? null
}

/** Physical key and Shift state for a character. */
export function keyIdForChar(ch: string): { key: string; shift: boolean } | null {
  if (ch === ' ') return { key: 'Space', shift: false }
  const hit = keyByChar.get(ch)
  if (!hit) return null
  return { key: hit.key.id, shift: hit.shift }
}

/**
 * Shift key to use for a character: the Shift on the opposite hand so both hands share the work.
 * Returns null when the character needs no Shift.
 */
export function shiftSideForChar(ch: string): 'ShiftLeft' | 'ShiftRight' | null {
  const hit = keyByChar.get(ch)
  if (!hit || !hit.shift) return null
  const finger = hit.key.finger
  return finger.startsWith('l') ? 'ShiftRight' : 'ShiftLeft'
}

/** Normalised key used for weak-key statistics: letters are lower-cased, everything else stays. */
export function statKeyForChar(ch: string): string {
  return ch.length === 1 && ch >= 'A' && ch <= 'Z' ? ch.toLowerCase() : ch
}

/** Human label for a character in the UI ('space' for the space bar). */
export function charLabel(ch: string): string {
  if (ch === ' ') return 'space'
  return ch
}

/** Total width of a row in key units. Used by layout tests. */
export function rowWidth(row: KeyDef[]): number {
  return row.reduce((sum, key) => sum + key.width, 0)
}
