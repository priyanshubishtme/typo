import type { ScreenContext, ScreenInstance } from '../../app'
import { MODULES, TOTAL_LESSONS, lessonNumber } from '../../data/course'
import { SYSTEM_BY_ID } from '../../data/systems'
import { ICONS, esc, starsHtml } from '../dom'

export function courseScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  app.setStationView('overview')

  const render = () => {
    const store = app.store
    const passed = store.passedCount()
    const online = store.onlineSystems()
    const nextId = store.nextLessonId()

    const modulesHtml = MODULES.map((mod) => {
      const sys = SYSTEM_BY_ID[mod.id]
      const prog = store.moduleProgress(mod.id)
      const status = prog.complete ? 'ONLINE' : prog.started ? 'IN PROGRESS' : 'OFFLINE'
      const statusClass = prog.complete ? 'online' : prog.started ? 'progress' : 'offline'
      const lessonsHtml = mod.lessons
        .map((lesson) => {
          const number = lessonNumber(lesson.id)
          const rec = store.lessonRecord(lesson.id)
          const unlocked = store.isLessonUnlocked(lesson.id)
          const isNext = lesson.id === nextId
          const stars = rec?.stars ?? 0
          if (!unlocked) {
            return `<div class="lesson-pill locked" aria-disabled="true" title="Pass lesson ${number - 1} with ${lesson.passAccuracy}% accuracy first">
              <span class="lp-top"><span class="lp-num">${String(number).padStart(2, '0')}</span><span class="lp-lock">${ICONS.lock}</span></span>
              <span class="lp-title">${esc(lesson.title)}</span>
              <span class="lp-meta">Pass lesson ${number - 1} to unlock</span>
            </div>`
          }
          return `<a class="lesson-pill ${rec?.passed ? 'passed' : ''} ${isNext ? 'next' : ''}" href="#/lesson/${lesson.id}" style="--sys:${sys.color}">
            <span class="lp-top"><span class="lp-num">${String(number).padStart(2, '0')}</span><span class="lp-stars">${rec?.passed ? starsHtml(stars, 3, 12) : isNext ? '<span class="next-tag">NEXT</span>' : ''}</span></span>
            <span class="lp-title">${esc(lesson.title)}</span>
            <span class="lp-meta">${rec?.passed ? `best ${Math.round(rec.bestWpm)} WPM · ${rec.stars}★` : `${lesson.passAccuracy}% gate · ${lesson.goalWpm} WPM`}</span>
          </a>`
        })
        .join('')

      return `<section class="glass module-card ${prog.complete ? 'complete' : ''} ${prog.started ? 'started' : ''}" style="--sys:${sys.color}" aria-label="${esc(sys.name)} module">
        <div class="module-spine" aria-hidden="true"></div>
        <div class="module-body">
          <header class="module-head">
            <div class="module-id"><span class="module-badge">${sys.short}</span></div>
            <div class="module-titles">
              <div class="eyebrow">MODULE ${mod.order} · ${esc(mod.skill)}</div>
              <h2>${esc(sys.name)}</h2>
              <p class="module-tagline">${esc(mod.tagline)}</p>
            </div>
            <div class="module-side">
              <span class="status-pill ${statusClass}"><i></i>${status}</span>
              <span class="module-count">${prog.passed} / ${prog.total} lessons</span>
              <div class="bar thin" aria-hidden="true"><span style="width:${((prog.passed / prog.total) * 100).toFixed(1)}%"></span></div>
            </div>
          </header>
          <div class="lesson-grid">${lessonsHtml}</div>
        </div>
      </section>`
    }).join('')

    root.innerHTML = `
      <section class="page">
        <div class="page-head course-head">
          <div>
            <p class="eyebrow">FLIGHT MANUAL · 7 SYSTEMS · ${TOTAL_LESSONS} LESSONS</p>
            <h1>Repair the station, key by key.</h1>
            <p class="lead">Each module teaches one skill and restores one system. Accuracy unlocks the next lesson. Stars reward speed and precision.</p>
          </div>
          <div class="glass course-summary">
            <div class="cs-row"><span>Lessons passed</span><strong>${passed} / ${TOTAL_LESSONS}</strong></div>
            <div class="bar" aria-hidden="true"><span style="width:${((passed / TOTAL_LESSONS) * 100).toFixed(1)}%"></span></div>
            <div class="cs-row muted"><span>Systems online</span><strong>${online.length} / ${MODULES.length}</strong></div>
            <div class="cs-legend"><span><i class="ok"></i>passed</span><span><i class="amber"></i>next up</span><span><i class="lock">${ICONS.lock}</i>locked</span></div>
          </div>
        </div>
        <div class="module-list">${modulesHtml}</div>
      </section>`
  }

  render()
  const unsubscribe = app.store.subscribe(render)
  return {
    dispose: () => unsubscribe(),
    onStationReady: (s) => s.setView('overview'),
  }
}
