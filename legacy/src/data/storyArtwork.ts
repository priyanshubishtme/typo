import type { StoryChapter } from './story'

type SpriteKind = 'kabir' | 'mira' | 'vela' | 'cook' | 'cat' | 'static'

const COLORS = {
  ink: '#101322',
  navy: '#1b2944',
  cyan: '#66d5d7',
  amber: '#f5b25b',
  cream: '#f3dfb2',
  green: '#538b69',
  sea: '#326f91',
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, color = COLORS.cream): void {
  ctx.fillStyle = color
  ctx.font = '8px monospace'
  ctx.fillText(value, x, y)
}

function drawSprite(ctx: CanvasRenderingContext2D, kind: SpriteKind, x: number, floor: number, frame: number): void {
  const bob = kind === 'vela' && frame % 2 ? 1 : 0
  const y = floor - bob
  if (kind === 'cat') {
    box(ctx, x + 3, y - 10, 18, 8, '#aebdcb')
    box(ctx, x + 2, y - 17, 7, 8, '#aebdcb')
    box(ctx, x + 15, y - 17, 7, 8, '#aebdcb')
    box(ctx, x + 4, y - 14, 14, 9, '#c8d2dc')
    box(ctx, x + 7, y - 12, 2, 2, COLORS.ink)
    box(ctx, x + 14, y - 12, 2, 2, COLORS.ink)
    box(ctx, x + 20, y - 9, 5, frame % 2 ? 4 : 2, '#aebdcb')
    return
  }
  if (kind === 'static') {
    const bounce = frame % 2 ? 1 : 0
    box(ctx, x + 2, y - 13 - bounce, 16, 13, '#ae78c2')
    box(ctx, x + 5, y - 16 - bounce, 10, 3, '#ce91da')
    box(ctx, x + 5, y - 9 - bounce, 3, 3, '#ffe494')
    box(ctx, x + 12, y - 9 - bounce, 3, 3, '#ffe494')
    box(ctx, x + 6, y - 4 - bounce, 9, 2, '#4b3157')
    return
  }

  const palettes: Record<Exclude<SpriteKind, 'cat' | 'static'>, { skin: string; hair: string; top: string; leg: string }> = {
    kabir: { skin: '#bd8059', hair: '#25233a', top: '#c76f3b', leg: '#343749' },
    mira: { skin: '#ba856c', hair: '#443536', top: '#7898aa', leg: '#43566c' },
    vela: { skin: '#bdf4ef', hair: '#59cbd6', top: '#328d9b', leg: '#256a79' },
    cook: { skin: '#b97b5c', hair: '#e4d8c6', top: '#eee3d2', leg: '#574a49' },
  }
  const p = palettes[kind]
  box(ctx, x + 5, y - 25, 12, 12, p.skin)
  box(ctx, x + 4, y - 28, 14, 5, p.hair)
  box(ctx, x + 3, y - 20, 3, 5, p.hair)
  box(ctx, x + 15, y - 20, 3, 5, p.hair)
  box(ctx, x + 8, y - 20, 2, 2, COLORS.ink)
  box(ctx, x + 13, y - 20, 2, 2, COLORS.ink)
  box(ctx, x + 4, y - 12, 14, 11, p.top)
  box(ctx, x + 1, y - 11, 4, 9, p.top)
  box(ctx, x + 17, y - 11, 4, 9, p.top)
  box(ctx, x + 6, y - 2, 4, 7, p.leg)
  box(ctx, x + 13, y - 2, 4, 7, p.leg)
  if (kind === 'mira') {
    box(ctx, x + 1, y - 30, 20, 3, '#d6e5e9')
    box(ctx, x + 1, y - 29, 3, 10, '#d6e5e9')
    box(ctx, x + 18, y - 29, 3, 10, '#d6e5e9')
  }
  if (kind === 'vela') {
    box(ctx, x + 2, y - 31, 4, 4, COLORS.cyan)
    box(ctx, x + 16, y - 31, 4, 4, COLORS.cyan)
    box(ctx, x + 2, y - 29, 3, 4, '#a8ffff')
    box(ctx, x + 17, y - 29, 3, 4, '#a8ffff')
  }
  if (kind === 'cook') box(ctx, x + 2, y - 31, 18, 4, COLORS.cream)
}

function drawDesk(ctx: CanvasRenderingContext2D, frame: number): void {
  box(ctx, 0, 0, 320, 180, '#171b2e')
  box(ctx, 0, 0, 320, 110, '#202a46')
  for (let i = 0; i < 8; i++) box(ctx, 18 + i * 36, 20 + (i % 3) * 7, 2, 2, i % 2 ? '#f5b25b' : '#9fbde0')
  box(ctx, 205, 18, 92, 63, '#101725')
  box(ctx, 211, 24, 80, 51, '#4b735f')
  box(ctx, 216, 49, 67, 21, '#326f91')
  box(ctx, 0, 112, 320, 68, '#342f3b')
  box(ctx, 0, 111, 320, 5, '#d09553')
  box(ctx, 20, 76, 115, 35, '#101725')
  box(ctx, 25, 81, 105, 25, '#294654')
  text(ctx, 'SIGNAL / 01', 34, 96, COLORS.cyan)
  box(ctx, 143, 92, 9, 20, '#eab95f')
  box(ctx, 140, 88, 15, 5, '#ffe094')
  box(ctx, 208, 122, 70, 4, '#71809b')
  box(ctx, 194, 128, 99, 8, '#9e7547')
  box(ctx, 10, 131, 117, 6, '#101725')
  for (let i = 0; i < 6; i++) box(ctx, 18 + i * 17, 139, 12, 7, i % 2 ? '#60718c' : '#8896ac')
  drawSprite(ctx, 'kabir', 162, 162, frame)
  drawSprite(ctx, 'vela', 120, 110, frame)
  drawSprite(ctx, 'cat', 280, 130, frame)
  drawSprite(ctx, 'static', 80 + (frame % 2) * 3, 140, frame)
}

function drawIslandMap(ctx: CanvasRenderingContext2D, frame: number): void {
  box(ctx, 0, 0, 320, 180, '#193d52')
  box(ctx, 0, 0, 320, 35, '#1b2944')
  text(ctx, 'ISLAND / ROUTE 0600', 13, 20, COLORS.cyan)
  box(ctx, 0, 132, 320, 48, '#214a5e')
  box(ctx, 40, 43, 232, 93, '#597f59')
  box(ctx, 65, 36, 180, 108, '#719364')
  box(ctx, 93, 49, 127, 78, '#87a36d')
  box(ctx, 128, 75, 58, 44, '#9aab70')
  for (let i = 0; i < 6; i++) box(ctx, 100 + i * 19, 47 + (i % 3) * 20, 10, 7, '#456b52')
  ctx.strokeStyle = COLORS.amber
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(101, 111)
  ctx.lineTo(141, 91)
  ctx.lineTo(184, 98)
  ctx.lineTo(226, 72)
  ctx.stroke()
  box(ctx, 221, 55, 37, 25, '#262b39')
  box(ctx, 226, 59, 27, 16, '#f2b66c')
  box(ctx, 236, 51, 9, 5, '#d9d4c6')
  text(ctx, 'BUS', 231, 70, '#553e36')
  text(ctx, 'SEA', 257, 157, '#a8e1e2')
  drawSprite(ctx, 'mira', 229, 129, frame)
  drawSprite(ctx, 'static', 74, 115, frame)
}

function drawCoast(ctx: CanvasRenderingContext2D, frame: number, final = false): void {
  box(ctx, 0, 0, 320, 180, '#1b2944')
  for (let i = 0; i < 12; i++) box(ctx, (i * 37) % 310, 14 + (i * 19) % 56, 2, 2, '#f3dfb2')
  box(ctx, 0, 86, 320, 48, '#326f91')
  box(ctx, 0, 102, 320, 4, '#72b5c0')
  box(ctx, 0, 133, 320, 47, '#37394a')
  box(ctx, 0, 134, 320, 3, '#f0ce84')
  for (let i = 0; i < 8; i++) box(ctx, 16 + i * 42, 149 + i % 2, 16, 3, '#d4c39d')
  box(ctx, 30, 61, 110, 30, '#1d2434')
  box(ctx, 41, 52, 82, 16, '#2b3345')
  if (final) {
    box(ctx, 254, 79, 4, 54, '#d8b576')
    box(ctx, 239, 68, 51, 22, '#ede0b7')
    text(ctx, 'COAST', 247, 82, '#334154')
    drawSprite(ctx, 'kabir', 122, 151, frame)
    drawSprite(ctx, 'vela', 177, 115, frame)
    drawSprite(ctx, 'cat', 72, 131, frame)
  }
  drawSprite(ctx, 'mira', final ? 213 : 174, 151, frame)
  if (!final) drawSprite(ctx, 'static', 91, 135, frame)
}

function drawDiner(ctx: CanvasRenderingContext2D, frame: number): void {
  box(ctx, 0, 0, 320, 180, '#342e42')
  box(ctx, 0, 0, 320, 113, '#594957')
  for (let y = 110; y < 180; y += 14) {
    for (let x = 0; x < 320; x += 16) box(ctx, x, y, 16, 14, ((x / 16 + y / 14) % 2) ? '#d2ad86' : '#8c6f71')
  }
  box(ctx, 28, 20, 115, 56, '#161b28')
  box(ctx, 34, 26, 103, 44, '#214a5e')
  box(ctx, 42, 51, 85, 19, '#df8b53')
  box(ctx, 154, 36, 142, 14, '#bd7650')
  box(ctx, 164, 50, 124, 38, '#ebbd78')
  box(ctx, 150, 88, 155, 9, '#f4d396')
  box(ctx, 165, 92, 4, 44, '#714e49')
  box(ctx, 276, 92, 4, 44, '#714e49')
  box(ctx, 54, 91, 4, 17, '#eab95f')
  box(ctx, 46, 86, 21, 7, '#ffe4a0')
  drawSprite(ctx, 'mira', 94, 146, frame)
  drawSprite(ctx, 'cook', 206, 132, frame)
  drawSprite(ctx, 'cat', 39, 78, frame)
  text(ctx, 'OPEN', 240, 32, COLORS.amber)
  text(ctx, 'COFFEE / WARM', 18, 169, COLORS.cream)
}

function drawOffice(ctx: CanvasRenderingContext2D, frame: number): void {
  box(ctx, 0, 0, 320, 180, '#282b3c')
  box(ctx, 0, 0, 320, 112, '#34384b')
  box(ctx, 25, 24, 102, 62, '#101725')
  box(ctx, 31, 30, 90, 50, '#526d62')
  box(ctx, 39, 38, 74, 4, '#b8bc94')
  box(ctx, 39, 49, 58, 3, '#a7b48a')
  box(ctx, 39, 59, 66, 3, '#a7b48a')
  box(ctx, 235, 21, 54, 34, '#101725')
  box(ctx, 240, 26, 44, 24, '#283d48')
  text(ctx, '0600', 246, 42, COLORS.amber)
  box(ctx, 0, 118, 320, 9, '#ae7749')
  box(ctx, 18, 127, 284, 53, '#493b3d')
  box(ctx, 161, 98, 94, 18, '#131b2b')
  box(ctx, 169, 102, 78, 10, '#54666a')
  text(ctx, 'LAST SIGNAL', 177, 110, COLORS.cyan)
  drawSprite(ctx, 'kabir', 90, 161, frame)
  box(ctx, 48, 129, 22, 8, '#dfc491')
  box(ctx, 226, 87, 4, 28, '#d79d56')
  box(ctx, 219, 80, 18, 8, '#f4d38b')
}

function drawSpace(ctx: CanvasRenderingContext2D, frame: number): void {
  box(ctx, 0, 0, 320, 180, '#101322')
  for (let i = 0; i < 48; i++) {
    const x = (i * 71 + 17) % 320
    const y = (i * 37 + 11) % 145
    box(ctx, x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2, i % 3 ? '#d9d9c6' : '#e69c8d')
  }
  box(ctx, 210, 22, 66, 66, '#c99972')
  box(ctx, 218, 27, 60, 58, '#ac7892')
  box(ctx, 0, 137, 320, 43, '#44394a')
  box(ctx, 0, 148, 320, 32, '#6c5259')
  box(ctx, 0, 146, 320, 4, '#dfa377')
  drawSprite(ctx, 'mira', 145, 153, frame)
  drawSprite(ctx, 'static', 78, 113, frame)
  text(ctx, 'SIGNAL > ALIVE', 12, 169, COLORS.cyan)
}

export function drawStoryArtwork(canvas: HTMLCanvasElement, chapter: StoryChapter, frame = 0): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('A 2D canvas is required to draw the original story artwork.')
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  ctx.scale(canvas.width / 320, canvas.height / 180)
  switch (chapter.scene) {
    case 'desk':
      drawDesk(ctx, frame)
      break
    case 'island-map':
      drawIslandMap(ctx, frame)
      break
    case 'coast':
      drawCoast(ctx, frame)
      break
    case 'diner':
      drawDiner(ctx, frame)
      break
    case 'office':
      drawOffice(ctx, frame)
      break
    case 'space':
      drawSpace(ctx, frame)
      break
    case 'coast-road':
      drawCoast(ctx, frame, true)
      break
  }
  ctx.restore()
}
