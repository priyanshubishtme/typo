// Temporary Phase 2 stage harness: shows the 3D station with a debug overlay.
// Replaced by the full app shell in Phase 3.
import './styles/main.css'
import { StationScene, type GraphicsLevel, type StationView } from './three/station'
import { SYSTEMS, type SystemId } from './data/systems'

const DEMO = 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.'

export async function startDevStage(): Promise<void> {
  const app = document.getElementById('app')
  if (!app) return
  const params = new URLSearchParams(location.search)
  app.innerHTML = `
    <div class="dev-stage">
      <canvas id="stage-canvas"></canvas>
      <div class="dev-hud">
        <div class="dev-title">Kestrel Station — 3D stage check</div>
        <div class="dev-row" id="dev-views">
          <button data-view="operator">Operator</button>
          <button data-view="overview">Overview</button>
          <button data-view="home">Home</button>
          <button data-view="window">Window</button>
        </div>
        <div class="dev-row" id="dev-graphics">
          <button data-g="high">High</button>
          <button data-g="medium">Medium</button>
          <button data-g="low">Low</button>
        </div>
        <div class="dev-row" id="dev-systems"></div>
        <div class="dev-row">
          <button id="dev-type">Simulate: type demo</button>
          <button id="dev-motion">Reduced motion: off</button>
        </div>
        <div class="dev-demo" id="dev-demo"></div>
        <pre class="dev-status" id="dev-status">booting…</pre>
      </div>
    </div>
  `
  const canvas = document.getElementById('stage-canvas') as HTMLCanvasElement
  const status = document.getElementById('dev-status') as HTMLPreElement
  const demoEl = document.getElementById('dev-demo') as HTMLDivElement

  const graphics = (params.get('g') as GraphicsLevel) || 'high'
  const view = (params.get('view') as StationView) || 'operator'
  const onlineParam = params.get('online')
  const online = onlineParam === 'all' ? SYSTEMS.map((s) => s.id) : onlineParam ? (onlineParam.split(',') as SystemId[]) : []
  const reducedMotion = params.get('motion') === '0' ? false : params.get('reduced') === '1' || false
  const hands = params.get('hands') !== '0'
  const guide = params.get('guide') !== '0'

  const station = await StationScene.create({ canvas, graphics, view, online, reducedMotion, hands, guide })
  ;(window as unknown as Record<string, unknown>).__station = station
  try {
    await Promise.all([
      document.fonts.load('700 32px "JetBrains Mono"'),
      document.fonts.load('600 15px "Space Grotesk"'),
    ])
  } catch {
    /* fonts optional */
  }

  let demoIndex = 0
  const renderDemo = () => {
    demoEl.innerHTML = [...DEMO]
      .map((ch, i) => {
        const cls = i < demoIndex ? 'done' : i === demoIndex ? 'cur' : ''
        return `<span class="${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`
      })
      .join('')
  }
  renderDemo()
  station.setExpectedChar(DEMO[demoIndex])

  const refreshStatus = () => {
    status.textContent = JSON.stringify(station.debugState(), null, 1)
  }
  setInterval(refreshStatus, 500)

  // Buttons
  document.querySelectorAll<HTMLButtonElement>('#dev-views button').forEach((btn) => {
    btn.onclick = () => station.setView(btn.dataset.view as StationView)
  })
  document.querySelectorAll<HTMLButtonElement>('#dev-graphics button').forEach((btn) => {
    btn.onclick = () => station.setGraphics(btn.dataset.g as GraphicsLevel)
  })
  const sysRow = document.getElementById('dev-systems') as HTMLDivElement
  for (const sys of SYSTEMS) {
    const btn = document.createElement('button')
    btn.textContent = sys.name
    btn.style.borderColor = sys.color
    btn.onclick = () => {
      station.bringOnline(sys.id)
      station.settle()
    }
    sysRow.appendChild(btn)
  }

  let reduced = reducedMotion
  const motionBtn = document.getElementById('dev-motion') as HTMLButtonElement
  motionBtn.onclick = () => {
    reduced = !reduced
    station.setReducedMotion(reduced)
    motionBtn.textContent = `Reduced motion: ${reduced ? 'on' : 'off'}`
  }

  ;(document.getElementById('dev-type') as HTMLButtonElement).onclick = () => {
    demoIndex = 0
    renderDemo()
    station.setExpectedChar(DEMO[0])
  }

  window.addEventListener('keydown', (e) => {
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const expected = DEMO[demoIndex]
      const ok = e.key === expected
      station.onKey(e.key, ok)
      if (ok) demoIndex = Math.min(DEMO.length, demoIndex + 1)
      renderDemo()
      station.setExpectedChar(DEMO[demoIndex] ?? null)
      e.preventDefault()
    } else if (e.key === 'Backspace') {
      demoIndex = Math.max(0, demoIndex - 1)
      renderDemo()
      station.setExpectedChar(DEMO[demoIndex] ?? null)
      e.preventDefault()
    }
  })

  refreshStatus()
}
