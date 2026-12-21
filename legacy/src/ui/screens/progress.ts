import type { ScreenContext, ScreenInstance } from '../../app'
import { TOTAL_LESSONS } from '../../data/course'
import { GAMES } from '../../data/games'
import { SYSTEMS } from '../../data/systems'
import type { TestRecord } from '../../state/store'
import { keyboardHeatmapHtml, lineChartSvg, testChartSvg } from '../charts'
import { esc, fmt1, fmtDateTime, fmtDuration, fmtPct } from '../dom'

type Range = '7d' | '30d' | 'all'
const RANGES: Array<{ id: Range; label: string }> = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: 'all', label: 'All time' },
]

function sumCard(label: string, value: string, note: string): string {
  return `<div class="glass sum-card"><span class="sum-label">${label}</span><strong>${value}</strong><em>${note}</em></div>`
}

function rstat(label: string, value: string): string {
  return `<div class="rstat"><span class="rstat-label">${label}</span><strong>${value}</strong></div>`
}

export function progressScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store
  let range: Range = 'all'

  app.setStationView('overview')

  const openTestModal = (record: TestRecord) => {
    const xMax = record.mode === 'custom' && record.series.length ? record.series.length : record.durationSec
    app.openModal(
      `<div class="modal modal-wide" role="dialog" aria-modal="true" aria-label="Test result">
        <div class="dash-head">
          <div>
            <p class="eyebrow">SAVED TRANSMISSION · ${esc(fmtDateTime(record.at))}</p>
            <h2><span class="big-wpm">${fmt1(record.wpm)}</span> <span class="wpm-unit">WPM</span></h2>
          </div>
          <span class="tag amber">${record.durationSec >= 60 ? `${record.durationSec / 60} MIN` : `${record.durationSec}s`} · ${record.mode === 'custom' ? 'CUSTOM' : 'STANDARD'}</span>
        </div>
        <div class="chart-card">${testChartSvg(record.series, { xMax })}</div>
        <div class="result-stats">
          ${rstat('Raw WPM', fmt1(record.rawWpm))}
          ${rstat('Accuracy', fmtPct(record.accuracy))}
          ${rstat('Consistency', fmtPct(record.consistency))}
          ${rstat('Errors', String(record.errors))}
          ${rstat('Correct', String(record.chars.correct))}
          ${rstat('Incorrect', String(record.chars.incorrect))}
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-close data-autofocus>Close</button>
        </div>
      </div>`,
    )
  }

  const confirmDelete = (id: string) => {
    app.openModal(
      `<div class="modal" role="dialog" aria-modal="true" aria-label="Delete test">
        <p class="eyebrow">REMOVE TRANSMISSION</p>
        <h2>Delete this test?</h2>
        <p class="muted" style="margin-top:10px">The result and its graph are removed from your history. This cannot be undone.</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-close data-autofocus>Keep it</button>
          <button class="btn btn-danger" type="button" data-confirm-del="${esc(id)}">Delete</button>
        </div>
      </div>`,
    )
    document.querySelector<HTMLButtonElement>('[data-confirm-del]')?.addEventListener('click', (e) => {
      store.deleteTest((e.currentTarget as HTMLElement).dataset.confirmDel ?? '')
      app.closeModal()
      app.toast('Test removed from history.')
    })
  }

  const render = () => {
    const now = Date.now()
    const days = range === '7d' ? 7 : range === '30d' ? 30 : null
    const inRange = (ts: number) => days === null || now - ts <= days * 86_400_000
    const tests = store.state.tests
    const rangeTests = tests.filter((t) => inRange(t.at))
    const summary = store.testSummary()
    const passed = store.passedCount()
    const online = store.onlineSystems()
    const stars = Object.values(store.state.lessons).reduce((s, l) => s + (l.passed ? l.stars : 0), 0)
    const maxStars = TOTAL_LESSONS * 3
    const practice = store.totalPracticeMs()
    const streak = store.streak()
    const weak = store
      .weakKeys(8)
      .filter((w) => w.errorRate > 0 && w.key !== ' ')
      .slice(0, 6)

    const trend = lineChartSvg({
      series: [{ points: rangeTests.map((t, i) => ({ x: i + 1, y: t.wpm })), color: '#7ef0b2', label: 'Net WPM per test' }],
      width: 620,
      height: 220,
      xLabel: 'test number',
      emptyText: rangeTests.length ? 'No tests in this range yet. Try a wider range.' : 'Take a test to start your trend line.',
    })

    const modulesHtml = SYSTEMS.map((sys) => {
      const prog = store.moduleProgress(sys.id)
      const pct = prog.total ? (prog.passed / prog.total) * 100 : 0
      return `<div class="mod-row" style="--sys:${sys.color}">
        <span class="mod-name" title="${esc(sys.name)}"><i></i>${esc(sys.name)}</span>
        <div class="bar thin" aria-hidden="true"><span style="width:${pct.toFixed(1)}%"></span></div>
        <span class="mod-count">${prog.passed}/${prog.total}${prog.complete ? ' ✓' : ''}</span>
      </div>`
    }).join('')

    const weakHtml = weak.length
      ? `<div class="weak-list">${weak
          .map(
            (w) => `<div class="weak-row">
              <span class="weak-key">${esc(w.key === ' ' ? '␣' : w.key.toUpperCase())}</span>
              <div class="weak-bar" aria-hidden="true"><span style="width:${Math.min(100, (w.errorRate / 0.3) * 100).toFixed(1)}%"></span></div>
              <span class="weak-rate">${Math.round(w.errorRate * 100)}% missed</span>
            </div>`,
          )
          .join('')}</div>`
      : `<p class="muted small" style="margin:12px 0 14px">No weak keys yet. Finish a few lessons and tests and the keys you miss will show up here.</p>`

    const gamesHtml = GAMES.map((g) => {
      const rec = store.gameRecord(g.id)
      return `<div class="game-best" style="--g:${g.color}">
        <div>
          <div class="gb-name"><span class="gb-skill">${esc(g.skill)}</span>${esc(g.name)}</div>
          <div class="muted small">${rec ? `${esc(rec.bestDetail || '')} · ${rec.plays} play${rec.plays === 1 ? '' : 's'}` : 'Not played yet'}</div>
        </div>
        <div class="gb-best">${rec ? `<strong>${Math.round(rec.bestScore)}</strong> ${esc(g.unit)}` : `<a class="btn btn-ghost btn-xs" href="#/games/${g.id}">Play</a>`}</div>
      </div>`
    }).join('')

    const allTests = tests.slice().reverse()
    const historyHtml = allTests.length
      ? `<div class="hist-wrap"><table class="hist-table">
          <thead><tr><th>When</th><th>Type</th><th>WPM</th><th>Raw</th><th>Acc</th><th>Cons</th><th>Errors</th><th></th></tr></thead>
          <tbody>${allTests
            .slice(0, 40)
            .map(
              (t) => `<tr>
                <td class="muted">${esc(fmtDateTime(t.at))}</td>
                <td><span class="tag ${t.mode === 'custom' ? 'amber' : ''}">${t.mode === 'custom' ? 'CUSTOM' : 'STANDARD'} · ${t.durationSec >= 60 ? `${t.durationSec / 60} MIN` : `${t.durationSec}s`}</span></td>
                <td class="num">${fmt1(t.wpm)}</td>
                <td>${fmt1(t.rawWpm)}</td>
                <td>${fmtPct(t.accuracy)}</td>
                <td>${fmtPct(t.consistency)}</td>
                <td>${t.errors}</td>
                <td><div class="table-actions"><button class="btn btn-ghost btn-xs" type="button" data-view-test="${esc(t.id)}">View</button><button class="btn btn-ghost btn-xs" type="button" data-del-test="${esc(t.id)}">Delete</button></div></td>
              </tr>`,
            )
            .join('')}</tbody>
        </table></div>
        ${allTests.length > 40 ? `<p class="muted small" style="margin-top:10px">Showing the newest 40 of ${allTests.length} tests.</p>` : ''}`
      : `<div class="empty">No transmissions yet. <a href="#/test" style="color:var(--amber)">Take your first test</a> and it will appear here.</div>`

    root.innerHTML = `
      <section class="page progress-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">OPERATOR LOG · SAVED ON THIS DEVICE</p>
            <h1>Your progress on Kestrel.</h1>
            <p class="lead">Every lesson, test and game feeds this log. Use it to see what is improving and which keys still need work.</p>
          </div>
          <div class="seg" data-range role="group" aria-label="Trend range">
            ${RANGES.map((r) => `<button type="button" data-range-id="${r.id}" class="${r.id === range ? 'on' : ''}" aria-pressed="${r.id === range}">${r.label}</button>`).join('')}
          </div>
        </div>

        <div class="stat-grid">
          ${sumCard('Best WPM', summary.count ? fmt1(summary.bestWpm) : '—', summary.count ? `${summary.count} test${summary.count === 1 ? '' : 's'}` : 'no tests yet')}
          ${sumCard('Avg WPM', summary.count ? fmt1(summary.avgWpm) : '—', 'last 10 tests')}
          ${sumCard('Avg accuracy', summary.count ? fmtPct(summary.avgAccuracy) : '—', 'last 10 tests')}
          ${sumCard('Streak', streak ? `${streak}d` : '0d', streak > 0 ? 'keep it going' : 'practise today')}
          ${sumCard('Time practised', practice > 0 ? fmtDuration(practice) : '0m', 'lessons, tests, games')}
          ${sumCard('Stars', `${stars}<span class="sum-of">/${maxStars}</span>`, `${passed} of ${TOTAL_LESSONS} lessons`)}
        </div>

        <div class="dash-grid">
          <section class="glass dash-card">
            <div class="dash-head">
              <div>
                <p class="eyebrow">SPEED TREND</p>
                <h3>Net WPM per test</h3>
              </div>
              <span class="dash-note">${rangeTests.length} test${rangeTests.length === 1 ? '' : 's'} · ${RANGES.find((r) => r.id === range)?.label}</span>
            </div>
            ${trend}
          </section>

          <section class="glass dash-card">
            <div class="dash-head">
              <div>
                <p class="eyebrow">STATION REPAIRS</p>
                <h3>Modules repaired</h3>
              </div>
              <span class="dash-note">${online.length} of ${SYSTEMS.length} systems online</span>
            </div>
            ${modulesHtml}
          </section>

          <section class="glass dash-card">
            <div class="dash-head">
              <div>
                <p class="eyebrow">KEYBOARD HEAT MAP</p>
                <h3>Weak keys</h3>
              </div>
              <span class="dash-note">redder = missed more often</span>
            </div>
            ${keyboardHeatmapHtml(store.keyStats)}
            ${weakHtml}
            <a class="btn btn-ghost btn-sm" href="#/games/dead-signal">Drill weak keys in Dead Signal</a>
          </section>

          <section class="glass dash-card">
            <div class="dash-head">
              <div>
                <p class="eyebrow">EMERGENCY GAMES</p>
                <h3>Game bests</h3>
              </div>
              <a class="btn btn-ghost btn-xs" href="#/games">All games</a>
            </div>
            ${gamesHtml}
          </section>

          <section class="glass dash-card dash-wide">
            <div class="dash-head">
              <div>
                <p class="eyebrow">TEST HISTORY</p>
                <h3>All transmissions</h3>
              </div>
              <a class="btn btn-ghost btn-sm" href="#/test">New test</a>
            </div>
            ${historyHtml}
          </section>
        </div>
      </section>`

    root.querySelectorAll<HTMLButtonElement>('[data-range-id]').forEach((b) =>
      b.addEventListener('click', () => {
        range = b.dataset.rangeId as Range
        render()
      }),
    )
    root.querySelectorAll<HTMLElement>('[data-view-test]').forEach((b) =>
      b.addEventListener('click', () => {
        const record = store.state.tests.find((t) => t.id === b.dataset.viewTest)
        if (record) openTestModal(record)
      }),
    )
    root.querySelectorAll<HTMLElement>('[data-del-test]').forEach((b) => b.addEventListener('click', () => confirmDelete(b.dataset.delTest ?? '')))
  }

  render()
  const unsubscribe = store.subscribe(render)
  return {
    dispose: () => unsubscribe(),
    onStationReady: (s) => s.setView('overview'),
  }
}
