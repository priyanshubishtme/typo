import { fingerForChar, keyIdForChar, statKeyForChar, type FingerId } from './keyboard'
import { accuracyFromCounts, consistencyFromSamples, wpmFromChars } from './metrics'

export type EngineMode = 'strict' | 'flow'

export interface TypingEngineOptions {
  /** Text the learner must type. */
  target: string
  /**
   * strict: a wrong key does not advance (TypingClub-like lessons, accuracy game).
   * flow: a wrong key advances and is marked wrong; backspace can fix it (tests, speed game).
   */
  mode?: EngineMode
  /** Default: true in flow mode, false in strict mode. */
  allowBackspace?: boolean
  /** Clock in milliseconds. Injected for tests. */
  now?: () => number
}

export interface Keystroke {
  /** Target index being typed. */
  index: number
  expected: string | null
  typed: string
  correct: boolean
  /** Milliseconds since the first key press. */
  t: number
}

export interface KeyStat {
  attempts: number
  misses: number
}

export interface KeyResult {
  kind: 'correct' | 'incorrect' | 'blocked' | 'extra' | 'backspace' | 'ignored'
  /** Target index the key press was for (or the index freed by backspace). */
  index: number
  expected?: string
  typed?: string
  /** For backspace: the character that was removed. */
  char?: string
  /** True when the target is fully typed after this key. */
  complete?: boolean
}

export interface SecondSample {
  second: number
  rawWpm: number
  netWpm: number
}

export interface EngineSnapshot {
  pos: number
  length: number
  progress: number
  complete: boolean
  started: boolean
  finished: boolean
  elapsedMs: number
  wpm: number
  rawWpm: number
  accuracy: number
  consistency: number
  correctChars: number
  incorrectChars: number
  extraChars: number
  missedChars: number
  errors: number
  keystrokes: number
  correctKeystrokes: number
  currentChar: string | null
  currentFinger: FingerId | null
  currentKey: { key: string; shift: boolean } | null
  perSecondRaw: number[]
}

export class TypingEngine {
  readonly target: string
  readonly mode: EngineMode
  readonly allowBackspace: boolean
  readonly keystrokes: Keystroke[] = []
  readonly keyStats: Record<string, KeyStat> = {}

  private readonly now: () => number
  /** What the learner typed at each target position (null = not typed yet). */
  private readonly typed: (string | null)[]
  private pos = 0
  private startedAt: number | null = null
  private frozenElapsed: number | null = null
  private errors = 0
  private extraChars = 0

  constructor(options: TypingEngineOptions) {
    this.target = options.target
    this.mode = options.mode ?? 'flow'
    this.allowBackspace = options.allowBackspace ?? this.mode === 'flow'
    this.now = options.now ?? (() => performance.now())
    this.typed = new Array<string | null>(this.target.length).fill(null)
  }

  /** True when every target character has been typed (in either mode). */
  get isComplete(): boolean {
    return this.pos >= this.target.length
  }

  get isStarted(): boolean {
    return this.startedAt !== null
  }

  get isFinished(): boolean {
    return this.frozenElapsed !== null || this.isComplete
  }

  get cursor(): number {
    return this.pos
  }

  /** Elapsed typing time in ms. Zero before the first key. */
  elapsedMs(): number {
    if (this.frozenElapsed !== null) return this.frozenElapsed
    if (this.startedAt === null) return 0
    return Math.max(0, this.now() - this.startedAt)
  }

  /**
   * Type one character. Returns what happened so the UI can animate it.
   */
  typeChar(ch: string): KeyResult {
    if (ch.length !== 1) return { kind: 'ignored', index: this.pos }
    if (this.frozenElapsed !== null) return { kind: 'ignored', index: this.pos }
    if (this.isComplete) return { kind: 'ignored', index: this.pos }

    if (this.startedAt === null) this.startedAt = this.now()
    const t = Math.max(0, Math.round(this.now() - this.startedAt))

    const index = this.pos
    const expected = this.target[index]
    const correct = ch === expected

    const stat = (this.keyStats[statKeyForChar(expected)] ??= { attempts: 0, misses: 0 })
    stat.attempts++
    this.keystrokes.push({ index, expected, typed: ch, correct, t })

    if (correct) {
      this.typed[index] = ch
      this.pos++
      return { kind: 'correct', index, expected, typed: ch, complete: this.isComplete }
    }

    this.errors++
    stat.misses++

    if (this.mode === 'strict') {
      return { kind: 'blocked', index, expected, typed: ch }
    }

    this.typed[index] = ch
    this.pos++
    return { kind: 'incorrect', index, expected, typed: ch, complete: this.isComplete }
  }

  /** Remove the last typed character (flow mode only). */
  backspace(): KeyResult {
    if (!this.allowBackspace || this.frozenElapsed !== null || this.pos === 0) {
      return { kind: 'ignored', index: this.pos }
    }
    const index = this.pos - 1
    const removed = this.typed[index]
    this.typed[index] = null
    this.pos = index
    return {
      kind: 'backspace',
      index,
      expected: this.target[index],
      typed: removed ?? undefined,
      char: removed ?? undefined,
    }
  }

  /** Typed character at a target position, or null. */
  typedAt(index: number): string | null {
    return this.typed[index] ?? null
  }

  /** True when the position holds the correct character. */
  isCorrectAt(index: number): boolean {
    return this.typed[index] === this.target[index]
  }

  /**
   * Freeze the clock (time tests pass the exact test length).
   * Without an argument the current elapsed time is frozen.
   */
  finish(elapsedOverrideMs?: number): void {
    if (this.frozenElapsed !== null) return
    if (!this.isStarted) {
      this.frozenElapsed = 0
      return
    }
    const current = Math.max(0, this.now() - (this.startedAt as number))
    this.frozenElapsed = elapsedOverrideMs === undefined ? current : Math.max(1, elapsedOverrideMs)
  }

  private countChars(): { correctChars: number; incorrectChars: number; missedChars: number } {
    let correctChars = 0
    let incorrectChars = 0
    for (let i = 0; i < this.pos; i++) {
      if (this.typed[i] === this.target[i]) correctChars++
      else incorrectChars++
    }
    return { correctChars, incorrectChars, missedChars: Math.max(0, this.target.length - this.pos) }
  }

  /** Per-second raw and net WPM for every completed second. */
  perSecondSamples(elapsedMs = this.elapsedMs()): SecondSample[] {
    const seconds = Math.floor(elapsedMs / 1000)
    if (seconds < 1) return []
    const raw = new Array<number>(seconds).fill(0)
    const net = new Array<number>(seconds).fill(0)
    for (const ks of this.keystrokes) {
      if (!Number.isFinite(ks.t) || ks.t < 0) continue
      const bucket = Math.floor(ks.t / 1000)
      if (bucket < 0 || bucket >= seconds) continue
      raw[bucket]++
      if (ks.correct) net[bucket]++
    }
    return raw.map((count, i) => ({ second: i + 1, rawWpm: count * 12, netWpm: net[i] * 12 }))
  }

  /** Per-second raw WPM samples for the consistency formula. */
  perSecondRaw(elapsedMs = this.elapsedMs()): number[] {
    return this.perSecondSamples(elapsedMs).map((s) => s.rawWpm)
  }

  /** Weak keys, worst first. Only keys with at least `minAttempts` attempts. */
  weakKeys(minAttempts = 3): Array<{ key: string; attempts: number; misses: number; errorRate: number }> {
    return Object.entries(this.keyStats)
      .filter(([, s]) => s.attempts >= minAttempts)
      .map(([key, s]) => ({ key, attempts: s.attempts, misses: s.misses, errorRate: s.misses / s.attempts }))
      .sort((a, b) => b.errorRate - a.errorRate || b.misses - a.misses || a.key.localeCompare(b.key))
  }

  /** Keys in the target in order, with the finger and physical key for the cursor. */
  private cursorInfo(): Pick<EngineSnapshot, 'currentChar' | 'currentFinger' | 'currentKey'> {
    if (this.isComplete) return { currentChar: null, currentFinger: null, currentKey: null }
    const ch = this.target[this.pos]
    return {
      currentChar: ch,
      currentFinger: fingerForChar(ch),
      currentKey: keyIdForChar(ch),
    }
  }

  snapshot(): EngineSnapshot {
    const elapsedMs = this.elapsedMs()
    const { correctChars, incorrectChars, missedChars } = this.countChars()
    const total = this.keystrokes.length
    const correctKeystrokes = total - this.errors
    const samples = this.perSecondRaw(elapsedMs)
    return {
      pos: this.pos,
      length: this.target.length,
      progress: this.target.length === 0 ? 1 : Math.min(1, this.pos / this.target.length),
      complete: this.isComplete,
      started: this.isStarted,
      finished: this.isFinished,
      elapsedMs,
      wpm: wpmFromChars(correctChars, elapsedMs),
      rawWpm: wpmFromChars(total, elapsedMs),
      accuracy: accuracyFromCounts(correctKeystrokes, total),
      consistency: consistencyFromSamples(samples),
      correctChars,
      incorrectChars,
      extraChars: this.extraChars,
      missedChars,
      errors: this.errors,
      keystrokes: total,
      correctKeystrokes,
      ...this.cursorInfo(),
      perSecondRaw: samples,
    }
  }
}
