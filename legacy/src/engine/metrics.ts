/**
 * Pure typing metric formulas. See docs/PHASE-0-RESEARCH.md section 2.3.
 */

export const CHARS_PER_WORD = 5
export const MS_PER_MINUTE = 60_000

/** Net WPM and raw WPM: (characters / 5) per minute. */
export function wpmFromChars(chars: number, elapsedMs: number): number {
  if (!(elapsedMs > 0)) return 0
  return (Math.max(0, chars) / CHARS_PER_WORD) / (elapsedMs / MS_PER_MINUTE)
}

/** Accuracy in percent. No key presses means 100%. */
export function accuracyFromCounts(correct: number, total: number): number {
  if (total <= 0) return 100
  return (Math.max(0, correct) / total) * 100
}

/**
 * Kogasa function: maps the coefficient of variation (sd / mean) of per-second speed
 * onto 0..100. 100 means perfectly steady. Used by Monkeytype for consistency.
 */
export function kogasa(cov: number): number {
  if (!Number.isFinite(cov) || cov <= 0) return 100
  return 100 * (1 - Math.tanh(cov + cov ** 3 / 3 + cov ** 5 / 5))
}

/** Consistency from per-second raw WPM samples. Fewer than 2 samples means 100%. */
export function consistencyFromSamples(samples: number[]): number {
  if (samples.length < 2) return 100
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length
  if (mean <= 0) return 100
  const variance = samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length
  return kogasa(Math.sqrt(variance) / mean)
}

/** Round to one decimal place. */
export function round1(value: number): number {
  return Math.round(value * 10) / 10
}

/** Round to a whole number. */
export function round0(value: number): number {
  return Math.round(value)
}
