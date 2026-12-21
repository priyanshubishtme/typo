import type { ScreenContext, ScreenInstance } from '../../app'
import { sfx } from '../../audio/sound'
import type { KeyResult, SecondSample, TypingEngine } from '../../engine/typingEngine'
import { makeWordStream, normalizeCustomText } from '../../engine/words'
import type { TestRecord } from '../../state/store'
import { testChartSvg } from '../charts'
import { ICONS, esc, fmt1, fmtClock, fmtDateTime, fmtPct } from '../dom'
import { Keyboard2D } from '../keyboard2d'
import { TypingView } from '../typingView'

const DURATIONS: Array<{ sec: number; label: string }> = [
  { sec: 60, label: '1 min' },
  { sec: 180, label: '3 min' },
  { sec: 300, label: '5 min' },
]
const CUSTOM_MIN = 20
const CUSTOM_MAX = 2000
const HISTORY_ROWS = 8

type Source = 'standard' | 'custom'

function durationLabel(sec: number): string {
  return sec === 60 ? '1 minute' : sec === 180 ? '3 minutes' : sec === 300 ? '5 minutes' : `${sec} seconds`
}

function rstat(label: string, value: string, note = ''): string {
  return `<div class="rstat"><span class="rstat-label">${label}</span><strong>${value}</strong>${note ? `<em>${note}</em>` : ''}</div>`
}

export function testScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store

  let durationSec = 60
  let source: Source = 'standard'
  let customText = ''
  let view: TypingView | null = null
  let timer: number | null = null
  let finishedTest = false
  let kbd2d: Keyboard2D | null = null
  let currentChar: string | null = null

  app.setStationView('operator')

  root.innerHTML = `
    <section class="page test-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">UPLINK TO EARTH · TRANSMISSION TEST</p>
          <h1>Send a clean signal home.</h1>
          <p class="lead">A timed transmission of your typing. The clock starts on your first key. Wrong keys count as errors, and Backspace lets you fix them.</p>
        </div>
      </div>

      <div class="glass test-config">
        <div class="cfg-group">
          <span class="cfg-label">Length</span>
          <div class="seg" data-durations role="group" aria-label="Test length">
            ${DURATIONS.map((d) => `<button type="button" data-dur="${d.sec}">${d.label}</button>`).join('')}
          </div>
        </div>
        <div class="cfg-group">
          <span class="cfg-label">Text</span>
          <div class="seg" data-sources role="group" aria-label="Text source">
            <button type="button" data-source="standard">Standard</button>
            <button type="button" data-source="custom">Custom text</button>
          </div>
        </div>
        <div class="cfg-note" data-cfg-note></div>
      </div>

      <div class="glass custom-box" data-custom hidden>
        <label for="custom-text">Custom passage <span class="muted">· ${CUSTOM_MIN}–${CUSTOM_MAX} characters · line breaks and extra spaces are cleaned up</span></label>
        <textarea id="custom-text" data-custom-input maxlength="${CUSTOM_MAX}" rows="4" spellcheck="false" placeholder="Type or paste the text you want to practise…"></textarea>
        <div class="custom-row">
          <span class="muted small" data-custom-count>0 / ${CUSTOM_MAX}</span>
          <span class="cfg-error" data-custom-error role="alert"></span>
          <button class="btn btn-primary btn-sm" type="button" data-apply-custom>Use this text</button>
        </div>
      </div>

      <div class="glass typing-panel test-panel" data-panel>
        <div class="typing-progress" aria-hidden="true"><span data-progress style="width:0%"></span></div>
        <div class="test-hud">
          <div class="test-timer" data-timer-box>
            <span class="cfg-label">Time left</span>
            <strong data-timer>1:00</strong>
          </div>
          <div class="stat-row" aria-live="off">
            <div class="stat-chip"><span>WPM</span><strong data-stat="wpm">0.0</strong></div>
            <div class="stat-chip"><span>Raw WPM</span><strong data-stat="raw">0.0</strong></div>
            <div class="stat-chip"><span>Accuracy</span><strong data-stat="acc">100%</strong></div>
            <div class="stat-chip"><span>Consistency</span><strong data-stat="cons">100%</strong></div>
            <div class="stat-chip"><span>Errors</span><strong data-stat="errors">0</strong></div>
          </div>
          <div class="typing-actions">
            <button class="btn btn-ghost btn-sm" type="button" data-action="restart">Restart</button>
          </div>
        </div>
        <p class="test-hint" data-hint></p>
        <div data-typing-holder></div>
        <div class="typing-foot">
          <span class="muted small" data-test-meta></span>
          <span class="muted small">Results save on this device. Esc starts a fresh transmission.</span>
        </div>
      </div>

      <div data-kbd class="kbd-2d-holder"></div>
      <div data-result-holder hidden></div>

      <section class="glass dash-card history-card" aria-label="Test history">
        <div class="dash-head">
          <div>
            <p class="eyebrow">TRANSMISSION LOG</p>
            <h3>Recent tests</h3>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/progress">Full progress ${ICONS.arrow}</a>
        </div>
        <div data-history></div>
      </section>
    </section>`

  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T
  const panel = $('[data-panel]')
  const typingHolder = $('[data-typing-holder]')
  const resultHolder = $('[data-result-holder]')
  const kbdHolder = $('[data-kbd]')
  const hintEl = $('[data-hint]')
  const metaEl = $('[data-test-meta]')
  const progressEl = $('[data-progress]')
  const customBox = $('[data-custom]')
  const customInput = $<HTMLTextAreaElement>('[data-custom-input]')
  const customCount = $('[data-custom-count]')
  const customError = $('[data-custom-error]')
  const cfgNote = $('[data-cfg-note]')
  const timerBox = $('[data-timer-box]')
  const timerEl = $('[data-timer]')
  const historyEl = $('[data-history]')
  const statEls = new Map<string, HTMLElement>()
  root.querySelectorAll<HTMLElement>('[data-stat]').forEach((el) => statEls.set(el.dataset.stat ?? '', el))

  const setStat = (key: string, value: string) => {
    const el = statEls.get(key)
    if (el && el.textContent !== value) el.textContent = value
  }

  const expected = (): string | null => {
    if (!view) return null
    const e = view.engine
    if (e.isComplete || e.isFinished) return null
    return e.target[e.cursor]
  }

  const syncExpected = () => {
    currentChar = expected()
    app.station?.setExpectedChar(currentChar)
    kbd2d?.setExpectedChar(currentChar)
  }

  const mount2d = () => {
    kbdHolder.innerHTML = ''
    kbd2d?.destroy()
    kbd2d = null
    if (!app.use2d()) return
    kbd2d = new Keyboard2D()
    kbd2d.setGuide(app.store.settings.colorGuide)
    kbd2d.setExpectedChar(currentChar)
    kbdHolder.appendChild(kbd2d.el)
  }

  const stopTimer = () => {
    if (timer) {
      window.clearInterval(timer)
      timer = null
    }
  }

  const resetStats = () => {
    setStat('wpm', '0.0')
    setStat('raw', '0.0')
    setStat('acc', '100%')
    setStat('cons', '100%')
    setStat('errors', '0')
    timerEl.textContent = fmtClock(durationSec * 1000, 'countdown')
    timerBox.classList.remove('low')
    progressEl.style.width = '0%'
  }

  // ------------------------------------------------------------------- config

  const updateConfigUI = () => {
    root.querySelectorAll<HTMLButtonElement>('[data-dur]').forEach((b) => {
      const on = Number(b.dataset.dur) === durationSec
      b.classList.toggle('on', on)
      b.setAttribute('aria-pressed', String(on))
    })
    root.querySelectorAll<HTMLButtonElement>('[data-source]').forEach((b) => {
      const on = b.dataset.source === source
      b.classList.toggle('on', on)
      b.setAttribute('aria-pressed', String(on))
    })
    customBox.hidden = source !== 'custom'
    if (source === 'standard') {
      cfgNote.textContent = `${durationLabel(durationSec)} · common English words · new text each run`
      hintEl.textContent = 'Start typing when you are ready. The clock starts on your first key.'
      metaEl.textContent = `Standard text · ${durationLabel(durationSec)}`
    } else if (customText) {
      cfgNote.textContent = `Custom text · ${customText.length} characters · ${durationLabel(durationSec)} limit`
      hintEl.textContent = 'Type your custom passage. It ends when you finish the text or when the clock runs out.'
      metaEl.textContent = `Custom text · ${customText.length} characters · ${durationLabel(durationSec)} limit`
    } else {
      cfgNote.textContent = 'Custom text · paste a passage below'
      hintEl.textContent = 'Paste your passage above, then press Use this text.'
      metaEl.textContent = 'Custom text · waiting for a passage'
    }
  }

  // --------------------------------------------------------------- test cycle

  const updateHud = () => {
    if (!view) return
    const e = view.engine
    const snap = e.snapshot()
    const totalMs = durationSec * 1000
    const remaining = Math.max(0, totalMs - snap.elapsedMs)
    setStat('wpm', fmt1(snap.wpm))
    setStat('raw', fmt1(snap.rawWpm))
    setStat('acc', fmtPct(snap.accuracy))
    setStat('cons', fmtPct(snap.consistency))
    setStat('errors', String(snap.errors))
    timerEl.textContent = fmtClock(remaining, 'countdown')
    timerBox.classList.toggle('low', e.isStarted && remaining <= 10_000)
    progressEl.style.width = `${(snap.progress * 100).toFixed(2)}%`
  }

  const showIdlePanel = (message: string) => {
    stopTimer()
    view = null
    finishedTest = false
    resultHolder.hidden = true
    resultHolder.innerHTML = ''
    panel.hidden = false
    typingHolder.innerHTML = `<div class="type-idle">${esc(message)}</div>`
    resetStats()
    syncExpected()
  }

  const showResult = (record: TestRecord, isPb: boolean, prevCount: number) => {
    const series = record.series
    const xMax = record.mode === 'custom' && record.series.length ? record.series.length : record.durationSec
    const pbLine = isPb
      ? prevCount === 0
        ? 'First transmission logged. Vela has your baseline.'
        : 'New personal best. Earth hears you loud and clear.'
      : `Personal best stays at ${fmt1(store.testSummary().bestWpm)} WPM.`
    const weak = record.weakKeys.filter((w) => w.key !== ' ').slice(0, 4)
    panel.hidden = true
    resultHolder.hidden = false
    resultHolder.innerHTML = `
      <div class="glass result-card test-result pass">
        <div class="result-head">
          <div>
            <p class="eyebrow">TRANSMISSION SENT · ${esc(durationLabel(record.durationSec).toUpperCase())} · ${record.mode === 'custom' ? 'CUSTOM TEXT' : 'STANDARD'}</p>
            <h3><span class="big-wpm">${fmt1(record.wpm)}</span> <span class="wpm-unit">WPM</span></h3>
            <p class="result-line">${esc(pbLine)}</p>
          </div>
          <div class="result-badge">
            <span class="tag ${isPb ? 'ok' : ''}">${isPb ? '★ PERSONAL BEST' : `BEST ${fmt1(store.testSummary().bestWpm)} WPM`}</span>
            <span class="muted small">${esc(fmtDateTime(record.at))}</span>
          </div>
        </div>
        <div class="chart-card">${testChartSvg(series, { xMax })}</div>
        <div class="result-stats">
          ${rstat('Net WPM', fmt1(record.wpm))}
          ${rstat('Raw WPM', fmt1(record.rawWpm))}
          ${rstat('Accuracy', fmtPct(record.accuracy))}
          ${rstat('Consistency', fmtPct(record.consistency))}
          ${rstat('Errors', String(record.errors), `${record.keystrokes} keys`)}
          ${rstat('Time', fmtClock(record.series.length ? Math.min(record.durationSec, record.series.length) * 1000 : record.durationSec * 1000))}
        </div>
        <p class="char-line muted small">Characters · <strong>${record.chars.correct}</strong> correct · <strong>${record.chars.incorrect}</strong> incorrect · <strong>${record.chars.extra}</strong> extra · <strong>${record.chars.missed}</strong> missed</p>
        ${
          weak.length
            ? `<div class="weak-line"><span>Slowest keys in this run</span>${weak.map((w) => `<span class="key-chip">${esc(w.key === ' ' ? 'Space' : w.key.toUpperCase())}<em>${Math.round((w.misses / Math.max(1, w.attempts)) * 100)}% missed</em></span>`).join('')}<a class="weak-link" href="#/games/dead-signal">Drill them in Dead Signal ${ICONS.arrow}</a></div>`
            : ''
        }
        <div class="result-actions">
          <button class="btn btn-primary" type="button" data-action="again">Send another ${ICONS.arrow}</button>
          <button class="btn btn-ghost" type="button" data-action="retry">Same text again</button>
          <a class="btn btn-ghost" href="#/progress">View progress</a>
        </div>
      </div>`
    resultHolder.querySelector<HTMLButtonElement>('[data-action="again"]')?.addEventListener('click', () => begin(true))
    resultHolder.querySelector<HTMLButtonElement>('[data-action="retry"]')?.addEventListener('click', () => begin(false))
    resultHolder.scrollIntoView({ block: 'start', behavior: app.reducedMotion() ? 'auto' : 'smooth' })
  }

  const finishTest = (timedOut: boolean) => {
    if (finishedTest || !view) return
    finishedTest = true
    stopTimer()
    const engine = view.engine
    if (timedOut) engine.finish(durationSec * 1000)
    else if (!engine.isFinished) engine.finish()
    const snap = engine.snapshot()
    const series: SecondSample[] = engine.perSecondSamples(snap.elapsedMs)
    const prev = store.testSummary()
    const weakKeys = engine
      .weakKeys(3)
      .filter((w) => w.errorRate > 0)
      .slice(0, 5)
    const record = store.recordTest(snap, {
      durationSec,
      mode: source,
      series,
      weakKeys,
      keyStats: engine.keyStats,
      elapsedMs: snap.elapsedMs,
    })
    const isPb = snap.keystrokes > 0 && record.wpm > prev.bestWpm
    app.station?.setExpectedChar(null)
    app.station?.transmit()
    kbd2d?.setExpectedChar(null)
    if (snap.keystrokes > 0) sfx.play(isPb ? 'success' : 'transmit')
    else sfx.play('fail')
    updateHud()
    showResult(record, isPb, prev.count)
    renderHistory()
  }

  const onResult = (res: KeyResult, engine: TypingEngine) => {
    app.feedback(res, engine)
    if (kbd2d) {
      if (res.kind === 'correct' || res.kind === 'incorrect') kbd2d.press(res.typed ?? '', res.kind === 'correct')
      else if (res.kind === 'blocked') kbd2d.press(res.typed ?? '', false)
    }
    switch (res.kind) {
      case 'correct':
        sfx.play(res.expected === ' ' ? 'space' : 'key')
        break
      case 'incorrect':
        sfx.play('error')
        break
      case 'blocked':
        sfx.play('blocked')
        break
      default:
        break
    }
    syncExpected()
    updateHud()
  }

  const begin = (freshText: boolean) => {
    stopTimer()
    finishedTest = false
    resultHolder.hidden = true
    resultHolder.innerHTML = ''
    if (source === 'custom' && !customText) {
      showIdlePanel('Paste your text in the box above and press “Use this text”.')
      return
    }
    const target = source === 'custom' ? customText : makeWordStream(durationSec)
    void freshText
    panel.hidden = false
    resetStats()
    view = new TypingView({
      target,
      mode: 'flow',
      maxLines: 3,
      large: app.store.settings.textScale === 'large',
      onResult,
      onComplete: () => finishTest(false),
    })
    typingHolder.innerHTML = ''
    typingHolder.appendChild(view.el)
    mount2d()
    syncExpected()
    updateHud()
    timer = window.setInterval(() => {
      if (!view || finishedTest) return
      updateHud()
      if (view.engine.isStarted && view.engine.elapsedMs() >= durationSec * 1000) finishTest(true)
    }, 100)
    const activeEl = document.activeElement as HTMLElement | null
    activeEl?.blur?.()
  }

  // ------------------------------------------------------------------ history

  const openTestModal = (record: TestRecord) => {
    const xMax = record.mode === 'custom' && record.series.length ? record.series.length : record.durationSec
    app.openModal(
      `<div class="modal modal-wide" role="dialog" aria-modal="true" aria-label="Test result">
        <div class="dash-head">
          <div>
            <p class="eyebrow">SAVED TRANSMISSION · ${esc(fmtDateTime(record.at))}</p>
            <h2><span class="big-wpm">${fmt1(record.wpm)}</span> <span class="wpm-unit">WPM</span></h2>
          </div>
          <span class="tag amber">${esc(durationLabel(record.durationSec))} · ${record.mode === 'custom' ? 'CUSTOM' : 'STANDARD'}</span>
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
          <button class="btn btn-ghost" type="button" data-close>Close</button>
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
      renderHistory()
      app.toast('Test removed from history.')
    })
  }

  function renderHistory(): void {
    const tests = store.state.tests
    if (!tests.length) {
      historyEl.innerHTML = `<div class="empty">No transmissions yet. Finish a test above and it will be logged here with its speed curve.</div>`
      return
    }
    const rows = tests
      .slice(-HISTORY_ROWS)
      .reverse()
      .map(
        (t) => `<tr>
          <td class="muted">${esc(fmtDateTime(t.at))}</td>
          <td><span class="tag ${t.mode === 'custom' ? 'amber' : ''}">${t.mode === 'custom' ? 'CUSTOM' : 'STANDARD'} · ${t.durationSec >= 60 ? `${t.durationSec / 60} MIN` : `${t.durationSec}s`}</span></td>
          <td class="num">${fmt1(t.wpm)}</td>
          <td>${fmt1(t.rawWpm)}</td>
          <td>${fmtPct(t.accuracy)}</td>
          <td>${fmtPct(t.consistency)}</td>
          <td><div class="table-actions"><button class="btn btn-ghost btn-xs" type="button" data-view-test="${esc(t.id)}">View</button><button class="btn btn-ghost btn-xs" type="button" data-del-test="${esc(t.id)}" aria-label="Delete test">Delete</button></div></td>
        </tr>`,
      )
      .join('')
    historyEl.innerHTML = `<div class="hist-wrap"><table class="hist-table">
      <thead><tr><th>When</th><th>Type</th><th>WPM</th><th>Raw</th><th>Acc</th><th>Cons</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    ${tests.length > HISTORY_ROWS ? `<p class="muted small" style="margin-top:10px">Showing the last ${HISTORY_ROWS} of ${tests.length} tests. The progress page has the full list.</p>` : ''}`
  }

  historyEl.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    const viewBtn = target.closest<HTMLElement>('[data-view-test]')
    if (viewBtn) {
      const record = store.state.tests.find((t) => t.id === viewBtn.dataset.viewTest)
      if (record) openTestModal(record)
      return
    }
    const delBtn = target.closest<HTMLElement>('[data-del-test]')
    if (delBtn) confirmDelete(delBtn.dataset.delTest ?? '')
  })

  // ------------------------------------------------------------------ events

  root.querySelectorAll<HTMLButtonElement>('[data-dur]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = Number(b.dataset.dur)
      if (next === durationSec) return
      durationSec = next
      sfx.play('ui')
      updateConfigUI()
      begin(true)
    }),
  )

  root.querySelectorAll<HTMLButtonElement>('[data-source]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = b.dataset.source as Source
      if (next === source) return
      source = next
      sfx.play('ui')
      updateConfigUI()
      if (source === 'custom' && !customText) {
        showIdlePanel('Paste your text in the box above and press “Use this text”.')
        customInput.focus()
        return
      }
      begin(true)
    }),
  )

  customInput.addEventListener('input', () => {
    customCount.textContent = `${customInput.value.length} / ${CUSTOM_MAX}`
    customError.textContent = ''
  })

  $('[data-apply-custom]').addEventListener('click', () => {
    const norm = normalizeCustomText(customInput.value)
    if (norm.length < CUSTOM_MIN) {
      customError.textContent = `Add at least ${CUSTOM_MIN} characters (you have ${norm.length}).`
      customInput.focus()
      return
    }
    customText = norm.slice(0, CUSTOM_MAX)
    customInput.value = customText
    customCount.textContent = `${customInput.value.length} / ${CUSTOM_MAX}`
    customError.textContent = ''
    sfx.play('ui')
    updateConfigUI()
    begin(true)
  })

  $('[data-action="restart"]').addEventListener('click', () => begin(true))

  const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
    if (app.modalOpen) return
    if (e.key === 'Escape') {
      if (view && !finishedTest) {
        e.preventDefault()
        begin(true)
      }
      return
    }
    if (finishedTest || !view) return
    view.handleKey(e)
  }

  window.addEventListener('keydown', onKey)
  updateConfigUI()
  renderHistory()
  begin(true)

  app.setStationHooks({
    onReady: (s) => {
      s.setView('operator')
      s.setExpectedChar(currentChar)
    },
  })

  return {
    dispose: () => {
      window.removeEventListener('keydown', onKey)
      stopTimer()
      kbd2d?.destroy()
      app.station?.setExpectedChar(null)
    },
    onStationReady: (s) => {
      s.setView('operator')
      s.setExpectedChar(currentChar)
    },
  }
}

