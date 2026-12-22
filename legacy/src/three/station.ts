import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera2,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  SphereGeometry,
  ThreeViewer,
  TorusGeometry,
  Vector3,
  CanvasTexture,
  SRGBColorSpace,
  GBufferPlugin,
  SSAOPlugin,
} from 'threepipe'
import { BloomPlugin, SSReflectionPlugin, TemporalAAPlugin } from '@threepipe/webgi-plugins'
import { fingerForChar, keyIdForChar } from '../engine/keyboard'
import { SYSTEM_BY_ID, SYSTEMS, type SystemId } from '../data/systems'
import { Hands3D } from '../../../signal/hands'
import { Keyboard3D, keyLocalPosition } from './keyboard3d'
import { Vela3D } from './vela'
import { StoryDisplay3D } from './story-display'
import { getEarthTexture, getPanelTexture, makeScreenTexture, mulberry32 } from './textures'

export type StationView = 'operator' | 'overview' | 'home' | 'window' | 'story'
export type GraphicsLevel = 'high' | 'medium' | 'low'

export interface StationOptions {
  canvas: HTMLCanvasElement
  graphics?: GraphicsLevel
  reducedMotion?: boolean
  guide?: boolean
  hands?: boolean
  view?: StationView
  online?: SystemId[]
}

interface ViewPreset {
  pos: [number, number, number]
  target: [number, number, number]
  fov: number
}

const VIEWS: Record<StationView, ViewPreset> = {
  operator: { pos: [0, 1.70, 1.27], target: [0, 0.926, 0.33], fov: 56 },
  overview: { pos: [1.02, 1.94, 2.43], target: [.05, 1.15, -.2], fov: 47 },
  home: { pos: [-.6, 1.82, 3.24], target: [-.685, 1.11, 0], fov: 42 },
  window: { pos: [0.2, 1.78, 1.5], target: [0.4, 2.55, -9], fov: 56 },
  story: { pos: [0, 1.39, 3.26], target: [0, 1.12, .1], fov: 34 },
}

const KEYBOARD_POS = { x: 0, y: 0.652, z: 0.44 }
const WINDOW = { x0: -2.9, x1: 2.9, y0: 1.15, y1: 3.55, z: -4.8 }

interface SystemState {
  id: SystemId
  def: (typeof SYSTEMS)[number]
  color: Color
  mats: { mat: MeshStandardMaterial; base: number }[]
  lights: { light: PointLight; base: number }[]
  level: number
  target: number
  flash: number
  animate?: (state: SystemState, time: number, level: number) => void
}

/**
 * The 3D station: Threepipe viewer, room, Earth, systems, keyboard and hands.
 * The HTML typing layer calls into this class. Nothing here blocks a key press:
 * render work runs in the viewer's own frame loop.
 */
export class StationScene {
  readonly viewer: ThreeViewer
  readonly keyboard = new Keyboard3D()
  readonly hands = new Hands3D()
  readonly vela = new Vela3D()
  readonly storyDisplay = new StoryDisplay3D()

  private camera!: PerspectiveCamera2
  private readonly systems = new Map<SystemId, SystemState>()
  private readonly camPos = new Vector3()
  private readonly camTarget = new Vector3()
  private camFov = 52
  private currentView: StationView = 'operator'
  private graphics: GraphicsLevel = 'high'
  private reducedMotion = false
  private time = 0
  private shake = 0
  private damageFlash = 0
  private transmitFlash = 0
  private frameEvents: number | null = null
  private leanX=0
  private leanY=0
  lean(x:number,y:number){
    this.leanX=x
    this.leanY=y
  }
  private debugCam: { pos: Vector3; target: Vector3; fov: number } | null = null
  private velaEnergy = 0.6

  // References animated in update()
  private earth: Mesh | null = null
  private earthAtmo: Mesh | null = null
  private starGroup: Group | null = null
  private hemiLight: HemisphereLight | null = null
  private ceilingLights: MeshBasicMaterial[] = []
  private deskRim: MeshBasicMaterial | null = null
  private commsDish: Group | null = null
  private navRings: Mesh[] = []
  private shieldNodes: Mesh[] = []
  private engineFlame: Mesh | null = null
  private reactorCore: MeshStandardMaterial | null = null

  private constructor(canvas: HTMLCanvasElement) {
    this.viewer = new ThreeViewer({
      canvas,
      msaa: true,
      renderScale: 1,
      maxRenderScale: 1.5,
      tonemap: true,
      rgbm: false,
      backgroundColor: '#040812',
      zPrepass: false,
    })
  }

  static async create(options: StationOptions): Promise<StationScene> {
    const station = new StationScene(options.canvas)
    station.reducedMotion = options.reducedMotion ?? false
    station.graphics = options.graphics ?? 'high'
    await station.init(options)
    return station
  }

  private async init(options: StationOptions): Promise<void> {
    await this.viewer.addPlugins([GBufferPlugin, BloomPlugin, SSReflectionPlugin, SSAOPlugin, TemporalAAPlugin])
    this.configurePlugins()

    // Camera: fully driven by code, no orbit controls.
    const cam = (this.viewer.scene as unknown as { mainCamera: PerspectiveCamera2 }).mainCamera
    this.camera = cam
    try {
      ;(cam as unknown as { controlsMode: string }).controlsMode = ''
    } catch {
      /* ignore */
    }
    cam.autoLookAtTarget = true
    cam.autoNearFar = false
    cam.near = 0.05
    cam.far = 260

    this.buildLights()
    this.buildRoom()
    this.buildSpace()
    this.buildConsole()
    this.buildVela()
    this.viewer.scene.addObject(this.storyDisplay.group)
    this.buildSystems()

    const online = new Set<SystemId>(options.online ?? [])
    for (const system of this.systems.values()) {
      const on = online.has(system.id)
      system.level = on ? 1 : 0
      system.target = on ? 1 : 0
    }

    this.keyboard.setGuide(options.guide ?? true)
    this.hands.setGuide(options.guide ?? true)
    this.hands.setVisible(options.hands ?? true)
    this.applyGraphics(this.graphics)
    this.setView(options.view ?? 'operator', true)

    const listener = (event: { deltaTime?: number; time?: number }) => {
      this.update((event.deltaTime ?? 16) / 1000, this.reducedMotion ? 0 : (event.time ?? 0) / 1000)
    }
    this.viewer.addEventListener('preFrame' as never, listener as never)
    this.frameEvents = 1
  }

  private configurePlugins(): void {
    const bloom = this.viewer.getPlugin(BloomPlugin)
    const bp = bloom?.pass
    if (bp) {
      bp.intensity = 0.15
      bp.threshold = 1.0
      bp.bloomIterations = 4
      bp.radius = 0.55
      bp.backgroundBloom = false
    }
    const ssr = this.viewer.getPlugin(SSReflectionPlugin)
    const sp = ssr?.pass
    if (sp) {
      sp.intensity = 0.55
      sp.objectRadius = 0.035
      sp.tolerance = 0.75
    }
    const ssao = this.viewer.getPlugin(SSAOPlugin)
    const ap = ssao?.pass
    if (ap) {
      ap.intensity = 0.55
      ap.numSamples = 8
    }
    const taa = this.viewer.getPlugin(TemporalAAPlugin)
    const tp = taa?.pass
    if (tp) {
      tp.feedBack.set(0.88, 0.97)
    }
  }

  // ------------------------------------------------------------------ lights

  private buildLights(): void {
    const hemi = new HemisphereLight('#a9c4ff', '#22304a', 1.25)
    this.hemiLight = hemi
    this.viewer.scene.add(hemi)

    const key = new DirectionalLight('#fff0cd', 1.55)
    key.position.set(-4, 6.5, 5)
    this.viewer.scene.add(key)

    const fill = new DirectionalLight('#4a74d8', 0.9)
    fill.position.set(5, 3, -6)
    this.viewer.scene.add(fill)

    const front = new DirectionalLight('#8aa6ff', 0.7)
    front.position.set(0, 2.2, 6)
    this.viewer.scene.add(front)

    const warm = new PointLight('#ffb454', .65, 6, 1.6)
    warm.position.set(0, 1.05, 1.1)
    this.viewer.scene.add(warm)

    const deskLamp = new PointLight('#ffab64', .85, 4, 1.65)
    deskLamp.position.set(-1.55,1.65,.6)
    this.viewer.scene.add(deskLamp)
    const windowGlow = new PointLight('#4d8dff', 16, 13, 1.5)
    windowGlow.position.set(-1.2, 2.9, -4.0)
    this.viewer.scene.add(windowGlow)
  }

  // -------------------------------------------------------------------- room

  private buildRoom(): void {
    const room = new Group()
    room.name = 'room'

    const mkPanelMat = (repeatX: number, repeatY: number, tint: string) => {
      const tex = getPanelTexture().clone()
      tex.repeat.set(repeatX, repeatY)
      tex.needsUpdate = true
      return new MeshStandardMaterial({ map: tex, color: tint, roughness: 0.62, metalness: 0.35 })
    }

    const wallMat = mkPanelMat(2, 1.6, '#b4c3e2')
    const darkWallMat = mkPanelMat(2.2, 1.4, '#8496bb')
    const floorMat = mkPanelMat(5, 5, '#7c8fb3')

    // Floor
    const floor = new Mesh(new PlaneGeometry(13, 13), floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0, -1.6)
    room.add(floor)

    // Back wall around the window opening
    const { x0, x1, y0, y1, z } = WINDOW
    const wallT = 0.26
    const leftW = x0 - -5.6
    const rightW = 5.6 - x1
    const addWall = (w: number, h: number, px: number, py: number, mat = wallMat) => {
      const m = new Mesh(new BoxGeometry(w, h, wallT), mat)
      m.position.set(px, py, z)
      room.add(m)
    }
    addWall(leftW, 4.6, -5.6 + leftW / 2, 2.3)
    addWall(rightW, 4.6, x1 + rightW / 2, 2.3)
    addWall(x1 - x0, y0, 0, y0 / 2)
    addWall(x1 - x0, 4.6 - y1, 0, y1 + (4.6 - y1) / 2)

    // Side walls
    for (const sx of [-5.6, 5.6]) {
      const side = new Mesh(new BoxGeometry(0.26, 4.6, 7.2), darkWallMat)
      side.position.set(sx, 2.3, -1.6)
      room.add(side)
    }

    // Ceiling and ribs
    const ceilMat = new MeshStandardMaterial({ color: '#0b1424', roughness: 0.7, metalness: 0.3 })
    const ceiling = new Mesh(new PlaneGeometry(11.3, 7.2), ceilMat)
    ceiling.rotation.x = Math.PI / 2
    ceiling.position.set(0, 4.46, -1.6)
    room.add(ceiling)
    for (const rz of [-0.4, -1.7, -3.0, -4.3]) {
      const rib = new Mesh(new BoxGeometry(11.3, 0.16, 0.24), darkWallMat)
      rib.position.set(0, 4.36, rz)
      room.add(rib)
    }

    // Ceiling light strips (brighten as systems come online)
    for (const lx of [-2.1, 2.1]) {
      const stripMat = new MeshBasicMaterial({ color: '#3a4d70' })
      const strip = new Mesh(new BoxGeometry(0.1, 0.035, 2.6), stripMat)
      strip.position.set(lx, 4.4, -2.4)
      room.add(strip)
      this.ceilingLights.push(stripMat)
      const housing = new Mesh(new BoxGeometry(0.2, 0.05, 2.8), new MeshStandardMaterial({ color: '#1c2a44', roughness: 0.5, metalness: 0.5 }))
      housing.position.set(lx, 4.43, -2.4)
      room.add(housing)
    }

    // Window frame and mullions
    const frameMat = new MeshStandardMaterial({ color: '#31456b', roughness: 0.32, metalness: 0.8, emissive: '#0f1c34', emissiveIntensity: 0.5 })
    const fz = z + 0.12
    const frameBar = (w: number, h: number, px: number, py: number) => {
      const bar = new Mesh(new BoxGeometry(w, h, 0.14), frameMat)
      bar.position.set(px, py, fz)
      room.add(bar)
    }
    frameBar(x1 - x0 + 0.2, 0.11, 0, y1 + 0.02)
    frameBar(x1 - x0 + 0.2, 0.11, 0, y0 - 0.02)
    frameBar(0.11, y1 - y0 + 0.16, x0 - 0.02, (y0 + y1) / 2)
    frameBar(0.11, y1 - y0 + 0.16, x1 + 0.02, (y0 + y1) / 2)
    // Cross mullions
    frameBar(0.055, y1 - y0, 0, (y0 + y1) / 2)
    frameBar(x1 - x0, 0.045, 0, 2.62)

    // Glass
    const glass = new Mesh(
      new PlaneGeometry(x1 - x0, y1 - y0),
      new MeshBasicMaterial({ color: '#7fb4ff', transparent: true, opacity: 0.045, depthWrite: false, side: DoubleSide }),
    )
    glass.position.set(0, (y0 + y1) / 2, z + 0.17)
    room.add(glass)

    // Desk
    const deskMat = new MeshStandardMaterial({ color: '#22355a', roughness: 0.4, metalness: 0.5 })
    const deskFrontMat = new MeshStandardMaterial({ color: '#172744', roughness: 0.5, metalness: 0.4 })
    const deskTop = new Mesh(new BoxGeometry(4.9, 0.1, 1.36), deskMat)
    deskTop.position.set(0, 0.57, 0.36)
    room.add(deskTop)
    const deskEdge = new Mesh(new BoxGeometry(4.9, 0.022, 0.03), new MeshStandardMaterial({ color: '#34496f', roughness: 0.3, metalness: 0.8 }))
    deskEdge.position.set(0, 0.612, -0.32)
    room.add(deskEdge)
    const deskFront = new Mesh(new BoxGeometry(4.9, 0.52, 0.06), deskFrontMat)
    deskFront.position.set(0, 0.3, 1.0)
    room.add(deskFront)
    for (const lx of [-2.38, 2.38]) {
      const leg = new Mesh(new BoxGeometry(0.1, 0.6, 1.26), deskFrontMat)
      leg.position.set(lx, 0.3, 0.36)
      room.add(leg)
    }
    const rim = new Mesh(new BoxGeometry(4.78, 0.014, 0.014), new MeshBasicMaterial({ color: '#ffb454' }))
    rim.position.set(0, 0.562, 1.036)
    room.add(rim)
    this.deskRim = rim.material as MeshBasicMaterial

    // Console mat under the keyboard
    const mat = new Mesh(new BoxGeometry(1.62, 0.01, 0.64), new MeshStandardMaterial({ color: '#091120', roughness: 0.7, metalness: 0.2 }))
    mat.position.set(KEYBOARD_POS.x, 0.622, KEYBOARD_POS.z + 0.02)
    room.add(mat)

    // Side monitors on the desk
    const addMonitor = (x: number, kind: 'telemetry' | 'status', accent: string, rotY: number) => {
      const mon = new Group()
      const tex = makeScreenTexture(kind, accent)
      const bezel = new Mesh(new BoxGeometry(0.92, 0.58, 0.035), new MeshStandardMaterial({ color: '#0c1424', roughness: 0.4, metalness: 0.6 }))
      mon.add(bezel)
      const screen = new Mesh(new PlaneGeometry(0.84, 0.5), new MeshBasicMaterial({ map: tex, toneMapped: false }))
      screen.position.z = 0.019
      mon.add(screen)
      const stand = new Mesh(new BoxGeometry(0.08, 0.22, 0.06), new MeshStandardMaterial({ color: '#18263f', roughness: 0.4, metalness: 0.6 }))
      stand.position.set(0, -0.38, -0.02)
      mon.add(stand)
      mon.position.set(x, 0.89, 0.02)
      mon.rotation.x = -0.36
      mon.rotation.y = rotY
      mon.scale.setScalar(0.78)
      room.add(mon)
    }
    addMonitor(-1.72, 'telemetry', '#5ce1e6', 0.46)
    addMonitor(1.72, 'status', '#ffb454', -0.46)

    this.viewer.scene.addObject(room)
  }

  // ------------------------------------------------------------------- space

  private buildSpace(): void {
    const space = new Group()
    space.name = 'space'

    // Earth seen through the window
    const earthTex = getEarthTexture()
    const earthMat = new MeshStandardMaterial({
      map: earthTex,
      roughness: 0.92,
      metalness: 0,
      emissive: new Color('#5c93d8'),
      emissiveMap: earthTex,
      emissiveIntensity: 0.42,
    })
    const earth = new Mesh(new SphereGeometry(4.4, 48, 32), earthMat)
    earth.position.set(-10.8, 2.9, -27)
    earth.rotation.set(0.18, 1.1, 0.32)
    this.earth = earth
    space.add(earth)

    const atmo = new Mesh(
      new SphereGeometry(4.49, 40, 24),
      new MeshBasicMaterial({ color: '#4ea6ff', transparent: true, opacity: 0.16, side: BackSide, blending: AdditiveBlending, depthWrite: false }),
    )
    atmo.position.copy(earth.position)
    this.earthAtmo = atmo
    space.add(atmo)

    // Star field
    const starGroup = new Group()
    const rand = mulberry32(4242)
    const count = 1500
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // Points on a large shell, mostly in the window direction.
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      const radius = 48 + rand() * 60
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.cos(phi)
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 20
    }
    const starGeo = new BufferGeometry()
    starGeo.setAttribute('position', new BufferAttribute(positions, 3))
    const starMat = new PointsMaterial({ color: '#d6e4ff', size: 0.42, sizeAttenuation: true, transparent: true, opacity: 0.92, depthWrite: false })
    const stars = new Points(starGeo, starMat)
    starGroup.add(stars)
    this.starGroup = starGroup
    space.add(starGroup)

    // Distant sun glint
    const sun = new Mesh(new SphereGeometry(0.9, 16, 12), new MeshBasicMaterial({ color: '#fff1cf' }))
    sun.position.set(16, 13, -62)
    space.add(sun)

    this.viewer.scene.addObject(space)
  }

  // ----------------------------------------------------------------- console

  private buildVela(): void {
    this.vela.group.position.set(KEYBOARD_POS.x - 0.79, 0.622, 0.19)
    this.vela.group.rotation.y = 0.54
    this.vela.group.scale.setScalar(1.2)
    this.viewer.scene.addObject(this.vela.group)

    // Wall sign above the window: KESTREL-9
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, 1024, 160)
      ctx.font = '700 104px "Space Grotesk", "Segoe UI", Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#ffb454'
      ctx.fillText('KESTREL-9', 512, 78)
      ctx.fillStyle = 'rgba(160, 200, 255, 0.55)'
      ctx.font = '600 22px "JetBrains Mono", Consolas, monospace'
      ctx.fillText('O R B I T A L   R E L A Y   S T A T I O N', 512, 144)
    }
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.needsUpdate = true
    const sign = new Mesh(
      new PlaneGeometry(3.4, 0.53),
      new MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }),
    )
    sign.position.set(0, 4.0, WINDOW.z + 0.16)
    this.viewer.scene.addObject(sign)

    // Warm desk props: a mug with a glowing band, and floor guide lights.
    const mug = new Mesh(new CylinderGeometry(0.062, 0.052, 0.1, 20), new MeshStandardMaterial({ color: '#e9eef8', roughness: 0.45, metalness: 0.1 }))
    mug.position.set(1.18, 0.672, 0.34)
    this.viewer.scene.addObject(mug)
    const band = new Mesh(new TorusGeometry(0.058, 0.008, 8, 24), new MeshBasicMaterial({ color: '#ffb454' }))
    band.rotation.x = Math.PI / 2
    band.position.set(1.18, 0.665, 0.34)
    this.viewer.scene.addObject(band)
    const handle = new Mesh(new TorusGeometry(0.032, 0.008, 8, 20, Math.PI), new MeshStandardMaterial({ color: '#e9eef8', roughness: 0.45 }))
    handle.position.set(1.245, 0.672, 0.34)
    handle.rotation.z = -Math.PI / 2
    this.viewer.scene.addObject(handle)

    const guideMat = new MeshBasicMaterial({ color: '#3d6aa8' })
    for (let i = 0; i < 9; i++) {
      const light = new Mesh(new BoxGeometry(0.16, 0.012, 0.05), guideMat)
      light.position.set(-3.2 + i * 0.8, 0.012, 1.62)
      this.viewer.scene.addObject(light)
    }
  }

  private buildConsole(): void {
    const consoleGroup = new Group()
    consoleGroup.name = 'console'
    consoleGroup.position.set(KEYBOARD_POS.x, KEYBOARD_POS.y, KEYBOARD_POS.z)
    consoleGroup.rotation.x = 0.11
    consoleGroup.add(this.keyboard.group)
    consoleGroup.add(this.hands.group)
    this.viewer.scene.addObject(consoleGroup)
  }

  // ----------------------------------------------------------------- systems

  private addSystem(
    id: SystemId,
    group: Group,
    mats: { mat: MeshStandardMaterial; base: number }[],
    lights: { light: PointLight; base: number }[],
    animate?: (state: SystemState, time: number, level: number) => void,
  ): void {
    const def = SYSTEM_BY_ID[id]
    const state: SystemState = {
      id,
      def,
      color: new Color(def.color),
      mats,
      lights,
      level: 0,
      target: 0,
      flash: 0,
      animate,
    }
    this.systems.set(id, state)
    group.name = `system-${id}`
    this.viewer.scene.addObject(group)
    if (lights.length) lights.forEach((l) => this.viewer.scene.add(l.light))
  }

  private glowMat(color: string, roughness = 0.35): MeshStandardMaterial {
    return new MeshStandardMaterial({
      color: '#1a2740',
      roughness,
      metalness: 0.3,
      emissive: new Color(color),
      emissiveIntensity: 0.05,
    })
  }

  private buildSystems(): void {
    this.buildLifeSupport()
    this.buildComms()
    this.buildReactor()
    this.buildShield()
    this.buildNav()
    this.buildArchive()
    this.buildEngine()
  }

  private buildLifeSupport(): void {
    const id: SystemId = 'life'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const bodyMat = new MeshStandardMaterial({ color: '#22314e', roughness: 0.4, metalness: 0.6 })
    const ringMat = this.glowMat(color)
    mats.push({ mat: ringMat, base: 1.5 })

    const tanks: Array<[number, number, number]> = [
      [-3.05, -3.6, 0.86],
      [-2.5, -3.95, 0.72],
    ]
    for (const [tx, tz, scale] of tanks) {
      const tank = new Group()
      const body = new Mesh(new CylinderGeometry(0.26, 0.26, 1.65, 20), bodyMat)
      body.position.y = 0.95
      tank.add(body)
      const dome = new Mesh(new SphereGeometry(0.26, 20, 12), bodyMat)
      dome.position.y = 1.78
      tank.add(dome)
      const base = new Mesh(new CylinderGeometry(0.32, 0.34, 0.14, 20), bodyMat)
      base.position.y = 0.07
      tank.add(base)
      for (const ry of [0.42, 0.86, 1.3, 1.68]) {
        const ring = new Mesh(new TorusGeometry(0.275, 0.026, 8, 28), ringMat)
        ring.rotation.x = Math.PI / 2
        ring.position.y = ry
        tank.add(ring)
      }
      tank.position.set(tx, 0, tz)
      tank.scale.setScalar(scale)
      group.add(tank)
    }
    // Oxygen garden pod: small glowing leaves in a planter between the tanks
    const planter = new Mesh(new BoxGeometry(0.5, 0.26, 0.34), bodyMat)
    planter.position.set(-2.78, 0.13, -3.0)
    group.add(planter)
    for (let i = 0; i < 5; i++) {
      const leaf = new Mesh(new ConeGeometry(0.05, 0.3, 6), ringMat)
      leaf.position.set(-2.97 + i * 0.095, 0.38 + (i % 2) * 0.06, -3.0 + ((i % 3) - 1) * 0.06)
      leaf.rotation.z = (i - 2) * 0.16
      group.add(leaf)
    }

    const light = new PointLight(color, 0, 7, 1.6)
    light.position.set(-2.75, 1.5, -2.8)
    this.addSystem(id, group, mats, [{ light, base: 16 }])
  }

  private buildComms(): void {
    const id: SystemId = 'comms'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const trayMat = new MeshStandardMaterial({ color: '#9db0cf', roughness: 0.32, metalness: 0.75, emissive: new Color(color), emissiveIntensity: 0.05, side: DoubleSide })
    const emitterMat = this.glowMat(color)
    mats.push({ mat: trayMat, base: 0.5 }, { mat: emitterMat, base: 2.6 })

    // Mast
    const mast = new Mesh(new CylinderGeometry(0.07, 0.11, 3.0, 12), new MeshStandardMaterial({ color: '#2a3b5c', roughness: 0.4, metalness: 0.7 }))
    mast.position.set(3.0, 3.3, -14.6)
    group.add(mast)

    // Dish assembly (animated as "searching")
    const dishGroup = new Group()
    dishGroup.position.set(3.0, 4.55, -14.2)
    const tray = new Mesh(new SphereGeometry(1.3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.5), trayMat)
    tray.scale.y = -0.58
    tray.position.y = 0.635
    dishGroup.add(tray)
    const edge = new Mesh(new TorusGeometry(1.238,0.041,8,64),trayMat)
    edge.rotation.x = Math.PI / 2
    edge.position.y = .4
    dishGroup.add(edge)
    const emitter = new Mesh(new SphereGeometry(0.17, 14, 12), emitterMat)
    emitter.position.y = 0.95
    dishGroup.add(emitter)
    const strutMat = new MeshStandardMaterial({ color: '#3b4f75', roughness: 0.4, metalness: 0.7 })
    for (const angle of [0, 2.094, 4.189]) {
      const strut = new Mesh(new CylinderGeometry(0.02, 0.02, 1.0, 6), strutMat)
      strut.position.set(Math.cos(angle) * 0.41, 0.65, Math.sin(angle) * 0.41)
      strut.rotation.z = Math.cos(angle) * .98
      strut.rotation.x = Math.sin(angle) * -.98
      dishGroup.add(strut)
    }
    dishGroup.rotation.x = 1.05
    dishGroup.rotation.z = 0.57
    group.add(dishGroup)
    this.commsDish = dishGroup

    const light = new PointLight(color, 0, 14, 1.4)
    light.position.set(2.4, 4.6, -11.5)
    this.addSystem(id, group, mats, [{ light, base: 40 }], (state, time, level) => {
      if (this.commsDish) {
        const speed = 0.25 + state.flash * 2.5
        this.commsDish.rotation.y = Math.sin(time * speed) * (0.35 + level * 0.35)
        const pulse = 1 + Math.sin(time * (2 + state.flash * 12)) * 0.06 * level
        this.commsDish.scale.setScalar(pulse)
      }
    })
  }

  private buildReactor(): void {
    const id: SystemId = 'reactor'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    group.position.set(-0.95, 0, -4.25)
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const metal = new MeshStandardMaterial({ color: '#2a3d5f', roughness: 0.35, metalness: 0.7 })
    const coreMat = new MeshStandardMaterial({ color: '#3a2a14', roughness: 0.3, metalness: 0.2, emissive: new Color(color), emissiveIntensity: 0.05 })
    const coilMat = this.glowMat(color)
    mats.push({ mat: coreMat, base: 1.35 }, { mat: coilMat, base: 0.9 })
    this.reactorCore = coreMat

    const base = new Mesh(new CylinderGeometry(0.42, 0.48, 0.16, 24), metal)
    base.position.y = 0.08
    group.add(base)
    const core = new Mesh(new CylinderGeometry(0.19, 0.19, 1.02, 20), coreMat)
    core.position.y = 0.66
    group.add(core)
    for (const cy of [0.28, 0.66, 1.04]) {
      const coil = new Mesh(new TorusGeometry(0.33, 0.045, 10, 30), coilMat)
      coil.rotation.x = Math.PI / 2
      coil.position.y = cy
      group.add(coil)
    }
    const cap = new Mesh(new CylinderGeometry(0.4, 0.34, 0.1, 24), metal)
    cap.position.y = 1.22
    group.add(cap)
    const finial = new Mesh(new SphereGeometry(0.1, 14, 12), coilMat)
    finial.position.y = 1.36
    group.add(finial)

    const light = new PointLight(color, 0, 8, 1.6)
    light.position.set(-0.95, 1.45, -3.6)
    this.addSystem(id, group, mats, [{ light, base: 15 }], (_state, time, level) => {
      if (this.reactorCore) {
        const beat = 1 + Math.sin(time * 2.4) * 0.25 * level
        this.reactorCore.emissiveIntensity = (0.022 + level * 1.35 + _state.flash * 1.6) * beat
      }
    })
  }

  private buildShield(): void {
    const id: SystemId = 'shield'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const nodeMat = this.glowMat(color)
    mats.push({ mat: nodeMat, base: 2.2 })

    const z = WINDOW.z + 0.27
    const nodes: Array<[number, number]> = []
    for (let i = 0; i <= 4; i++) {
      const x = WINDOW.x0 - 0.05 + ((WINDOW.x1 - WINDOW.x0 + 0.1) * i) / 4
      nodes.push([x, WINDOW.y1 + 0.06], [x, WINDOW.y0 - 0.06])
    }
    nodes.push([WINDOW.x0 - 0.08, 2.0], [WINDOW.x0 - 0.08, 2.8], [WINDOW.x1 + 0.08, 2.0], [WINDOW.x1 + 0.08, 2.8])
    for (const [nx, ny] of nodes) {
      const node = new Mesh(new OctahedronGeometry(0.085, 0), nodeMat)
      node.position.set(nx, ny, z + 0.04)
      group.add(node)
      this.shieldNodes.push(node)
    }
    // Thin lattice frame lines along the window border
    const barMat = this.glowMat(color)
    mats.push({ mat: barMat, base: 0.9 })
    const bar = (w: number, h: number, px: number, py: number) => {
      const m = new Mesh(new BoxGeometry(w, h, 0.02), barMat)
      m.position.set(px, py, z)
      group.add(m)
    }
    const w = WINDOW.x1 - WINDOW.x0
    const h = WINDOW.y1 - WINDOW.y0
    bar(w, 0.02, 0, WINDOW.y1 + 0.12)
    bar(w, 0.02, 0, WINDOW.y0 - 0.12)
    bar(0.02, h, WINDOW.x0 - 0.14, (WINDOW.y0 + WINDOW.y1) / 2)
    bar(0.02, h, WINDOW.x1 + 0.14, (WINDOW.y0 + WINDOW.y1) / 2)

    const light = new PointLight(color, 0, 9, 1.5)
    light.position.set(0, 2.4, -3.9)
    this.addSystem(id, group, mats, [{ light, base: 16 }], (_state, time, level) => {
      this.shieldNodes.forEach((node, i) => {
        node.rotation.y = time * (0.4 + level * 0.9) + i
        node.rotation.x = time * 0.3 + i * 0.5
      })
    })
  }

  private buildNav(): void {
    const id: SystemId = 'nav'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    group.position.set(3.5, 1.95, -4.0)
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const coreMat = this.glowMat(color)
    mats.push({ mat: coreMat, base: 2.6 })
    const core = new Mesh(new SphereGeometry(0.11, 16, 12), coreMat)
    group.add(core)
    const base = new Mesh(new CylinderGeometry(0.32, 0.4, 0.1, 20), new MeshStandardMaterial({ color: '#22314e', roughness: 0.4, metalness: 0.65 }))
    base.position.set(0, -0.82, 0)
    group.add(base)
    const pedestal = new Mesh(new CylinderGeometry(0.05, 0.07, 0.78, 10), new MeshStandardMaterial({ color: '#2a3b5c', roughness: 0.4, metalness: 0.65 }))
    pedestal.position.set(0, -0.42, 0)
    group.add(pedestal)

    const ringSpecs: Array<[number, number, number, number]> = [
      [0.38, 0.017, 1.25, 0.2],
      [0.55, 0.015, 1.8, 0.5],
      [0.72, 0.013, 0.9, 0.9],
    ]
    for (const [radius, tube, tiltX, tiltZ] of ringSpecs) {
      const mat = this.glowMat(color)
      mats.push({ mat, base: 1.6 })
      const ring = new Mesh(new TorusGeometry(radius, tube, 8, 44), mat)
      ring.rotation.x = tiltX
      ring.rotation.z = tiltZ
      group.add(ring)
      this.navRings.push(ring)
    }
    const light = new PointLight(color, 0, 7, 1.6)
    light.position.set(3.3, 2.1, -3.4)
    this.addSystem(id, group, mats, [{ light, base: 14 }], (_state, time, level) => {
      this.navRings.forEach((ring, i) => {
        ring.rotation.y = time * (0.3 + i * 0.12) * (0.25 + level) + i
      })
    })
  }

  private buildArchive(): void {
    const id: SystemId = 'archive'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    group.position.set(4.05, 0.95, -2.75)
    group.rotation.y = -0.55
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const bodyMat = new MeshStandardMaterial({ color: '#15213a', roughness: 0.45, metalness: 0.5 })
    const body = new Mesh(new BoxGeometry(1.05, 1.9, 0.56), bodyMat)
    group.add(body)
    const top = new Mesh(new BoxGeometry(1.12, 0.08, 0.62), new MeshStandardMaterial({ color: '#22334f', roughness: 0.4, metalness: 0.6 }))
    top.position.y = 0.99
    group.add(top)
    const indMat = this.glowMat(color)
    mats.push({ mat: indMat, base: 2.4 })
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 6; row++) {
        const led = new Mesh(new BoxGeometry(0.09, 0.034, 0.02), indMat)
        led.position.set(-0.24 + col * 0.48, -0.68 + row * 0.27, 0.29)
        group.add(led)
      }
    }
    const stripe = new Mesh(new BoxGeometry(0.02, 1.7, 0.02), indMat)
    stripe.position.set(0, 0, 0.292)
    group.add(stripe)

    const light = new PointLight(color, 0, 7, 1.6)
    light.position.set(3.9, 1.4, -2.2)
    this.addSystem(id, group, mats, [{ light, base: 15 }], (state, _time, level) => {
      indMat.emissiveIntensity = 0.05 + level * (1.7 + Math.sin(_time * 7) * 0.45) + state.flash * 2
    })
  }

  private buildEngine(): void {
    const id: SystemId = 'engine'
    const color = SYSTEM_BY_ID[id].color
    const group = new Group()
    group.position.set(6.6, 2.2, -16.5)
    const mats: { mat: MeshStandardMaterial; base: number }[] = []
    const hullMat = new MeshStandardMaterial({ color: '#2b3d5f', roughness: 0.35, metalness: 0.75, emissive: new Color(color), emissiveIntensity: 0.03 })
    mats.push({ mat: hullMat, base: 0.35 })
    const flameMat = this.glowMat(color)
    mats.push({ mat: flameMat, base: 3.2 })

    const pod = new Mesh(new CylinderGeometry(0.52, 0.62, 2.4, 22), hullMat)
    pod.rotation.z = -Math.PI / 2
    group.add(pod)
    const nose = new Mesh(new SphereGeometry(0.53, 20, 12), hullMat)
    nose.position.x = -1.2
    group.add(nose)
    const collar = new Mesh(new TorusGeometry(0.58, 0.06, 8, 26), hullMat)
    collar.rotation.y = Math.PI / 2
    collar.position.x = 0.4
    group.add(collar)
    const flame = new Mesh(new ConeGeometry(0.46, 2.0, 22, 1, true), flameMat)
    flame.rotation.z = -Math.PI / 2
    flame.position.x = 2.2
    group.add(flame)
    this.engineFlame = flame

    const light = new PointLight(color, 0, 16, 1.4)
    light.position.set(4.6, 2.4, -12.2)
    this.addSystem(id, group, mats, [{ light, base: 40 }], (_state, time, level) => {
      if (this.engineFlame) {
        const flick = 0.55 + 0.45 * Math.abs(Math.sin(time * 11 + Math.sin(time * 5)))
        this.engineFlame.scale.set(0.6 + level * 0.5 * flick, 0.85 + level * 0.2 * flick, 0.85 + level * 0.2 * flick)
      }
    })
  }

  // ---------------------------------------------------------------- graphics

  private renderScaleFor(level: GraphicsLevel): number {
    if (level === 'high') return Math.min(1.5, Math.max(1, window.devicePixelRatio || 1))
    if (level === 'medium') return 1
    return 0.75
  }

  setGraphics(level: GraphicsLevel): void {
    this.graphics = level
    this.applyGraphics(level)
  }

  private applyGraphics(level: GraphicsLevel): void {
    const high = level === 'high'
    const medium = level === 'medium'
    const bloom = this.viewer.getPlugin(BloomPlugin)
    if (bloom) bloom.enabled = high || medium
    const ssr = this.viewer.getPlugin(SSReflectionPlugin)
    if (ssr) ssr.enabled = high
    const ssao = this.viewer.getPlugin(SSAOPlugin)
    if (ssao) ssao.enabled = high
    const taa = this.viewer.getPlugin(TemporalAAPlugin)
    if (taa) taa.enabled = high
    try {
      ;(this.viewer.renderManager as unknown as { renderScale: number }).renderScale = this.renderScaleFor(level)
    } catch {
      /* ignore */
    }
    if (level === 'low') {
      const bloomOff = this.viewer.getPlugin(BloomPlugin)
      if (bloomOff) bloomOff.enabled = false
    }
    this.viewer.setDirty()
  }

  getGraphics(): GraphicsLevel {
    return this.graphics
  }

  setReducedMotion(value: boolean): void {
    this.reducedMotion = value
    if (value) this.setView(this.currentView, true)
  }

  setGuide(on: boolean): void {
    this.keyboard.setGuide(on)
    this.hands.setGuide(on)
  }

  setHandsVisible(visible: boolean): void {
    this.hands.setVisible(visible)
  }

  /** Vela's mouth moves while her voice or a caption plays. */
  setVelaSpeaking(on: boolean): void {
    this.vela.setSpeaking(on)
  }

  /** Show the current pixel-art story scene on the station's wall display. */
  setStoryCanvas(canvas: HTMLCanvasElement | null): void {
    this.storyDisplay.setCanvas(canvas)
    this.viewer.setDirty()
  }

  // ------------------------------------------------------------------ camera

  setView(view: StationView, instant = false): void {
    this.currentView = view
    const preset = VIEWS[view]
    if (instant || this.reducedMotion) {
      this.camPos.set(...preset.pos)
      this.camTarget.set(...preset.target)
      this.camFov = preset.fov
      this.applyCamera()
    }
  }

  getView(): StationView {
    return this.currentView
  }

  /** Tuning and test helper: look from an exact point instead of the view preset. */
  lookFrom(pos: [number, number, number], target: [number, number, number], fov = 40): void {
    this.debugCam = { pos: new Vector3(...pos), target: new Vector3(...target), fov }
  }

  clearLookFrom(): void {
    this.debugCam = null
  }

  private applyCamera(): void {
    const cam = this.camera
    if (!cam) return
    cam.position.copy(this.camPos)
    ;(cam.target as Vector3).copy(this.camTarget)
    if (Math.abs(cam.fov - this.camFov) > 0.001) {
      cam.fov = this.camFov
    }
    cam.lookAt(this.camTarget)
    cam.updateMatrixWorld()
    cam.setDirty()
  }

  // ----------------------------------------------------------- typing hooks

  /** Animate a key press from the HTML typing layer. Never awaits anything. */
  onKey(ch: string, correct: boolean): void {
    const hit = keyIdForChar(ch)
    if (hit) this.keyboard.pressKey(hit.key, correct)
    if (!correct) {
      // Also nudge the key the learner should have pressed.
      const expectedKey = this.keyboard['strongExpected'] as Set<string>
      for (const id of expectedKey) this.keyboard.pressKey(id, false)
    }
    const finger = fingerForChar(ch)
    if (finger) this.hands.tap(finger, correct,hit?.key)
    this.vela.react(correct)
    if (!correct) this.shake = Math.min(1, this.shake + 0.04)
  }

  /** Highlight the next expected character (key, Shift key, finger). */
  setExpectedChar(ch: string | null): void {
    this.keyboard.setExpectedChar(ch)
    if (!ch) {
      this.hands.setExpectedFinger(null)
      return
    }
    const finger = fingerForChar(ch)
    const hit = keyIdForChar(ch)
    const pos = hit ? keyLocalPosition(hit.key) : null
    this.hands.setExpectedFinger(finger, pos ? { x: pos.x, z: pos.z } : null,ch)
  }

  /** A wrong key in strict mode (no character typed). */
  onBlockedKey(expected: string, typed: string): void {
    const hit = keyIdForChar(typed)
    if (hit) this.keyboard.pressKey(hit.key, false)
    const expHit = keyIdForChar(expected)
    if (expHit) this.keyboard.pressKey(expHit.key, false)
    const finger = fingerForChar(typed)
    if (finger) this.hands.tap(finger, false,hit?.key)
    this.vela.react(false)
    this.shake = Math.min(1, this.shake + 0.04)
  }

  // ----------------------------------------------------------------- systems

  setSystemsOnline(ids: SystemId[]): void {
    const set = new Set(ids)
    for (const system of this.systems.values()) {
      system.target = set.has(system.id) ? 1 : 0
      if (!set.has(system.id)) {
        system.level = 0
        system.flash = 0
      }
    }
  }

  /** Bring one system online with a flash. Returns false if it was already online. */
  bringOnline(id: SystemId): boolean {
    const system = this.systems.get(id)
    if (!system) return false
    const wasOn = system.target === 1 && system.level > 0.98
    system.target = 1
    if (!wasOn) system.flash = 1
    return !wasOn
  }

  /** A transmission to Earth: the dish pulses and the signal flare runs. */
  transmit(): void {
    const comms = this.systems.get('comms')
    if (comms) {
      comms.flash = Math.max(comms.flash, 1)
      // Transmission only pulses the dish. Repairs belong to course progress.
    }
    this.transmitFlash = 1
  }

  /** Hull hit / mistake feedback for games. */
  damage(strength = 1): void {
    this.shake = Math.min(1.4, this.shake + 0.6 * strength)
    this.damageFlash = 1
  }

  /** Celebration pulse for a finished module. */
  celebrate(): void {
    this.shake = Math.min(1, this.shake + 0.25)
  }

  /** Snap all transition effects (used by the browser smoke test). */
  settle(): void {
    for (const s of this.systems.values()) {
      s.level = s.target
      s.flash = 0
    }
    this.shake = 0
    this.transmitFlash = 0
    this.damageFlash = 0
    const preset = VIEWS[this.currentView]
    this.camPos.set(...preset.pos)
    this.camTarget.set(...preset.target)
    this.camFov = preset.fov
    this.applyCamera()
  }

  // ------------------------------------------------------------------ update

  private update(dt: number, time: number): void {
    const step = Math.min(0.1, Math.max(0, dt))
    this.time = time
    this.keyboard.update(step, time)
    this.hands.update(step)
    const size = this.currentView === 'operator' ? .59 : this.currentView === 'story' ? 1.04 : 1.28
    this.vela.group.scale.setScalar(this.vela.group.scale.x + (size-this.vela.group.scale.x)*(this.reducedMotion ? 1 : 1-Math.exp(-step*6)))
    this.vela.setEnergy(this.velaEnergy)
    this.vela.update(step, time)

    let onlineCount = 0
    this.systems.forEach((state) => {
      const speed = this.reducedMotion ? 30 : 2.2
      state.level += (state.target - state.level) * (1 - Math.exp(-step * speed))
      if (Math.abs(state.target - state.level) < 0.002) state.level = state.target
      if (state.level > 0.5) onlineCount++
      if (state.flash > 0) state.flash = Math.max(0, state.flash - step * (this.reducedMotion ? 10 : 0.85))
      const pulse = this.reducedMotion ? 1 : 0.84 + 0.16 * Math.sin(time * 2.2 + state.level * 3)
      for (const entry of state.mats) {
        const base = 0.088 + state.level * entry.base * pulse + state.flash * entry.base * 0.9
        entry.mat.emissiveIntensity = base
      }
      for (const entry of state.lights) {
        entry.light.intensity = state.level * entry.base * pulse + state.flash * entry.base * 0.8
      }
      state.animate?.(state, time, state.level)
    })

    const ratio = onlineCount / this.systems.size
    this.velaEnergy = ratio
    if (this.hemiLight) this.hemiLight.intensity = 1.85 + ratio * 0.35
    const power = 0.2 + ratio * 0.75
    for (const mat of this.ceilingLights) mat.color.setRGB(0.45 * power, 0.6 * power, 0.9 * power)

    if (this.deskRim) {
      if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - step * 2.2)
      const f = this.damageFlash
      this.deskRim.color.setRGB(1, 0.7 - f * 0.4, 0.33 - f * 0.15)
    }
    if (this.transmitFlash > 0) this.transmitFlash = Math.max(0, this.transmitFlash - step * 0.7)

    if (!this.reducedMotion) {
      if (this.earth) {
        this.earth.rotation.y += step * 0.012
        if (this.earthAtmo) this.earthAtmo.rotation.y = this.earth.rotation.y
      }
      if (this.starGroup) this.starGroup.rotation.y += step * 0.002
    }

    // Camera: ease toward the current view, plus reduced-motion-aware drift for the home view.
    const preset = VIEWS[this.currentView]
    const desiredPos = this.debugCam ? this.debugCam.pos.clone() : new Vector3(...preset.pos)
    const desiredTarget = this.debugCam ? this.debugCam.target.clone() : new Vector3(...preset.target)
    const desiredFov = this.debugCam ? this.debugCam.fov : preset.fov
    if (!this.debugCam && !this.reducedMotion && (this.currentView === 'home' || this.currentView === 'overview')) {
      if(this.currentView==='home'){
        desiredPos.x+=this.leanX*.19
        desiredPos.y-=this.leanY*.16
        desiredTarget.x+=this.leanX*.055
        desiredTarget.y-=this.leanY*.05
      }
      const amp = this.currentView === 'home' ? 1 : 0.6
      desiredPos.x += Math.sin(time * 0.1) * 0.032 * amp
      desiredPos.y += Math.sin(time * 0.07) * 0.025 * amp
      desiredTarget.x += Math.sin(time * 0.08 + 1) * 0.012 * amp
    }
    const k = this.reducedMotion ? 1 : 1 - Math.exp(-step * (this.debugCam ? 4.2 : 3.5))
    this.camPos.lerp(desiredPos, k)
    this.camTarget.lerp(desiredTarget, k)
    this.camFov += (desiredFov - this.camFov) * k

    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - step * (this.reducedMotion ? 8 : 2.8))
      const s = this.reducedMotion || this.currentView === 'operator' ? 0 : this.shake * 0.035
      this.camPos.x += Math.sin(time * 46) * s
      this.camPos.y += Math.cos(time * 39) * s
    }
    this.applyCamera()
  }

  /** Small debug info for tests. */
  debugState(): Record<string, unknown> {
    return {
      view: this.currentView,
      graphics: this.graphics,
      camera: { x: this.camPos.x, y: this.camPos.y, z: this.camPos.z, fov: this.camFov },
      systems: Object.fromEntries([...this.systems.values()].map((s) => [s.id, { level: Number(s.level.toFixed(2)), target: s.target }])),
      keys: this.keyboard['keys'] ? (this.keyboard['keys'] as Map<string, unknown>).size : 0,
      vela: this.vela.group.visible,
      frames: this.frameEvents,
      time: this.time,
    }
  }

  dispose(): void {
    this.storyDisplay.dispose()
    this.viewer.dispose()
  }
}

export { SYSTEMS }
