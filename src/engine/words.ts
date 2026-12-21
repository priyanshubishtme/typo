/** Original word lists and text generators for tests, lessons and games. */

/** Common English words, three to eight letters, lower-case. */
export const COMMON_WORDS: string[] = [
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'they', 'have', 'were', 'what', 'when', 'your', 'said', 'each',
  'about', 'would', 'there', 'their', 'which', 'could', 'other', 'after', 'first', 'never', 'where', 'these', 'think',
  'light', 'night', 'world', 'still', 'found', 'every', 'great', 'house', 'place', 'small', 'large', 'under', 'water',
  'sound', 'again', 'leave', 'watch', 'until', 'while', 'close', 'begin', 'might', 'thing', 'stand', 'paper', 'group',
  'often', 'point', 'early', 'music', 'river', 'carry', 'second', 'later', 'enough', 'letter', 'answer', 'change',
  'follow', 'around', 'before', 'little', 'people', 'always', 'better', 'across', 'inside', 'window', 'signal',
  'station', 'orbit', 'planet', 'engine', 'system', 'memory', 'quiet', 'silent', 'relay', 'power', 'clear', 'bright',
  'morning', 'evening', 'garden', 'market', 'simple', 'travel', 'season', 'future', 'number', 'record', 'island',
  'forest', 'silver', 'golden', 'yellow', 'orange', 'purple', 'summer', 'winter', 'spring', 'autumn', 'mountain',
  'valley', 'desert', 'ocean', 'harbor', 'bridge', 'tower', 'street', 'corner', 'center', 'circle', 'square',
  'pencil', 'table', 'chair', 'floor', 'ceiling', 'kitchen', 'window', 'picture', 'camera', 'radio', 'signal',
  'planet', 'rocket', 'cabin', 'ladder', 'hammer', 'copper', 'cotton', 'pepper', 'butter', 'cheese', 'coffee',
  'dinner', 'family', 'friend', 'listen', 'lesson', 'travel', 'finish', 'create', 'decide', 'depend', 'direct',
  'expect', 'extend', 'figure', 'handle', 'happen', 'health', 'invite', 'moment', 'notice', 'office', 'option',
  'parent', 'person', 'please', 'pretty', 'reason', 'return', 'sample', 'school', 'search', 'secret', 'settle',
  'should', 'single', 'street', 'strong', 'sudden', 'tablet', 'taking', 'theory', 'toward', 'unique', 'useful',
  'vision', 'weight', 'wonder', 'writer', 'yellow', 'active', 'almost', 'animal', 'arrive', 'artist', 'autumn',
  'basket', 'battle', 'beauty', 'become', 'before', 'behind', 'belief', 'bottle', 'branch', 'breath', 'bridge',
  'bright', 'broken', 'budget', 'button', 'candle', 'canvas', 'castle', 'caught', 'choice', 'choose', 'church',
  'circle', 'client', 'closed', 'cloudy', 'coffee', 'column', 'combine', 'common', 'cookie', 'cooler', 'corner',
]

/** Short words for the speed game. */
export const SHORT_WORDS: string[] = [
  'run', 'fast', 'burn', 'pulse', 'core', 'beam', 'star', 'dock', 'air', 'fire', 'glow', 'line', 'link', 'lock', 'mode',
  'move', 'next', 'node', 'open', 'pack', 'path', 'plan', 'port', 'push', 'ring', 'road', 'safe', 'save', 'scan', 'seal',
  'send', 'ship', 'shot', 'show', 'side', 'sign', 'sink', 'skip', 'slam', 'slip', 'snap', 'soar', 'spin', 'step', 'stop',
  'swim', 'sync', 'tail', 'take', 'task', 'team', 'test', 'time', 'tone', 'turn', 'unit', 'vent', 'view', 'wake', 'warm',
  'wave', 'wing', 'wire', 'zoom', 'bolt', 'burn', 'calm', 'cape', 'card', 'care', 'cast', 'cell', 'chip', 'clay', 'clip',
  'code', 'coil', 'cold', 'cone', 'cool', 'cord', 'crew', 'dash', 'data', 'deck', 'deep', 'dock', 'door', 'draw', 'drop',
]

/** Repair codes for the accuracy game. */
export const REPAIR_WORDS: string[] = [
  'patch', 'seal', 'clamp', 'weld', 'brace', 'rivet', 'panel', 'valve', 'hose', 'tank', 'vent', 'duct', 'seal', 'crack',
  'leak', 'hull', 'deck', 'frame', 'latch', 'bolt', 'screw', 'plate', 'sheet', 'guard', 'strip', 'cable', 'line', 'pipe',
  'joint', 'hinge', 'cover', 'resin', 'foam', 'tape', 'mesh', 'grid', 'strut', 'beams', 'truss', 'shell', 'ring', 'gate',
]

function shuffled<T>(items: T[], rng: () => number): T[] {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Word stream long enough for a timed test at a very fast 240 WPM. */
export function makeWordStream(seconds: number, rng: () => number = Math.random): string {
  const targetChars = Math.ceil(seconds * 26) + 200
  const out: string[] = []
  let chars = 0
  let last = ''
  while (chars < targetChars) {
    const batch = shuffled(COMMON_WORDS, rng)
    for (const w of batch) {
      if (w === last) continue
      out.push(w)
      chars += w.length + 1
      last = w
      if (chars >= targetChars) break
    }
  }
  return out.join(' ')
}

/** Clean pasted custom text: collapse whitespace, keep it on one flow. */
export function normalizeCustomText(input: string): string {
  return input.replace(/\s+/g, ' ').trim()
}

/** Pick the next word for games, avoiding an immediate repeat. */
export function pickWord(list: string[], rng: () => number = Math.random, avoid = ''): string {
  for (let tries = 0; tries < 8; tries++) {
    const w = list[Math.floor(rng() * list.length)]
    if (w !== avoid) return w
  }
  return list[0]
}

export interface TokenOptions {
  weakKeys: string[]
  length?: number
  rng?: () => number
}

/**
 * Build a practice token from the learner's weak keys.
 * Vowels (or the strongest keys) glue the weak keys into easy-to-read chunks.
 */
export function makeWeakKeyToken(options: TokenOptions): string {
  const rng = options.rng ?? Math.random
  const weak = options.weakKeys.length ? options.weakKeys : ['e', 't', 'a', 'o', 'i', 'n', 's', 'r']
  const length = options.length ?? 3 + Math.floor(rng() * 4)
  const glue = ['a', 'e', 'i', 'o', 'u']
  let token = ''
  for (let i = 0; i < length; i++) {
    const useGlue = i > 0 && i % 2 === 1 && rng() < 0.45 && token[token.length - 1] !== ' '
    token += useGlue ? glue[Math.floor(rng() * glue.length)] : weak[Math.floor(rng() * weak.length)]
  }
  return token
}

/** Deterministic PRNG for repeatable tests. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
