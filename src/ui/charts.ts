import { KEYBOARD_LAYOUT, statKeyForChar } from '../engine/keyboard'
import type { SecondSample } from '../engine/typingEngine'
import type { KeyStat } from '../state/store'
import { esc } from './dom'

export interface ChartSeries {
  points: Array<{ x: number; y: number }>
  color: string
  dashed?: boolean
  label?: string
}

export interface LineChartOptions {
  series: ChartSeries[]
  width?: number
  height?: number
  yMax?: number
  xMax?: number
  xLabel?: string
  yLabel?: string
  emptyText?: string
}

/** SVG line chart for test results and WPM history. */
export function lineChartSvg(options: LineChartOptions): string {
  const width = options.width ?? 640
  const height = options.height ?? 220
  const padL = 40
  const padR = 14
  const padT = 16
  const padB = 30
  const plotW = width - padL - padR
  const plotH = height - padT - padB
  const allPoints = options.series.flatMap((s) => s.points)
  if (!allPoints.length) {
    return `<div class="chart-empty">${esc(options.emptyText ?? 'No data yet.')}</div>`
  }
  const maxX = Math.max(1, options.xMax ?? Math.max(...allPoints.map((p) => p.x)))
  const maxYraw = Math.max(1, options.yMax ?? Math.max(...allPoints.map((p) => p.y)))
  // Round the Y axis up to a friendly step.
  const step = maxYraw <= 20 ? 5 : maxYraw <= 50 ? 10 : maxYraw <= 100 ? 20 : maxYraw <= 200 ? 40 : 50
  const maxY = Math.ceil((maxYraw * 1.08) / step) * step
  const px = (x: number) => padL + (x / maxX) * plotW
  const py = (y: number) => padT + plotH - (Math.max(0, Math.min(y, maxY)) / maxY) * plotH

  let grid = ''
  const ticks = 4
  for (let i = 0; i <= ticks; i++) {
    const val = (maxY / ticks) * i
    const y = py(val)
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(148,180,255,.10)" stroke-width="1"/>`
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="chart-axis">${Math.round(val)}</text>`
  }
  // X labels: up to 6 evenly spaced
  const xTickCount = Math.min(6, Math.max(2, Math.round(maxX / (maxX <= 10 ? 2 : maxX <= 60 ? 15 : 60))))
  const xStep = maxX / xTickCount
  for (let i = 0; i <= xTickCount; i++) {
    const val = Math.round(xStep * i)
    const x = px(val)
    grid += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="chart-axis">${val}</text>`
  }

  let lines = ''
  let dots = ''
  for (const series of options.series) {
    const pts = series.points.slice().sort((a, b) => a.x - b.x)
    if (!pts.length) continue
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`).join(' ')
    lines += `<path d="${path}" fill="none" stroke="${series.color}" stroke-width="${series.dashed ? 1.6 : 2.4}" stroke-linecap="round" stroke-linejoin="round" ${series.dashed ? 'stroke-dasharray="5 5"' : ''}/>`
    if (!series.dashed && pts.length <= 60) {
      dots += `<circle cx="${px(pts[pts.length - 1].x).toFixed(1)}" cy="${py(pts[pts.length - 1].y).toFixed(1)}" r="4" fill="${series.color}"/>`
    }
  }

  const labels = options.series
    .filter((s) => s.label)
    .map((s) => `<span class="chart-legend-item"><i style="background:${s.color}"></i>${esc(s.label!)}</span>`)
    .join('')

  return `
    <div class="chart-wrap">
      <svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart">
        ${grid}${lines}${dots}
        ${options.yLabel ? `<text x="10" y="12" class="chart-axis">${esc(options.yLabel)}</text>` : ''}
        ${options.xLabel ? `<text x="${width - padR}" y="12" text-anchor="end" class="chart-axis">${esc(options.xLabel)}</text>` : ''}
      </svg>
      ${labels ? `<div class="chart-legend">${labels}</div>` : ''}
    </div>`
}

/**
 * Speed curve for one test: net WPM (running average of correct speed, like
 * Monkeytype's wpm line) and raw WPM (momentary speed, dashed).
 */
export function testChartSvg(
  series: SecondSample[],
  options: { xMax: number; width?: number; height?: number },
): string {
  if (series.length < 2) {
    return `<div class="chart-empty">This test lasted less than two seconds, so there is no speed curve to draw.</div>`
  }
  let sum = 0
  const net = series.map((s, i) => {
    sum += s.netWpm
    return { x: s.second, y: Math.round((sum / (i + 1)) * 10) / 10 }
  })
  const raw = series.map((s) => ({ x: s.second, y: s.rawWpm }))
  return lineChartSvg({
    series: [
      { points: raw, color: '#8ea3c4', dashed: true, label: 'Raw WPM (each second)' },
      { points: net, color: '#7ef0b2', label: 'Net WPM (running average)' },
    ],
    xMax: Math.max(2, options.xMax),
    width: options.width ?? 760,
    height: options.height ?? 230,
    xLabel: 'seconds',
  })
}

/** Keyboard heat map: keys coloured by miss rate. */
export function keyboardHeatmapHtml(keyStats: Record<string, KeyStat>): string {
  const rows = KEYBOARD_LAYOUT.map((row) => {
    const keys = row
      .map((key) => {
        const widthU = key.width
        if (key.kind === 'mod') {
          return `<span class="hm-key mod" style="flex:${widthU} 1 0" aria-hidden="true"></span>`
        }
        const statKey = statKeyForChar(key.base)
        const stat = keyStats[statKey]
        let style = ''
        let title = `${key.base}: no data yet`
        let cls = 'hm-key'
        if (stat && stat.attempts > 0) {
          const rate = stat.misses / stat.attempts
          const t = Math.min(1, rate / 0.25)
          const r = Math.round(126 + (255 - 126) * t)
          const g = Math.round(240 + (107 - 240) * t)
          const b = Math.round(178 + (122 - 178) * t)
          const alpha = 0.16 + t * 0.62
          style = `background:rgba(${r},${g},${b},${alpha.toFixed(2)});border-color:rgba(${r},${g},${b},${(0.35 + t * 0.5).toFixed(2)})`
          title = `${key.base}: ${stat.misses} misses of ${stat.attempts} (${Math.round(rate * 100)}% missed)`
          if (rate >= 0.12) cls += ' hot'
        }
        const baseLabel = key.base.length === 1 && key.base >= 'a' && key.base <= 'z' ? key.base.toUpperCase() : key.base
        return `<span class="${cls}" style="flex:${widthU} 1 0;${style}" title="${esc(title)}">${esc(baseLabel)}</span>`
      })
      .join('')
    return `<div class="hm-row">${keys}</div>`
  }).join('')
  return `<div class="heatmap" role="img" aria-label="Keyboard heat map of missed keys">${rows}</div>`
}
