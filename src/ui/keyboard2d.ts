import { FINGERS, KEYBOARD_LAYOUT, keyIdForChar, shiftSideForChar } from '../engine/keyboard'

/**
 * Flat HTML keyboard used in the 2D fallback and as a compact finger legend.
 * Highlights the next key (and Shift key) in the finger colour and flashes on press.
 */
export class Keyboard2D {
  readonly el: HTMLElement
  private readonly keyEls = new Map<string, HTMLElement>()
  private readonly expected = new Set<string>()
  private readonly timers = new Map<string, number>()
  private guideOn = true

  constructor(options: { compact?: boolean } = {}) {
    this.el = document.createElement('div')
    this.el.className = 'k2d' + (options.compact ? ' compact' : '')
    this.el.setAttribute('aria-hidden', 'true')
    for (const row of KEYBOARD_LAYOUT) {
      const rowEl = document.createElement('div')
      rowEl.className = 'k2d-row'
      for (const key of row) {
        const keyEl = document.createElement('div')
        keyEl.className = `k2d-key ${key.kind}`
        keyEl.style.flex = `${key.width} 1 0`
        keyEl.style.setProperty('--finger', FINGERS[key.finger].color)
        keyEl.dataset.key = key.id
        if (key.kind === 'char') {
          const base = key.base.length === 1 && key.base >= 'a' && key.base <= 'z' ? key.base.toUpperCase() : key.base
          keyEl.innerHTML = `<span class="k2d-shift">${key.shift ? escapeChar(key.shift) : ''}</span><span class="k2d-base">${escapeChar(base)}</span>`
          if (key.home) keyEl.classList.add('home')
        } else {
          const labels: Record<string, string> = {
            tab: 'Tab',
            caps: 'Caps',
            shift: 'Shift',
            enter: 'Enter',
            bksp: 'Bksp',
            ctrl: 'Ctrl',
            alt: 'Alt',
            space: '',
          }
          keyEl.innerHTML = `<span class="k2d-mod">${labels[key.label ?? ''] ?? ''}</span>`
        }
        rowEl.appendChild(keyEl)
        this.keyEls.set(key.id, keyEl)
      }
      this.el.appendChild(rowEl)
    }
  }

  setGuide(on: boolean): void {
    this.guideOn = on
    this.el.classList.toggle('no-guide', !on)
  }

  /** Highlight the key for the next character (and the Shift key when needed). */
  setExpectedChar(ch: string | null): void {
    for (const id of this.expected) this.keyEls.get(id)?.classList.remove('expected', 'expected-soft')
    this.expected.clear()
    if (!ch) return
    const hit = keyIdForChar(ch)
    if (!hit) return
    this.expected.add(hit.key)
    this.keyEls.get(hit.key)?.classList.add('expected')
    const shift = shiftSideForChar(ch)
    if (shift) {
      this.expected.add(shift)
      this.keyEls.get(shift)?.classList.add('expected-soft')
    }
  }

  /** Flash a key after a press. */
  press(ch: string, correct: boolean): void {
    const hit = keyIdForChar(ch)
    if (!hit) return
    const keyEl = this.keyEls.get(hit.key)
    if (!keyEl) return
    const cls = correct ? 'hit-ok' : 'hit-bad'
    keyEl.classList.remove('hit-ok', 'hit-bad')
    // restart the animation
    void keyEl.offsetWidth
    keyEl.classList.add(cls)
    const prev = this.timers.get(hit.key)
    if (prev) window.clearTimeout(prev)
    this.timers.set(
      hit.key,
      window.setTimeout(() => {
        keyEl.classList.remove('hit-ok', 'hit-bad')
        this.timers.delete(hit.key)
      }, 180),
    )
    if (!this.guideOn) keyEl.classList.remove('expected', 'expected-soft')
  }

  destroy(): void {
    for (const t of this.timers.values()) window.clearTimeout(t)
    this.timers.clear()
  }
}

function escapeChar(ch: string): string {
  if (ch === '<') return '&lt;'
  if (ch === '>') return '&gt;'
  if (ch === '&') return '&amp;'
  return ch
}
