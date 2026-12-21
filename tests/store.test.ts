import { describe, expect, it } from 'vitest'
import { ALL_LESSONS, MODULES } from '../src/data/course'
import {
  DEFAULT_SETTINGS,
  SAVE_KEY,
  Store,
  aggregateWeakKeys,
  computeStreak,
  createDefaultSave,
  dayKey,
  normalizeSave,
  starsForAttempt,
  type StorageLike,
} from '../src/state/store'

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { dump: Record<string, string> } {
  const dump: Record<string, string> = { ...initial }
  return {
    dump,
    getItem: (k) => (k in dump ? dump[k] : null),
    setItem: (k, v) => {
      dump[k] = v
    },
    removeItem: (k) => {
      delete dump[k]
    },
  }
}

const T0 = new Date(2026, 11, 21, 10, 0, 0).getTime()

describe('stars and lesson unlock rules', () => {
  it('needs accuracy to pass; speed alone does not pass a lesson', () => {
    const first = ALL_LESSONS[0] // minimum accuracy is 95, goal 14
    expect(starsForAttempt(first.id, 94.9, 60)).toEqual({ passed: false, stars: 0 })
    expect(starsForAttempt(first.id, 95, 5)).toEqual({ passed: true, stars: 1 })
    expect(starsForAttempt(first.id, 95, 14)).toEqual({ passed: true, stars: 2 })
    expect(starsForAttempt(first.id, 99, 14)).toEqual({ passed: true, stars: 3 })
    // Stretch accuracy without the speed goal earns only the pass star.
    expect(starsForAttempt(first.id, 99, 5)).toEqual({ passed: true, stars: 1 })
    expect(starsForAttempt('missing', 100, 100)).toEqual({ passed: false, stars: 0 })
  })

  it('unlocks lessons strictly in order after a pass', () => {
    const store = new Store(memoryStorage(), () => T0)
    expect(store.isLessonUnlocked('ls-01')).toBe(true)
    expect(store.isLessonUnlocked('ls-02')).toBe(false)
    expect(store.isLessonUnlocked('ca-01')).toBe(false)

    // Fail: still locked
    const fail = store.recordLessonAttempt('ls-01', 80, 30)
    expect(fail.passed).toBe(false)
    expect(fail.unlockedNext).toBeNull()
    expect(store.isLessonUnlocked('ls-02')).toBe(false)

    // Pass: next unlocks
    const pass = store.recordLessonAttempt('ls-01', 99, 15)
    expect(pass.passed).toBe(true)
    // At 99% accuracy and 15 WPM this clears the pass, speed goal and stretch accuracy.
    expect(pass.stars).toBe(3)
    expect(pass.unlockedNext).toBe('ls-02')
    expect(store.isLessonUnlocked('ls-02')).toBe(true)
    expect(store.isLessonUnlocked('ls-03')).toBe(false)
    expect(store.nextLessonId()).toBe('ls-02')
  })

  it('keeps best stars, best accuracy and best WPM across attempts', () => {
    const store = new Store(memoryStorage(), () => T0)
    store.recordLessonAttempt('ls-01', 92, 10)
    store.recordLessonAttempt('ls-01', 96, 8)
    const rec = store.lessonRecord('ls-01')!
    expect(rec.attempts).toBe(2)
    expect(rec.bestAccuracy).toBe(96)
    expect(rec.bestWpm).toBe(10)
    expect(rec.passed).toBe(true)
  })

  it('reports a module completed once, and turns its system online', () => {
    const store = new Store(memoryStorage(), () => T0)
    const life = MODULES[0]
    life.lessons.forEach((l, i) => {
      const res = store.recordLessonAttempt(l.id, 99, 60)
      if (i < life.lessons.length - 1) expect(res.moduleCompleted).toBeNull()
      else expect(res.moduleCompleted).toBe('life')
    })
    expect(store.moduleProgress('life').complete).toBe(true)
    expect(store.onlineSystems()).toEqual(['life'])
    expect(store.passedCount()).toBe(life.lessons.length)
    // A second attempt does not report the module again
    expect(store.recordLessonAttempt(life.lessons[0].id, 99, 60).moduleCompleted).toBeNull()
  })
})

describe('save data, tests, games and stats', () => {
  it('persists to storage and reloads', () => {
    const storage = memoryStorage()
    const store = new Store(storage, () => T0)
    store.updateSettings({ graphics: 'low', volVoice: 0.3 })
    store.recordLessonAttempt('ls-01', 98, 20, { durationMs: 12_000 })
    expect(storage.dump[SAVE_KEY]).toBeTruthy()

    const again = new Store(storage, () => T0)
    expect(again.settings.graphics).toBe('low')
    expect(again.settings.volVoice).toBe(0.3)
    expect(again.lessonRecord('ls-01')?.passed).toBe(true)
    expect(again.totalPracticeMs()).toBe(12_000)
  })

  it('falls back to defaults on broken storage data', () => {
    const store = new Store(memoryStorage({ [SAVE_KEY]: '{not json' }), () => T0)
    expect(store.settings).toEqual(DEFAULT_SETTINGS)
    expect(store.passedCount()).toBe(0)
    const store2 = new Store(memoryStorage({ [SAVE_KEY]: JSON.stringify({ settings: { graphics: 'ultra', volVoice: 9 } }) }), () => T0)
    expect(store2.settings.graphics).toBe('high')
    expect(store2.settings.volVoice).toBe(1)
  })

  it('normalises imported saves', () => {
    const save = normalizeSave({ lessons: { 'ls-01': { passed: true } }, tests: 'nope', settings: { fallback2d: true } })
    expect(save.version).toBe(2)
    expect(save.tests).toEqual([])
    expect(save.settings.fallback2d).toBe(true)
    expect(save.lessons['ls-01'].passed).toBe(true)
    expect(normalizeSave(null)).toEqual(createDefaultSave())
  })

  it('loads older v2 saves without story mission state', () => {
    const migrated = normalizeSave({ version: 2, chaptersRead: { 'home-row': true } })
    expect(migrated.chaptersRead).toEqual({ 'home-row': true })
    expect(migrated.chapterMissions).toEqual({})
  })

  it('records tests, computes the summary and merges key stats', () => {
    const store = new Store(memoryStorage(), () => T0)
    expect(store.testSummary().count).toBe(0)
    const snapshot = (wpmChars: number, errors: number) => ({
      pos: 50, length: 50, progress: 1, complete: true, started: true, finished: true, elapsedMs: 60_000,
      wpm: (wpmChars - errors) * 0.2, rawWpm: wpmChars * 0.2, accuracy: ((wpmChars - errors) / wpmChars) * 100,
      consistency: 88, correctChars: wpmChars - errors, incorrectChars: errors, extraChars: 0, missedChars: 0,
      errors, keystrokes: wpmChars, correctKeystrokes: wpmChars - errors, currentChar: null, currentFinger: null,
      currentKey: null, perSecondRaw: [50, 50],
    })
    store.recordTest(snapshot(300, 6), { durationSec: 60, mode: 'standard', series: [], weakKeys: [], elapsedMs: 60_000, keyStats: { e: { attempts: 20, misses: 2 } } })
    store.recordTest(snapshot(350, 3), { durationSec: 60, mode: 'standard', series: [], weakKeys: [], elapsedMs: 60_000 })
    const sum = store.testSummary()
    expect(sum.count).toBe(2)
    expect(sum.firstWpm).toBeCloseTo(58.8, 5)
    expect(sum.latestWpm).toBeCloseTo(69.4, 5)
    expect(sum.bestWpm).toBeCloseTo(69.4, 5)
    expect(sum.avgWpm).toBeCloseTo((58.8 + 69.4) / 2, 3)
    expect(store.keyStats.e).toEqual({ attempts: 20, misses: 2 })
    expect(store.state.tests[0].chars.correct).toBe(294)
  })

  it('records games and keeps the best score', () => {
    const store = new Store(memoryStorage(), () => T0)
    const a = store.recordGame('pulse-run', 120, '12 words')
    expect(a).toEqual({ newBest: true, best: 120 })
    const b = store.recordGame('pulse-run', 80, '8 words')
    expect(b).toEqual({ newBest: false, best: 120 })
    const rec = store.gameRecord('pulse-run')!
    expect(rec.plays).toBe(2)
    expect(rec.bestDetail).toBe('12 words')
    expect(store.gameRecord('hull-breach')).toBeNull()
  })

  it('aggregates weak keys by error rate with a minimum attempts gate', () => {
    const weak = aggregateWeakKeys({ e: { attempts: 20, misses: 6 }, t: { attempts: 20, misses: 1 }, a: { attempts: 3, misses: 3 }, r: { attempts: 10, misses: 3 } }, 8)
    expect(weak.map((w) => w.key)).toEqual(['e', 'r', 't'])
    expect(weak[0].errorRate).toBeCloseTo(0.3, 5)
    expect(weak[2].errorRate).toBeCloseTo(0.05, 5)
  })

  it('focuses games on the worst keys, with a fallback when data is thin', () => {
    const store = new Store(memoryStorage(), () => T0)
    expect(store.focusWeakKeys()).toEqual(['e', 't', 'a', 'o', 'i', 'n'])
    store.mergeKeyStats({ z: { attempts: 20, misses: 12 }, q: { attempts: 20, misses: 9 }, x: { attempts: 20, misses: 6 }, e: { attempts: 20, misses: 0 } })
    expect(store.focusWeakKeys(3)).toEqual(['z', 'q', 'x'])
  })

  it('computes practice streaks across day boundaries', () => {
    const days: Record<string, number> = {}
    expect(computeStreak(days, T0)).toBe(0)
    days[dayKey(T0)] = 60000
    expect(computeStreak(days, T0)).toBe(1)
    const yesterday = T0 - 24 * 3600 * 1000
    const dayBefore = T0 - 48 * 3600 * 1000
    days[dayKey(yesterday)] = 60000
    days[dayKey(dayBefore)] = 60000
    expect(computeStreak(days, T0)).toBe(3)
    // A missed today still counts the run that ended yesterday
    const tomorrow = T0 + 24 * 3600 * 1000
    expect(computeStreak(days, tomorrow)).toBe(3)
    // Two missed days breaks the streak
    const later = T0 + 48 * 3600 * 1000
    expect(computeStreak(days, later)).toBe(0)
  })

  it('exports, imports and resets', () => {
    const store = new Store(memoryStorage(), () => T0)
    store.recordLessonAttempt('ls-01', 97, 20)
    store.markChapterRead('prologue')
    const json = store.exportJson()
    const other = new Store(memoryStorage(), () => T0)
    expect(other.importJson('not json').ok).toBe(false)
    expect(other.importJson('[1,2,3]').ok).toBe(false)
    const res = other.importJson(json)
    expect(res.ok).toBe(true)
    expect(other.lessonRecord('ls-01')?.passed).toBe(true)
    expect(other.chapterRead('prologue')).toBe(true)

    other.updateSettings({ graphics: 'low' })
    other.resetProgress()
    expect(other.passedCount()).toBe(0)
    expect(other.chapterRead('prologue')).toBe(false)
    expect(other.settings.graphics).toBe('low')
    other.resetAll()
    expect(other.settings.graphics).toBe('high')
  })

  it('records story practice stats and only completes a passing mission', () => {
    const store = new Store(memoryStorage(), () => T0)
    const attemptStats = { a: { attempts: 4, misses: 1 } }

    store.recordStoryMissionAttempt('home-row', false, attemptStats, 1200)
    expect(store.chapterMissionComplete('home-row')).toBe(false)
    expect(store.keyStats.a).toEqual(attemptStats.a)
    expect(store.totalPracticeMs()).toBe(1200)

    store.recordStoryMissionAttempt('home-row', true, attemptStats, 800)
    expect(store.chapterMissionComplete('home-row')).toBe(true)
    expect(store.keyStats.a).toEqual({ attempts: 8, misses: 2 })
    expect(store.totalPracticeMs()).toBe(2000)
  })
})
