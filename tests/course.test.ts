import { describe, expect, it } from 'vitest'
import {
  ALL_LESSONS,
  MODULES,
  TOTAL_LESSONS,
  allowedCharsForModule,
  getLesson,
  nextLessonInCourse,
} from '../src/data/course'
import { SYSTEMS } from '../src/data/systems'
import { fingerForChar } from '../src/engine/keyboard'

describe('course structure', () => {
  it('has seven modules in station order, one per system', () => {
    expect(MODULES.map((m) => m.id)).toEqual(SYSTEMS.map((s) => s.id))
    expect(MODULES.map((m) => m.order)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('has the planned number of lessons (48)', () => {
    expect(TOTAL_LESSONS).toBe(48)
    expect(ALL_LESSONS).toHaveLength(48)
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(48)
  })

  it('uses unique titles and sensible accuracy gates', () => {
    expect(new Set(ALL_LESSONS.map((l) => l.title)).size).toBe(48)
    for (const l of ALL_LESSONS) {
      expect(l.passAccuracy).toBeGreaterThanOrEqual(90)
      expect(l.passAccuracy).toBeLessThanOrEqual(97)
      expect(l.goalWpm).toBeGreaterThan(0)
      expect(l.text.length).toBeGreaterThan(20)
      expect(l.hint.length).toBeGreaterThan(10)
      expect(l.text).not.toMatch(/\s{2,}/)
      expect(l.text).toBe(l.text.trim())
    }
  })

  it('only uses keys taught up to each lesson', () => {
    for (const l of ALL_LESSONS) {
      const allowed = allowedCharsForModule(l.moduleId)
      for (const ch of l.text) {
        expect(allowed.has(ch), `${l.id} "${l.title}" uses untaught character "${ch}"`).toBe(true)
      }
    }
  })

  it('teaches the full keyboard by the end of the archive module', () => {
    const archive = allowedCharsForModule('archive')
    for (const ch of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
      expect(archive.has(ch), ch).toBe(true)
      expect(fingerForChar(ch), ch).not.toBeNull()
    }
  })

  it('gates accuracy upward inside each module and ends every module at 93% or higher', () => {
    expect(ALL_LESSONS[0].passAccuracy).toBe(90)
    expect(ALL_LESSONS[ALL_LESSONS.length - 1].passAccuracy).toBeGreaterThanOrEqual(95)
    for (const module of MODULES) {
      for (let i = 1; i < module.lessons.length; i++) {
        expect(module.lessons[i].passAccuracy).toBeGreaterThanOrEqual(module.lessons[i - 1].passAccuracy)
      }
      expect(module.lessons[module.lessons.length - 1].passAccuracy).toBeGreaterThanOrEqual(93)
    }
  })

  it('practises every focus character somewhere in its lesson text', () => {
    for (const l of ALL_LESSONS) {
      for (const key of l.focus) {
        if (key === 'Shift') {
          expect(/[A-Z]/.test(l.text), `${l.id} needs a capital for Shift practice`).toBe(true)
        } else if (key.length === 1) {
          expect(l.text.includes(key), `${l.id} focus key "${key}" missing from text`).toBe(true)
        }
      }
    }
  })

  it('resolves lessons, numbers and the next lesson', () => {
    const first = getLesson('ls-01')
    expect(first?.number).toBe(1)
    expect(first?.module.id).toBe('life')
    expect(getLesson('nope')).toBeNull()
    expect(nextLessonInCourse('ls-01')?.id).toBe('ls-02')
    expect(nextLessonInCourse('en-06')).toBeNull()
  })
})
