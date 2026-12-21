import {
  BoxGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NearestFilter,
  PlaneGeometry,
  SRGBColorSpace,
} from 'threepipe'

export class StoryDisplay3D {
  readonly group = new Group()

  private readonly screenMaterial: MeshBasicMaterial
  private texture: CanvasTexture | null = null
  private canvas: HTMLCanvasElement | null = null

  constructor() {
    this.group.name = 'last-signal-display'
    this.group.position.set(4.13, 2.45, -4.53)
    this.group.visible = false

    const frame = new Mesh(
      new BoxGeometry(2.65, 1.68, 0.13),
      new MeshStandardMaterial({ color: '#202b43', roughness: 0.36, metalness: 0.72 }),
    )
    this.group.add(frame)

    const rim = new Mesh(
      new BoxGeometry(2.47, 1.5, 0.035),
      new MeshStandardMaterial({ color: '#b27c48', roughness: 0.42, metalness: 0.55 }),
    )
    rim.position.z = 0.076
    this.group.add(rim)

    this.screenMaterial = new MeshBasicMaterial({ color: '#101322', toneMapped: false })
    const screen = new Mesh(new PlaneGeometry(2.36, 1.34), this.screenMaterial)
    screen.position.z = 0.098
    this.group.add(screen)
  }

  setCanvas(canvas: HTMLCanvasElement | null): void {
    if (canvas && canvas === this.canvas && this.texture) {
      this.texture.needsUpdate = true
      return
    }
    if (!canvas && !this.canvas) {
      this.group.visible = false
      return
    }
    this.texture?.dispose()
    this.texture = null
    this.canvas = canvas
    this.screenMaterial.map = null
    this.screenMaterial.color.set('#101322')
    if (!canvas) {
      this.group.visible = false
      this.screenMaterial.needsUpdate = true
      return
    }

    this.screenMaterial.color.set('#ffffff')
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.magFilter = NearestFilter
    texture.minFilter = NearestFilter
    texture.generateMipmaps = false
    texture.needsUpdate = true
    this.texture = texture
    this.screenMaterial.map = texture
    this.screenMaterial.needsUpdate = true
    this.group.visible = true
  }

  dispose(): void {
    this.setCanvas(null)
  }
}
