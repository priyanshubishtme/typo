import type { App } from '../../app'
import type { KeyStat } from '../../engine/typingEngine'
import { Keyboard2D } from '../keyboard2d'

export interface MiniKeyboard {
  setExpected(ch: string | null): void
  press(ch: string, ok: boolean): void
  destroy(): void
}

/** Show the 2D keyboard inside a game only when the 2D fallback is active. */
export function mount2dKeyboard(app: App, holder: HTMLElement): MiniKeyboard {
  holder.innerHTML = ''
  if (!app.use2d()) {
    return { setExpected() {}, press() {}, destroy() {} }
  }
  const kbd = new Keyboard2D({ compact: true })
  kbd.setGuide(app.store.settings.colorGuide)
  holder.appendChild(kbd.el)
  return {
    setExpected: (ch) => kbd.setExpectedChar(ch),
    press: (ch, ok) => kbd.press(ch, ok),
    destroy: () => {
      kbd.destroy()
      holder.innerHTML = ''
    },
  }
}

/** Add one engine's key statistics into a running total. */
export function mergeKeyStats(total: Record<string, KeyStat>, add: Record<string, KeyStat>): void {
  for (const [key, stat] of Object.entries(add)) {
    const cur = (total[key] ??= { attempts: 0, misses: 0 })
    cur.attempts += stat.attempts
    cur.misses += stat.misses
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function fmtDurationShort(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Pause helper for the short "sealed" flash between words. */
export function later(fn: () => void, ms: number): number {
  return window.setTimeout(fn, ms)
}
