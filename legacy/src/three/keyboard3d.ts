import {
  BoxGeometry, Shape, ExtrudeGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type BufferGeometry,
} from 'threepipe'
import { ALL_KEYS, FINGERS, KEYBOARD_LAYOUT, keyIdForChar, shiftSideForChar, type KeyDef } from '../engine/keyboard'
import { ATLAS_COLS, ATLAS_ROWS, getLegendAtlas } from './textures'

/** World size of one key unit (a letter key is 1u wide). */
export const KEY_UNIT = 0.086
export const KEY_GAP = 0.010
export const KEY_HEIGHT = 0.030
export const KEYBOARD_WIDTH = 15 * KEY_UNIT
export const KEYBOARD_DEPTH = 5 * KEY_UNIT
/** Local Y of the top of the key caps. */
export const KEY_TOP_Y = 0.004 + KEY_HEIGHT

/** Local keyboard coordinates (x across, z toward the operator) for a key id. */
export function keyLocalPosition(keyId: string): { x: number; z: number; row: number } | null {
  for (let r = 0; r < KEYBOARD_LAYOUT.length; r++) {
    let cursor = 0
    for (const key of KEYBOARD_LAYOUT[r]) {
      if (key.id === keyId) {
        return {
          x: -KEYBOARD_WIDTH / 2 + (cursor + key.width / 2) * KEY_UNIT,
          z: -KEYBOARD_DEPTH / 2 + (r + 0.5) * KEY_UNIT,
          row: r,
        }
      }
      cursor += key.width
    }
  }
  return null
}

interface KeyState {
  def: KeyDef
  body: Mesh
  mat: MeshStandardMaterial
  baseColor: Color
  fingerColor: Color
  baseY: number
  press: number
  flash: number
  flashColor: Color
}

const COL_KEY = new Color('#262729')
const COL_FLASH_OK = new Color('#ffeabd')
const COL_FLASH_BAD = new Color('#ff5d6c')

export class Keyboard3D {
  readonly group = new Group()
  private readonly keys = new Map<string, KeyState>()
  private readonly expected = new Set<string>()
  /** Expected key pulses strongly; Shift keys glow softly. */
  private readonly strongExpected = new Set<string>()
  private guideOn = true
  private guideStrength = 1

  constructor() {
    this.group.name = 'keyboard3d'
    this.buildPlate()
    this.buildKeys()
  }

  private buildPlate(): void {
    const plateMat = new MeshStandardMaterial({ color: '#887763', roughness: 0.42, metalness: 0.55 })
    const plate = new Mesh(new BoxGeometry(KEYBOARD_WIDTH + 0.07, 0.024, KEYBOARD_DEPTH + 0.06), plateMat)
    plate.position.set(0, -0.008, 0)
    plate.name = 'keyboard-plate'
    this.group.add(plate)

    // Thin amber rim light along the front edge.
    const rimMat = new MeshBasicMaterial({ color: '#ffb454' })
    const rim = new Mesh(new BoxGeometry(KEYBOARD_WIDTH + 0.07, 0.004, 0.006), rimMat)
    rim.position.set(0, 0.002, KEYBOARD_DEPTH / 2 + 0.032)
    this.group.add(rim)

    // Rubber feet strip on the desk shadow.
    const footMat = new MeshStandardMaterial({ color: '#070c16', roughness: 0.8, metalness: 0.1 })
    const foot = new Mesh(new BoxGeometry(KEYBOARD_WIDTH + 0.12, 0.012, KEYBOARD_DEPTH + 0.1), footMat)
    foot.position.set(0, -0.026, 0)
    this.group.add(foot)
  }

  private buildKeys(): void {
    const atlas = getLegendAtlas()
    const legendMat = new MeshBasicMaterial({
      map: atlas.texture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
    const legendGeoBase = new PlaneGeometry(1, 1)

    for (const def of ALL_KEYS) {
      const pos = keyLocalPosition(def.id)
      if (!pos) continue
      const sx = def.width * KEY_UNIT - KEY_GAP
      const sz = KEY_UNIT - KEY_GAP
      const s = new Shape(), x=sx/2-.006,y=sz/2-.006,r=.005
      s.moveTo(-x+r,-y); s.lineTo(x-r,-y); s.quadraticCurveTo(x,-y,x,-y+r)
      s.lineTo(x,y-r); s.quadraticCurveTo(x,y,x-r,y); s.lineTo(-x+r,y)
      s.quadraticCurveTo(-x,y,-x,y-r); s.lineTo(-x,-y+r); s.quadraticCurveTo(-x,-y,-x+r,-y)
      const bodyGeo = new ExtrudeGeometry(s,{depth:KEY_HEIGHT-.012,bevelSegments:2,bevelThickness:.006,bevelSize:.0055,curveSegments:3})
      bodyGeo.center().rotateX(-Math.PI/2)
      const fingerColor = new Color(FINGERS[def.finger].color)
      const mat = new MeshStandardMaterial({
        color: def.kind === 'char' ? '#ead9bb' : def.label==='enter'?'#cd522a':COL_KEY,
        roughness: 0.5,
        metalness: 0.28,
        emissive: fingerColor.clone(),
        emissiveIntensity: 0.04,
      })
      const body = new Mesh(bodyGeo, mat)
      const baseY = 0.004 + KEY_HEIGHT / 2
      body.position.set(pos.x, baseY, pos.z)
      if (def.kind === 'char') {
        const stripe = new Mesh(new BoxGeometry(sx*.44,.001,.004),new MeshBasicMaterial({color:fingerColor}))
        stripe.position.set(0,KEY_HEIGHT/2+.001,sz*.44)
        body.add(stripe)
      }
      body.name = `key-${def.id}`
      this.group.add(body)

      // Legend plane on top, UV-mapped into the atlas cell.
      const legendGeo = legendGeoBase.clone()
      const { col, row } = atlas.cellOf(def.id)
      const u0 = col / ATLAS_COLS
      const u1 = (col + 1) / ATLAS_COLS
      const v1 = 1 - row / ATLAS_ROWS
      const v0 = 1 - (row + 1) / ATLAS_ROWS
      const uv = legendGeo.attributes.uv
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i)
        const v = uv.getY(i)
        uv.setXY(i, u0 + u * (u1 - u0), v0 + v * (v1 - v0))
      }
      uv.needsUpdate = true
      const legend = new Mesh(legendGeo as BufferGeometry, legendMat)
      legend.scale.set(sx * 0.98, sz * 0.98, 1)
      legend.rotation.x = -Math.PI / 2
      legend.position.set(pos.x, 0.004 + KEY_HEIGHT + 0.0008, pos.z)
      legend.renderOrder = 2
      body.add(legend)
      legend.position.set(0, KEY_HEIGHT / 2 + 0.0008, 0)

      this.keys.set(def.id, {
        def,
        body,
        mat,
        baseColor: mat.color.clone(),
        fingerColor,
        baseY,
        press: 0,
        flash: 0,
        flashColor: COL_FLASH_OK.clone(),
      })
    }
  }

  /** Show finger-colour hints on every key. */
  setGuide(on: boolean, strength = 1): void {
    this.guideOn = on
    this.guideStrength = strength
  }

  /**
   * Highlight the key for the next expected character (and the Shift key when needed).
   * Pass null to clear.
   */
  setExpectedChar(ch: string | null): void {
    this.expected.clear()
    this.strongExpected.clear()
    if (!ch) return
    const hit = keyIdForChar(ch)
    if (!hit) return
    this.expected.add(hit.key)
    this.strongExpected.add(hit.key)
    const shift = shiftSideForChar(ch)
    if (shift) {
      this.expected.add(shift)
      this.strongExpected.add(shift)
    }
  }

  /** Animate a key press. */
  pressKey(keyId: string, correct: boolean, strong = false): void {
    const state = this.keys.get(keyId)
    if (!state) return
    state.press = 1
    state.flash = 1
    state.flashColor.copy(correct ? COL_FLASH_OK : COL_FLASH_BAD)
    if (strong) state.press = 1.4
  }

  /** Release every key (used when a session ends). */
  reset(): void {
    this.expected.clear()
    this.strongExpected.clear()
  }

  update(dt: number, time: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * 5.2)
    for (const state of this.keys.values()) {
      const id = state.def.id
      const isExpected = this.expected.has(id)
      const isStrong = this.strongExpected.has(id)

      if (state.press > 0) state.press = Math.max(0, state.press - dt * 6.5)
      if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 4.2)

      // Pressed keys sink into the plate.
      const pressDrop = Math.sin(Math.PI*Math.min(1,state.press)**1.52)*.012
      state.body.position.y = state.baseY - pressDrop

      // Emissive: finger guide + expected pulse + press flash.
      let guide = this.guideOn ? 0.03 * this.guideStrength : 0
      if (isExpected) guide += isStrong ? 0.22 + 0.08 * pulse : 0.22 + 0.1 * pulse
      let emissive = guide
      const target = state.mat.emissive as Color
      if (state.flash > 0.01) {
        const mix = Math.min(1, state.flash * 1.4)
        target.copy(state.fingerColor).lerp(state.flashColor, mix)
        emissive += state.flash * 1.9
      } else {
        target.copy(state.fingerColor)
      }
      state.mat.color.copy(state.baseColor)
      if(isStrong) state.mat.color.set('#c78124')
      if(state.flash>.05) state.mat.color.copy(state.flashColor)
      if(isStrong && state.flash < .05)target.set('#ffa620')
      state.mat.emissiveIntensity = emissive
    }
  }
}
