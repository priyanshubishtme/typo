import type { ScreenContext, ScreenInstance } from '../../app'
import { sfx } from '../../audio/sound'
import { TOTAL_LESSONS, getLesson, nextLessonInCourse, type Lesson } from '../../data/course'
import { SYSTEM_BY_ID } from '../../data/systems'
import { FINGERS, charLabel, fingerForChar } from '../../engine/keyboard'
import type { EngineSnapshot, KeyResult, TypingEngine } from '../../engine/typingEngine'
import { ICONS, esc, fmt1, fmtClock, fmtPct, starsHtml } from '../dom'
import { Keyboard2D } from '../keyboard2d'
import { TypingView } from '../typingView'

function statCell(label: string, value: string, note = ''): string {
  return `<div class="rstat"><span class="rstat-label">${label}</span><strong>${value}</strong>${note ? `<em>${note}</em>` : ''}</div>`
}

export function lessonScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const entry = getLesson(ctx.params[0] ?? '')
  if (!entry) {
    root.innerHTML = `<section class="page"><div class="glass pad"><p class="eyebrow">LESSON NOT FOUND</p><h1>That lesson does not exist.</h1><a class="btn btn-primary" href="#/course">Back to course</a></div></section>`
    return {}
  }
  const { lesson, module, number } = entry
  const sys = SYSTEM_BY_ID[module.id]

  if (!app.store.isLessonUnlocked(lesson.id)) {
    const prev = getLesson(lesson.id)?.lesson
    root.innerHTML = `<section class="page"><div class="glass pad narrow">
      <p class="eyebrow" style="--sys:${sys.color}">LESSON ${String(number).padStart(2, '0')} · LOCKED</p>
      <h1>${esc(lesson.title)}</h1>
      <p class="lead">Pass lesson ${number - 1} first. Lessons unlock in order, and each one needs its accuracy gate (${lesson.passAccuracy}% here).</p>
      <a class="btn btn-primary" href="#/course">Back to course ${ICONS.arrow}</a>
      <p class="muted small">${prev ? esc(prev.title) : ''}</p>
    </div></section>`
    return {}
  }

  app.setStationView('operator')

  const focusChips = lesson.focus
    .map((key) => {
      const probe = key === 'Shift' ? 'A' : key
      const finger = fingerForChar(probe) ?? (key === 'Shift' ? 'l1' : null)
      const color = finger ? FINGERS[finger].color : sys.color
      const sub = key === 'Shift' ? 'Shift key' : finger ? FINGERS[finger].name : ''
      return `<span class="focus-chip" style="--f:${color}"><i></i><b>${esc(key === 'Shift' ? 'Shift' : charLabel(key))}</b><em>${esc(sub)}</em></span>`
    })
    .join('')

  root.innerHTML = `
    <section class="session">
      <div class="session-head">
        <div>
          <p class="eyebrow" style="--sys:${sys.color}">MODULE ${module.order} · ${esc(sys.name).toUpperCase()} · ${esc(module.skill).toUpperCase()}</p>
          <h2>${esc(lesson.title)}</h2>
          <p class="session-hint">${esc(lesson.hint)}</p>
        </div>
        <div class="session-side">
          <span class="counter">LESSON ${String(number).padStart(2, '0')} / ${TOTAL_LESSONS}</span>
          <span class="gate-chip">PASS AT ${lesson.passAccuracy}% ACCURACY</span>
        </div>
      </div>

      <div class="focus-row">
        <div class="focus-chips">${focusChips}</div>
        <span class="goal-chip">Speed goal <b>${lesson.goalWpm} WPM</b></span>
      </div>

      <div class="glass typing-panel" data-panel>
        <div class="typing-progress" aria-hidden="true"><span data-progress style="width:0%"></span></div>
        <div class="typing-holder" data-typing-holder></div>
        <div class="typing-foot">
          <div class="stat-row" aria-live="off">
            <div class="stat-chip"><span>WPM</span><strong data-stat="wpm">0.0</strong></div>
            <div class="stat-chip"><span>Accuracy</span><strong data-stat="acc">100%</strong></div>
            <div class="stat-chip"><span>Consistency</span><strong data-stat="cons">100%</strong></div>
            <div class="stat-chip"><span>Time</span><strong data-stat="time">0:00</strong></div>
          </div>
          <div class="typing-actions">
            <button class="btn btn-ghost btn-sm" type="button" data-action="restart">Restart</button>
            <a class="btn btn-ghost btn-sm" href="#/course">Exit</a>
          </div>
        </div>
      </div>

      <div class="kbd-2d-holder" data-kbd></div>
      <div class="result-holder" data-result-holder hidden></div>
    </section>`

  const panel = root.querySelector('[data-panel]') as HTMLElement
  const typingHolder = root.querySelector('[data-typing-holder]') as HTMLElement
  const resultHolder = root.querySelector('[data-result-holder]') as HTMLElement
  const kbdHolder = root.querySelector('[data-kbd]') as HTMLElement
  const progressEl = root.querySelector('[data-progress]') as HTMLElement

  let view: TypingView | null = null
  let timer: number | null = null
  let finished = false
  let kbd2d: Keyboard2D | null = null
  let currentChar: string | null = lesson.text[0] ?? null
  const statEls = new Map<string, HTMLElement>()
  root.querySelectorAll<HTMLElement>('[data-stat]').forEach((el) => statEls.set(el.dataset.stat ?? '', el))

  const setStat = (key: string, value: string) => {
    const el = statEls.get(key)
    if (el && el.textContent !== value) el.textContent = value
  }

  const expected = (): string | null => {
    if (!view) return null
    const e = view.engine
    if (e.isComplete) return null
    return e.target[e.cursor]
  }

  const mount2d = () => {
    kbdHolder.innerHTML = ''
    kbd2d?.destroy()
    kbd2d = null
    if (!app.use2d()) return
    kbd2d = new Keyboard2D()
    kbd2d.setGuide(app.store.settings.colorGuide)
    kbdHolder.appendChild(kbd2d.el)
  }

  const updateStats = () => {
    if (!view) return
    const s = view.engine.snapshot()
    setStat('wpm', fmt1(s.wpm))
    setStat('acc', fmtPct(s.accuracy))
    setStat('cons', fmtPct(s.consistency))
    setStat('time', s.started ? fmtClock(s.elapsedMs) : '0:00')
    progressEl.style.width = `${(s.progress * 100).toFixed(1)}%`
  }

  const syncExpected = () => {
    currentChar = expected()
    app.station?.setExpectedChar(currentChar)
    kbd2d?.setExpectedChar(currentChar)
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
    updateStats()
  }

  const finish = (snap: EngineSnapshot, engine: TypingEngine) => {
    if (finished) return
    finished = true
    if (timer) {
      window.clearInterval(timer)
      timer = null
    }
    kbd2d?.setExpectedChar(null)
    const res = app.store.recordLessonAttempt(lesson.id, snap.accuracy, snap.wpm, {
      keyStats: engine.keyStats,
      durationMs: snap.elapsedMs,
    })
    const passed = res.passed
    sfx.play(passed ? 'success' : 'fail')
    if (passed) app.station?.celebrate()
    const weak = engine
      .weakKeys(2)
      .filter((w) => w.errorRate > 0)
      .slice(0, 3)
    const next = nextLessonInCourse(lesson.id)
    panel.hidden = true
    resultHolder.hidden = false
    resultHolder.innerHTML = `
      <div class="glass result-card ${passed ? 'pass' : 'fail'}" role="dialog" aria-label="Lesson result" style="--sys:${sys.color}">
        <div class="result-head">
          <div>
            <p class="eyebrow">${passed ? 'LESSON PASSED' : 'NOT PASSED YET'}</p>
            <h3>${passed ? (res.stars === 3 ? 'Perfect run. Node repaired.' : 'Node repaired.') : 'Almost. Run it once more.'}</h3>
            <p class="result-line">${
              passed
                ? `You cleared the ${lesson.passAccuracy}% accuracy gate${next ? `. Next up: <strong>${esc(next.title)}</strong>` : '. That was the final lesson.'}`
                : `This lesson needs <strong>${lesson.passAccuracy}% accuracy</strong>. You typed ${fmtPct(snap.accuracy)}%. Slow down and hit every key cleanly.`
            }</p>
          </div>
          <div class="result-stars">${starsHtml(res.stars, 3, 30)}<span class="stars-note">${passed ? `Best: ${res.stars} of 3` : 'No stars yet'}</span></div>
        </div>
        <div class="result-stats">
          ${statCell('WPM', fmt1(snap.wpm), `goal ${lesson.goalWpm}`)}
          ${statCell('Accuracy', fmtPct(snap.accuracy), `gate ${lesson.passAccuracy}%`)}
          ${statCell('Consistency', fmtPct(snap.consistency))}
          ${statCell('Time', fmtClock(snap.elapsedMs))}
          ${statCell('Errors', String(snap.errors))}
          ${statCell('Characters', `${snap.correctChars} / ${snap.length}`)}
        </div>
        ${weak.length ? `<div class="weak-line"><span>Watch these keys</span>${weak.map((w) => `<span class="key-chip">${esc(charLabel(w.key))}<em>${Math.round(w.errorRate * 100)}% missed</em></span>`).join('')}</div>` : ''}
        <div class="result-actions">
          ${
            passed && res.moduleCompleted
              ? `<button class="btn btn-primary" type="button" data-action="online">Bring ${esc(sys.name)} online ${ICONS.arrow}</button>`
              : passed && next
                ? `<a class="btn btn-primary" href="#/lesson/${next.id}">Next lesson ${ICONS.arrow}</a>`
                : ''
          }
          <button class="btn btn-ghost" type="button" data-action="retry">Try again</button>
          <a class="btn btn-ghost" href="#/course">Back to course</a>
        </div>
        ${passed && res.moduleCompleted && next ? `<p class="muted small center">Or go straight on to <a href="#/lesson/${next.id}">${esc(next.title)}</a></p>` : ''}
      </div>`

    resultHolder.querySelector<HTMLButtonElement>('[data-action="retry"]')?.addEventListener('click', () => start())
    resultHolder.querySelector<HTMLButtonElement>('[data-action="online"]')?.addEventListener('click', () => {
      app.showSystemOnline(module.id, () => {
        if (next) app.navigate(`#/lesson/${next.id}`)
        else app.navigate('#/course')
      })
    })
  }

  const start = () => {
    finished = false
    resultHolder.hidden = true
    resultHolder.innerHTML = ''
    panel.hidden = false
    mount2d()
    view = new TypingView({
      target: lesson.text,
      mode: 'strict',
      maxLines: 3,
      large: app.store.settings.textScale === 'large',
      onResult,
      onComplete: finish,
    })
    typingHolder.innerHTML = ''
    typingHolder.appendChild(view.el)
    progressEl.style.width = '0%'
    updateStats()
    syncExpected()
    app.station?.setView('operator')
    if (timer) window.clearInterval(timer)
    timer = window.setInterval(updateStats, 100)
    const activeEl = document.activeElement as HTMLElement | null
    activeEl?.blur?.()
  }

  const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
    if (e.key === 'Escape') {
      if (app.modalOpen) return
      e.preventDefault()
      app.navigate('#/course')
      return
    }
    if (finished || !view) return
    view.handleKey(e)
  }

  root.querySelector<HTMLButtonElement>('[data-action="restart"]')?.addEventListener('click', () => start())
  window.addEventListener('keydown', onKey)
  start()

  app.setStationHooks({
    onReady: (s) => {
      s.setView('operator')
      s.setExpectedChar(currentChar)
    },
  })

  return {
    dispose: () => {
      window.removeEventListener('keydown', onKey)
      if (timer) window.clearInterval(timer)
      kbd2d?.destroy()
      app.station?.setExpectedChar(null)
    },
    onStationReady: (s) => {
      s.setView('operator')
      s.setExpectedChar(currentChar)
    },
  }
}

export type { Lesson }
