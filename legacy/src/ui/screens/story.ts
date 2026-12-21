import type { ScreenContext, ScreenInstance } from '../../app'
import { sfx, voice } from '../../audio/sound'
import { SIGNAL_CAST, SIGNAL_CAST_LIST, signalPortraitSvg, type SignalCastId } from '../../data/lastSignalCast'
import { STORY, STORY_COUNT, type StoryChapter } from '../../data/story'
import { ALL_LESSONS } from '../../data/course'
import { drawStoryArtwork } from '../../data/storyArtwork'
import { TypingView } from '../typingView'
import { esc } from '../dom'

const MAP_POINTS = [
  [15, 65], [27, 38], [39, 68], [52, 43], [65, 65], [78, 35], [90, 62],
]

export function storyScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root, params } = ctx
  const store = app.store
  const page = params[0] ?? ''
  const chapter = STORY.find((item) => item.id === page)
  let activeTyping: TypingView | null = null
  let storyCanvas: HTMLCanvasElement | null = null
  let animationTimer: number | null = null
  let motionPreference: MediaQueryList | null = null
  let motionChange: (() => void) | null = null
  let playTimer: number | null = null
  let currentLine = 0

  const isUnlocked = (item: StoryChapter): boolean =>
    item.unlockAfter === null || store.moduleProgress(item.unlockAfter).complete

  const readCount = () => STORY.filter((item) => store.chapterRead(item.id)).length
  const missionCount = () => STORY.filter((item) => store.chapterMissionComplete(item.id)).length

  const disposeTyping = () => {
    if (!activeTyping) return
    window.removeEventListener('keydown', onMissionKey)
    activeTyping = null
  }

  const stopScene = () => {
    if (playTimer !== null) window.clearTimeout(playTimer)
    playTimer = null
    voice.stop()
    app.hideCaption()
    app.station?.setVelaSpeaking(false)
  }

  const onMissionKey = (event: KeyboardEvent) => {
    activeTyping?.handleKey(event)
  }

  const header = (eyebrow: string, title: string, intro: string) => `
    <header class="page-head story-page-head">
      <div>
        <p class="eyebrow">${eyebrow}</p>
        <h1>${title}</h1>
        <p class="lead">${intro}</p>
      </div>
      <div class="glass story-progress" aria-label="Story progress">
        <span class="sum-label">Story progress</span>
        <strong data-story-read-count>${readCount()} / ${STORY_COUNT} scenes read</strong>
        <div class="bar thin" aria-hidden="true"><span style="width:${Math.round((readCount() / STORY_COUNT) * 100)}%"></span></div>
        <em class="muted small">${missionCount()} / ${STORY_COUNT} signal practices complete</em>
      </div>
    </header>`

  const crewStrip = (ids: SignalCastId[] = SIGNAL_CAST_LIST.map((member) => member.id)) => `
    <div class="crew-strip" aria-label="The characters">
      <span class="crew-label">THE CHARACTERS</span>
      ${ids.map((id) => {
        const member = SIGNAL_CAST[id]
        return `<span class="crew-chip" style="--c:${member.color}">${signalPortraitSvg(id, 34)}<span><b>${esc(member.name)}</b><em>${esc(member.role)}</em></span></span>`
      }).join('')}
    </div>`

  const renderIntro = () => {
    app.setStationView('overview')
    root.innerHTML = `
      <section class="page story-page last-signal">
        ${header('AN ORIGINAL INTERACTIVE STORY · 7 CHAPTERS', 'The Last Signal', 'A quiet story about a patient listener, a distant voice, and a signal that arrives one key at a time.')}
        <article class="glass signal-intro">
          <div class="signal-intro-art" aria-hidden="true">
            <div class="intro-pixel-sun"></div><div class="intro-pixel-window"></div>
            <div class="intro-pixel-desk"></div><div class="intro-pixel-lamp"></div>
            <div class="intro-pixel-figure kabir"></div><div class="intro-pixel-figure vela"></div>
            <span class="intro-signal">SIGNAL / 01</span>
          </div>
          <div class="signal-intro-copy">
            <p class="eyebrow">KABIR · MIRA · VELA</p>
            <h2>Someone is still out there.</h2>
            <p>At an old listening desk, Kabir finds a weak transmission from Mira. Each chapter follows the clues she can send: a map, a coast, a remembered diner, an office clock, and a road that brings the story home.</p>
            <p>Meet the characters, read each scene, then send a short typing signal. Practice is typing-first; an optional visual moment lets you move the friendly static off the screen.</p>
            <a class="btn primary" href="#/story/map">Open the world map <span aria-hidden="true">→</span></a>
          </div>
        </article>
        ${crewStrip()}
        <div class="story-intro-foot">
          <span>${readCount()} scenes read · ${missionCount()} signal practices complete</span>
          <a class="btn" href="#/course">Visit the typing course</a>
        </div>
      </section>`
  }

  const renderMap = () => {
    app.setStationView('overview')
    const nodes = STORY.map((item, index) => {
      const unlocked = isUnlocked(item)
      const done = store.chapterMissionComplete(item.id)
      const [x, y] = MAP_POINTS[index]
      return `<button class="story-map-node${unlocked ? '' : ' locked'}${done ? ' complete' : ''}" style="--map-x:${x}%;--map-y:${y}%" data-chapter="${esc(item.id)}" aria-label="${unlocked ? 'Open' : 'View locked'} chapter ${item.number}: ${esc(item.title)}">
        <span class="map-node-number">${String(item.number).padStart(2, '0')}</span>
        <span class="map-node-dot" aria-hidden="true">${done ? '✓' : unlocked ? '◆' : '⌑'}</span>
        <span class="map-node-label">${esc(item.title)}</span>
        <span class="map-node-tag">${unlocked ? (done ? 'SIGNAL STEADY' : item.tag.replace(/^CHAPTER \d+ · /, '')) : `LOCKED · ${esc(item.unlockAfter ?? '')}`}</span>
      </button>`
    }).join('')
    root.innerHTML = `
      <section class="page story-page last-signal">
        <nav class="story-breadcrumb"><a href="#/story">← Story intro</a><span>WORLD MAP</span></nav>
        ${header('THE LAST SIGNAL · TRANSMISSION MAP', 'Follow the signal.', 'Seven places, one message. A chapter opens when its matching typing system is restored.')}
        <div class="glass story-map" aria-label="The Last Signal chapter map">
          <svg class="story-map-route" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <path d="M145 325 C190 260 220 205 270 190 S340 330 390 340 S470 225 520 215 S590 320 650 325 S740 165 780 175 S865 285 900 310" />
          </svg>
          <div class="map-sea-label">THE QUIET CHANNEL</div>
          <div class="map-island island-west"></div><div class="map-island island-east"></div>
          ${nodes}
          <div class="map-legend"><span><i class="map-legend-dot"></i> Available</span><span><i class="map-legend-dot complete"></i> Signal practice complete</span><span><i class="map-legend-dot locked"></i> Restore the previous system</span></div>
        </div>
        <div class="story-map-list">${STORY.map((item) => `<a class="glass story-map-row${isUnlocked(item) ? '' : ' locked'}" href="#/story/${item.id}">
          <span class="story-map-row-no">${String(item.number).padStart(2, '0')}</span><span><b>${esc(item.title)}</b><em>${esc(item.excerpt)}</em></span>
          <span class="story-map-state">${store.chapterMissionComplete(item.id) ? 'SIGNAL STEADY' : isUnlocked(item) ? 'OPEN SCENE' : 'LOCKED'}</span>
        </a>`).join('')}</div>
      </section>`
    root.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach((button) => {
      button.addEventListener('click', () => { window.location.hash = `/story/${button.dataset.chapter}` })
    })
  }

  const renderChapter = (item: StoryChapter) => {
    const unlocked = isUnlocked(item)
    if (unlocked) app.setStationView('story')
    else app.setStationView('overview')
    const lesson = ALL_LESSONS.find((entry) => entry.moduleId === item.moduleId)
    const lines = item.lines.map((line, index) => {
      const speaker = line.who === 'narrator' ? null : SIGNAL_CAST[line.who]
      const label = speaker ? speaker.name : 'Narration'
      return `<button class="script-line${line.who === 'narrator' ? ' script-narration' : ''}" data-line="${index}" aria-label="${esc(label)}: ${esc(line.text)}">
        ${speaker ? signalPortraitSvg(line.who as SignalCastId, 38) : '<span class="script-narrator-mark" aria-hidden="true">✦</span>'}
        <span class="script-line-copy"><b>${esc(label)}</b><span>${esc(line.text)}</span></span>
      </button>`
    }).join('')

    root.innerHTML = `
      <section class="page story-page last-signal">
        <nav class="story-breadcrumb"><a href="#/story/map">← World map</a><span>${esc(item.tag)}</span></nav>
        ${header(`CHAPTER ${String(item.number).padStart(2, '0')} · ${esc(item.mission.skill)}`, esc(item.title), esc(item.excerpt))}
        ${crewStrip(item.cast)}
        ${unlocked ? `
          <div class="signal-chapter-layout">
            <article class="glass signal-scene-card">
              <div class="signal-scene-heading"><span class="eyebrow">SCENE DISPLAY · ${esc(item.scene.replace('-', ' ')).toUpperCase()}</span><span class="scene-live-dot"><i></i> SIGNAL ${store.chapterMissionComplete(item.id) ? 'STEADY' : 'LISTENING'}</span></div>
              <figure class="signal-art-frame">
                <canvas data-story-art width="640" height="360" aria-label="Original pixel-art scene: ${esc(item.title)}"></canvas>
                <figcaption><b>${esc(item.title)}</b><span>${esc(item.excerpt)}</span></figcaption>
              </figure>
              <div class="signal-scene-controls">
                <button class="btn" data-action="play-scene">▶ Play scene</button>
                <button class="btn" data-action="stop-scene" disabled>■ Stop</button>
                <span class="muted small">Select a dialogue line to read it</span>
              </div>
              <div class="signal-bubble" data-vela-quote>${signalPortraitSvg('vela', 42)}<blockquote>“${esc(item.vela)}”<cite>Vela</cite></blockquote></div>
            </article>
            <div class="signal-story-column">
              <article class="glass signal-mission-card">
                <p class="eyebrow">TYPING MISSION · ${esc(item.mission.skill)}</p>
                <h2>${esc(item.mission.title)}</h2>
                <p>${esc(item.mission.instruction)}</p>
                <div class="signal-mission-target">${esc(item.mission.target)}</div>
                <div class="signal-mission-actions">
                  <button class="btn primary" data-action="start-mission">${store.chapterMissionComplete(item.id) ? 'Practice again' : 'Begin signal practice'}</button>
                  ${lesson ? `<a class="btn subtle" href="#/lesson/${lesson.id}">Practice this skill in the course</a>` : ''}
                </div>
                <div class="signal-mission-runner" data-mission-runner hidden></div>
                <div class="signal-mission-result" data-mission-result aria-live="polite">
                  ${store.chapterMissionComplete(item.id) ? `<strong class="mission-success">Signal practice complete</strong><p>${esc(item.mission.reward)}</p>` : ''}
                </div>
                <div class="signal-static-bonus" data-static-bonus hidden></div>
              </article>
              <article class="glass signal-script-card">
                <div class="signal-card-heading"><div><p class="eyebrow">THE SCENE</p><h2>Listen to the log</h2></div><span class="script-count">${item.lines.length} lines</span></div>
                <div class="signal-script" data-script>${lines}</div>
                <button class="btn" data-action="mark-read">${store.chapterRead(item.id) ? 'Scene read ✓' : 'Mark scene as read'}</button>
              </article>
            </div>
          </div>
          <footer class="story-chapter-footer">
            ${item.number > 1 ? `<a class="btn" href="#/story/${STORY[item.number - 2].id}">← Previous chapter</a>` : '<span></span>'}
            <a class="btn primary" href="#/story/map">Return to world map</a>
            ${item.number < STORY_COUNT ? `<a class="btn" href="#/story/${STORY[item.number].id}">Next chapter →</a>` : '<a class="btn" href="#/course">Continue training →</a>'}
          </footer>
        ` : `
          <article class="glass signal-locked-card">
            <div class="locked-signal-icon" aria-hidden="true">⌑</div>
            <p class="eyebrow">TRANSMISSION NOT YET AVAILABLE</p>
            <h2>Restore ${esc(item.unlockAfter ?? 'the previous system')} first.</h2>
            <p>This scene becomes available after completing the matching course module with at least 95% accuracy on each lesson.</p>
            <a class="btn primary" href="#/course">Continue the course</a>
          </article>
        `}
      </section>`

    const art = root.querySelector<HTMLCanvasElement>('[data-story-art]')
    if (art) {
      storyCanvas = art
      let frame = 0
      drawStoryArtwork(art, item, frame)
      app.station?.setStoryCanvas(art)
      motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
      motionChange = () => {
        if (app.reducedMotion()) {
          if (animationTimer !== null) window.clearInterval(animationTimer)
          animationTimer = null
          return
        }
        if (animationTimer === null) {
          animationTimer = window.setInterval(() => {
            if (document.hidden) return
            drawStoryArtwork(art, item, ++frame)
            app.station?.setStoryCanvas(art)
          }, 700)
        }
      }
      motionPreference.addEventListener?.('change', motionChange)
      motionChange()
    }

    root.querySelector<HTMLButtonElement>('[data-action="mark-read"]')?.addEventListener('click', (event) => {
      store.markChapterRead(item.id)
      const button = event.currentTarget as HTMLButtonElement
      button.textContent = 'Scene read ✓'
      button.disabled = true
      const readProgress = root.querySelector<HTMLElement>('[data-story-read-count]')
      if (readProgress) readProgress.textContent = `${readCount()} / ${STORY_COUNT} scenes read`
    })

    const script = root.querySelector<HTMLElement>('[data-script]')
    const playButton = root.querySelector<HTMLButtonElement>('[data-action="play-scene"]')
    const stopButton = root.querySelector<HTMLButtonElement>('[data-action="stop-scene"]')

    const setActiveLine = (index: number, speak = false) => {
      currentLine = index
      script?.querySelectorAll('[data-line]').forEach((line) => {
        line.classList.toggle('current', Number((line as HTMLElement).dataset.line) === index)
      })
      if (!speak) return
      const line = item.lines[index]
      if (!line || line.who !== 'vela') return
      if (store.settings.voiceOn && store.settings.narrationOn && voice.isSupported() && voice.speak(line.text)) {
        app.station?.setVelaSpeaking(true)
        app.showCaption(`“${line.text}”`, 7000)
      }
    }

    script?.querySelectorAll<HTMLButtonElement>('[data-line]').forEach((line) => {
      line.addEventListener('click', () => setActiveLine(Number(line.dataset.line), true))
    })
    playButton?.addEventListener('click', () => {
      stopScene()
      stopButton && (stopButton.disabled = false)
      if (playButton) playButton.disabled = true
      const nextLine = () => {
        setActiveLine(currentLine, true)
        currentLine++
        if (currentLine < item.lines.length) playTimer = window.setTimeout(nextLine, 2300)
        else {
          playTimer = window.setTimeout(() => {
            stopScene()
            if (playButton) playButton.disabled = false
            if (stopButton) stopButton.disabled = true
          }, 2300)
        }
      }
      currentLine = 0
      nextLine()
    })
    stopButton?.addEventListener('click', () => {
      stopScene()
      if (playButton) playButton.disabled = false
      if (stopButton) stopButton.disabled = true
    })

    const runner = root.querySelector<HTMLElement>('[data-mission-runner]')
    const result = root.querySelector<HTMLElement>('[data-mission-result]')
    const bonus = root.querySelector<HTMLElement>('[data-static-bonus]')
    root.querySelector<HTMLButtonElement>('[data-action="start-mission"]')?.addEventListener('click', () => {
      if (!runner || !result) return
      disposeTyping()
      result.innerHTML = ''
      if (bonus) {
        bonus.hidden = true
        bonus.innerHTML = ''
      }
      runner.hidden = false
      runner.innerHTML = '<div class="mission-live-stats"><span>Accuracy <b data-accuracy>100%</b></span><span>WPM <b data-wpm>0</b></span><span>Progress <b data-progress>0%</b></span></div><div data-typing-mount></div><p class="muted small">No timer. Take a comfortable pace; the 95% accuracy goal matters more than speed.</p><button class="btn subtle" data-action="cancel-mission">Close practice</button>'
      const mount = runner.querySelector<HTMLElement>('[data-typing-mount]')
      const accuracy = runner.querySelector<HTMLElement>('[data-accuracy]')
      const wpm = runner.querySelector<HTMLElement>('[data-wpm]')
      const progress = runner.querySelector<HTMLElement>('[data-progress]')
      const startAt = performance.now()
      const typing = new TypingView({
        target: item.mission.target,
        mode: 'strict',
        maxLines: 2,
        onResult: (keyResult, engine) => {
          app.feedback(keyResult, engine)
          if (keyResult.kind === 'correct') sfx.play('key')
          else if (keyResult.kind === 'blocked' || keyResult.kind === 'incorrect') sfx.play('error')
          const snapshot = engine.snapshot()
          if (accuracy) accuracy.textContent = `${Math.round(snapshot.accuracy)}%`
          if (wpm) wpm.textContent = String(Math.round(snapshot.wpm))
          if (progress) progress.textContent = `${Math.round(snapshot.progress)}%`
        },
        onComplete: (snapshot, engine) => {
          const passed = snapshot.accuracy >= 95
          store.recordStoryMissionAttempt(item.id, passed, engine.keyStats, performance.now() - startAt)
          runner.hidden = true
          disposeTyping()
          if (passed) {
            sfx.play('success')
            result.innerHTML = `<strong class="mission-success">Signal practice complete · ${Math.round(snapshot.accuracy)}% accuracy</strong><p>${esc(item.mission.reward)}</p>`
            if (bonus) {
              bonus.hidden = false
              bonus.innerHTML = `<div class="static-creature" draggable="true" tabindex="0" role="button" aria-label="Optional: move the friendly signal static">●</div><div class="static-drop-target" data-static-drop tabindex="0">Drop the friendly static here</div><p class="muted small">Optional visual moment · drag the round static, or select it and press Enter.</p>`
              const creature = bonus.querySelector<HTMLElement>('.static-creature')
              const target = bonus.querySelector<HTMLElement>('[data-static-drop]')
              const clearStatic = () => {
                if (!creature || !target) return
                creature.classList.add('cleared')
                target.classList.add('cleared')
                target.textContent = 'Static drifted away · signal still friendly'
                target.setAttribute('aria-label', 'Static cleared; optional moment complete')
              }
              creature?.addEventListener('dragstart', (event) => event.dataTransfer?.setData('text/plain', 'static'))
              target?.addEventListener('dragover', (event) => event.preventDefault())
              target?.addEventListener('drop', (event) => {
                event.preventDefault()
                if (event.dataTransfer?.getData('text/plain') === 'static') clearStatic()
              })
              creature?.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  clearStatic()
                }
              })
              target?.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  clearStatic()
                }
              })
            }
            root.querySelector<HTMLButtonElement>('[data-action="start-mission"]')?.replaceChildren(document.createTextNode('Practice again'))
          } else {
            sfx.play('error')
            result.innerHTML = `<strong class="mission-retry">Practice finished · ${Math.round(snapshot.accuracy)}% accuracy</strong><p>${esc(item.mission.retry)} The next chapter still needs 95% accuracy.</p>`
          }
        },
      })
      typing.el.tabIndex = 0
      activeTyping = typing
      mount?.appendChild(typing.el)
      window.addEventListener('keydown', onMissionKey)
      runner.querySelector<HTMLButtonElement>('[data-action="cancel-mission"]')?.addEventListener('click', () => {
        disposeTyping()
        runner.hidden = true
      })
      typing.el.focus()
    })
  }

  if (!page) renderIntro()
  else if (page === 'map') renderMap()
  else if (chapter) renderChapter(chapter)
  else {
    app.setStationView('overview')
    root.innerHTML = `<section class="page story-page"><div class="glass signal-locked-card"><p class="eyebrow">SCENE NOT FOUND</p><h1>This signal is unavailable.</h1><a class="btn primary" href="#/story/map">Return to the world map</a></div></section>`
  }

  return {
    onStationReady: (station) => {
      if (storyCanvas) station.setStoryCanvas(storyCanvas)
    },
    dispose: () => {
      disposeTyping()
      stopScene()
      if (animationTimer !== null) window.clearInterval(animationTimer)
      if (motionPreference && motionChange) motionPreference.removeEventListener?.('change', motionChange)
      storyCanvas = null
      app.station?.setStoryCanvas(null)
      app.setStationView('overview')
    },
  }
}
