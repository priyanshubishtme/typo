import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'threepipe'
import { FINGERS, type FingerId } from '../engine/keyboard'
import { KEY_TOP_Y, keyLocalPosition } from './keyboard3d'

type HandSide = 'left' | 'right'
type FingerSlot = 'l1' | 'l2' | 'l3' | 'l4' | 'thL' | 'r4' | 'r3' | 'r2' | 'r1' | 'thR'
type MainSlot = Exclude<FingerSlot, 'thL' | 'thR'>

const HOME_KEY: Record<MainSlot, string> = {
  l1: 'a',
  l2: 's',
  l3: 'd',
  l4: 'f',
  r4: 'j',
  r3: 'k',
  r2: 'l',
  r1: ';',
}

const COL_OK = new Color('#a9ffd6')
const COL_BAD = new Color('#ff5d6c')

const GLOVE = '#3b5c94'
const GLOVE_DARK = '#2c4674'
const GLOVE_PAD = '#5278b8'
const FINGER = '#4a70a8'

interface FingerState {
  slot: FingerSlot
  finger: FingerId
  group: Group
  tipMat: MeshStandardMaterial
  tipColor: Color
  homeX: number
  baseZ: number
  baseY: number
  reachX: number
  reachZ: number
  lift: number
  tap: number
  flash: number
  flashColor: Color
}

/**
 * Two compact stylised operator gloves. Palms sit just behind the home row,
 * fingers rest over the home keys. No long forearms: only a short wrist cuff
 * touches the desk, so the hands never cross the screen or hide the key legends.
 * Fingertips glow in the finger colour, lift for the next expected key, reach
 * toward the target key and tap when pressed. Coordinates are local to the keyboard group.
 */
export class Hands3D {
  readonly group = new Group()
  private readonly fingers = new Map<FingerSlot, FingerState>()
  private readonly expected = new Set<FingerSlot>()
  private guideOn = true

  constructor() {
    this.group.name = 'hands3d'
    this.buildHand('left')
    this.buildHand('right')
  }

  private buildHand(side: HandSide): void {
    const hand = new Group()
    const dir = side === 'left' ? -1 : 1
    const glove = new MeshStandardMaterial({ color: GLOVE, roughness: 0.45, metalness: 0.25 })
    const gloveDark = new MeshStandardMaterial({ color: GLOVE_DARK, roughness: 0.5, metalness: 0.2 })
    const pad = new MeshStandardMaterial({ color: GLOVE_PAD, roughness: 0.4, metalness: 0.3 })

    const mainSlots: MainSlot[] = side === 'left' ? ['l1', 'l2', 'l3', 'l4'] : ['r4', 'r3', 'r2', 'r1']
    const xs = mainSlots.map((slot) => keyLocalPosition(HOME_KEY[slot])!.x)
    const palmX = (Math.min(...xs) + Math.max(...xs)) / 2
    const span = Math.max(...xs) - Math.min(...xs)
    const thumbSlot: FingerSlot = side === 'left' ? 'thL' : 'thR'

    // Rounded back of the hand: a smooth dome instead of a flat box.
    const palm = new Mesh(new SphereGeometry(0.07, 20, 14), glove)
    palm.scale.set((span + 0.1) / 0.14, 0.5, 1.15)
    palm.position.set(palmX - dir * 0.004, 0.186, 0.212)
    palm.rotation.x = -0.14
    hand.add(palm)

    // Knuckle ridge along the finger bases.
    const knuckles = new Mesh(new CapsuleGeometry(0.024, span - 0.028, 4, 12), pad)
    knuckles.rotation.z = Math.PI / 2
    knuckles.position.set(palmX, 0.196, 0.152)
    hand.add(knuckles)

    // Soft pad on the back of the hand, lit by the finger guide colours.
    const padBack = new Mesh(new SphereGeometry(0.036, 14, 10), pad)
    padBack.scale.set(span / 0.072 + 0.35, 0.28, 1.35)
    padBack.position.set(palmX, 0.212, 0.214)
    padBack.rotation.x = -0.14
    hand.add(padBack)

    // Wrist cuff and a short forearm that slopes down to the desk edge.
    const cuff = new Mesh(new TorusGeometry(0.052, 0.013, 10, 24), gloveDark)
    cuff.position.set(palmX + dir * 0.008, 0.166, 0.272)
    cuff.rotation.x = Math.PI / 2 - 0.22
    hand.add(cuff)

    const forearm = new Mesh(new CapsuleGeometry(0.044, 0.16, 4, 12), gloveDark)
    forearm.position.set(palmX + dir * 0.03, 0.094, 0.36)
    forearm.rotation.x = Math.PI / 2 + 0.38
    forearm.rotation.y = dir * 0.16
    hand.add(forearm)

    for (const slot of mainSlots) {
      const home = keyLocalPosition(HOME_KEY[slot])!
      this.buildFinger(hand, slot, slot, home.x, false, dir)
    }
    this.buildFinger(hand, thumbSlot, 'th', dir * 0.16, true, dir)

    this.group.add(hand)
  }

  private buildFinger(
    parent: Group,
    slot: FingerSlot,
    finger: FingerId,
    homeX: number,
    isThumb: boolean,
    dir: number,
  ): void {
    const color = new Color(FINGERS[finger].color)
    const group = new Group()
    const baseY = isThumb ? 0.142 : 0.176
    const baseZ = isThumb ? 0.25 : 0.158
    group.position.set(homeX, baseY, baseZ)
    group.rotation.x = isThumb ? -0.34 : -0.5
    if (isThumb) group.rotation.y = dir * 0.68

    const skin = new MeshStandardMaterial({ color: FINGER, roughness: 0.46, metalness: 0.22 })
    const r = isThumb ? 0.027 : 0.024
    const len = isThumb ? 1.08 : 1

    const prox = new Mesh(new CapsuleGeometry(r, 0.062, 4, 10), skin)
    prox.rotation.x = Math.PI / 2
    prox.position.set(0, 0, -0.046 * len)
    group.add(prox)

    const knuckle = new Mesh(new SphereGeometry(r * 1.06, 10, 8), skin)
    knuckle.position.set(0, -0.004, -0.086 * len)
    group.add(knuckle)

    const mid = new Mesh(new CapsuleGeometry(r * 0.94, 0.052, 4, 10), skin)
    mid.rotation.x = Math.PI / 2 - 0.16
    mid.position.set(0, -0.013, -0.114 * len)
    group.add(mid)

    const dist = new Mesh(new CapsuleGeometry(r * 0.87, 0.038, 4, 10), skin)
    dist.rotation.x = Math.PI / 2 - 0.36
    dist.position.set(0, -0.029, -0.144 * len)
    group.add(dist)

    // Glowing fingertip pad.
    const tipColor = color.clone()
    const tipMat = new MeshStandardMaterial({
      color: '#4a6da6',
      roughness: 0.3,
      metalness: 0.1,
      emissive: tipColor.clone(),
      emissiveIntensity: 0.3,
    })
    const tip = new Mesh(new SphereGeometry(r * 1.14, 12, 10), tipMat)
    tip.position.set(0, -0.046, -0.17 * len)
    group.add(tip)

    // Finger-colour ring at the base (position + colour cue).
    const ring = new Mesh(new BoxGeometry(r * 2.5, 0.008, 0.016), new MeshBasicMaterial({ color: color.clone() }))
    ring.position.set(0, r * 0.28, -0.012)
    group.add(ring)

    parent.add(group)
    this.fingers.set(slot, {
      slot,
      finger,
      group,
      tipMat,
      tipColor,
      homeX,
      baseZ,
      baseY,
      reachX: 0,
      reachZ: 0,
      lift: 0,
      tap: 0,
      flash: 0,
      flashColor: COL_OK.clone(),
    })
  }

  setGuide(on: boolean): void {
    this.guideOn = on
  }

  /** Highlight the finger for the next expected character and aim it at the target key. */
  setExpectedFinger(finger: FingerId | null, target?: { x: number; z: number } | null): void {
    this.expected.clear()
    if (finger) {
      if (finger === 'th') {
        this.expected.add('thL')
        this.expected.add('thR')
      } else {
        this.expected.add(finger as FingerSlot)
      }
    }
    for (const state of this.fingers.values()) {
      if (this.expected.has(state.slot) && target) {
        const dx = target.x - state.homeX
        const dz = target.z - 0.02
        state.reachX = Math.max(-0.12, Math.min(0.12, dx * 0.62))
        state.reachZ = Math.max(-0.13, Math.min(0.1, dz * 0.6))
      } else {
        state.reachX = 0
        state.reachZ = 0
      }
    }
  }

  /** Animate a finger tap. */
  tap(finger: FingerId, correct: boolean): void {
    const slots: FingerSlot[] = finger === 'th' ? ['thL'] : [finger as FingerSlot]
    for (const slot of slots) {
      const state = this.fingers.get(slot)
      if (!state) continue
      state.tap = 1
      state.flash = 1
      state.flashColor.copy(correct ? COL_OK : COL_BAD)
    }
  }

  update(dt: number, time: number): void {
    const smooth = 1 - Math.exp(-dt * 16)
    for (const state of this.fingers.values()) {
      const isExpected = this.expected.has(state.slot)
      state.lift += ((isExpected ? 1 : 0) - state.lift) * smooth
      if (state.tap > 0) state.tap = Math.max(0, state.tap - dt * 6.5)
      if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 4.5)

      const tapPulse = Math.sin(Math.min(1, state.tap) * Math.PI)
      const reach = state.lift * 0.75 + tapPulse * 0.7
      state.group.position.set(
        state.homeX + state.reachX * reach,
        state.baseY + state.lift * 0.026 - tapPulse * 0.04,
        state.baseZ + state.reachZ * reach,
      )

      let glow = this.guideOn ? 0.28 : 0.06
      if (isExpected) glow += 0.85 + 0.25 * Math.sin(time * 5.2)
      const emissive = state.tipMat.emissive as Color
      if (state.flash > 0.02) {
        emissive.copy(state.tipColor).lerp(state.flashColor, Math.min(1, state.flash * 1.5))
        glow += state.flash * 1.5
      } else {
        emissive.copy(state.tipColor)
      }
      state.tipMat.emissiveIntensity = glow
    }
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible
  }
}

export { KEY_TOP_Y }
