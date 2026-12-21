import { sfx, voice } from './audio/sound'
import { SYSTEMS, SYSTEM_BY_ID, type SystemId } from './data/systems'
import type { KeyResult, TypingEngine } from './engine/typingEngine'
import { Store, type GraphicsSetting, type StorageLike } from './state/store'
import type { StationScene, StationView } from './three/station'
import { ICONS, esc } from './ui/dom'
import { homeScreen } from './ui/screens/home'
import { courseScreen } from './ui/screens/course'
import { lessonScreen } from './ui/screens/lesson'

export interface ScreenContext {
  app: App
  root: HTMLElement
  params: string[]
}

export interface ScreenInstance {
  dispose?: () => void
  /** Called when the 3D station finishes loading (or right away if it is ready). */
  onStationReady?: (station: StationScene) => void
}

export type ScreenFactory = (ctx: ScreenContext) => ScreenInstance

interface ActiveModal {
  el: HTMLElement
  close: () => void
  dismissable: boolean
}

const ROUTE_TITLES: Record<string, string> = {
  home: 'Station',
  course: 'Course',
  lesson: 'Lesson',
  test: 'Typing Test',
  games: 'Games',
  game: 'Game',
  story: 'Story',
  progress: 'Progress',
  settings: 'Settings',
}

function safeStorage(): StorageLike | null {
  try {
    const probe = '__kestrel_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

function parseHash(): { name: string; params: string[] } {
  const raw = location.hash.replace(/^#\/?/, '')
  const parts = raw.split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p)
    } catch {
      return p
    }
  })
  return { name: parts[0] ?? '', params: parts.slice(1) }
}

function placeholderScreen(title: string, note: string): ScreenFactory {
  return ({ root, app }) => {
    app.setStationView('overview')
    root.innerHTML = `
      <section class="page">
        <div class="page-head">
          <p class="eyebrow">KESTREL STATION</p>
          <h1>${esc(title)}</h1>
          <p class="lead">${esc(note)}</p>
        </div>
        <div class="glass pad">
          <p class="muted">This room is still sealed. It opens in the next build step.</p>
          <a class="btn btn-ghost" href="#/">Back to the station</a>
        </div>
      </section>`
    return {}
  }
}

export class App {
  readonly store: Store
  readonly canvas: HTMLCanvasElement
  private readonly screenEl: HTMLElement
  private readonly modalRoot: HTMLElement
  private readonly toastEl: HTMLElement
  private readonly captionEl: HTMLElement
  private readonly captionText: HTMLElement
  private readonly gfxLabel: HTMLElement
  private readonly navLinks: NodeListOf<HTMLAnchorElement>

  station: StationScene | null = null
  stationState: 'off' | 'loading' | 'ready' | 'failed' = 'off'
  private runtime2d = false
  private active: ScreenInstance | null = null
  private routeToken = 0
  private modal: ActiveModal | null = null
  private toastTimer: number | undefined
  private captionTimer: number | undefined
  private currentView: StationView = 'home'
  private currentRoute = 'home'
  private stationHooks: { onReady?: (s: StationScene) => void } | null = null
  private readonly routes: Record<string, ScreenFactory>

  constructor(root: HTMLElement) {
    this.store = new Store(safeStorage())
    root.innerHTML = `
      <div class="stage" id="stage">
        <canvas id="gl-canvas" aria-hidden="true"></canvas>
        <div class="bg-2d" aria-hidden="true">
          <div class="bg-2d-stars"></div>
          <div class="bg-2d-planet"></div>
          <div class="bg-2d-floor"></div>
          <div class="bg-2d-console"></div>
        </div>
        <div class="stage-vignette" aria-hidden="true"></div>
      </div>
      <div class="ui" id="ui">
        <header class="topbar">
          <a class="brand" href="#/" aria-label="Kestrel Station home">
            <span class="brand-mark" aria-hidden="true"></span>
            <span class="brand-text">KESTREL <em>STATION</em></span>
          </a>
          <nav class="nav" aria-label="Main">
            <a class="nav-link" data-route="home" href="#/">Station</a>
            <a class="nav-link" data-route="course" href="#/course">Course</a>
            <a class="nav-link" data-route="test" href="#/test">Test</a>
            <a class="nav-link" data-route="games" href="#/games">Games</a>
            <a class="nav-link" data-route="story" href="#/story">Story</a>
            <a class="nav-link" data-route="progress" href="#/progress">Progress</a>
          </nav>
          <div class="top-right">
            <a class="gfx-badge" id="gfx-badge" href="#/settings" title="Graphics setting"><span class="dot"></span><span id="gfx-label">HIGH</span></a>
            <a class="icon-btn" href="#/settings" aria-label="Settings" title="Settings">${ICONS.gear}</a>
          </div>
        </header>
        <main id="screen" class="screen" tabindex="-1"></main>
        <div id="caption" class="caption" role="status" aria-live="polite" hidden><span class="caption-name">VELA</span><span id="caption-text"></span></div>
        <div id="toast" class="toast" role="status" aria-live="polite"></div>
        <div id="modal-root"></div>
      </div>`

    this.canvas = root.querySelector('#gl-canvas') as HTMLCanvasElement
    this.screenEl = root.querySelector('#screen') as HTMLElement
    this.modalRoot = root.querySelector('#modal-root') as HTMLElement
    this.toastEl = root.querySelector('#toast') as HTMLElement
    this.captionEl = root.querySelector('#caption') as HTMLElement
    this.captionText = root.querySelector('#caption-text') as HTMLElement
    this.gfxLabel = root.querySelector('#gfx-label') as HTMLElement
    this.navLinks = root.querySelectorAll<HTMLAnchorElement>('.nav-link')

    this.routes = {
      '': homeScreen,
      course: courseScreen,
      lesson: lessonScreen,
      test: placeholderScreen('Transmission Test', 'Timed 1, 3 and 5 minute tests and custom text are built in Phase 4.'),
      games: placeholderScreen('Emergency Games', 'Hull Breach, Pulse Run and Dead Signal are built in Phase 5.'),
      story: placeholderScreen('Station Log', 'The story chapters and Vela narration are built in Phase 6.'),
      progress: placeholderScreen('Progress', 'The progress dashboard is built in Phase 4.'),
      settings: placeholderScreen('Settings', 'Graphics, motion, sound and data controls are built in Phase 7.'),
    }
  }

  start(): void {
    this.applySettings()
    const unlock = () => {
      sfx.unlock()
      sfx.startAmbient()
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    window.addEventListener('hashchange', () => void this.render())
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal) this.modal.close()
    })
    this.store.subscribe(() => this.onStoreChange())
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => this.applySettings())
    void this.render()
    if (!this.use2d()) void this.ensureStation()
  }

  // ---------------------------------------------------------------- settings

  reducedMotion(): boolean {
    const s = this.store.settings.reducedMotion
    return s === null ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : s
  }

  use2d(): boolean {
    return this.store.settings.fallback2d || this.runtime2d
  }

  private onStoreChange(): void {
    this.applySettings()
  }

  applySettings(): void {
    const s = this.store.settings
    const rm = this.reducedMotion()
    const twoD = this.use2d()
    document.body.classList.toggle('reduced-motion', rm)
    document.body.classList.toggle('large-text', s.textScale === 'large')
    document.body.classList.toggle('fallback-2d', twoD)
    document.body.classList.toggle('has-3d', !!this.station)
    this.gfxLabel.textContent = `${s.graphics.toUpperCase()}${twoD ? ' · 2D' : ''}`
    if (this.station) {
      this.station.setGraphics(s.graphics as GraphicsSetting)
      this.station.setReducedMotion(rm)
      this.station.setGuide(s.colorGuide)
      this.station.setHandsVisible(s.showHands)
      try {
        ;(this.station.viewer as unknown as { enabled: boolean }).enabled = !twoD
      } catch {
        /* ignore */
      }
    }
    sfx.setVolumes(s.volKeyboard, s.volEffects)
    voice.configure({ volume: s.volVoice, enabled: s.voiceOn })
    if (!twoD) void this.ensureStation()
  }

  async ensureStation(): Promise<void> {
    if (this.station || this.stationState === 'loading' || this.stationState === 'failed') return
    this.stationState = 'loading'
    document.body.classList.add('station-loading')
    try {
      const mod = await import('./three/station')
      const s = await mod.StationScene.create({
        canvas: this.canvas,
        graphics: this.store.settings.graphics,
        reducedMotion: this.reducedMotion(),
        guide: this.store.settings.colorGuide,
        hands: this.store.settings.showHands,
        view: this.currentView,
      })
      if (this.use2d()) {
        // The learner switched to 2D while the station was loading.
        s.dispose()
        this.stationState = 'off'
        document.body.classList.remove('station-loading')
        return
      }
      this.station = s
      this.stationState = 'ready'
      s.setSystemsOnline(this.store.onlineSystems())
      s.setView(this.currentView, true)
      document.body.classList.add('has-3d')
      document.body.classList.remove('station-loading')
      document.body.classList.add('station-ready')
      this.active?.onStationReady?.(s)
      this.stationHooks?.onReady?.(s)
    } catch (error) {
      console.warn('Kestrel Station: 3D is not available, switching to the 2D fallback.', error)
      this.stationState = 'failed'
      this.runtime2d = true
      document.body.classList.remove('station-loading')
      this.applySettings()
      this.toast('3D is not available in this browser. Using the 2D view.')
    }
  }

  setStationView(view: StationView, instant = false): void {
    this.currentView = view
    this.station?.setView(view, instant)
  }

  syncSystems(animate: SystemId[] = []): void {
    if (!this.station) return
    this.station.setSystemsOnline(this.store.onlineSystems())
    for (const id of animate) this.station.bringOnline(id)
  }

  /** Register the active typing screen so it can catch up when 3D finishes loading. */
  setStationHooks(hooks: { onReady?: (s: StationScene) => void } | null): void {
    this.stationHooks = hooks
  }

  /** Forward one typing engine result to the 3D keyboard and hands. */
  feedback(res: KeyResult, engine: TypingEngine): void {
    const s = this.station
    if (!s) return
    const next = engine.isComplete ? null : engine.target[engine.cursor]
    switch (res.kind) {
      case 'correct':
        s.onKey(res.typed ?? '', true)
        s.setExpectedChar(next)
        break
      case 'incorrect':
        s.onKey(res.typed ?? '', false)
        s.setExpectedChar(next)
        break
      case 'blocked':
        s.onBlockedKey(res.expected ?? '', res.typed ?? '')
        break
      case 'backspace':
        s.setExpectedChar(next)
        break
      default:
        break
    }
  }

  // ------------------------------------------------------------------ router

  navigate(hash: string): void {
    if (location.hash === hash) void this.render()
    else location.hash = hash
  }

  private async render(): Promise<void> {
    const token = ++this.routeToken
    const { name, params } = parseHash()
    const key = name === '' ? '' : name
    let factory = this.routes[key]
    let routeForNav = name || 'home'
    if (!factory && name === 'games' && params[0]) {
      factory = this.routes['games']
    }
    if (!factory) {
      factory = this.routes['']
      routeForNav = 'home'
    }
    this.currentRoute = routeForNav
    this.active?.dispose?.()
    this.active = null
    this.stationHooks = null
    this.closeModal()
    this.hideCaption()
    this.screenEl.innerHTML = ''
    this.screenEl.className = 'screen'
    document.body.dataset.route = routeForNav
    for (const link of this.navLinks) {
      const isActive = link.dataset.route === routeForNav || (routeForNav === 'lesson' && link.dataset.route === 'course')
      link.classList.toggle('active', isActive)
      if (isActive) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    }
    document.title = `${ROUTE_TITLES[routeForNav] ?? 'Kestrel Station'} — Kestrel Station`
    window.scrollTo(0, 0)
    let instance: ScreenInstance = {}
    try {
      instance = factory({ app: this, root: this.screenEl, params })
    } catch (error) {
      console.error(error)
      this.screenEl.innerHTML = `<div class="glass pad"><h2>Something went wrong.</h2><p class="muted">Return to the station and try again.</p><a class="btn btn-primary" href="#/">Back to station</a></div>`
    }
    if (token !== this.routeToken) {
      instance.dispose?.()
      return
    }
    this.active = instance
    if (this.station) instance.onStationReady?.(this.station)
  }

  // ------------------------------------------------------------------ modals

  openModal(html: string, options: { className?: string; dismissable?: boolean; onClose?: () => void } = {}): ActiveModal {
    this.closeModal()
    const dismissable = options.dismissable !== false
    const backdrop = document.createElement('div')
    backdrop.className = 'modal-backdrop'
    backdrop.innerHTML = html
    this.modalRoot.appendChild(backdrop)
    const modalEl = backdrop.firstElementChild as HTMLElement
    const close = () => {
      if (this.modal?.el !== modalEl) return
      this.modal = null
      backdrop.remove()
      options.onClose?.()
    }
    backdrop.addEventListener('click', (e) => {
      if (dismissable && e.target === backdrop) close()
      if ((e.target as HTMLElement).closest('[data-close]')) close()
    })
    this.modal = { el: modalEl, close, dismissable }
    const focusTarget = modalEl.querySelector<HTMLElement>('[data-autofocus], button, a')
    window.setTimeout(() => focusTarget?.focus({ preventScroll: true }), 30)
    return this.modal
  }

  closeModal(): void {
    if (!this.modal) return
    const m = this.modal
    this.modal = null
    m.el.parentElement?.remove()
  }

  /** Cinematic moment when a whole system comes back online. */
  showSystemOnline(systemId: SystemId, onContinue?: () => void): void {
    const sys = SYSTEM_BY_ID[systemId]
    const module = this.store.state.lessons
    void module
    sfx.play('online')
    this.station?.bringOnline(systemId)
    this.station?.setView('overview')
    this.station?.celebrate()
    const line = sys.onlineLine
    this.showCaption(line, 6500)
    if (this.store.settings.narrationOn && this.store.settings.voiceOn) voice.speak(line)
    const modal = this.openModal(
      `<div class="modal system-online" role="dialog" aria-modal="true" aria-label="${esc(sys.name)} online" style="--sys:${sys.color}">
        <div class="online-ring" aria-hidden="true"><span></span></div>
        <div class="eyebrow">SYSTEM RESTORED · ${SYSTEMS.findIndex((s) => s.id === systemId) + 1} OF ${SYSTEMS.length}</div>
        <h2>${esc(sys.name)} is online</h2>
        <p class="online-line">${esc(line)}</p>
        <p class="muted">${esc(sys.blurb)}</p>
        <div class="modal-actions">
          <button class="btn btn-primary" data-close data-autofocus>Continue ${ICONS.arrow}</button>
        </div>
      </div>`,
      {
        className: 'system-online-backdrop',
        dismissable: false,
        onClose: () => {
          voice.stop()
          this.hideCaption()
          onContinue?.()
        },
      },
    )
    void modal
  }

  // ------------------------------------------------------------ notifications

  toast(message: string, ms = 2800): void {
    this.toastEl.textContent = message
    this.toastEl.classList.add('show')
    window.clearTimeout(this.toastTimer)
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), ms)
  }

  showCaption(text: string, ms = 5000): void {
    this.captionText.textContent = text
    this.captionEl.hidden = false
    this.captionEl.classList.add('show')
    window.clearTimeout(this.captionTimer)
    this.captionTimer = window.setTimeout(() => this.hideCaption(), ms)
  }

  hideCaption(): void {
    this.captionEl.classList.remove('show')
    this.captionEl.hidden = true
  }

  get currentRouteName(): string {
    return this.currentRoute
  }

  get modalOpen(): boolean {
    return this.modal !== null
  }
}
