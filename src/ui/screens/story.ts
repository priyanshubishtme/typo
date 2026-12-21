import type { ScreenContext, ScreenInstance } from '../../app'
import { sfx, voice } from '../../audio/sound'
import { CAST, portraitSvg, type CastId } from '../../data/cast'
import { STORY, STORY_COUNT, type StoryChapter, type StorySpeaker } from '../../data/story'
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

  // Scene playback state.
  let playTimer: number | null = null
  let playToken = 0
  let playing = false

  const stopPlay = () => {
    playToken++
    playing = false
    if (playTimer) {
      window.clearInterval(playTimer)
      playTimer = null
    }
    voice.stop()
    app.station?.setVelaSpeaking(false)
  }

  const canSpeak = () => store.settings.voiceOn && store.settings.narrationOn && voice.isSupported()

  const speakVela = (text: string) => {
    voice.stop()
    app.hideCaption()
    if (!canSpeak()) {
      app.toast('Voice narration is off. Turn it on in Settings.')
      return
    }
    if (voice.speak(text)) app.showCaption(`“${text}”`, 11000)
  }

  root.innerHTML = `
    <section class="page story-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">STATION LOG · ${STORY_COUNT} CHAPTERS · READ BY VELA</p>
          <h1>What happened on Kestrel.</h1>
          <p class="lead">The log of the long night. Each chapter is a scene with the crew. Each one opens when its system comes back online.</p>
        </div>
        <div class="glass story-progress">
          <span class="sum-label">Chapters read</span>
          <strong data-read-count>0 / ${STORY_COUNT}</strong>
          <div class="bar thin" aria-hidden="true"><span data-read-bar style="width:0%"></span></div>
          <em class="muted small" data-voice-state></em>
        </div>
      </div>
      <div class="crew-strip" aria-label="The crew">
        <span class="crew-label">THE CREW</span>
        ${Object.values(CAST)
          .map((m) => `<span class="crew-chip" style="--c:${m.color}">${portraitSvg(m.id, 30)}<span><b>${esc(m.name)}</b><em>${esc(m.role)}</em></span></span>`)
          .join('')}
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
      const lead = ch.cast[0]
      const accent = sys?.color ?? CAST[lead]?.color ?? '#8ea3c4'
      const sub = !unlocked ? `${sys?.name ?? 'System'} offline` : read ? 'Read' : ch.excerpt
      return `<button class="story-item ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''} ${read ? 'read' : ''}" type="button" data-chapter="${esc(ch.id)}" style="--sys:${accent}" ${!unlocked ? `aria-label="${esc(ch.title)} — locked until ${esc(sys?.name ?? 'this system')} is online" title="Restore ${esc(sys?.name ?? 'this system')} to unlock"` : ''} ${active ? 'aria-current="true"' : ''}>
        <span class="si-num">${String(ch.number).padStart(2, '0')}</span>
        <span class="si-body">
          <span class="si-title">${esc(ch.title)}</span>
          <span class="si-sub">${esc(sub)}</span>
        </span>
        <span class="si-state">${!unlocked ? ICONS.lock : read ? '<span class="si-check">✓</span>' : '<span class="si-dot"></span>'}</span>
      </button>`
    }).join('')
  }

  const lineHtml = (ch: StoryChapter, index: number) => {
    const line = ch.lines[index]
    if (line.who === 'narrator') {
      return `<p class="script-narration" data-line="${index}" data-who="narrator">${esc(line.text)}</p>`
    }
    const m = CAST[line.who]
    return `<div class="script-line" data-line="${index}" data-who="${line.who}" style="--c:${m.color}">
      <span class="sl-avatar" aria-hidden="true">${portraitSvg(line.who, 40)}</span>
      <div class="sl-body">
        <span class="sl-name">${esc(m.name)} <em>${esc(m.role.split('·')[0].trim())}</em></span>
        <p class="bubble">${esc(line.text)}</p>
      </div>
    </div>`
  }

  const renderReader = (autoSpeak: boolean) => {
    stopPlay()
    const ch = STORY.find((c) => c.id === selectedId) ?? STORY[0]
    const sys = ch.moduleId ? SYSTEM_BY_ID[ch.moduleId] : null
    const color = sys?.color ?? CAST[ch.cast[0]]?.color ?? '#ffb454'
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

    const stage = ch.cast
      .map((id) => {
        const m = CAST[id]
        return `<button class="stage-actor" type="button" data-actor="${id}" style="--c:${m.color}" aria-label="${esc(m.name)}">
          ${portraitSvg(id, 76)}
          <span class="sa-name">${esc(m.name)}</span>
        </button>`
      })
      .join('')

    readerEl.innerHTML = `
      <div class="reader-head">
        <p class="eyebrow" style="--sys:${color}">${esc(ch.tag)}</p>
        <div class="reader-meta">
          ${read ? '<span class="tag ok">✓ READ</span>' : '<span class="tag amber">UNREAD</span>'}
        </div>
      </div>
      <h2 class="reader-title">${esc(ch.title)}</h2>
      <div class="scene-stage" data-stage style="--sys:${color}">
        <div class="stage-cast">${stage}</div>
        <div class="stage-side">
          <button class="btn btn-ghost btn-sm" type="button" data-action="play-scene">${ICONS.play} Play scene</button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="stop-scene" hidden>Stop</button>
        </div>
      </div>
      <div class="script" data-script>
        ${ch.lines.map((_, i) => lineHtml(ch, i)).join('')}
      </div>
      <blockquote class="vela-quote" style="--sys:${color}">
        <div class="vela-head">
          <span class="vela-name"><i></i>VELA'S LAST LINE</span>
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

    const scriptEl = readerEl.querySelector('[data-script]') as HTMLElement
    const actors = Array.from(readerEl.querySelectorAll<HTMLButtonElement>('[data-actor]'))
    const setActive = (who: StorySpeaker | null) => {
      for (const a of actors) a.classList.toggle('active', a.dataset.actor === who)
      readerEl.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => {
        el.classList.toggle('dim', who !== null && el.dataset.who !== who && who !== 'narrator' && el.dataset.line !== String(activeLine))
      })
    }
    let activeLine = -1
    const highlightLine = (index: number) => {
      activeLine = index
      scriptEl.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => {
        const on = Number(el.dataset.line) === index
        el.classList.toggle('current', on)
        el.classList.remove('dim')
      })
      const line = ch.lines[index]
      if (line) setActive(line.who === 'narrator' ? null : line.who)
    }

    actors.forEach((a) => {
      a.addEventListener('click', () => {
        stopPlay()
        const who = a.dataset.actor as CastId
        scriptEl.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => el.classList.remove('current'))
        setActive(who)
      })
    })
    scriptEl.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => {
      el.addEventListener('click', () => {
        stopPlay()
        const i = Number(el.dataset.line)
        highlightLine(i)
        const line = ch.lines[i]
        if (line && line.who === 'vela' && canSpeak()) {
          if (voice.speak(line.text)) app.showCaption(`“${line.text}”`, 9000)
        }
      })
    })

    const playBtn = readerEl.querySelector<HTMLButtonElement>('[data-action="play-scene"]')
    const stopBtn = readerEl.querySelector<HTMLButtonElement>('[data-action="stop-scene"]')
    const setPlayingUi = (on: boolean) => {
      playing = on
      if (playBtn) playBtn.hidden = on
      if (stopBtn) stopBtn.hidden = !on
      if (stopBtn) stopBtn.textContent = on ? 'Stop scene' : 'Stop'
    }
    const step = (index: number, token: number) => {
      if (token !== playToken) return
      if (index >= ch.lines.length) {
        stopPlay()
        setPlayingUi(false)
        return
      }
      highlightLine(index)
      const line = ch.lines[index]
      const el = scriptEl.querySelector<HTMLElement>(`[data-line="${index}"]`)
      el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      if (line.who === 'vela' && canSpeak()) {
        voice.stop()
        if (voice.speak(line.text)) app.showCaption(`“${line.text}”`, 6000)
      }
      const pause = Math.min(5200, 1500 + line.text.length * 38)
      playTimer = window.setTimeout(() => step(index + 1, token), pause)
    }
    playBtn?.addEventListener('click', () => {
      if (playing) return
      stopPlay()
      const token = playToken
      setPlayingUi(true)
      step(0, token)
    })
    stopBtn?.addEventListener('click', () => {
      stopPlay()
      setPlayingUi(false)
      app.station?.setVelaSpeaking(false)
    })

    readerEl.querySelector<HTMLButtonElement>('[data-action="speak"]')?.addEventListener('click', () => speakVela(ch.vela))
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

    if (autoSpeak && canSpeak()) speakVela(ch.vela)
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
    stopPlay()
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
      stopPlay()
      unsubscribe()
      app.hideCaption()
    },
    onStationReady: (s) => s.setView('overview'),
  }
}
