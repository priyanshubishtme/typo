import type { ScreenContext, ScreenInstance } from '../../app'
import { sfx, voice } from '../../audio/sound'
import { STORY_COUNT } from '../../data/story'
import { dayKey, type GraphicsSetting, type Settings } from '../../state/store'
import { ICONS, esc } from '../dom'

const VELA_TEST_LINE = 'All systems are online, Operator. This is how I will sound when I speak to you.'

const GRAPHICS_TEXT: Record<GraphicsSetting, string> = {
  high: 'High — glow, reflections, shading and smoother edges. Needs a graphics card.',
  medium: 'Medium — soft glow only. Good balance for most laptops.',
  low: 'Low — no extra effects. Fastest, best for old machines.',
}

export function settingsScreen(ctx: ScreenContext): ScreenInstance {
  const { app, root } = ctx
  const store = app.store

  app.setStationView('overview')

  root.innerHTML = `
    <section class="page settings-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">CONSOLE SETTINGS · SAVED ON THIS DEVICE</p>
          <h1>Tune the station.</h1>
          <p class="lead">Graphics, motion, sound and your saved data. Changes apply at once and stay on this device.</p>
        </div>
      </div>

      <div class="settings-grid">
        <section class="glass set-card" aria-label="Graphics and motion">
          <header class="set-head"><p class="eyebrow">DISPLAY</p><h3>Graphics and motion</h3></header>

          <div class="set-row">
            <div class="set-label"><b>Graphics level</b><span>How much 3D detail the station draws.</span></div>
            <div class="seg" data-seg="graphics" role="group" aria-label="Graphics level">
              <button type="button" data-val="high">High</button>
              <button type="button" data-val="medium">Medium</button>
              <button type="button" data-val="low">Low</button>
            </div>
          </div>
          <p class="set-note" data-gfx-note></p>

          <div class="set-row">
            <div class="set-label"><b>2D view</b><span>Turn off the 3D station and use the flat 2D scene with a 2D keyboard.</span></div>
            <label class="switch"><input type="checkbox" data-toggle="fallback2d" aria-label="Use 2D view"><span></span></label>
          </div>

          <div class="set-row">
            <div class="set-label"><b>Reduced motion</b><span>Stops camera moves, caret blinking and flashes.</span></div>
            <div class="seg" data-seg="motion" role="group" aria-label="Reduced motion">
              <button type="button" data-val="system">System</button>
              <button type="button" data-val="on">On</button>
              <button type="button" data-val="off">Off</button>
            </div>
          </div>
          <p class="set-note" data-motion-note></p>

          <div class="set-row">
            <div class="set-label"><b>Finger colour guide</b><span>Colours keys and fingers by which finger should press them.</span></div>
            <label class="switch"><input type="checkbox" data-toggle="colorGuide" aria-label="Finger colour guide"><span></span></label>
          </div>

          <div class="set-row">
            <div class="set-label"><b>3D hands</b><span>Show the operator gloves over the 3D keyboard.</span></div>
            <label class="switch"><input type="checkbox" data-toggle="showHands" aria-label="Show 3D hands"><span></span></label>
          </div>

          <div class="set-row">
            <div class="set-label"><b>Typing text size</b><span>Size of the text you type in lessons, tests and games.</span></div>
            <div class="seg" data-seg="textScale" role="group" aria-label="Typing text size">
              <button type="button" data-val="normal">Normal</button>
              <button type="button" data-val="large">Large</button>
            </div>
          </div>
        </section>

        <section class="glass set-card" aria-label="Sound and voice">
          <header class="set-head"><p class="eyebrow">SOUND &amp; VOICE</p><h3>Sound and narrator</h3></header>

          <div class="set-row slider-row">
            <div class="set-label"><b>Keyboard sounds</b><span>Keys and space bar.</span></div>
            <div class="slider-wrap">
              <input type="range" min="0" max="100" step="1" data-slider="volKeyboard" aria-label="Keyboard sound volume">
              <span class="slider-val" data-val="volKeyboard">60%</span>
              <button class="btn btn-ghost btn-xs" type="button" data-test="key">Test</button>
            </div>
          </div>

          <div class="set-row slider-row">
            <div class="set-label"><b>Game effects</b><span>Seals, alarms, chimes and game sounds.</span></div>
            <div class="slider-wrap">
              <input type="range" min="0" max="100" step="1" data-slider="volEffects" aria-label="Game effects volume">
              <span class="slider-val" data-val="volEffects">60%</span>
              <button class="btn btn-ghost btn-xs" type="button" data-test="fx">Test</button>
            </div>
          </div>

          <div class="set-row">
            <div class="set-label"><b>Narrator voice</b><span>Vela reads system lines and story chapters.</span></div>
            <label class="switch"><input type="checkbox" data-toggle="voiceOn" aria-label="Narrator voice"><span></span></label>
          </div>

          <div class="set-row slider-row">
            <div class="set-label"><b>Narrator volume</b><span>Loudness of Vela's voice.</span></div>
            <div class="slider-wrap">
              <input type="range" min="0" max="100" step="1" data-slider="volVoice" aria-label="Narrator voice volume">
              <span class="slider-val" data-val="volVoice">80%</span>
              <button class="btn btn-ghost btn-xs" type="button" data-test="voice">${ICONS.speaker} Test</button>
            </div>
          </div>

          <div class="set-row">
            <div class="set-label"><b>Read Vela's lines aloud</b><span>Speak the caption when a system comes online or a chapter opens.</span></div>
            <label class="switch"><input type="checkbox" data-toggle="narrationOn" aria-label="Read Vela's lines aloud"><span></span></label>
          </div>
          <p class="set-note" data-voice-note></p>
        </section>

        <section class="glass set-card" aria-label="Saved data">
          <header class="set-head"><p class="eyebrow">DATA</p><h3>Your saved progress</h3></header>
          <p class="set-note" data-data-note></p>
          <div class="data-actions">
            <button class="btn btn-ghost" type="button" data-action="export">Export backup (.json)</button>
            <button class="btn btn-ghost" type="button" data-action="import">Import backup</button>
            <input type="file" accept=".json,application/json" data-import-file hidden>
          </div>
          <div class="data-actions danger-row">
            <button class="btn btn-danger" type="button" data-action="reset-progress">Reset progress</button>
            <button class="btn btn-danger" type="button" data-action="reset-all">Reset everything</button>
          </div>
          <p class="set-note">No account, no cloud. Progress lives in this browser only. Export a backup before you clear your browser data.</p>
        </section>

        <section class="glass set-card" aria-label="Controls and about">
          <header class="set-head"><p class="eyebrow">CONTROLS &amp; ABOUT</p><h3>Keys and credits</h3></header>
          <dl class="keys-help">
            <div><dt><kbd>Esc</kbd></dt><dd>Leave a lesson or game run. Close a dialog.</dd></div>
            <div><dt><kbd>Enter</kbd></dt><dd>Start or replay a game run.</dd></div>
            <div><dt><kbd>Backspace</kbd></dt><dd>Fix a wrong letter in tests and Pulse Run. Blocked in lessons and accuracy drills.</dd></div>
            <div><dt><kbd>Tab</kbd></dt><dd>Move through buttons and links. Typing text stays on the page, so you can simply type.</dd></div>
          </dl>
          <p class="set-note">All lessons, story text, 3D art and sounds are original to Kestrel Station. Fonts: Space Grotesk and JetBrains Mono (SIL OFL 1.1). 3D engine: Threepipe and webgi-plugins (Apache-2.0).</p>
        </section>
      </div>
    </section>`

  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T
  const gfxNote = $('[data-gfx-note]')
  const motionNote = $('[data-motion-note]')
  const voiceNote = $('[data-voice-note]')
  const dataNote = $('[data-data-note]')

  const sync = () => {
    const s: Settings = store.settings
    root.querySelectorAll<HTMLButtonElement>('[data-seg="graphics"] button').forEach((b) => {
      const on = b.dataset.val === s.graphics
      b.classList.toggle('on', on)
      b.setAttribute('aria-pressed', String(on))
    })
    gfxNote.textContent = GRAPHICS_TEXT[s.graphics] + (app.stationState === 'failed' ? ' 3D is not available in this browser, so the 2D view is used.' : '')

    root.querySelectorAll<HTMLButtonElement>('[data-seg="motion"] button').forEach((b) => {
      const v = s.reducedMotion === null ? 'system' : s.reducedMotion ? 'on' : 'off'
      const on = b.dataset.val === v
      b.classList.toggle('on', on)
      b.setAttribute('aria-pressed', String(on))
    })
    const sysPrefers = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    motionNote.textContent = `Reduced motion is ${app.reducedMotion() ? 'ON' : 'OFF'} right now. Your system asks for it to be ${sysPrefers ? 'ON' : 'OFF'}.`

    root.querySelectorAll<HTMLButtonElement>('[data-seg="textScale"] button').forEach((b) => {
      const on = b.dataset.val === s.textScale
      b.classList.toggle('on', on)
      b.setAttribute('aria-pressed', String(on))
    })

    root.querySelectorAll<HTMLInputElement>('[data-toggle]').forEach((input) => {
      const key = input.dataset.toggle as keyof Settings
      input.checked = !!s[key]
    })

    const sliders: Array<keyof Settings> = ['volKeyboard', 'volEffects', 'volVoice']
    for (const key of sliders) {
      const input = root.querySelector<HTMLInputElement>(`[data-slider="${key}"]`)
      const label = root.querySelector<HTMLElement>(`[data-val="${key}"]`)
      const value = Math.round((s[key] as number) * 100)
      if (input && document.activeElement !== input) input.value = String(value)
      if (label) label.textContent = `${value}%`
    }

    const supported = voice.isSupported()
    voiceNote.textContent = supported
      ? !s.voiceOn || s.volVoice <= 0.001
        ? 'Narrator is silent. No lines will be read aloud.'
        : !s.narrationOn
          ? 'Automatic lines are off. Use Play voice or Test to hear Vela.'
          : `Narrator ready: ${voice.voiceName() || 'system English voice'}.`
      : 'This browser has no speech voice. The narrator is text-only (captions still show).'
    root.querySelectorAll<HTMLButtonElement>('[data-test="voice"]').forEach((b) => {
      b.disabled = !supported || !s.voiceOn
    })

    const passed = store.passedCount()
    const tests = store.state.tests.length
    const games = Object.values(store.state.games).reduce((sum, g) => sum + (g?.plays ?? 0), 0)
    const chapters = Object.keys(store.state.chaptersRead).length
    dataNote.textContent = `Saved on this device: ${passed} lessons passed · ${tests} test${tests === 1 ? '' : 's'} · ${games} game run${games === 1 ? '' : 's'} · ${chapters} of ${STORY_COUNT} chapters read.`
  }

  const patch = (p: Partial<Settings>) => {
    store.updateSettings(p)
    sync()
  }

  root.querySelectorAll<HTMLButtonElement>('[data-seg="graphics"] button').forEach((b) =>
    b.addEventListener('click', () => {
      patch({ graphics: b.dataset.val as GraphicsSetting })
      sfx.play('ui')
    }),
  )
  root.querySelectorAll<HTMLButtonElement>('[data-seg="motion"] button').forEach((b) =>
    b.addEventListener('click', () => {
      const v = b.dataset.val
      patch({ reducedMotion: v === 'system' ? null : v === 'on' })
      sfx.play('ui')
    }),
  )
  root.querySelectorAll<HTMLButtonElement>('[data-seg="textScale"] button').forEach((b) =>
    b.addEventListener('click', () => {
      patch({ textScale: b.dataset.val === 'large' ? 'large' : 'normal' })
      sfx.play('ui')
    }),
  )
  root.querySelectorAll<HTMLInputElement>('[data-toggle]').forEach((input) =>
    input.addEventListener('change', () => {
      const key = input.dataset.toggle as 'fallback2d' | 'colorGuide' | 'showHands' | 'voiceOn' | 'narrationOn'
      patch({ [key]: input.checked } as Partial<Settings>)
      sfx.play('ui')
    }),
  )

  root.querySelectorAll<HTMLInputElement>('[data-slider]').forEach((input) => {
    const key = input.dataset.slider as 'volKeyboard' | 'volEffects' | 'volVoice'
    input.addEventListener('input', () => {
      const value = Number(input.value) / 100
      patch({ [key]: value } as Partial<Settings>)
      if (key === 'volKeyboard') sfx.play('key')
      if (key === 'volEffects') sfx.play('tick')
    })
  })

  root.querySelectorAll<HTMLButtonElement>('[data-test]').forEach((b) =>
    b.addEventListener('click', () => {
      sfx.unlock()
      if (b.dataset.test === 'key') {
        sfx.play('key')
        window.setTimeout(() => sfx.play('space'), 140)
      } else if (b.dataset.test === 'fx') {
        sfx.play('success')
      } else if (b.dataset.test === 'voice') {
        if (voice.speak(VELA_TEST_LINE)) app.showCaption(`“${VELA_TEST_LINE}”`, 8000)
        else app.toast('Narrator is off or not available.')
      }
    }),
  )

  const exportBackup = () => {
    try {
      const blob = new Blob([store.exportJson()], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kestrel-save-${dayKey(Date.now())}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      app.toast('Backup file exported.')
    } catch {
      app.toast('Could not export the backup.')
    }
  }

  const importBackup = (text: string, name: string) => {
    app.openModal(
      `<div class="modal" role="dialog" aria-modal="true" aria-label="Import backup">
        <p class="eyebrow">IMPORT BACKUP</p>
        <h2>Replace your progress?</h2>
        <p class="muted" style="margin-top:10px">The file <strong>${esc(name)}</strong> will replace all lessons, tests, games, key stats and settings on this device.</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-close data-autofocus>Cancel</button>
          <button class="btn btn-primary" type="button" data-confirm-import>Import backup</button>
        </div>
      </div>`,
    )
    document.querySelector<HTMLButtonElement>('[data-confirm-import]')?.addEventListener('click', () => {
      const res = store.importJson(text)
      app.closeModal()
      if (res.ok) {
        sync()
        app.toast('Backup imported. Welcome back, Operator.')
      } else {
        app.toast(res.error ?? 'The backup could not be imported.')
      }
    })
  }

  const confirmReset = (kind: 'progress' | 'all') => {
    const all = kind === 'all'
    app.openModal(
      `<div class="modal" role="dialog" aria-modal="true" aria-label="Reset">
        <p class="eyebrow">RESET</p>
        <h2>${all ? 'Reset everything?' : 'Reset all progress?'}</h2>
        <p class="muted" style="margin-top:10px">${
          all
            ? 'All lessons, tests, games, key stats, story marks and your settings go back to the start.'
            : 'All lessons, tests, games, key stats and story marks are cleared. Your graphics, sound and voice settings stay.'
        } This cannot be undone.</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" type="button" data-close data-autofocus>Keep my progress</button>
          <button class="btn btn-danger" type="button" data-confirm-reset="${kind}">${all ? 'Reset everything' : 'Reset progress'}</button>
        </div>
      </div>`,
    )
    document.querySelector<HTMLButtonElement>('[data-confirm-reset]')?.addEventListener('click', () => {
      if (all) store.resetAll()
      else store.resetProgress()
      app.closeModal()
      sync()
      app.toast(all ? 'Everything is back to the start.' : 'Progress cleared. Settings kept.')
    })
  }

  $('[data-action="export"]').addEventListener('click', exportBackup)
  const fileInput = $<HTMLInputElement>('[data-import-file]')
  $('[data-action="import"]').addEventListener('click', () => fileInput.click())
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0]
    if (!file) return
    file
      .text()
      .then((text) => importBackup(text, file.name))
      .catch(() => app.toast('Could not read that file.'))
      .finally(() => {
        fileInput.value = ''
      })
  })
  $('[data-action="reset-progress"]').addEventListener('click', () => confirmReset('progress'))
  $('[data-action="reset-all"]').addEventListener('click', () => confirmReset('all'))

  sync()
  const unsubscribe = store.subscribe(sync)

  return {
    dispose: () => {
      unsubscribe()
      voice.stop()
      app.hideCaption()
    },
    onStationReady: (s) => s.setView('overview'),
  }
}
