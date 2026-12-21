import { ALL_LESSONS, MODULES, TOTAL_LESSONS, getLesson, nextLessonInCourse } from '../data/course'
import { SYSTEMS, type SystemId } from '../data/systems'
import { accuracyFromCounts, round1, wpmFromChars } from '../engine/metrics'
import type { EngineSnapshot, SecondSample } from '../engine/typingEngine'

export const SAVE_KEY = 'kestrel.save.v2'
export const SAVE_VERSION = 2

export type GraphicsSetting = 'high' | 'medium' | 'low'
export type GameId = 'hull-breach' | 'pulse-run' | 'dead-signal'
export const GAME_IDS: GameId[] = ['hull-breach', 'pulse-run', 'dead-signal']

export interface Settings {
  graphics: GraphicsSetting
  fallback2d: boolean
  /** null = follow the operating system setting. */
  reducedMotion: boolean | null
  colorGuide: boolean
  showHands: boolean
  textScale: 'normal' | 'large'
  volKeyboard: number
  volEffects: number
  volVoice: number
  voiceOn: boolean
  narrationOn: boolean
}

export interface LessonRecord {
  passed: boolean
  bestAccuracy: number
  bestWpm: number
  stars: number
  attempts: number
  lastAt: number
}

export interface WeakKeyEntry {
  key: string
  attempts: number
  misses: number
}

export interface TestRecord {
  id: string
  at: number
  durationSec: number
  mode: 'standard' | 'custom'
  wpm: number
  rawWpm: number
  accuracy: number
  consistency: number
  chars: { correct: number; incorrect: number; extra: number; missed: number }
  errors: number
  keystrokes: number
  series: SecondSample[]
  weakKeys: WeakKeyEntry[]
}

export interface GameRecord {
  bestScore: number
  bestAt: number
  plays: number
  bestDetail: string
}

export interface KeyStat {
  attempts: number
  misses: number
}

export interface SaveData {
  version: number
  settings: Settings
  lessons: Record<string, LessonRecord>
  tests: TestRecord[]
  games: Partial<Record<GameId, GameRecord>>
  keyStats: Record<string, KeyStat>
  chaptersRead: Record<string, boolean>
  chapterMissions: Record<string, boolean>
  /** Local day key (YYYY-MM-DD) → milliseconds practised. */
  days: Record<string, number>
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const DEFAULT_SETTINGS: Settings = {
  graphics: 'high',
  fallback2d: false,
  reducedMotion: null,
  colorGuide: true,
  showHands: true,
  textScale: 'normal',
  volKeyboard: 0.6,
  volEffects: 0.6,
  volVoice: 0.8,
  voiceOn: true,
  narrationOn: true,
}

export function createDefaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    lessons: {},
    tests: [],
    games: {},
    keyStats: {},
    chaptersRead: {},
    chapterMissions: {},
    days: {},
  }
}

export function dayKey(timestamp: number): string {
  const d = new Date(timestamp)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function previousDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() - 1)
  return dayKey(date.getTime())
}

/** Consecutive practice days ending today or yesterday. */
export function computeStreak(days: Record<string, number>, now: number): number {
  const has = (key: string) => (days[key] ?? 0) > 0
  let cursor = dayKey(now)
  if (!has(cursor)) {
    cursor = previousDayKey(cursor)
    if (!has(cursor)) return 0
  }
  let streak = 0
  while (has(cursor)) {
    streak++
    cursor = previousDayKey(cursor)
  }
  return streak
}

export interface AggregatedWeakKey extends WeakKeyEntry {
  errorRate: number
}

export function aggregateWeakKeys(keyStats: Record<string, KeyStat>, minAttempts = 8): AggregatedWeakKey[] {
  return Object.entries(keyStats)
    .filter(([, s]) => s.attempts >= minAttempts)
    .map(([key, s]) => ({ key, attempts: s.attempts, misses: s.misses, errorRate: s.misses / s.attempts }))
    .sort((a, b) => b.errorRate - a.errorRate || b.misses - a.misses || a.key.localeCompare(b.key))
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

/** Stars for one lesson attempt: 1 = pass, 2 = speed goal, 3 = stretch accuracy + speed. */
export function starsForAttempt(lessonId: string, accuracy: number, wpm: number): { passed: boolean; stars: number } {
  const entry = getLesson(lessonId)
  if (!entry) return { passed: false, stars: 0 }
  const { passAccuracy, goalWpm } = entry.lesson
  const passed = accuracy >= passAccuracy
  if (!passed) return { passed: false, stars: 0 }
  let stars = 1
  if (wpm >= goalWpm) stars++
  const stretchAccuracy = Math.min(100, passAccuracy + 4)
  if (wpm >= goalWpm * 0.85 && accuracy >= stretchAccuracy) stars++
  return { passed: true, stars: Math.min(3, stars) }
}

function sanitizeSettings(raw: Partial<Settings> | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) }
  if (s.graphics !== 'high' && s.graphics !== 'medium' && s.graphics !== 'low') s.graphics = 'high'
  if (s.textScale !== 'normal' && s.textScale !== 'large') s.textScale = 'normal'
  s.fallback2d = !!s.fallback2d
  s.colorGuide = s.colorGuide !== false
  s.showHands = s.showHands !== false
  s.voiceOn = s.voiceOn !== false
  s.narrationOn = s.narrationOn !== false
  if (s.reducedMotion !== null) s.reducedMotion = !!s.reducedMotion
  s.volKeyboard = clamp01(Number(s.volKeyboard))
  s.volEffects = clamp01(Number(s.volEffects))
  s.volVoice = clamp01(Number(s.volVoice))
  return s
}

/** Fill in missing fields of an imported or older save. */
export function normalizeSave(raw: unknown): SaveData {
  const base = createDefaultSave()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<SaveData>
  return {
    version: SAVE_VERSION,
    settings: sanitizeSettings(r.settings),
    lessons: r.lessons && typeof r.lessons === 'object' ? { ...r.lessons } : {},
    tests: Array.isArray(r.tests) ? r.tests.filter((t) => t && typeof t === 'object').slice(-200) : [],
    games: r.games && typeof r.games === 'object' ? { ...r.games } : {},
    keyStats: r.keyStats && typeof r.keyStats === 'object' ? { ...r.keyStats } : {},
    chaptersRead: r.chaptersRead && typeof r.chaptersRead === 'object' ? { ...r.chaptersRead } : {},
    chapterMissions: r.chapterMissions && typeof r.chapterMissions === 'object' ? { ...r.chapterMissions } : {},
    days: r.days && typeof r.days === 'object' ? { ...r.days } : {},
  }
}

export class Store {
  private data: SaveData
  private listeners = new Set<() => void>()
  private readonly storage: StorageLike | null
  private readonly now: () => number

  constructor(storage: StorageLike | null, now: () => number = Date.now) {
    this.storage = storage
    this.now = now
    this.data = this.read()
  }

  private read(): SaveData {
    if (!this.storage) return createDefaultSave()
    try {
      const raw = this.storage.getItem(SAVE_KEY)
      if (!raw) return createDefaultSave()
      return normalizeSave(JSON.parse(raw))
    } catch {
      return createDefaultSave()
    }
  }

  private write(): void {
    if (!this.storage) return
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }

  private commit(): void {
    this.write()
    for (const fn of this.listeners) fn()
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  /** Raw save data. Treat as read-only. */
  get state(): SaveData {
    return this.data
  }

  get settings(): Settings {
    return this.data.settings
  }

  updateSettings(patch: Partial<Settings>): void {
    this.data.settings = sanitizeSettings({ ...this.data.settings, ...patch })
    this.commit()
  }

  // ------------------------------------------------------------------ lessons

  lessonRecord(lessonId: string): LessonRecord | null {
    return this.data.lessons[lessonId] ?? null
  }

  /** A lesson is unlocked when it is first, or the lesson before it has been passed. */
  isLessonUnlocked(lessonId: string): boolean {
    const i = ALL_LESSONS.findIndex((l) => l.id === lessonId)
    if (i < 0) return false
    if (i === 0) return true
    return this.data.lessons[ALL_LESSONS[i - 1].id]?.passed === true
  }

  passedCount(): number {
    return ALL_LESSONS.filter((l) => this.data.lessons[l.id]?.passed).length
  }

  moduleProgress(moduleId: SystemId): { passed: number; total: number; complete: boolean; started: boolean } {
    const module = MODULES.find((m) => m.id === moduleId)
    if (!module) return { passed: 0, total: 0, complete: false, started: false }
    const passed = module.lessons.filter((l) => this.data.lessons[l.id]?.passed).length
    return { passed, total: module.lessons.length, complete: passed === module.lessons.length, started: passed > 0 }
  }

  /** Systems fully restored (all lessons of their module passed). */
  onlineSystems(): SystemId[] {
    return SYSTEMS.filter((s) => this.moduleProgress(s.id).complete).map((s) => s.id)
  }

  /** The first unlocked lesson that is not passed yet. */
  nextLessonId(): string | null {
    for (const l of ALL_LESSONS) {
      const rec = this.data.lessons[l.id]
      if (this.isLessonUnlocked(l.id) && !rec?.passed) return l.id
    }
    return null
  }

  recordLessonAttempt(
    lessonId: string,
    accuracy: number,
    wpm: number,
    extra?: { keyStats?: Record<string, KeyStat>; durationMs?: number },
  ): { passed: boolean; stars: number; newBest: boolean; unlockedNext: string | null; moduleCompleted: SystemId | null } {
    const entry = getLesson(lessonId)
    if (!entry) return { passed: false, stars: 0, newBest: false, unlockedNext: null, moduleCompleted: null }
    const now = this.now()
    const prev = this.data.lessons[lessonId]
    const result = starsForAttempt(lessonId, accuracy, wpm)
    const wasComplete = this.moduleProgress(entry.lesson.moduleId).complete

    const next: LessonRecord = {
      passed: (prev?.passed ?? false) || result.passed,
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      bestWpm: Math.max(prev?.bestWpm ?? 0, wpm),
      stars: Math.max(prev?.stars ?? 0, result.stars),
      attempts: (prev?.attempts ?? 0) + 1,
      lastAt: now,
    }
    this.data.lessons[lessonId] = next
    if (extra?.keyStats) this.mergeKeyStats(extra.keyStats)
    if (extra?.durationMs) this.addPracticeTime(extra.durationMs)

    const isCompleteNow = this.moduleProgress(entry.lesson.moduleId).complete
    const moduleCompleted = isCompleteNow && !wasComplete ? entry.lesson.moduleId : null
    const nextLesson = nextLessonInCourse(lessonId)
    const unlockedNext = result.passed && nextLesson ? nextLesson.id : null
    this.commit()
    return {
      passed: result.passed,
      stars: next.stars,
      newBest: result.stars > (prev?.stars ?? 0),
      unlockedNext,
      moduleCompleted,
    }
  }

  // -------------------------------------------------------------------- tests

  recordTest(
    snapshot: EngineSnapshot,
    meta: { durationSec: number; mode: 'standard' | 'custom'; series: SecondSample[]; weakKeys: WeakKeyEntry[]; keyStats?: Record<string, KeyStat>; elapsedMs: number },
  ): TestRecord {
    const now = this.now()
    const record: TestRecord = {
      id: `t${now.toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
      at: now,
      durationSec: meta.durationSec,
      mode: meta.mode,
      wpm: round1(snapshot.wpm),
      rawWpm: round1(snapshot.rawWpm),
      accuracy: round1(snapshot.accuracy),
      consistency: round1(snapshot.consistency),
      chars: {
        correct: snapshot.correctChars,
        incorrect: snapshot.incorrectChars,
        extra: snapshot.extraChars,
        missed: snapshot.missedChars,
      },
      errors: snapshot.errors,
      keystrokes: snapshot.keystrokes,
      series: meta.series,
      weakKeys: meta.weakKeys,
    }
    this.data.tests.push(record)
    if (this.data.tests.length > 200) this.data.tests = this.data.tests.slice(-200)
    if (meta.keyStats) this.mergeKeyStats(meta.keyStats)
    this.addPracticeTime(meta.elapsedMs)
    this.commit()
    return record
  }

  testSummary(): { count: number; bestWpm: number; avgWpm: number; avgAccuracy: number; firstWpm: number | null; latestWpm: number | null } {
    const tests = this.data.tests
    if (!tests.length) return { count: 0, bestWpm: 0, avgWpm: 0, avgAccuracy: 0, firstWpm: null, latestWpm: null }
    const last10 = tests.slice(-10)
    return {
      count: tests.length,
      bestWpm: Math.max(...tests.map((t) => t.wpm)),
      avgWpm: last10.reduce((s, t) => s + t.wpm, 0) / last10.length,
      avgAccuracy: last10.reduce((s, t) => s + t.accuracy, 0) / last10.length,
      firstWpm: tests[0].wpm,
      latestWpm: tests[tests.length - 1].wpm,
    }
  }

  deleteTest(id: string): void {
    this.data.tests = this.data.tests.filter((t) => t.id !== id)
    this.commit()
  }

  // -------------------------------------------------------------------- games

  gameRecord(gameId: GameId): GameRecord | null {
    return this.data.games[gameId] ?? null
  }

  recordGame(gameId: GameId, score: number, detail: string, extra?: { keyStats?: Record<string, KeyStat>; durationMs?: number }): { newBest: boolean; best: number } {
    const now = this.now()
    const prev = this.data.games[gameId]
    const newBest = !prev || score > prev.bestScore
    this.data.games[gameId] = {
      bestScore: newBest ? score : prev.bestScore,
      bestAt: newBest ? now : prev.bestAt,
      plays: (prev?.plays ?? 0) + 1,
      bestDetail: newBest ? detail : prev.bestDetail,
    }
    if (extra?.keyStats) this.mergeKeyStats(extra.keyStats)
    if (extra?.durationMs) this.addPracticeTime(extra.durationMs)
    this.commit()
    return { newBest, best: this.data.games[gameId]!.bestScore }
  }

  // ------------------------------------------------------------ stats and meta

  get keyStats(): Record<string, KeyStat> {
    return this.data.keyStats
  }

  mergeKeyStats(incoming: Record<string, KeyStat>): void {
    for (const [key, stat] of Object.entries(incoming)) {
      const cur = (this.data.keyStats[key] ??= { attempts: 0, misses: 0 })
      cur.attempts += stat.attempts
      cur.misses += stat.misses
    }
  }

  weakKeys(minAttempts = 8): AggregatedWeakKey[] {
    return aggregateWeakKeys(this.data.keyStats, minAttempts)
  }

  /** The keys the games should drill: worst keys that exist on the keyboard. */
  focusWeakKeys(count = 6): string[] {
    const weak = this.weakKeys(6)
      .filter((w) => w.errorRate > 0 && w.key !== ' ')
      .slice(0, count)
      .map((w) => w.key)
    if (weak.length >= 3) return weak
    const fallback = ['e', 't', 'a', 'o', 'i', 'n', 's', 'r', 'h', 'l']
    for (const key of fallback) {
      if (weak.length >= count) break
      if (!weak.includes(key)) weak.push(key)
    }
    return weak
  }

  addPracticeTime(ms: number): void {
    if (!(ms > 0)) return
    const key = dayKey(this.now())
    this.data.days[key] = (this.data.days[key] ?? 0) + Math.round(ms)
  }

  totalPracticeMs(): number {
    return Object.values(this.data.days).reduce((s, v) => s + v, 0)
  }

  streak(): number {
    return computeStreak(this.data.days, this.now())
  }

  chapterRead(chapterId: string): boolean {
    return this.data.chaptersRead[chapterId] === true
  }

  markChapterRead(chapterId: string): void {
    this.data.chaptersRead[chapterId] = true
    this.commit()
  }

  chapterMissionComplete(chapterId: string): boolean {
    return this.data.chapterMissions[chapterId] === true
  }

  recordStoryMissionAttempt(
    chapterId: string,
    passed: boolean,
    keyStats: Record<string, KeyStat>,
    durationMs: number,
  ): void {
    this.mergeKeyStats(keyStats)
    this.addPracticeTime(durationMs)
    if (passed) this.data.chapterMissions[chapterId] = true
    this.commit()
  }

  // ---------------------------------------------------------------- data admin

  exportJson(): string {
    return JSON.stringify(this.data, null, 2)
  }

  importJson(text: string): { ok: boolean; error?: string } {
    try {
      const parsed = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, error: 'The backup is not a Kestrel save file.' }
      }
      this.data = normalizeSave(parsed)
      this.commit()
      return { ok: true }
    } catch {
      return { ok: false, error: 'The backup is not valid JSON.' }
    }
  }

  /** Full reset: progress and settings go back to defaults. */
  resetAll(): void {
    this.data = createDefaultSave()
    this.commit()
  }

  resetProgress(): void {
    this.data.lessons = {}
    this.data.tests = []
    this.data.games = {}
    this.data.keyStats = {}
    this.data.chaptersRead = {}
    this.data.days = {}
    this.commit()
  }
}

/** Small consistency helper for tests and game summaries. */
export function quickWpm(correctChars: number, elapsedMs: number): number {
  return wpmFromChars(correctChars, elapsedMs)
}

export function quickAccuracy(correct: number, total: number): number {
  return accuracyFromCounts(correct, total)
}

export { TOTAL_LESSONS }
