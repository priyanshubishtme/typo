import {
  AdditiveBlending,
  BoxGeometry,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
} from 'threepipe'

const CYAN = '#5ce1e6'
const GOOD = new Color('#9dffcf')
const BAD = new Color('#ff7a86')

/**
 * Vela, the station AI, as a small hologram on the operator desk.
 * Original geometry drawn in code: projector puck, light cone and a stylised
 * figure (bob hair with two buns, headset with a mic, floating collar ring).
 * Coordinates are local: y = 0 is the desk top.
 */
export class Vela3D {
  readonly group = new Group()

  private readonly figure = new Group()
  private readonly head = new Group()
  private readonly rings: Mesh[] = []
  private readonly bits: Mesh[] = []
  private eyeL: Mesh | null = null
  private eyeR: Mesh | null = null
  private mouth: Mesh | null = null
  private readonly suitMat: MeshStandardMaterial
  private readonly hairMat: MeshStandardMaterial
  private readonly skinMat: MeshStandardMaterial
  private readonly eyeMat: MeshStandardMaterial
  private readonly mouthMat: MeshStandardMaterial
  private readonly ringMat: MeshStandardMaterial
  private readonly coneMat: MeshBasicMaterial
  private readonly baseRingMat: MeshStandardMaterial

  private speaking = false
  private flash = 0
  private flashGood = true
  private energy = 0.6
  private scan: Mesh | null = null

  constructor() {
    this.group.name = 'vela-hologram'

    const metal = new MeshStandardMaterial({ color: '#1b2c4c', roughness: 0.3, metalness: 0.85 })

    // Projector puck on the desk.
    const base = new Mesh(new CylinderGeometry(0.105, 0.13, 0.035, 28), metal)
    base.position.y = 0.018
    this.group.add(base)

    this.baseRingMat = new MeshStandardMaterial({
      color: '#12384a',
      roughness: 0.3,
      metalness: 0.4,
      emissive: new Color(CYAN),
      emissiveIntensity: 1.2,
    })
    const baseRing = new Mesh(new TorusGeometry(0.1, 0.008, 10, 36), this.baseRingMat)
    baseRing.rotation.x = Math.PI / 2
    baseRing.position.y = 0.038
    this.group.add(baseRing)

    const lens = new Mesh(
      new SphereGeometry(0.048, 18, 12),
      new MeshBasicMaterial({ color: '#d9fbff', toneMapped: false }),
    )
    lens.scale.set(1, 0.32, 1)
    lens.position.y = 0.042
    this.group.add(lens)

    // Soft light cone rising from the puck.
    this.coneMat = new MeshBasicMaterial({
      color: CYAN,
      transparent: true,
      opacity: 0.075,
      blending: AdditiveBlending,
      depthWrite: false,
      side: 2,
      toneMapped: false,
    })
    const cone = new Mesh(new ConeGeometry(0.15, 0.42, 28, 1, true), this.coneMat)
    cone.rotation.x = Math.PI
    cone.position.y = 0.25
    this.group.add(cone)

    // Materials for the figure. Hologram look: dark teal base with a strong cyan glow.
    this.suitMat = new MeshStandardMaterial({
      color: '#1c5a72',
      roughness: 0.35,
      metalness: 0.15,
      emissive: new Color('#2fd0e4'),
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.94,
    })
    this.skinMat = new MeshStandardMaterial({
      color: '#bfeff8',
      roughness: 0.4,
      metalness: 0.05,
      emissive: new Color('#7fe6f2'),
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.95,
    })
    this.hairMat = new MeshStandardMaterial({
      color: '#3a4fa8',
      roughness: 0.4,
      metalness: 0.1,
      emissive: new Color('#8f96ff'),
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.95,
    })
    this.eyeMat = new MeshStandardMaterial({
      color: '#f2ffff',
      roughness: 0.2,
      emissive: new Color('#ffffff'),
      emissiveIntensity: 2.2,
      toneMapped: false,
    })
    this.mouthMat = new MeshStandardMaterial({
      color: '#eaffff',
      roughness: 0.3,
      emissive: new Color('#bdf7ff'),
      emissiveIntensity: 1.2,
      toneMapped: false,
    })
    const micMat = new MeshStandardMaterial({
      color: '#ffd166',
      roughness: 0.3,
      metalness: 0.5,
      emissive: new Color('#ffd166'),
      emissiveIntensity: 0.55,
    })

    this.figure.position.y = 0.09
    this.group.add(this.figure)

    // ---- body: a small pilot suit with a flared hem
    const dress = new Mesh(new CylinderGeometry(0.042, 0.098, 0.17, 24), this.suitMat)
    dress.position.y = 0.145
    this.figure.add(dress)

    const hem = new Mesh(new TorusGeometry(0.098, 0.008, 8, 32), this.suitMat)
    hem.rotation.x = Math.PI / 2
    hem.position.y = 0.062
    this.figure.add(hem)

    const belt = new Mesh(new TorusGeometry(0.05, 0.007, 8, 28), micMat)
    belt.rotation.x = Math.PI / 2
    belt.position.y = 0.212
    this.figure.add(belt)

    // Shoulders and arms
    const shoulders = new Mesh(new CapsuleGeometry(0.028, 0.072, 4, 12), this.suitMat)
    shoulders.rotation.z = Math.PI / 2
    shoulders.position.y = 0.238
    this.figure.add(shoulders)

    for (const side of [-1, 1]) {
      const arm = new Mesh(new CapsuleGeometry(0.018, 0.085, 4, 10), this.suitMat)
      arm.position.set(side * 0.082, 0.19, 0.012)
      arm.rotation.z = side * 0.32
      arm.rotation.x = 0.12
      this.figure.add(arm)
      const hand = new Mesh(new SphereGeometry(0.02, 12, 10), this.skinMat)
      hand.position.set(side * 0.1, 0.142, 0.024)
      this.figure.add(hand)
    }

    // Neck
    const neck = new Mesh(new CylinderGeometry(0.02, 0.024, 0.04, 14), this.skinMat)
    neck.position.y = 0.262
    this.figure.add(neck)

    // ---- head
    this.head.position.y = 0.345
    this.figure.add(this.head)

    const skull = new Mesh(new SphereGeometry(0.072, 26, 20), this.skinMat)
    skull.scale.set(0.95, 1.04, 0.9)
    this.head.add(skull)

    // Hair: back cap, fringe and two buns
    const hairBack = new Mesh(new SphereGeometry(0.079, 22, 16), this.hairMat)
    hairBack.scale.set(1.02, 1.04, 0.96)
    hairBack.position.set(0, 0.01, -0.014)
    this.head.add(hairBack)

    const fringe = new Mesh(new SphereGeometry(0.06, 18, 12), this.hairMat)
    fringe.scale.set(1.22, 0.52, 0.62)
    fringe.position.set(0, 0.052, 0.042)
    fringe.rotation.x = -0.25
    this.head.add(fringe)

    for (const side of [-1, 1]) {
      const sideLock = new Mesh(new CapsuleGeometry(0.014, 0.055, 4, 10), this.hairMat)
      sideLock.position.set(side * 0.068, -0.006, 0.03)
      sideLock.rotation.z = side * 0.12
      this.head.add(sideLock)

      const bun = new Mesh(new SphereGeometry(0.034, 16, 12), this.hairMat)
      bun.position.set(side * 0.072, 0.058, -0.012)
      this.head.add(bun)
    }

    // Eyes
    this.eyeL = new Mesh(new SphereGeometry(0.0125, 14, 12), this.eyeMat)
    this.eyeL.scale.set(1, 1.28, 0.55)
    this.eyeL.position.set(-0.027, 0.004, 0.062)
    this.head.add(this.eyeL)
    this.eyeR = this.eyeL.clone()
    this.eyeR.position.x = 0.027
    this.head.add(this.eyeR)

    // Mouth
    this.mouth = new Mesh(new SphereGeometry(0.009, 12, 10), this.mouthMat)
    this.mouth.scale.set(1.5, 0.5, 0.5)
    this.mouth.position.set(0, -0.034, 0.064)
    this.head.add(this.mouth)

    // Headset: band over the top, ear cups, mic arm
    const band = new Mesh(new TorusGeometry(0.077, 0.0055, 8, 28, Math.PI), this.suitMat)
    band.position.y = 0.004
    this.head.add(band)
    for (const side of [-1, 1]) {
      const cup = new Mesh(new CylinderGeometry(0.021, 0.021, 0.014, 16), this.suitMat)
      cup.rotation.z = Math.PI / 2
      cup.position.set(side * 0.076, 0.004, 0)
      this.head.add(cup)
    }
    const micArm = new Mesh(new CapsuleGeometry(0.0045, 0.045, 4, 8), micMat)
    micArm.position.set(0.048, -0.018, 0.052)
    micArm.rotation.z = -0.98
    micArm.rotation.y = -0.25
    this.head.add(micArm)
    const micTip = new Mesh(new SphereGeometry(0.0075, 10, 8), micMat)
    micTip.position.set(0.022, -0.038, 0.064)
    this.head.add(micTip)

    // ---- floating rings around the hologram
    this.ringMat = new MeshStandardMaterial({
      color: '#12384a',
      roughness: 0.3,
      emissive: new Color(CYAN),
      emissiveIntensity: 1.4,
    })
    const ringSpecs: Array<[number, number, number]> = [
      [0.128, 0.0045, 0.05],
      [0.16, 0.0035, 0.026],
    ]
    for (const [radius, tube, y] of ringSpecs) {
      const ring = new Mesh(new TorusGeometry(radius, tube, 8, 48), this.ringMat)
      ring.rotation.x = Math.PI / 2
      ring.position.y = y
      this.figure.add(ring)
      this.rings.push(ring)
    }

    // Two small orbiting octahedra (data motes)
    const moteMat = new MeshBasicMaterial({ color: '#c9fbff', toneMapped: false, transparent: true, opacity: 0.9 })
    for (let i = 0; i < 2; i++) {
      const bit = new Mesh(new OctahedronGeometry(0.013, 0), moteMat)
      bit.position.set(0.15, 0.24 + i * 0.1, 0)
      this.figure.add(bit)
      this.bits.push(bit)
    }

    // A thin scan sweep that rises through the figure
    this.scan = new Mesh(
      new TorusGeometry(0.085, 0.003, 6, 32),
      new MeshBasicMaterial({ color: '#e8feff', transparent: true, opacity: 0.45, toneMapped: false, depthWrite: false }),
    )
    this.scan.rotation.x = Math.PI / 2
    this.figure.add(this.scan)

    // A small dark plate behind, so the glow reads on the light desk.
    const pad = new Mesh(new BoxGeometry(0.3, 0.004, 0.3), new MeshStandardMaterial({ color: '#060d1a', roughness: 0.7 }))
    pad.position.y = 0.002
    this.group.add(pad)
  }

  /** Voice narration is playing: animate the mouth. */
  setSpeaking(on: boolean): void {
    this.speaking = on
  }

  /** React to a key press: a small bounce and a glow pulse. */
  react(correct: boolean): void {
    this.flash = 1
    this.flashGood = correct
  }

  /** How awake Vela is (0..1 follows the share of online systems). */
  setEnergy(ratio: number): void {
    this.energy = 0.55 + 0.45 * Math.max(0, Math.min(1, ratio))
  }

  update(dt: number, time: number): void {
    const step = Math.min(0.1, Math.max(0, dt))
    const e = this.energy

    // Bob and sway
    const bob = Math.sin(time * 1.35) * 0.009
    this.figure.position.y = 0.09 + bob + Math.sin(time * 0.9) * 0.004
    this.figure.rotation.y = Math.sin(time * 0.55) * 0.1
    this.head.rotation.z = Math.sin(time * 0.8) * 0.045

    // Rings spin; the scan ring climbs and repeats.
    this.rings.forEach((ring, i) => {
      ring.rotation.z = time * (i === 0 ? 0.55 : -0.35)
      ring.rotation.x = Math.PI / 2 + Math.sin(time * 0.7 + i) * 0.12
    })
    this.bits.forEach((bit, i) => {
      const a = time * (0.9 + i * 0.35) + i * 2.1
      bit.position.set(Math.cos(a) * 0.15, 0.22 + i * 0.11 + Math.sin(a * 1.7) * 0.03, Math.sin(a) * 0.15)
      bit.rotation.y = time * 2
      bit.rotation.x = time * 1.4
    })
    if (this.scan) {
      const cycle = (time * 0.22) % 1
      this.scan.position.y = 0.04 + cycle * 0.46
      const m = this.scan.material as MeshBasicMaterial
      m.opacity = 0.38 * Math.sin(cycle * Math.PI)
    }

    // Blink every ~4 seconds.
    const blinkCycle = time % 4.3
    const blink = blinkCycle > 4.14 ? 0.12 : 1
    if (this.eyeL && this.eyeR) {
      this.eyeL.scale.y = 1.28 * blink
      this.eyeR.scale.y = 1.28 * blink
    }

    // Mouth: chatter while speaking, small smile otherwise.
    if (this.mouth) {
      const chatter = this.speaking ? 0.35 + 0.75 * Math.abs(Math.sin(time * 13.5) * Math.sin(time * 5.1 + 0.7)) : 0.5
      this.mouth.scale.y = chatter * (this.speaking ? 1 : 1.2)
      this.mouth.scale.x = this.speaking ? 1.25 : 1.5
    }

    // Glow: energy + a pulse on each key press.
    if (this.flash > 0) this.flash = Math.max(0, this.flash - step * 3.4)
    const f = this.flash
    const pulse = 0.85 + 0.15 * Math.sin(time * 2.2)
    const talk = this.speaking ? 0.35 + 0.25 * Math.sin(time * 9) : 0
    this.suitMat.emissiveIntensity = 0.42 + 0.3 * e + talk + f * 0.8
    this.skinMat.emissiveIntensity = 0.34 + 0.22 * e + f * 0.5
    this.hairMat.emissiveIntensity = 0.38 + 0.25 * e + f * 0.6
    this.ringMat.emissiveIntensity = (0.95 + 0.55 * e) * pulse + f * 1.8
    this.baseRingMat.emissiveIntensity = 0.8 + 0.6 * e + f
    this.coneMat.opacity = 0.055 + 0.04 * e + talk * 0.05

    if (f > 0.02) {
      const tint = this.flashGood ? GOOD : BAD
      this.ringMat.emissive.copy(new Color(CYAN)).lerp(tint, Math.min(1, f * 1.3))
      this.baseRingMat.emissive.copy(new Color(CYAN)).lerp(tint, Math.min(1, f * 1.3))
    } else {
      this.ringMat.emissive.set(CYAN)
      this.baseRingMat.emissive.set(CYAN)
    }
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible
  }
}
