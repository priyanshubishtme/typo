import type { ScreenContext, ScreenInstance } from '../../app'
import { sfx, voice } from '../../audio/sound'
import { STORY, STORY_COUNT, type StoryChapter } from '../../data/story'
import { SYSTEM_BY_ID } from '../../data/systems'
import { ICONS, esc } from '../dom'

export function storyScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store
  app.setStationView('overview')

  const isUnlocked = (ch: StoryChapter) => ch.moduleId === null || store.moduleProgress(ch.moduleId).complete
  const readCount = () => STORY.filter((c) => store.chapterRead(c.id)).length

  let selectedId = (() => {
    const firstUnread = STORY.find((c) => isUnlocked(c) && !store.chapterRead(c.id))
    if (firstUnread) return firstUnread.id
    const unlocked = STORY.filter(isUnlocked)
    return (unlocked[unlocked.length - 1] ?? STORY[0]).id
  })()

  const canSpeak = () => store.settings.voiceOn && store.settings.narrationOn && voice.isSupported()

  const speak = (ch: StoryChapter) => {
    voice.stop()
    app.hideCaption()
    if (!canSpeak()) {
      app.toast('Voice narration is off. Turn it on in Settings.')
      return
    }
    if (voice.speak(ch.vela)) app.showCaption(`“${ch.vela}”`, 11000)
  }

  root.innerHTML = `
    <section class="page story-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">STATION LOG · ${STORY_COUNT} CHAPTERS · READ BY VELA</p>
          <h1>What happened on Kestrel.</h1>
          <p class="lead">The log of the long night. Each chapter opens when its system comes back online.</p>
        </div>
        <div class="glass story-progress">
          <span class="sum-label">Chapters read</span>
          <strong data-read-count>0 / ${STORY_COUNT}</strong>
          <div class="bar thin" aria-hidden="true"><span data-read-bar style="width:0%"></span></div>
          <em class="muted small" data-voice-state></em>
        </div>
      </div>
      <div class="story-layout">
        <aside class="glass story-list" data-list aria-label="Chapters"></aside>
        <article class="glass story-reader" data-reader></article>
      </div>
    </section>`

  const listEl = root.querySelector('[data-list]') as HTMLElement
  const readerEl = root.querySelector('[data-reader]') as HTMLElement
  const readCountEl = root.querySelector('[data-read-count]') as HTMLElement
  const readBarEl = root.querySelector('[data-read-bar]') as HTMLElement
  const voiceStateEl = root.querySelector('[data-voice-state]') as HTMLElement

  const renderChrome = () => {
    const read = readCount()
    readCountEl.textContent = `${read} / ${STORY_COUNT}`
    readBarEl.style.width = `${((read / STORY_COUNT) * 100).toFixed(1)}%`
    voiceStateEl.textContent = canSpeak()
      ? `Vela's voice: ${voice.voiceName() || 'system English voice'}`
      : voice.isSupported()
        ? 'Voice narration is off (Settings)'
        : 'This browser has no speech voice'
  }

  const renderList = () => {
    listEl.innerHTML = STORY.map((ch) => {
      const sys = ch.moduleId ? SYSTEM_BY_ID[ch.moduleId] : null
      const unlocked = isUnlocked(ch)
      const read = store.chapterRead(ch.id)
      const active = ch.id === selectedId
      const sub = !unlocked ? `${sys?.name ?? 'System'} offline` : read ? 'Read' : ch.excerpt
      return `<button class="story-item ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''} ${read ? 'read' : ''}" type="button" data-chapter="${esc(ch.id)}" style="--sys:${sys?.color ?? '#8ea3c4'}" ${!unlocked ? `aria-label="${esc(ch.title)} — locked until ${esc(sys?.name ?? 'this system')} is online" title="Restore ${esc(sys?.name ?? 'this system')} to unlock"` : ''} ${active ? 'aria-current="true"' : ''}>
        <span class="si-num">${String(ch.number).padStart(2, '0')}</span>
        <span class="si-body">
          <span class="si-title">${esc(ch.title)}</span>
          <span class="si-sub">${esc(sub)}</span>
        </span>
        <span class="si-state">${!unlocked ? ICONS.lock : read ? '<span class="si-check">✓</span>' : '<span class="si-dot"></span>'}</span>
      </button>`
    }).join('')
  }

  const renderReader = (autoSpeak: boolean) => {
    const ch = STORY.find((c) => c.id === selectedId) ?? STORY[0]
    const sys = ch.moduleId ? SYSTEM_BY_ID[ch.moduleId] : null
    const color = sys?.color ?? '#ffb454'
    const unlocked = isUnlocked(ch)
    const read = store.chapterRead(ch.id)
    const unlockedChapters = STORY.filter(isUnlocked)
    const next = unlockedChapters.find((c) => c.number === ch.number + 1) ?? null
    const allRead = readCount() === STORY_COUNT

    if (!unlocked) {
      const prog = ch.moduleId ? store.moduleProgress(ch.moduleId) : { passed: 0, total: 1, complete: false, started: false }
      const pct = prog.total ? (prog.passed / prog.total) * 100 : 0
      readerEl.innerHTML = `
        <div class="reader-locked" style="--sys:${color}">
          <div class="lock-badge" aria-hidden="true">${ICONS.lock}</div>
          <p class="eyebrow">CHAPTER LOCKED</p>
          <h2>${esc(ch.title)}</h2>
          <p class="lead">This chapter opens when <strong>${esc(sys?.name ?? 'this system')}</strong> is back online. Pass all ${prog.total} lessons in the ${esc(sys?.name ?? '')} module to restore it.</p>
          <div class="bar thin" aria-hidden="true"><span style="width:${pct.toFixed(1)}%"></span></div>
          <p class="muted small">${prog.passed} of ${prog.total} lessons passed</p>
          <a class="btn btn-primary" href="#/course">Go to course ${ICONS.arrow}</a>
        </div>`
      return
    }

    readerEl.innerHTML = `
      <div class="reader-head">
        <p class="eyebrow" style="--sys:${color}">${esc(ch.tag)}</p>
        <div class="reader-meta">
          ${read ? '<span class="tag ok">✓ READ</span>' : '<span class="tag amber">UNREAD</span>'}
        </div>
      </div>
      <h2 class="reader-title">${esc(ch.title)}</h2>
      <div class="reader-text">
        ${ch.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>
      <blockquote class="vela-quote" style="--sys:${color}">
        <div class="vela-head">
          <span class="vela-name"><i></i>VELA</span>
          <button class="btn btn-ghost btn-xs" type="button" data-action="speak">${ICONS.speaker} Play voice</button>
        </div>
        <p>“${esc(ch.vela)}”</p>
      </blockquote>
      <div class="result-actions">
        ${
          !read
            ? `<button class="btn btn-primary" type="button" data-action="read">${next ? 'Mark as read &amp; continue' : 'Mark as read'} ${next ? ICONS.arrow : ICONS.check}</button>`
            : next
              ? `<button class="btn btn-primary" type="button" data-action="next">Next chapter ${ICONS.arrow}</button>`
              : `<a class="btn btn-primary" href="#/progress">See your progress ${ICONS.arrow}</a>`
        }
        ${!read && next ? `<button class="btn btn-ghost" type="button" data-action="next">Skip for now</button>` : ''}
        ${read && next ? `<button class="btn btn-ghost" type="button" data-action="read">Mark unread</button>` : ''}
        <a class="btn btn-ghost" href="#/course">Course</a>
      </div>
      ${allRead ? `<p class="muted small reader-end">That is the whole log. All ${STORY_COUNT} chapters are read — Kestrel is on its way home.</p>` : ''}`

    readerEl.querySelector<HTMLButtonElement>('[data-action="speak"]')?.addEventListener('click', () => speak(ch))
    readerEl.querySelector<HTMLButtonElement>('[data-action="read"]')?.addEventListener('click', () => {
      store.markChapterRead(ch.id)
      sfx.play('ui')
      if (next) {
        selectedId = next.id
        app.toast('Chapter read. Next chapter opened.')
        renderList()
        renderReader(true)
      } else {
        app.toast(read ? 'Chapter marked as read.' : 'Chapter read.')
        renderList()
        renderReader(false)
      }
      renderChrome()
    })
    readerEl.querySelector<HTMLButtonElement>('[data-action="next"]')?.addEventListener('click', () => {
      if (!next) return
      selectedId = next.id
      renderAll(true)
    })

    if (autoSpeak && canSpeak()) speak(ch)
  }

  const renderAll = (autoSpeak: boolean) => {
    renderChrome()
    renderList()
    renderReader(autoSpeak)
  }

  listEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-chapter]')
    if (!btn) return
    const ch = STORY.find((c) => c.id === btn.dataset.chapter)
    if (!ch) return
    selectedId = ch.id
    sfx.play('ui')
    const unlocked = isUnlocked(ch)
    voice.stop()
    app.hideCaption()
    renderChrome()
    renderList()
    renderReader(unlocked)
  })

  renderAll(false)

  const unsubscribe = store.subscribe(() => {
    if (!isUnlocked(STORY.find((c) => c.id === selectedId) ?? STORY[0])) {
      const fallback = STORY.find(isUnlocked)
      if (fallback) selectedId = fallback.id
    }
    renderAll(false)
  })

  return {
    dispose: () => {
      voice.stop()
      unsubscribe()
      app.hideCaption()
    },
    onStationReady: (s) => s.setView('overview'),
  }
}

