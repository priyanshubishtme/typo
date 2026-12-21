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
      ctx.fillStyle = '#394056'
      ctx.font = '600 17px "JetBrains Mono", Consolas, "Courier New", monospace'
      ctx.fillText(key.shift, cx - 16, y + 17)
    }
    // base legend: centre
    ctx.fillStyle = '#131721'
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

  // Periodic value noise keeps the longitude seam closed.
  const field = Float32Array.from({length:65536},rand)
  const noise=(x:number,y:number,n:number)=>{
    const i=Math.floor(x),j=Math.floor(y)
    const a=x-i,b=y-j
    const u=a*a*(3-2*a),v=b*b*(3-2*b)
    const k=(i&(n-1)),l=((i+1)&(n-1)),m=(j&255)*256,o=((j+1)&255)*256
    return (field[m+k]*(1-u)+field[m+l]*u)*(1-v)+(field[o+k]*(1-u)+field[o+l]*u)*v
  }
  const pixels=ctx.createImageData(1024,512)
  for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
    const u=x/1024,v=y/512
    let h=0,cloud=0
    const bend=Math.sin(30*u+v*15)*.1*Math.sin(u*Math.PI)
    for(let f=8,w=.51;f<=256;f*=2,w*=.52){
      h+=noise(u*f,v*f*.5,f)*w
      cloud+=noise(u*f+20,(v+bend)*f*1.5+18,f)*w
    }
    const land=h>.55
    const mist=Math.min(1,Math.max(0,(cloud-.5)*5,Math.abs(.5-v)*12-4.6))
    const p=(y*1024+x)*4
    pixels.data[p]=(land?90:9)+mist*168
    pixels.data[p+1]=(land?145:52+h*70)+mist*145
    pixels.data[p+2]=(land?112:155+h*56)+mist*130
    pixels.data[p+3]=255
  }
  ctx.putImageData(pixels,0,0)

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
