/**
 * Kestrel Station sound: synthesized keyboard, effects and ambience with Web
 * Audio, and a SpeechSynthesis narrator for Vela. No audio files, no network.
 * Every entry point is safe to call before a user gesture and in browsers
 * without audio: failures are swallowed so sound can never break typing.
 */

export type SfxName =
  | 'key'
  | 'space'
  | 'error'
  | 'blocked'
  | 'ui'
  | 'start'
  | 'success'
  | 'fail'
  | 'online'
  | 'tick'
  | 'transmit'
  | 'seal'
  | 'crack'
  | 'burn'
  | 'zap'
  | 'static'
  | 'alarm'
  | 'hit'

export interface SfxOptions {
  pitch?: number
  volume?: number
}

interface Layers {
  master: GainNode
  kb: GainNode
  fx: GainNode
  amb: GainNode
  noise: AudioBuffer
}

type AudioContextCtor = typeof AudioContext

let ctx: AudioContext | null = null
let layers: Layers | null = null
let ambStarted = false
let ambLevel = 1
let volKeyboard = 0.6
let volEffects = 0.6
let lastKeyAt = 0
let playedCount = 0

function audioCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

function ensureContext(): AudioContext | null {
  if (ctx) return ctx
  const Ctor = audioCtor()
  if (!Ctor) return null
  try {
    ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0.9
    master.connect(ctx.destination)
    const kb = ctx.createGain()
    kb.gain.value = volKeyboard * 0.9
    kb.connect(master)
    const fx = ctx.createGain()
    fx.gain.value = volEffects
    fx.connect(master)
    const amb = ctx.createGain()
    amb.gain.value = 0.085 * ambLevel
    amb.connect(master)
    // One second of white noise shared by all noise layers.
    const length = Math.floor(ctx.sampleRate * 1)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    layers = { master, kb, fx, amb, noise: buffer }
    return ctx
  } catch {
    ctx = null
    layers = null
    return null
  }
}

function ready(): { ac: AudioContext; l: Layers } | null {
  if (!ctx || !layers) return null
  if (ctx.state !== 'running') return null
  return { ac: ctx, l: layers }
}

interface ToneOptions {
  type?: OscillatorType
  f0: number
  f1?: number
  dur: number
  gain: number
  delay?: number
  attack?: number
  dest: AudioNode
  pitch?: number
}

function tone(ac: AudioContext, o: ToneOptions): void {
  const t0 = ac.currentTime + (o.delay ?? 0)
  const pitch = o.pitch ?? 1
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = o.type ?? 'sine'
  osc.frequency.setValueAtTime(Math.max(20, o.f0 * pitch), t0)
  if (o.f1 !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1 * pitch), t0 + o.dur)
  const attack = Math.min(o.attack ?? 0.004, o.dur * 0.5)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t0 + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur)
  osc.connect(g)
  g.connect(o.dest)
  osc.start(t0)
  osc.stop(t0 + o.dur + 0.03)
}

interface NoiseOptions {
  dur: number
  gain: number
  filter?: BiquadFilterType
  freq: number
  f1?: number
  q?: number
  delay?: number
  dest: AudioNode
  rate?: number
}

function noise(ac: AudioContext, l: Layers, o: NoiseOptions): void {
  const t0 = ac.currentTime + (o.delay ?? 0)
  const src = ac.createBufferSource()
  src.buffer = l.noise
  src.loop = true
  src.playbackRate.value = o.rate ?? 1
  const filter = ac.createBiquadFilter()
  filter.type = o.filter ?? 'bandpass'
  filter.frequency.setValueAtTime(o.freq, t0)
  if (o.f1 !== undefined) filter.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1), t0 + o.dur)
  filter.Q.value = o.q ?? 1
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t0 + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur)
  src.connect(filter)
  filter.connect(g)
  g.connect(o.dest)
  src.start(t0, Math.random() * 0.5)
  src.stop(t0 + o.dur + 0.03)
}

function synth(name: SfxName, opts: SfxOptions = {}): void {
  const r = ready()
  if (!r) return
  const { ac, l } = r
  const p = opts.pitch ?? 1
  const v = opts.volume ?? 1
  const kb = l.kb
  const fx = l.fx
  const g = (x: number) => x * v

  switch (name) {
    case 'key': {
      // Two layers: a bright contact tick and a low falling "thock", with a little jitter.
      const jitter = 0.92 + Math.random() * 0.16
      noise(ac, l, { dest: kb, filter: 'bandpass', freq: 3100 * jitter * p, q: 2.2, dur: 0.02, gain: g(0.5) })
      tone(ac, { dest: kb, type: 'sine', f0: 176 * jitter * p, f1: 128 * jitter * p, dur: 0.04, gain: g(0.42) })
      break
    }
    case 'space': {
      noise(ac, l, { dest: kb, filter: 'bandpass', freq: 1300 * p, q: 1.1, dur: 0.032, gain: g(0.42) })
      tone(ac, { dest: kb, type: 'sine', f0: 132 * p, f1: 92 * p, dur: 0.055, gain: g(0.55) })
      break
    }
    case 'error': {
      tone(ac, { dest: fx, type: 'triangle', f0: 170 * p, f1: 118 * p, dur: 0.16, gain: g(0.42) })
      tone(ac, { dest: fx, type: 'square', f0: 112 * p, f1: 92 * p, dur: 0.13, gain: g(0.14) })
      break
    }
    case 'blocked': {
      tone(ac, { dest: fx, type: 'sine', f0: 150 * p, f1: 105 * p, dur: 0.07, gain: g(0.5) })
      tone(ac, { dest: fx, type: 'sine', f0: 132 * p, f1: 92 * p, dur: 0.07, gain: g(0.4), delay: 0.075 })
      noise(ac, l, { dest: fx, filter: 'lowpass', freq: 420 * p, dur: 0.05, gain: g(0.28) })
      break
    }
    case 'ui': {
      tone(ac, { dest: fx, type: 'sine', f0: 760 * p, f1: 1060 * p, dur: 0.06, gain: g(0.2) })
      break
    }
    case 'start': {
      tone(ac, { dest: fx, type: 'triangle', f0: 440 * p, dur: 0.14, gain: g(0.26) })
      tone(ac, { dest: fx, type: 'triangle', f0: 660 * p, dur: 0.2, gain: g(0.26), delay: 0.09 })
      break
    }
    case 'success': {
      const notes = [523.25, 659.25, 783.99, 1046.5]
      notes.forEach((f, i) => {
        tone(ac, { dest: fx, type: 'triangle', f0: f * p, dur: 0.36, gain: g(0.26), delay: i * 0.085, attack: 0.008 })
        tone(ac, { dest: fx, type: 'sine', f0: f * 2 * p, dur: 0.22, gain: g(0.06), delay: i * 0.085 })
      })
      break
    }
    case 'fail': {
      tone(ac, { dest: fx, type: 'sawtooth', f0: 330 * p, f1: 150 * p, dur: 0.4, gain: g(0.22) })
      tone(ac, { dest: fx, type: 'triangle', f0: 220 * p, f1: 110 * p, dur: 0.42, gain: g(0.24), delay: 0.16 })
      break
    }
    case 'online': {
      // Warm rising chord for a restored system.
      const chord = [130.81, 196, 261.63, 329.63, 392, 587.33]
      chord.forEach((f, i) => {
        tone(ac, { dest: fx, type: i % 2 ? 'sine' : 'triangle', f0: f * p, dur: 1.9, gain: g(0.15), delay: i * 0.055, attack: 0.22 })
      })
      tone(ac, { dest: fx, type: 'sine', f0: 65.41 * p, dur: 2.3, gain: g(0.2), attack: 0.3 })
      noise(ac, l, { dest: fx, filter: 'highpass', freq: 5200, dur: 0.9, gain: g(0.05), delay: 0.1 })
      break
    }
    case 'tick': {
      tone(ac, { dest: fx, type: 'sine', f0: 1100 * p, f1: 900 * p, dur: 0.03, gain: g(0.22) })
      break
    }
    case 'transmit': {
      tone(ac, { dest: fx, type: 'sine', f0: 320 * p, f1: 1700 * p, dur: 0.55, gain: g(0.22), attack: 0.02 })
      tone(ac, { dest: fx, type: 'sine', f0: 520 * p, f1: 2400 * p, dur: 0.4, gain: g(0.1), delay: 0.14, attack: 0.02 })
      noise(ac, l, { dest: fx, filter: 'highpass', freq: 2400, dur: 0.4, gain: g(0.05), delay: 0.05 })
      break
    }
    case 'seal': {
      noise(ac, l, { dest: fx, filter: 'bandpass', freq: 1150 * p, q: 3, dur: 0.07, gain: g(0.55) })
      tone(ac, { dest: fx, type: 'sine', f0: 520 * p, f1: 420 * p, dur: 0.1, gain: g(0.32) })
      tone(ac, { dest: fx, type: 'triangle', f0: 880 * p, dur: 0.07, gain: g(0.12), delay: 0.03 })
      break
    }
    case 'crack': {
      noise(ac, l, { dest: fx, filter: 'lowpass', freq: 1900 * p, f1: 280, dur: 0.22, gain: g(0.62) })
      tone(ac, { dest: fx, type: 'sawtooth', f0: 185 * p, f1: 58 * p, dur: 0.22, gain: g(0.24) })
      break
    }
    case 'burn': {
      noise(ac, l, { dest: fx, filter: 'bandpass', freq: 900 * p, f1: 180, q: 1.4, dur: 0.5, gain: g(0.46) })
      tone(ac, { dest: fx, type: 'sawtooth', f0: 260 * p, f1: 66 * p, dur: 0.5, gain: g(0.2) })
      break
    }
    case 'zap': {
      tone(ac, { dest: fx, type: 'sawtooth', f0: 1400 * p, f1: 170 * p, dur: 0.09, gain: g(0.24) })
      break
    }
    case 'static': {
      noise(ac, l, { dest: fx, filter: 'bandpass', freq: 1850 * p, q: 0.8, dur: 0.3, gain: g(0.36) })
      noise(ac, l, { dest: fx, filter: 'bandpass', freq: 3100 * p, q: 2, dur: 0.14, gain: g(0.2), delay: 0.1 })
      break
    }
    case 'alarm': {
      tone(ac, { dest: fx, type: 'square', f0: 660 * p, dur: 0.14, gain: g(0.14) })
      tone(ac, { dest: fx, type: 'square', f0: 880 * p, dur: 0.14, gain: g(0.14), delay: 0.18 })
      break
    }
    case 'hit': {
      tone(ac, { dest: fx, type: 'sine', f0: 1046 * p, f1: 1318 * p, dur: 0.09, gain: g(0.26) })
      tone(ac, { dest: fx, type: 'triangle', f0: 2093 * p, dur: 0.05, gain: g(0.07) })
      break
    }
  }
}

function startAmbientNow(): void {
  if (ambStarted || !ctx || !layers) return
  try {
    const ac = ctx
    const l = layers
    const drone = ac.createGain()
    drone.gain.value = 0.8
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 240
    lp.Q.value = 0.6
    const mk = (freq: number, type: OscillatorType, gain: number, detune = 0) => {
      const osc = ac.createOscillator()
      osc.type = type
      osc.frequency.value = freq
      osc.detune.value = detune
      const g = ac.createGain()
      g.gain.value = gain
      osc.connect(g)
      g.connect(lp)
      osc.start()
      return osc
    }
    mk(55, 'sine', 0.5)
    mk(82.41, 'sine', 0.24, 5)
    mk(110.3, 'triangle', 0.07, -4)
    mk(164.8, 'sine', 0.05, 3)
    lp.connect(drone)
    // Slow breathing of the hull drone.
    const lfo = ac.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.07
    const lfoGain = ac.createGain()
    lfoGain.gain.value = 0.18
    lfo.connect(lfoGain)
    lfoGain.connect(drone.gain)
    lfo.start()
    drone.connect(l.amb)
    // Soft air through the vents.
    const air = ac.createBufferSource()
    air.buffer = l.noise
    air.loop = true
    const airFilter = ac.createBiquadFilter()
    airFilter.type = 'bandpass'
    airFilter.frequency.value = 420
    airFilter.Q.value = 0.55
    const airGain = ac.createGain()
    airGain.gain.value = 0.5
    air.connect(airFilter)
    airFilter.connect(airGain)
    airGain.connect(l.amb)
    air.start()
    ambStarted = true
  } catch {
    /* ambience is optional */
  }
}

export const sfx = {
  /** Call from a user gesture (pointer or key) to allow audio. */
  unlock(): void {
    try {
      const ac = ensureContext()
      if (!ac) return
      if (ac.state !== 'running') void ac.resume().catch(() => {})
      startAmbientNow()
    } catch {
      /* ignore */
    }
  },

  play(name: SfxName, options?: SfxOptions): void {
    try {
      if (name === 'key' || name === 'space') {
        const now = performance.now()
        if (now - lastKeyAt < 8) return
        lastKeyAt = now
      }
      if (!ctx || ctx.state !== 'running') return
      const vol = name === 'key' || name === 'space' ? volKeyboard : volEffects
      if (vol <= 0.001) return
      playedCount++
      synth(name, options)
    } catch {
      /* never let sound break typing */
    }
  },

  setVolumes(keyboard: number, effects: number): void {
    volKeyboard = Math.max(0, Math.min(1, keyboard))
    volEffects = Math.max(0, Math.min(1, effects))
    if (!ctx || !layers) return
    try {
      const t = ctx.currentTime
      layers.kb.gain.setTargetAtTime(volKeyboard * 0.9, t, 0.03)
      layers.fx.gain.setTargetAtTime(volEffects, t, 0.03)
    } catch {
      /* ignore */
    }
  },

  startAmbient(): void {
    try {
      if (!ctx) return
      if (ctx.state !== 'running') void ctx.resume().catch(() => {})
      startAmbientNow()
    } catch {
      /* ignore */
    }
  },

  stopAmbient(): void {
    if (!ctx || !layers) return
    try {
      layers.amb.gain.setTargetAtTime(0, ctx.currentTime, 0.2)
    } catch {
      /* ignore */
    }
  },

  /** 0..1 multiplier for the ambient bed. */
  setAmbientLevel(level: number): void {
    ambLevel = Math.max(0, Math.min(1, level))
    if (!ctx || !layers) return
    try {
      layers.amb.gain.setTargetAtTime(0.085 * ambLevel, ctx.currentTime, 0.25)
    } catch {
      /* ignore */
    }
  },

  /** Diagnostics: audio context state ('none' before the first gesture). */
  contextState(): string {
    return ctx?.state ?? 'none'
  },

  /** Diagnostics: true once the ambient bed has been started. */
  ambientRunning(): boolean {
    return ambStarted
  },

  /** Diagnostics: number of one-shot sounds synthesized so far. */
  playCount(): number {
    return playedCount
  },
}

// ------------------------------------------------------------------ narrator

export interface VoiceOptions {
  volume: number
  enabled: boolean
  rate?: number
}

const PREFERRED_VOICES = [
  'Microsoft Sonia',
  'Microsoft Libby',
  'Microsoft Hazel',
  'Google UK English Female',
  'Samantha',
  'Microsoft Aria',
  'Microsoft Zira',
  'Google US English',
  'Karen',
  'Moira',
]

function synthApi(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null
  if (!('speechSynthesis' in window)) return null
  if (typeof SpeechSynthesisUtterance === 'undefined') return null
  return window.speechSynthesis
}

let voiceCfg: VoiceOptions = { volume: 0.8, enabled: true, rate: 1 }
let pickedVoice: SpeechSynthesisVoice | null = null

function refreshVoice(): void {
  const api = synthApi()
  if (!api) return
  try {
    const voices = api.getVoices().filter((v) => (v.lang ?? '').toLowerCase().startsWith('en'))
    if (!voices.length) return
    for (const name of PREFERRED_VOICES) {
      const hit = voices.find((v) => v.name === name || v.name.includes(name))
      if (hit) {
        pickedVoice = hit
        return
      }
    }
    pickedVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ?? voices[0]
  } catch {
    pickedVoice = null
  }
}

const apiAtLoad = synthApi()
if (apiAtLoad) {
  refreshVoice()
  try {
    apiAtLoad.addEventListener('voiceschanged', refreshVoice)
  } catch {
    /* older browsers: voices arrive on first getVoices call instead */
  }
}

export const voice = {
  configure(options: VoiceOptions): void {
    voiceCfg = { volume: Math.max(0, Math.min(1, options.volume)), enabled: !!options.enabled, rate: options.rate ?? 1 }
    if (!voiceCfg.enabled || voiceCfg.volume <= 0.001) voice.stop()
  },

  isSupported(): boolean {
    return synthApi() !== null
  },

  /** Speak one line. Returns false when narration is off or not supported. */
  speak(text: string, onEnd?: () => void): boolean {
    const api = synthApi()
    if (!api || !voiceCfg.enabled || voiceCfg.volume <= 0.001 || !text.trim()) return false
    try {
      api.cancel()
      if (!pickedVoice) refreshVoice()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = pickedVoice?.lang ?? 'en-GB'
      if (pickedVoice) u.voice = pickedVoice
      u.volume = voiceCfg.volume
      u.rate = voiceCfg.rate ?? 1
      u.pitch = 1.04
      if (onEnd) {
        u.onend = () => onEnd()
        u.onerror = () => onEnd()
      }
      api.speak(u)
      return true
    } catch {
      return false
    }
  },

  stop(): void {
    try {
      synthApi()?.cancel()
    } catch {
      /* ignore */
    }
  },

  /** Name of the chosen English voice, or '' when none is known yet. */
  voiceName(): string {
    if (!pickedVoice) refreshVoice()
    return pickedVoice?.name ?? ''
  },
}
