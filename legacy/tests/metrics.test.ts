import { describe, expect, it } from 'vitest'
import {
  accuracyFromCounts,
  consistencyFromSamples,
  kogasa,
  round0,
  round1,
  wpmFromChars,
} from '../src/engine/metrics'

describe('metrics', () => {
  it('wpmFromChars uses 5 characters per word', () => {
    expect(wpmFromChars(300, 60_000)).toBeCloseTo(60, 5)
    expect(wpmFromChars(25, 30_000)).toBeCloseTo(10, 5)
    expect(wpmFromChars(50, 0)).toBe(0)
    expect(wpmFromChars(10, -5)).toBe(0)
    expect(wpmFromChars(-3, 1000)).toBe(0)
  })

  it('accuracyFromCounts', () => {
    expect(accuracyFromCounts(0, 0)).toBe(100)
    expect(accuracyFromCounts(10, 10)).toBe(100)
    expect(accuracyFromCounts(9, 10)).toBeCloseTo(90, 5)
    expect(accuracyFromCounts(2, 3)).toBeCloseTo(66.6667, 3)
  })

  it('kogasa maps the coefficient of variation onto 0..100', () => {
    expect(kogasa(0)).toBe(100)
    expect(kogasa(-1)).toBe(100)
    expect(kogasa(0.5)).toBeCloseTo(100 * (1 - Math.tanh(0.5 + 0.125 / 3 + 0.03125 / 5)), 6)
    expect(kogasa(0.5)).toBeGreaterThan(45)
    expect(kogasa(0.5)).toBeLessThan(55)
    expect(kogasa(1)).toBeLessThan(20)
    expect(kogasa(10)).toBeGreaterThanOrEqual(0)
    expect(kogasa(10)).toBeLessThan(1)
    expect(kogasa(Infinity)).toBe(100)
  })

  it('consistencyFromSamples', () => {
    expect(consistencyFromSamples([])).toBe(100)
    expect(consistencyFromSamples([50])).toBe(100)
    expect(consistencyFromSamples([40, 40, 40])).toBeCloseTo(100, 5)
    expect(consistencyFromSamples([0, 0, 0])).toBe(100)
    const uneven = consistencyFromSamples([12, 60, 12, 60])
    expect(uneven).toBeGreaterThan(0)
    expect(uneven).toBeLessThan(60)
  })

  it('rounding helpers', () => {
    expect(round1(12.345)).toBe(12.3)
    expect(round0(12.5)).toBe(13)
  })
})
