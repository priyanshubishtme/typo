import { sfx } from '../../audio/sound'
import { pickWord, REPAIR_WORDS } from '../../engine/words'
import type { KeyResult, KeyStat, TypingEngine } from '../../engine/typingEngine'
import type { GameController, GameHost } from '../screens/game'
import { TypingView } from '../typingView'
import { fmtDurationShort, mergeKeyStats, mount2dKeyboard, type MiniKeyboard } from './shared'

const MAX_INTEGRITY = 100
const HIT = 8
const TOTAL_BREACHES = 12

/**
 * Hull Breach — accuracy game (strict mode).
 * Each wrong key does not advance and costs hull integrity. Seal all breaches to win.
 */
export function createHullBreach(host: GameHost): GameController {
  const { app, meta, hud, stage } = host
  let integrity = MAX_INTEGRITY
  let seals = 0
  let wrongs = 0
  let keystrokes = 0
  let correctKeys = 0
  let startedAt = 0
  let over = false
  let lastWord = ''
  let view: TypingView | null = null
  let kbd: MiniKeyboard | null = null
  let hudTimer = 0
  let pendingNext = 0
  const keyStats: Record<string, KeyStat> = {}

  hud.innerHTML = `
    <div class="hud-cell wide">
      <span>Hull integrity</span>
      <strong data-integrity>100%</strong>
      <div class="bar hull-bar" aria-hidden="true"><span data-integrity-bar style="width:100%"></span></div>
    </div>
    <div class="hud-cell"><span>Seals</span><strong data-seals>0 / ${TOTAL_BREACHES}</strong></div>
    <div class="hud-cell"><span>Wrong keys</span><strong data-wrongs>0</strong></div>
    <div class="hud-cell"><span>Accuracy</span><strong data-acc>100%</strong></div>
    <div class="hud-cell"><span>Time</span><strong data-time>0:00</strong></div>`

  stage.innerHTML = `
    <div class="game-play hull-play">
      <div class="breach-pips" data-pips aria-hidden="true"></div>
      <div class="game-prompt" data-prompt>SEAL THE LEAK</div>
      <div class="type-holder" data-typing></div>
      <div class="game-msg" data-msg>Type each repair code exactly. A wrong key cracks the hull.</div>
      <div class="game-kbd" data-kbd></div>
    </div>`

  const $ = <T extends HTMLElement>(sel: string) => stage.querySelector(sel) as T
  const typingHolder = $('[data-typing]')
  const promptEl = $('[data-prompt]')
  const msgEl = $('[data-msg]')
  const pipsEl = $('[data-pips]')
  const kbdHolder = $('[data-kbd]')
  const hudVal = (sel: string) => hud.querySelector(sel) as HTMLElement

  const pips = () => {
    pipsEl.innerHTML = Array.from({ length: TOTAL_BREACHES }, (_, i) => `<i class="${i < seals ? 'sealed' : i === seals ? 'current' : ''}"></i>`).join('')
  }

  const updateHud = () => {
    const acc = keystrokes > 0 ? (correctKeys / keystrokes) * 100 : 100
    hudVal('[data-integrity]').textContent = `${Math.max(0, integrity)}%`
    const bar = hudVal('[data-integrity-bar]')
    bar.style.width = `${clampPct(integrity)}%`
    bar.parentElement?.classList.toggle('critical', integrity <= 40)
    hudVal('[data-seals]').textContent = `${seals} / ${TOTAL_BREACHES}`
    hudVal('[data-wrongs]').textContent = String(wrongs)
    hudVal('[data-acc]').textContent = `${Math.round(acc)}%`
    hudVal('[data-time]').textContent = fmtDurationShort(performance.now() - startedAt)
  }

  const setExpected = (ch: string | null) => {
    app.station?.setExpectedChar(ch)
    kbd?.setExpected(ch)
  }

  const end = (success: boolean) => {
    if (over) return
    over = true
    window.clearTimeout(pendingNext)
    window.clearInterval(hudTimer)
    setExpected(null)
    const acc = keystrokes > 0 ? (correctKeys / keystrokes) * 100 : 100
    const elapsed = performance.now() - startedAt
    host.end({
      score: seals,
      success,
      detail: `${Math.round(acc)}% accuracy · ${seals} seal${seals === 1 ? '' : 's'} · ${wrongs} slip${wrongs === 1 ? '' : 's'}`,
      keyStats,
      durationMs: elapsed,
    })
  }

  const onResult = (res: KeyResult, engine: TypingEngine) => {
    if (over) return
    app.feedback(res, engine)
    if (res.kind === 'correct' || res.kind === 'incorrect') {
      kbd?.press(res.typed ?? '', res.kind === 'correct')
      keystrokes++
      if (res.kind === 'correct') {
        correctKeys++
        sfx.play(res.expected === ' ' ? 'space' : 'key')
      } else {
        sfx.play('error')
      }
    } else if (res.kind === 'blocked') {
      kbd?.press(res.typed ?? '', false)
      keystrokes++
      wrongs++
      integrity -= HIT
      sfx.play('crack')
      app.station?.damage()
      msgEl.textContent = integrity <= 0 ? 'The hull gives way.' : `Crack! “${res.expected ?? ''}” was due. Integrity −${HIT}.`
      msgEl.classList.remove('flash')
      void msgEl.offsetWidth
      msgEl.classList.add('flash')
      updateHud()
      if (integrity <= 0) {
        integrity = 0
        updateHud()
        end(false)
      }
    }
  }

  const nextBreach = () => {
    if (over) return
    if (seals >= TOTAL_BREACHES) {
      end(true)
      return
    }
    const word = pickWord(REPAIR_WORDS, Math.random, lastWord)
    lastWord = word
    promptEl.textContent = `BREACH ${String(seals + 1).padStart(2, '0')} OF ${TOTAL_BREACHES} · TYPE THE SEAL CODE`
    pips()
    view = new TypingView({
      target: word,
      mode: 'strict',
      maxLines: 1,
      onResult,
      onComplete: (_snap, engine) => {
        if (over) return
        mergeKeyStats(keyStats, engine.keyStats)
        seals++
        sfx.play('seal')
        msgEl.textContent = 'Sealed. Next breach.'
        msgEl.classList.remove('flash')
        void msgEl.offsetWidth
        msgEl.classList.add('flash', 'good')
        updateHud()
        setExpected(null)
        pendingNext = window.setTimeout(() => {
          msgEl.classList.remove('good')
          nextBreach()
        }, 260)
      },
    })
    typingHolder.innerHTML = ''
    typingHolder.appendChild(view.el)
    setExpected(word[0] ?? null)
  }

  return {
    start() {
      over = false
      integrity = MAX_INTEGRITY
      seals = 0
      wrongs = 0
      keystrokes = 0
      correctKeys = 0
      lastWord = ''
      startedAt = performance.now()
      msgEl.classList.remove('flash', 'good')
      msgEl.textContent = 'Type each repair code exactly. A wrong key cracks the hull.'
      kbd?.destroy()
      kbd = mount2dKeyboard(app, kbdHolder)
      app.setStationView('operator')
      updateHud()
      hudTimer = window.setInterval(updateHud, 200)
      nextBreach()
    },
    stop() {
      over = true
      window.clearTimeout(pendingNext)
      window.clearInterval(hudTimer)
      setExpected(null)
    },
    handleKey(e: KeyboardEvent) {
      if (!over) view?.handleKey(e)
    },
    destroy() {
      over = true
      window.clearTimeout(pendingNext)
      window.clearInterval(hudTimer)
      kbd?.destroy()
      app.station?.setExpectedChar(null)
      void meta
    },
  }
}

function clampPct(value: number): number {
  return Math.max(0, Math.min(100, value))
}
