import type { ScreenContext, ScreenInstance } from '../../app'
import { CAST, portraitSvg } from '../../data/cast'
import { ALL_LESSONS, TOTAL_LESSONS, getLesson } from '../../data/course'
import { SYSTEMS } from '../../data/systems'
import { ICONS, esc, starsHtml } from '../dom'

export function homeScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store

  const render = () => {
    app.setStationView('home')
    const online = store.onlineSystems()
    const passed = store.passedCount()
    const nextId = store.nextLessonId()
    const next = nextId ? getLesson(nextId) : null
    const tests = store.testSummary()
    const nextRec = next ? store.lessonRecord(next.lesson.id) : null
    const allDone = passed >= TOTAL_LESSONS
    const vela = CAST.vela

    const systemChips = SYSTEMS.map((sys) => {
      const isOn = online.includes(sys.id)
      const prog = store.moduleProgress(sys.id)
      return `<a class="sys-chip ${isOn ? 'on' : ''}" href="#/course" style="--sys:${sys.color}" title="${esc(sys.blurb)}">
        <span class="sys-dot" aria-hidden="true"></span>
        <span class="sys-name">${esc(sys.name)}</span>
        <span class="sys-state">${isOn ? 'ONLINE' : prog.started ? `${prog.passed}/${prog.total}` : 'OFFLINE'}</span>
      </a>`
    }).join('')

    root.innerHTML = `
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">ORBITAL RELAY KESTREL-9 · OPERATOR 07</p>
          <h1>The station has gone <span class="accent">quiet</span>.</h1>
          <p class="hero-sub">A solar storm took every system offline. You are the only operator on board. Every lesson you pass repairs one part of Kestrel and lights it up around you.</p>
          <aside class="glass vela-welcome" aria-label="Welcome from ${esc(vela.name)}">
            <span class="vela-welcome-portrait">${portraitSvg(vela.id, 58)}</span>
            <span class="vela-welcome-copy">
              <span class="eyebrow">${esc(vela.name)} · ${esc(vela.role)}</span>
              <span class="vela-welcome-line">Welcome back, Operator. I kept one light on for you.</span>
              <a href="#/story">Meet the crew ${ICONS.arrow}</a>
            </span>
          </aside>
          <div class="hero-cta">
            ${
              next
                ? `<a class="btn btn-primary btn-lg" href="#/lesson/${next.lesson.id}">${passed === 0 ? 'Start training' : 'Resume training'} <span class="cta-sub">Lesson ${next.number} · ${esc(next.lesson.title)}</span> ${ICONS.arrow}</a>`
                : `<a class="btn btn-primary btn-lg" href="#/course">All lessons passed — review the course ${ICONS.arrow}</a>`
            }
            <a class="btn btn-ghost btn-lg" href="#/test">Take a test</a>
          </div>
          <div class="hero-quick">
            <a class="quick-tile" href="#/games"><strong>Emergency games</strong><span>Accuracy, speed and weak keys</span></a>
            <a class="quick-tile" href="#/story"><strong>Station log</strong><span>Follow Vela through the dark</span></a>
            <a class="quick-tile" href="#/progress"><strong>Progress</strong><span>${tests.count} test${tests.count === 1 ? '' : 's'} · best ${Math.round(tests.bestWpm)} WPM</span></a>
          </div>
        </div>

        <aside class="glass hero-card" aria-label="Station status">
          <p class="eyebrow">STATION STATUS</p>
          <div class="hero-count"><strong>${online.length}<span>/${SYSTEMS.length}</span></strong><span>systems online</span></div>
          <div class="bar" aria-hidden="true"><span style="width:${((passed / TOTAL_LESSONS) * 100).toFixed(1)}%"></span></div>
          <p class="hero-meta">${passed} of ${TOTAL_LESSONS} lessons passed${allDone ? ' · Kestrel is ready to go home' : ''}</p>
          <div class="hero-next">
            ${
              next
                ? `<div class="hero-next-label">NEXT UP · LESSON ${next.number}</div>
                   <div class="hero-next-title">${esc(next.lesson.title)}</div>
                   <div class="hero-next-meta">${starsHtml(nextRec?.stars ?? 0, 3, 14)} <span>Pass at ${next.lesson.passAccuracy}% accuracy · ${next.lesson.goalWpm} WPM goal</span></div>`
                : `<div class="hero-next-title">The station is awake.</div><div class="hero-next-meta">Keep your speed sharp with a test or an emergency game.</div>`
            }
          </div>
        </aside>

        <div class="systems-strip" aria-label="Station systems">${systemChips}</div>
      </section>`

    // Keep the first lesson highlighted after a fresh start.
    if (passed === 0 && next) root.querySelectorAll<HTMLAnchorElement>('.quick-tile').forEach((t) => t.classList.remove('active'))
  }

  render()
  const unsubscribe = store.subscribe(render)
  return {
    dispose: () => unsubscribe(),
    onStationReady: (s) => s.setView('home'),
  }
}

export { ALL_LESSONS }
