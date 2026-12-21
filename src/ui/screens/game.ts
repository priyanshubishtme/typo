import type { App, ScreenContext, ScreenInstance } from '../../app'
import { sfx } from '../../audio/sound'
import { getGame, type GameMeta } from '../../data/games'
import type { KeyStat } from '../../engine/typingEngine'
import type { Store } from '../../state/store'
import { ICONS, esc } from '../dom'
import { createDeadSignal } from '../games/dead-signal'
import { createHullBreach } from '../games/hull-breach'
import { createPulseRun } from '../games/pulse-run'

export interface GameEnd {
  /** Main score in the game's unit (seals, words, tokens). */
  score: number
  /** Short human summary, e.g. "98% accuracy · 22 seals". */
  detail: string
  success: boolean
  keyStats?: Record<string, KeyStat>
  durationMs: number
}

export interface GameHost {
  app: App
  store: Store
  meta: GameMeta
  /** The game writes its HUD cells here. */
  hud: HTMLElement
  /** The game writes its play area here (inside the stage overlay wrapper). */
  stage: HTMLElement
  /** Call when the run is over. */
  end(result: GameEnd): void
}

export interface GameController {
  start(): void
  stop(): void
  handleKey(e: KeyboardEvent): void
  destroy(): void
}

export type GameFactory = (host: GameHost) => GameController

const FACTORIES: Record<string, GameFactory> = {
  'hull-breach': createHullBreach,
  'pulse-run': createPulseRun,
  'dead-signal': createDeadSignal,
}

export function gameScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store
  const meta = getGame(ctx.params[0] ?? '')
  const factory = meta ? FACTORIES[meta.id] : undefined

  app.setStationView('operator')

  if (!meta || !factory) {
    root.innerHTML = `<section class="page"><div class="glass pad narrow"><p class="eyebrow">EMERGENCY NOT FOUND</p><h1>That game does not exist.</h1><p class="lead">Kestrel runs three emergency simulations.</p><a class="btn btn-primary" href="#/games">All games ${ICONS.arrow}</a></div></section>`
    return {}
  }

  root.innerHTML = `
    <section class="page game-page" style="--g:${meta.color}">
      <div class="page-head game-head">
        <div>
          <p class="eyebrow">${esc(meta.tag)} · ${esc(meta.skill.toUpperCase())}</p>
          <h1>${esc(meta.name)}</h1>
          <p class="lead">${esc(meta.blurb)}</p>
        </div>
        <div class="glass game-best-card">
          <span class="sum-label">Personal best</span>
          <strong data-best>—</strong>
          <em data-best-detail>No runs yet</em>
        </div>
      </div>

      <div class="glass game-hud" data-hud aria-live="off"></div>

      <div class="glass game-stage">
        <div class="game-play-host" data-play></div>
        <div class="game-overlay" data-overlay></div>
      </div>

      <div class="game-foot">
        <p class="muted small">${esc(meta.howTo)}</p>
        <div class="game-controls">
          <button class="btn btn-ghost btn-sm" type="button" data-action="restart">Restart</button>
          <a class="btn btn-ghost btn-sm" href="#/games">Exit</a>
        </div>
      </div>
    </section>`

  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T
  const hud = $('[data-hud]')
  const playEl = $('[data-play]')
  const overlayEl = $('[data-overlay]')
  const bestEl = $('[data-best]')
  const bestDetailEl = $('[data-best-detail]')

  let state: 'intro' | 'running' | 'result' = 'intro'
  let controller: GameController | null = null

  const host: GameHost = {
    app,
    store,
    meta,
    hud,
    stage: playEl,
    end: (result) => finish(result),
  }

  const updateBestCard = () => {
    const rec = store.gameRecord(meta.id)
    bestEl.innerHTML = rec ? `${Math.round(rec.bestScore)} <span>${esc(meta.unit)}</span>` : '—'
    bestDetailEl.textContent = rec ? rec.bestDetail || `${rec.plays} play${rec.plays === 1 ? '' : 's'}` : 'No runs yet'
  }

  const showIntro = () => {
    state = 'intro'
    overlayEl.hidden = false
    overlayEl.innerHTML = `
      <div class="game-intro">
        <p class="eyebrow">${esc(meta.tag)}</p>
        <h2>${esc(meta.name)}</h2>
        <p class="gi-blurb">${esc(meta.blurb)}</p>
        <p class="gi-how">${esc(meta.howTo)}</p>
        <div class="modal-actions center">
          <button class="btn btn-primary btn-lg" type="button" data-action="start">Start run ${ICONS.arrow}</button>
        </div>
        <p class="muted small">Press Enter or any letter key to begin. Esc leaves the run.</p>
      </div>`
    overlayEl.querySelector<HTMLButtonElement>('[data-action="start"]')?.addEventListener('click', () => startRun())
    playEl.classList.add('idle')
  }

  const startRun = () => {
    controller?.stop()
    controller?.destroy()
    controller = factory(host)
    state = 'running'
    overlayEl.hidden = true
    overlayEl.innerHTML = ''
    playEl.classList.remove('idle')
    sfx.play('start')
    controller.start()
  }

  const abortRun = () => {
    controller?.stop()
    controller?.destroy()
    controller = null
    hud.innerHTML = ''
    playEl.innerHTML = ''
    showIntro()
  }

  const finish = (result: GameEnd) => {
    if (state !== 'running') return
    state = 'result'
    controller?.stop()
    const prev = store.gameRecord(meta.id)
    const prevBest = prev?.bestScore ?? 0
    const prevPlays = prev?.plays ?? 0
    store.recordGame(meta.id, result.score, result.detail, { keyStats: result.keyStats, durationMs: result.durationMs })
    const isPb = result.score > 0 && (prevPlays === 0 || result.score > prevBest)
    updateBestCard()
    if (result.success) {
      sfx.play('success')
      app.station?.celebrate()
    } else {
      sfx.play('fail')
    }
    overlayEl.hidden = false
    overlayEl.innerHTML = `
      <div class="game-result ${result.success ? 'win' : 'lose'}" role="dialog" aria-label="Game result">
        <p class="eyebrow">${result.success ? 'EMERGENCY CLEARED' : 'RUN ENDED'}</p>
        <div class="gr-score"><strong>${Math.round(result.score)}</strong><span>${esc(meta.unit)}</span></div>
        <p class="gr-detail">${esc(result.detail)}</p>
        <div class="gr-tags">
          ${isPb ? '<span class="tag ok">★ NEW PERSONAL BEST</span>' : `<span class="tag">PERSONAL BEST ${Math.round(prevBest)} ${esc(meta.unit.toUpperCase())}</span>`}
          <span class="tag ${result.success ? 'amber' : ''}">${esc(meta.skill.toUpperCase())}</span>
        </div>
        <div class="result-actions center">
          <button class="btn btn-primary" type="button" data-action="again">Play again ${ICONS.arrow}</button>
          <a class="btn btn-ghost" href="#/games">All games</a>
          <a class="btn btn-ghost" href="#/progress">Progress</a>
        </div>
      </div>`
    overlayEl.querySelector<HTMLButtonElement>('[data-action="again"]')?.addEventListener('click', () => startRun())
    overlayEl.querySelector<HTMLButtonElement>('[data-action="again"]')?.focus({ preventScroll: true })
  }

  $('[data-action="restart"]').addEventListener('click', () => startRun())

  const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
    if (app.modalOpen) return
    if (e.key === 'Escape') {
      if (state === 'running') {
        e.preventDefault()
        abortRun()
      } else {
        app.navigate('#/games')
      }
      return
    }
    if (state === 'intro') {
      if (e.key === 'Enter') {
        e.preventDefault()
        startRun()
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        startRun()
        controller?.handleKey(e)
      }
      return
    }
    if (state === 'result') {
      if (e.key === 'Enter') {
        e.preventDefault()
        startRun()
      }
      return
    }
    controller?.handleKey(e)
  }

  window.addEventListener('keydown', onKey)
  updateBestCard()
  showIntro()

  return {
    dispose: () => {
      window.removeEventListener('keydown', onKey)
      controller?.stop()
      controller?.destroy()
      app.station?.setExpectedChar(null)
    },
    onStationReady: (s) => s.setView('operator'),
  }
}

