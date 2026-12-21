// Dev helper: open a URL in headless Edge/Chromium and save a screenshot.
// Usage: node scripts/dev-shot.mjs <url> <out.png> [waitMs] [width] [height] [evalJs]
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const [url, out, waitMs = '3500', width = '1440', height = '900', evalJs = ''] = process.argv.slice(2)
if (!url || !out) {
  console.error('usage: node scripts/dev-shot.mjs <url> <out.png> [waitMs] [width] [height] [evalJs]')
  process.exit(2)
}

const candidates = [
  process.env.BROWSER_EXE,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(Boolean)
const executablePath = candidates.find((p) => existsSync(p))
if (!executablePath) {
  console.error('No browser found. Set BROWSER_EXE to Edge or Chrome.')
  process.exit(2)
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: [
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--disable-gpu-sandbox',
    '--autoplay-policy=no-user-gesture-required',
  ],
})
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } })
const logs = []
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))
await page.goto(url, { waitUntil: 'load', timeout: 60000 })
await page.waitForTimeout(Number(waitMs))
if (evalJs) {
  try {
    const res = await page.evaluate(evalJs)
    if (res !== undefined) console.log('eval:', typeof res === 'string' ? res : JSON.stringify(res))
  } catch (e) {
    console.log('eval error:', e.message)
  }
  await page.waitForTimeout(1200)
}
mkdirSync(dirname(out), { recursive: true })
await page.screenshot({ path: out })
console.log(logs.slice(-25).join('\n'))
await browser.close()
