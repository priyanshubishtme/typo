import { sfx } from '../../audio/sound'
import { wpmFromChars } from '../../engine/metrics'
import type { KeyResult, KeyStat, TypingEngine } from '../../engine/typingEngine'
import { pickWord, SHORT_WORDS } from '../../engine/words'
import type { GameController, GameHost } from '../screens/game'
import { TypingView } from '../typingView'
import { clamp, fmtDurationShort, mergeKeyStats, mount2dKeyboard, type MiniKeyboard } from './shared'

const MAX_CORES = 3
const SUCCESS_WORDS = 12

/**
 * Pulse Run — speed game (flow mode).
 * Finish each word before its burn timer runs out. Wrong letters and burnouts
 * cost a reactor core. Three cores gone ends the run.
 */
export function createPulseRun(host: GameHost): GameController {
  const { app, hud, stage } = host
  let cores = MAX_CORES
  let words = 0
  let misses = 0
  let over = false
  let resolved = true
  let lastWord = ''
  let view: TypingView | null = null
  let kbd: MiniKeyboard | null = null
  let raf = 0
  let pendingNext = 0
  let startedAt = 0
  let wordStartedAt = 0
  let wordLimit = 4200
  let lastHud = 0
  let totCorrect = 0
  let totKeys = 0
  let totErrors = 0
  let liveCorrect = 0
  const keyStats: Record<string, KeyStat> = {}

  hud.innerHTML = `
    <div class="hud-cell"><span>Reactor cores</span><strong data-cores class="cores">◆◆◆</strong></div>
    <div class="hud-cell"><span>Words burned</span><strong data-words>0</strong></div>
    <div class="hud-cell"><span>WPM</span><strong data-wpm>0.0</strong></div>
    <div class="hud-cell"><span>Accuracy</span><strong data-acc>100%</strong></div>
    <div class="hud-cell"><span>Time</span><strong data-time>0:00</strong></div>`

  stage.innerHTML = `
    <div class="game-play pulse-play">
      <div class="burn-wrap">
        <span class="burn-label">Core pulse</span>
        <div class="burn-bar" data-burnbar><span data-burn style="width:100%"></span></div>
      </div>
      <div class="game-prompt" data-prompt>KEEP THE PULSE ALIVE</div>
      <div class="type-holder big" data-typing></div>
      <div class="game-msg" data-msg>Finish each word before its timer burns out.</div>
      <div class="game-kbd" data-kbd></div>
    </div>`

  const $ = <T extends HTMLElement>(sel: string) => stage.querySelector(sel) as T
  const typingHolder = $('[data-typing]')
  const promptEl = $('[data-prompt]')
  const msgEl = $('[data-msg]')
  const burnBar = $('[data-burnbar]')
  const burnFill = $('[data-burn]')
  const kbdHolder = $('[data-kbd]')
  const hudVal = (sel: string) => hud.querySelector(sel) as HTMLElement

  const liveAccuracy = () => {
    const cur = view ? view.engine.snapshot() : null
    const keys = totKeys + (cur?.keystrokes ?? 0)
    const errors = totErrors + (cur?.errors ?? 0)
    return keys > 0 ? ((keys - errors) / keys) * 100 : 100
  }

  const updateHud = () => {
    const elapsed = Math.max(1, performance.now() - startedAt)
    const curCorrect = view ? view.engine.snapshot().correctChars : 0
    liveCorrect = totCorrect + curCorrect
    hudVal('[data-cores]').textContent = '◆'.repeat(Math.max(0, cores)) + '◇'.repeat(Math.max(0, MAX_CORES - cores))
    hudVal('[data-cores]').classList.toggle('low', cores <= 1)
    hudVal('[data-words]').textContent = String(words)
    hudVal('[data-wpm]').textContent = wpmFromChars(liveCorrect, elapsed).toFixed(1)
    hudVal('[data-acc]').textContent = `${Math.round(liveAccuracy())}%`
    hudVal('[data-time]').textContent = fmtDurationShort(elapsed)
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
    const elapsed = Math.max(1, performance.now() - startedAt)
    const accuracy = totKeys > 0 ? ((totKeys - totErrors) / totKeys) * 100 : 100
    const wpm = wpmFromChars(totCorrect, elapsed)
    host.end({
      score: words,
      success,
      detail: `${Math.round(wpm)} WPM avg · ${Math.round(accuracy)}% accuracy · ${misses} miss${misses === 1 ? '' : 'es'}`,
      keyStats,
      durationMs: elapsed,
    })
  }

  const accumulate = (engine: TypingEngine) => {
    const snap = engine.snapshot()
    totCorrect += snap.correctChars
    totKeys += snap.keystrokes
    totErrors += snap.errors
    mergeKeyStats(keyStats, engine.keyStats)
  }

  const loseCore = (reason: string, sound: 'burn' | 'zap') => {
    cores--
    misses++
    sfx.play(sound)
    app.station?.damage()
    msgEl.textContent = reason
    msgEl.classList.remove('flash')
    void msgEl.offsetWidth
    msgEl.classList.add('flash')
    updateHud()
    if (cores <= 0) {
      end(false)
      return
    }
    pendingNext = window.setTimeout(() => nextWord(), 320)
  }

  const onResult = (res: KeyResult, engine: TypingEngine) => {
    if (over) return
    app.feedback(res, engine)
    if (res.kind === 'correct' || res.kind === 'incorrect') {
      kbd?.press(res.typed ?? '', res.kind === 'correct')
      sfx.play(res.kind === 'correct' ? (res.expected === ' ' ? 'space' : 'key') : 'error')
    }
  }

  const nextWord = () => {
    if (over) return
    resolved = false
    const word = pickWord(SHORT_WORDS, Math.random, lastWord)
    lastWord = word
    wordLimit = clamp(4200 - words * 70 - misses * 40, 1700, 4200)
    wordStartedAt = performance.now()
    promptEl.textContent = `WORD ${words + 1} · ${(wordLimit / 1000).toFixed(1)}s BURN TIME`
    burnBar.classList.remove('low')
    burnFill.style.width = '100%'
    msgEl.textContent = words === 0 ? 'Finish each word before its timer burns out.' : msgEl.textContent
    view = new TypingView({
      target: word,
      mode: 'flow',
      maxLines: 1,
      onResult,
      onComplete: (_snap, engine) => {
        if (over || resolved) return
        resolved = true
        const snap = engine.snapshot()
        const clean = snap.incorrectChars === 0 && snap.keystrokes > 0
        accumulate(engine)
        setExpected(null)
        if (clean) {
          words++
          sfx.play('hit')
          msgEl.textContent = 'Burned clean.'
          msgEl.classList.remove('flash', 'bad')
          updateHud()
          if (words >= SUCCESS_WORDS) {
            end(true)
            return
          }
          pendingNext = window.setTimeout(() => nextWord(), 180)
        } else {
          msgEl.classList.add('bad')
          loseCore('Glitch! Wrong letters cost a reactor core.', 'zap')
        }
      },
    })
    typingHolder.innerHTML = ''
    typingHolder.appendChild(view.el)
    setExpected(word[0] ?? null)
    updateHud()
  }

  const tick = () => {
    if (over) return
    const now = performance.now()
    if (!resolved && view) {
      const left = Math.max(0, wordLimit - (now - wordStartedAt))
      burnFill.style.width = `${((left / wordLimit) * 100).toFixed(1)}%`
      burnBar.classList.toggle('low', left < wordLimit * 0.32)
      if (left <= 0) {
        resolved = true
        const engine = view.engine
        if (engine.isStarted) accumulate(engine)
        else mergeKeyStats(keyStats, engine.keyStats)
        setExpected(null)
        msgEl.classList.add('bad')
        loseCore('Burnout! The word expired. A reactor core is lost.', 'burn')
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
      cores = MAX_CORES
      words = 0
      misses = 0
      lastWord = ''
      totCorrect = 0
      totKeys = 0
      totErrors = 0
      liveCorrect = 0
      lastHud = 0
      startedAt = performance.now()
      msgEl.classList.remove('flash', 'bad')
      kbd?.destroy()
      kbd = mount2dKeyboard(app, kbdHolder)
      app.setStationView('operator')
      updateHud()
      nextWord()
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
