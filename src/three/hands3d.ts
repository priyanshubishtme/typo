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

const GLOVE = '#22375d'
const GLOVE_DARK = '#182a4a'
const GLOVE_PAD = '#2f4a78'
const FINGER = '#2b436f'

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
 * Two stylised operator gloves. Palms sit just behind the home row, fingers rest
 * over the home keys. Fingertips glow in the finger colour, lift for the next
 * expected key, reach toward the target key and tap when pressed.
 * Coordinates are local to the keyboard group.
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
    const glove = new MeshStandardMaterial({ color: GLOVE, roughness: 0.5, metalness: 0.3 })
    const gloveDark = new MeshStandardMaterial({ color: GLOVE_DARK, roughness: 0.55, metalness: 0.25 })
    const pad = new MeshStandardMaterial({ color: GLOVE_PAD, roughness: 0.45, metalness: 0.35 })

    const mainSlots: MainSlot[] = side === 'left' ? ['l1', 'l2', 'l3', 'l4'] : ['r4', 'r3', 'r2', 'r1']
    const xs = mainSlots.map((slot) => keyLocalPosition(HOME_KEY[slot])!.x)
    const palmX = (Math.min(...xs) + Math.max(...xs)) / 2
    const span = Math.max(...xs) - Math.min(...xs)
    const thumbSlot: FingerSlot = side === 'left' ? 'thL' : 'thR'

    // Back of the hand, sitting behind the home row.
    const palm = new Mesh(new BoxGeometry(span + 0.065, 0.038, 0.15), glove)
    palm.position.set(palmX - dir * 0.006, 0.192, 0.22)
    palm.rotation.x = -0.2
    palm.rotation.y = -dir * 0.06
    hand.add(palm)

    // Knuckle guard along the front of the palm.
    const guard = new Mesh(new BoxGeometry(span + 0.05, 0.028, 0.05), pad)
    guard.position.set(palmX - dir * 0.004, 0.188, 0.15)
    guard.rotation.x = -0.3
    hand.add(guard)

    // Finger-colour stripes along the back of the hand.
    for (const slot of mainSlots) {
      const x = keyLocalPosition(HOME_KEY[slot])!.x
      const stripeMat = new MeshStandardMaterial({
        color: FINGERS[slot].color,
        emissive: new Color(FINGERS[slot].color),
        emissiveIntensity: 0.45,
        roughness: 0.4,
      })
      const stripe = new Mesh(new BoxGeometry(0.012, 0.006, 0.115), stripeMat)
      stripe.position.set(x, 0.214, 0.224)
      stripe.rotation.x = -0.2
      hand.add(stripe)
    }

    // Wrist cuff and forearm: rounded, sloping down and outward out of frame.
    const cuff = new Mesh(new TorusGeometry(0.06, 0.016, 10, 22), pad)
    cuff.position.set(palmX + dir * 0.012, 0.176, 0.3)
    cuff.rotation.x = Math.PI / 2 - 0.15
    hand.add(cuff)

    const forearm = new Mesh(new CapsuleGeometry(0.058, 0.5, 4, 12), gloveDark)
    forearm.position.set(palmX + dir * 0.085, 0.118, 0.66)
    forearm.rotation.x = Math.PI / 2 + 0.22
    forearm.rotation.y = dir * 0.24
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
    const baseY = isThumb ? 0.138 : 0.174
    const baseZ = isThumb ? 0.26 : 0.155
    group.position.set(homeX, baseY, baseZ)
    group.rotation.x = isThumb ? -0.34 : -0.5
    if (isThumb) group.rotation.y = dir * 0.68

    const skin = new MeshStandardMaterial({ color: FINGER, roughness: 0.48, metalness: 0.28 })
    const r = isThumb ? 0.028 : 0.025
    const len = isThumb ? 1.08 : 1

    const prox = new Mesh(new CapsuleGeometry(r, 0.065, 4, 10), skin)
    prox.rotation.x = Math.PI / 2
    prox.position.set(0, 0, -0.048 * len)
    group.add(prox)

    const knuckle = new Mesh(new SphereGeometry(r * 1.06, 10, 8), skin)
    knuckle.position.set(0, -0.004, -0.088 * len)
    group.add(knuckle)

    const mid = new Mesh(new CapsuleGeometry(r * 0.93, 0.055, 4, 10), skin)
    mid.rotation.x = Math.PI / 2 - 0.16
    mid.position.set(0, -0.013, -0.116 * len)
    group.add(mid)

    const dist = new Mesh(new CapsuleGeometry(r * 0.86, 0.04, 4, 10), skin)
    dist.rotation.x = Math.PI / 2 - 0.36
    dist.position.set(0, -0.029, -0.146 * len)
    group.add(dist)

    // Glowing fingertip pad.
    const tipColor = color.clone()
    const tipMat = new MeshStandardMaterial({
      color: '#34507f',
      roughness: 0.3,
      metalness: 0.1,
      emissive: tipColor.clone(),
      emissiveIntensity: 0.3,
    })
    const tip = new Mesh(new SphereGeometry(r * 1.12, 12, 10), tipMat)
    tip.position.set(0, -0.046, -0.172 * len)
    group.add(tip)

    // Finger-colour ring at the base (supports colour-blind players: position + colour).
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
