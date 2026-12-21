import type { ScreenContext, ScreenInstance } from '../../app'
import { GAMES } from '../../data/games'
import { charLabel } from '../../engine/keyboard'
import { ICONS, esc } from '../dom'

export function gamesScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store
  app.setStationView('overview')

  const render = () => {
    const weak = store.focusWeakKeys(6)
    const cards = GAMES.map((g) => {
      const rec = store.gameRecord(g.id)
      return `<article class="glass game-card" style="--g:${g.color}">
        <div class="gc-spine" aria-hidden="true"></div>
        <div class="gc-body">
          <div class="gc-top">
            <span class="tag amber">${esc(g.tag)}</span>
            <span class="gb-skill">${esc(g.skill)}</span>
          </div>
          <h2>${esc(g.name)}</h2>
          <p class="gc-blurb">${esc(g.blurb)}</p>
          <p class="gc-how">${esc(g.howTo)}</p>
          <div class="gc-best">
            <div>
              <span class="sum-label">Best</span>
              <strong>${rec ? `${Math.round(rec.bestScore)} <em>${esc(g.unit)}</em>` : '—'}</strong>
            </div>
            <em class="gc-best-detail">${rec ? `${esc(rec.bestDetail || '')} · ${rec.plays} play${rec.plays === 1 ? '' : 's'}` : 'No runs yet'}</em>
          </div>
          <a class="btn btn-primary gc-play" href="#/games/${g.id}">${rec ? 'Play again' : 'Start emergency'} ${ICONS.arrow}</a>
        </div>
      </article>`
    }).join('')

    root.innerHTML = `
      <section class="page games-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">EMERGENCY SIMULATIONS</p>
            <h1>Train under pressure.</h1>
            <p class="lead">Three emergencies, three skills. Short runs that feed your key stats back into the station log.</p>
          </div>
        </div>

        <div class="glass weak-strip">
          <div class="ws-left">
            <span class="sum-label">Weak-key drill now</span>
            <div class="weak-drill">
              ${weak.map((k) => `<span class="key-chip drill">${esc(charLabel(k))}</span>`).join('')}
            </div>
          </div>
          <p class="muted small">Dead Signal builds its tokens from these keys. <a href="#/progress" class="weak-link">See the heat map ${ICONS.arrow}</a></p>
        </div>

        <div class="game-grid">${cards}</div>
      </section>`
  }

  render()
  const unsubscribe = store.subscribe(render)
  return {
    dispose: () => unsubscribe(),
    onStationReady: (s) => s.setView('overview'),
  }
}
