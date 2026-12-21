import { sfx } from '../../audio/sound'
import type { KeyResult, KeyStat, TypingEngine } from '../../engine/typingEngine'
import { makeWeakKeyToken } from '../../engine/words'
import { charLabel } from '../../engine/keyboard'
import type { GameController, GameHost } from '../screens/game'
import { TypingView } from '../typingView'
import { clamp, fmtDurationShort, mergeKeyStats, mount2dKeyboard, type MiniKeyboard } from './shared'

const MAX_SIGNAL = 100
const HIT = 8
const FADE = 15
const TARGET_TOKENS = 14

/**
 * Dead Signal — weak-key game (strict mode).
 * Tokens are built from the keys the learner misses most. Wrong keys do not
 * advance and cut the signal; a token that fades also cuts the signal.
 */
export function createDeadSignal(host: GameHost): GameController {
  const { app, store, hud, stage } = host
  let weak: string[] = []
  let signal = MAX_SIGNAL
  let tokens = 0
  let keystrokes = 0
  let correctKeys = 0
  let over = false
  let resolved = true
  let lastToken = ''
  let view: TypingView | null = null
  let kbd: MiniKeyboard | null = null
  let raf = 0
  let pendingNext = 0
  let startedAt = 0
  let tokenStartedAt = 0
  let tokenLimit = 5600
  let lastHud = 0
  const keyStats: Record<string, KeyStat> = {}

  hud.innerHTML = `
    <div class="hud-cell wide">
      <span>Signal strength</span>
      <strong data-signal>100%</strong>
      <div class="bar hull-bar" aria-hidden="true"><span data-signal-bar style="width:100%"></span></div>
    </div>
    <div class="hud-cell"><span>Tokens</span><strong data-tokens>0 / ${TARGET_TOKENS}</strong></div>
    <div class="hud-cell"><span>Accuracy</span><strong data-acc>100%</strong></div>
    <div class="hud-cell"><span>Time</span><strong data-time>0:00</strong></div>`

  stage.innerHTML = `
    <div class="game-play signal-play">
      <div class="weak-drill" data-weak></div>
      <div class="burn-wrap">
        <span class="burn-label">Static timer</span>
        <div class="burn-bar static" data-burnbar><span data-burn style="width:100%"></span></div>
      </div>
      <div class="game-prompt" data-prompt>DECODE THE SIGNAL</div>
      <div class="type-holder" data-typing></div>
      <div class="game-msg" data-msg>Wrong keys are blocked and cut the signal. Clear tokens cleanly.</div>
      <div class="game-kbd" data-kbd></div>
    </div>`

  const $ = <T extends HTMLElement>(sel: string) => stage.querySelector(sel) as T
  const typingHolder = $('[data-typing]')
  const promptEl = $('[data-prompt]')
  const msgEl = $('[data-msg]')
  const weakEl = $('[data-weak]')
  const burnBar = $('[data-burnbar]')
  const burnFill = $('[data-burn]')
  const kbdHolder = $('[data-kbd]')
  const hudVal = (sel: string) => hud.querySelector(sel) as HTMLElement

  const accuracy = () => (keystrokes > 0 ? (correctKeys / keystrokes) * 100 : 100)

  const renderWeak = () => {
    weakEl.innerHTML = `<span class="weak-drill-label">Drilling your weak keys</span>${weak
      .map((k) => `<span class="key-chip drill">${escapeKey(charLabel(k))}</span>`)
      .join('')}`
  }

  const updateHud = () => {
    hudVal('[data-signal]').textContent = `${Math.max(0, signal)}%`
    const bar = hudVal('[data-signal-bar]')
    bar.style.width = `${clamp(signal, 0, 100)}%`
    bar.parentElement?.classList.toggle('critical', signal <= 40)
    hudVal('[data-tokens]').textContent = `${tokens} / ${TARGET_TOKENS}`
    hudVal('[data-acc]').textContent = `${Math.round(accuracy())}%`
    hudVal('[data-time]').textContent = fmtDurationShort(performance.now() - startedAt)
  }

  const setExpected = (ch: string | null) => {
    app.station?.setExpectedChar(ch)
    kbd?.setExpected(ch)
  }

  const end = (success: boolean) => {
    if (over) return
    over = true
    resolved = true
    window.clearTimeout(pendingNext)
    cancelAnimationFrame(raf)
    setExpected(null)
    host.end({
      score: tokens,
      success,
      detail: `${Math.round(accuracy())}% accuracy · ${tokens} token${tokens === 1 ? '' : 's'} · drilled ${weak.slice(0, 4).map(charLabel).join(' ')}`,
      keyStats,
      durationMs: Math.max(1, performance.now() - startedAt),
    })
  }

  const penalty = (amount: number, reason: string) => {
    signal -= amount
    sfx.play('static')
    app.station?.damage()
    msgEl.textContent = reason
    msgEl.classList.remove('flash', 'good')
    void msgEl.offsetWidth
    msgEl.classList.add('flash', 'bad')
    updateHud()
    if (signal <= 0) {
      signal = 0
      updateHud()
      end(false)
      return true
    }
    return false
  }

  const onResult = (res: KeyResult, engine: TypingEngine) => {
    if (over || resolved) return
    app.feedback(res, engine)
    if (res.kind === 'correct') {
      kbd?.press(res.typed ?? '', true)
      keystrokes++
      correctKeys++
      sfx.play(res.expected === ' ' ? 'space' : 'key')
      updateHud()
    } else if (res.kind === 'blocked') {
      kbd?.press(res.typed ?? '', false)
      keystrokes++
      const dead = penalty(HIT, `Static burst! “${res.expected ?? ''}” was due. Signal −${HIT}.`)
      if (dead) return
      updateHud()
    }
  }

  const nextToken = () => {
    if (over) return
    resolved = false
    let token = makeWeakKeyToken({ weakKeys: weak, length: 4 + (tokens % 3) })
    for (let i = 0; i < 6 && token === lastToken; i++) token = makeWeakKeyToken({ weakKeys: weak, length: 4 + (tokens % 3) })
    lastToken = token
    tokenLimit = clamp(5600 - tokens * 90, 3600, 5600)
    tokenStartedAt = performance.now()
    promptEl.textContent = `TOKEN ${String(tokens + 1).padStart(2, '0')} OF ${TARGET_TOKENS} · ${(tokenLimit / 1000).toFixed(1)}s STATIC TIMER`
    burnBar.classList.remove('low')
    burnFill.style.width = '100%'
    view = new TypingView({
      target: token,
      mode: 'strict',
      maxLines: 1,
      onResult,
      onComplete: (_snap, engine) => {
        if (over || resolved) return
        resolved = true
        mergeKeyStats(keyStats, engine.keyStats)
        tokens++
        sfx.play('zap')
        msgEl.classList.remove('flash', 'bad')
        msgEl.textContent = 'Decoded. The signal is clean.'
        msgEl.classList.add('flash', 'good')
        setExpected(null)
        updateHud()
        if (tokens >= TARGET_TOKENS) {
          end(true)
          return
        }
        pendingNext = window.setTimeout(() => nextToken(), 240)
      },
    })
    typingHolder.innerHTML = ''
    typingHolder.appendChild(view.el)
    setExpected(token[0] ?? null)
    updateHud()
  }

  const tick = () => {
    if (over) return
    const now = performance.now()
    if (!resolved && view) {
      const left = Math.max(0, tokenLimit - (now - tokenStartedAt))
      burnFill.style.width = `${((left / tokenLimit) * 100).toFixed(1)}%`
      burnBar.classList.toggle('low', left < tokenLimit * 0.32)
      if (left <= 0) {
        resolved = true
        mergeKeyStats(keyStats, view.engine.keyStats)
        setExpected(null)
        const dead = penalty(FADE, `The transmission faded. Signal −${FADE}.`)
        if (!dead) pendingNext = window.setTimeout(() => nextToken(), 320)
      }
    }
    if (now - lastHud > 100) {
      lastHud = now
      if (!over) updateHud()
    }
    if (!over) raf = requestAnimationFrame(tick)
  }

  return {
    start() {
      over = false
      resolved = true
      signal = MAX_SIGNAL
      tokens = 0
      keystrokes = 0
      correctKeys = 0
      lastToken = ''
      lastHud = 0
      weak = store.focusWeakKeys(6)
      startedAt = performance.now()
      msgEl.classList.remove('flash', 'bad', 'good')
      msgEl.textContent = 'Wrong keys are blocked and cut the signal. Clear tokens cleanly.'
      renderWeak()
      kbd?.destroy()
      kbd = mount2dKeyboard(app, kbdHolder)
      app.setStationView('operator')
      updateHud()
      nextToken()
      raf = requestAnimationFrame(tick)
    },
    stop() {
      over = true
      resolved = true
      window.clearTimeout(pendingNext)
      cancelAnimationFrame(raf)
      setExpected(null)
    },
    handleKey(e: KeyboardEvent) {
      if (!over && !resolved) view?.handleKey(e)
    },
    destroy() {
      over = true
      resolved = true
      window.clearTimeout(pendingNext)
      cancelAnimationFrame(raf)
      kbd?.destroy()
      app.station?.setExpectedChar(null)
    },
  }
}

function escapeKey(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
