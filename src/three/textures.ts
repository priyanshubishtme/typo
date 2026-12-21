import { CanvasTexture, ClampToEdgeWrapping, RepeatWrapping, SRGBColorSpace } from 'threepipe'
import { ALL_KEYS, type KeyDef } from '../engine/keyboard'

/** Small deterministic PRNG so textures look the same on every load. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvas2d(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not available')
  return [canvas, ctx]
}

// ---------------------------------------------------------------- key legends

export const ATLAS_COLS = 16
export const ATLAS_ROWS = 5
const CELL = 64

const MOD_LABELS: Record<string, string> = {
  tab: 'tab',
  caps: 'caps',
  shift: 'shift',
  enter: 'enter',
  bksp: 'bksp',
  ctrl: 'ctrl',
  alt: 'alt',
  space: '',
}

export interface LegendAtlas {
  texture: CanvasTexture
  /** Atlas cell (col, row from top) for a key id. */
  cellOf: (keyId: string) => { col: number; row: number }
}

let atlasCache: LegendAtlas | null = null

export function getLegendAtlas(): LegendAtlas {
  if (atlasCache) return atlasCache
  const [canvas, ctx] = canvas2d(ATLAS_COLS * CELL, ATLAS_ROWS * CELL)
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const cellIndex = new Map<string, number>()
  ALL_KEYS.forEach((key, i) => {
    const col = i % ATLAS_COLS
    const row = Math.floor(i / ATLAS_COLS)
    cellIndex.set(key.id, i)
    const x = col * CELL
    const y = row * CELL
    drawLegend(ctx, key, x, y)
  })

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = ClampToEdgeWrapping
  texture.wrapT = ClampToEdgeWrapping
  texture.anisotropy = 4
  texture.needsUpdate = true

  atlasCache = {
    texture,
    cellOf: (keyId: string) => {
      const i = cellIndex.get(keyId) ?? 0
      return { col: i % ATLAS_COLS, row: Math.floor(i / ATLAS_COLS) }
    },
  }
  return atlasCache
}

function drawLegend(ctx: CanvasRenderingContext2D, key: KeyDef, x: number, y: number): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, CELL, CELL)
  ctx.clip()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  if (key.kind === 'mod') {
    const label = MOD_LABELS[key.label ?? ''] ?? ''
    if (label) {
      ctx.fillStyle = key.label === 'shift' ? '#ffd08a' : '#a9bcdf'
      ctx.font = '600 15px "Space Grotesk", "Segoe UI", Arial, sans-serif'
      const text = key.label === 'enter' || key.label === 'shift' ? label.toUpperCase() : label.toUpperCase()
      ctx.fillText(text, x + CELL / 2, y + CELL / 2 + 1, CELL - 8)
      if (key.label === 'shift') {
        // little up arrow before the label
        ctx.beginPath()
        ctx.moveTo(x + 12, y + 22)
        ctx.lineTo(x + 16, y + 16)
        ctx.lineTo(x + 20, y + 22)
        ctx.strokeStyle = '#ffd08a'
        ctx.lineWidth = 2
        ctx.stroke()
      }
    } else if (key.label === 'space') {
      ctx.strokeStyle = '#8ea3c4'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + 20, y + CELL / 2 + 4)
      ctx.lineTo(x + CELL - 20, y + CELL / 2 + 4)
      ctx.stroke()
    }
    ctx.restore()
    return
  }

  for (let i = 0; i < key.width; i++) {
    const cx = x + (i + 0.5) * CELL
    // shift legend: top-left
    if (key.shift) {
      ctx.fillStyle = '#9fb2d6'
      ctx.font = '600 17px "JetBrains Mono", Consolas, "Courier New", monospace'
      ctx.fillText(key.shift, cx - 16, y + 17)
    }
    // base legend: centre
    ctx.fillStyle = '#eef3ff'
    const base = key.base === ' ' ? '' : key.base.length === 1 && key.base >= 'a' && key.base <= 'z' ? key.base.toUpperCase() : key.base
    ctx.font = '700 32px "JetBrains Mono", Consolas, "Courier New", monospace'
    ctx.fillText(base, cx + 2, y + 38)
    // home row bump
    if (key.home) {
      ctx.fillStyle = 'rgba(255, 180, 84, 0.85)'
      ctx.fillRect(cx - 9, y + 56, 18, 3)
    }
  }
  ctx.restore()
}

// ---------------------------------------------------------------- Earth

let earthCache: CanvasTexture | null = null

/** Painted Earth map drawn once on a canvas. Original art, no image files. */
export function getEarthTexture(): CanvasTexture {
  if (earthCache) return earthCache
  const [canvas, ctx] = canvas2d(1024, 512)
  const rand = mulberry32(20261221)

  const ocean = ctx.createLinearGradient(0, 0, 0, 512)
  ocean.addColorStop(0, '#0c2a52')
  ocean.addColorStop(0.5, '#124a86')
  ocean.addColorStop(1, '#0b2547')
  ctx.fillStyle = ocean
  ctx.fillRect(0, 0, 1024, 512)

  // Continents: clusters of soft blobs.
  const blobs = (cx: number, cy: number, count: number, spreadX: number, spreadY: number, tint: string) => {
    for (let i = 0; i < count; i++) {
      const px = cx + (rand() - 0.5) * spreadX
      const py = cy + (rand() - 0.5) * spreadY
      const r = 16 + rand() * 42
      const g = ctx.createRadialGradient(px, py, 2, px, py, r)
      g.addColorStop(0, tint)
      g.addColorStop(0.75, tint)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(px, py, r * 1.25, r * 0.85, rand() * Math.PI, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Abstract land masses (not a real map).
  blobs(190, 190, 26, 170, 130, '#3f7f52')
  blobs(230, 330, 16, 90, 140, '#5d8c4c')
  blobs(490, 180, 22, 150, 120, '#a58a4e')
  blobs(520, 300, 22, 130, 160, '#3d7a4a')
  blobs(760, 200, 30, 210, 150, '#4d8550')
  blobs(820, 360, 12, 90, 70, '#8f7d48')
  blobs(90, 140, 10, 70, 60, '#6c8f55')

  // Deserts / highlands.
  blobs(500, 200, 8, 80, 60, '#c9a35e')
  blobs(780, 190, 8, 110, 70, '#b8955a')

  // Polar caps.
  const cap = (top: boolean) => {
    const g = ctx.createLinearGradient(0, top ? 0 : 512, 0, top ? 70 : 442)
    g.addColorStop(0, 'rgba(240, 248, 255, 0.95)')
    g.addColorStop(1, 'rgba(240, 248, 255, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, top ? 0 : 442, 1024, 70)
  }
  cap(true)
  cap(false)

  // Cloud bands and swirls.
  for (let i = 0; i < 70; i++) {
    const px = rand() * 1024
    const py = 40 + rand() * 432
    const rx = 30 + rand() * 90
    const ry = 6 + rand() * 16
    ctx.save()
    ctx.translate(px, py)
    ctx.rotate((rand() - 0.5) * 0.6)
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rx)
    g.addColorStop(0, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.needsUpdate = true
  earthCache = texture
  return texture
}

// ---------------------------------------------------------------- hull panels

let panelCache: CanvasTexture | null = null

/** Hull panel texture for walls and floor. */
export function getPanelTexture(): CanvasTexture {
  if (panelCache) return panelCache
  const [canvas, ctx] = canvas2d(512, 512)
  ctx.fillStyle = '#16223a'
  ctx.fillRect(0, 0, 512, 512)
  const rand = mulberry32(77)
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const px = x * 128
      const py = y * 128
      const shade = 0.92 + rand() * 0.16
      ctx.fillStyle = `rgb(${Math.round(24 * shade)}, ${Math.round(36 * shade)}, ${Math.round(58 * shade)})`
      ctx.fillRect(px + 3, py + 3, 122, 122)
      ctx.strokeStyle = 'rgba(6, 11, 22, 0.9)'
      ctx.lineWidth = 3
      ctx.strokeRect(px + 2, py + 2, 124, 124)
      ctx.strokeStyle = 'rgba(120, 150, 210, 0.10)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(px + 8, py + 8)
      ctx.lineTo(px + 120, py + 8)
      ctx.stroke()
      // rivets
      ctx.fillStyle = 'rgba(150, 180, 240, 0.16)'
      for (const [rx, ry] of [
        [12, 12],
        [116, 12],
        [12, 116],
        [116, 116],
      ]) {
        ctx.beginPath()
        ctx.arc(px + rx, py + ry, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.needsUpdate = true
  panelCache = texture
  return texture
}

// ---------------------------------------------------------------- console screens

export type ScreenKind = 'telemetry' | 'status'

/** Small console display texture. */
export function makeScreenTexture(kind: ScreenKind, accent: string): CanvasTexture {
  const [canvas, ctx] = canvas2d(256, 160)
  ctx.fillStyle = '#06101e'
  ctx.fillRect(0, 0, 256, 160)
  ctx.fillStyle = 'rgba(255,255,255,0.04)'
  for (let y = 0; y < 160; y += 4) ctx.fillRect(0, y, 256, 1)

  ctx.fillStyle = accent
  ctx.font = '700 13px "JetBrains Mono", Consolas, monospace'
  ctx.fillText(kind === 'telemetry' ? 'KESTREL // TELEMETRY' : 'DECK STATUS // 07', 12, 22)
  ctx.fillStyle = 'rgba(160,190,255,0.35)'
  ctx.fillRect(12, 30, 232, 1)

  const rand = mulberry32(kind === 'telemetry' ? 11 : 29)
  // waveform / bars
  for (let i = 0; i < 18; i++) {
    const h = 8 + rand() * 44
    ctx.fillStyle = i % 3 === 0 ? accent : 'rgba(140, 180, 255, 0.45)'
    ctx.fillRect(14 + i * 12.5, 128 - h, 8, h)
  }
  ctx.fillStyle = 'rgba(160,190,255,0.75)'
  ctx.font = '600 11px "JetBrains Mono", Consolas, monospace'
  const lines = kind === 'telemetry' ? ['O2  19.4%', 'PWR 0.0 MW', 'SIG -- dB'] : ['LIFE  --', 'COMMS --', 'CORE  --', 'DRIVE --']
  lines.forEach((line, i) => ctx.fillText(line, 158, 52 + i * 18))

  // scan highlight
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.fillRect(0, 0, 256, 40)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}
