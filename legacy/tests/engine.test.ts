import { describe, expect, it } from 'vitest'
import { TypingEngine } from '../src/engine/typingEngine'

function makeClock(start = 1000) {
  let t = start
  return {
    now: () => t,
    advance: (ms: number) => {
      t += ms
    },
    set: (v: number) => {
      t = v
    },
  }
}

describe('TypingEngine — flow mode (tests, speed games)', () => {
  it('computes net WPM, raw WPM and accuracy for a clean run', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'hello world', now: clock.now })
    for (const ch of 'hello world') {
      clock.advance(500)
      const res = engine.typeChar(ch)
      expect(res.kind === 'correct' || res.complete === true).toBe(true)
    }
    clock.advance(500) // 11 keys, one every 500 ms => 5500 ms from the first key
    const s = engine.snapshot()
    expect(s.complete).toBe(true)
    expect(s.elapsedMs).toBe(5500)
    // 11 chars / 5 = 2.2 words in 5.5 s = 24 WPM
    expect(s.wpm).toBeCloseTo(24, 5)
    expect(s.rawWpm).toBeCloseTo(24, 5)
    expect(s.accuracy).toBe(100)
    expect(s.correctChars).toBe(11)
    expect(s.incorrectChars).toBe(0)
    expect(s.errors).toBe(0)
  })

  it('marks wrong characters, keeps flow, and lowers net WPM and accuracy', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'cat', now: clock.now })
    const kinds: string[] = []
    for (const ch of 'cxt') {
      clock.advance(1000)
      kinds.push(engine.typeChar(ch).kind)
    }
    // 2000 ms from the first key = 1/30 min; 3 raw chars => 18 raw WPM, 2 correct => 12 WPM
    const s = engine.snapshot()
    expect(kinds).toEqual(['correct', 'incorrect', 'correct'])
    expect(s.complete).toBe(true)
    expect(s.elapsedMs).toBe(2000)
    expect(s.correctChars).toBe(2)
    expect(s.incorrectChars).toBe(1)
    expect(s.wpm).toBeCloseTo(12, 5)
    expect(s.rawWpm).toBeCloseTo(18, 5)
    expect(s.accuracy).toBeCloseTo((2 / 3) * 100, 5)
    expect(s.errors).toBe(1)
    expect(engine.keyStats['a']).toEqual({ attempts: 1, misses: 1 })
  })

  it('backspace fixes net WPM but never erases accuracy', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'cat', now: clock.now })
    const seq: Array<[string, string]> = [
      ['c', 'type'],
      ['x', 'type'],
      ['', 'back'],
      ['a', 'type'],
      ['t', 'type'],
    ]
    for (const [ch, action] of seq) {
      clock.advance(1000)
      if (action === 'back') {
        const r = engine.backspace()
        expect(r.kind).toBe('backspace')
        expect(r.char).toBe('x')
        expect(r.index).toBe(1)
      } else {
        engine.typeChar(ch)
      }
    }
    // 4000 ms from the first key = 1/15 min. 4 keystrokes => 4/5*15 = 12 raw; 3 correct => 9 net
    const s = engine.snapshot()
    expect(s.complete).toBe(true)
    expect(s.elapsedMs).toBe(4000)
    expect(s.correctChars).toBe(3)
    expect(s.incorrectChars).toBe(0)
    expect(s.wpm).toBeCloseTo(9, 5)
    expect(s.rawWpm).toBeCloseTo(12, 5)
    // 4 key presses (c, x, a, t), 1 of them wrong: 3/4 = 75%. Backspace does not erase it.
    expect(s.accuracy).toBe(75)
    expect(s.errors).toBe(1)
  })

  it('backspace at the start is ignored and typing after completion is ignored', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'ab', now: clock.now })
    expect(engine.backspace().kind).toBe('ignored')
    clock.advance(100)
    engine.typeChar('a')
    clock.advance(100)
    const done = engine.typeChar('b')
    expect(done.complete).toBe(true)
    const after = engine.typeChar('c')
    expect(after.kind).toBe('ignored')
    expect(engine.keystrokes.length).toBe(2)
  })

  it('backspace can remove a correct character and re-open the cursor', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'ab', now: clock.now })
    clock.advance(100)
    engine.typeChar('a')
    clock.advance(100)
    expect(engine.cursor).toBe(1)
    const r = engine.backspace()
    expect(r.kind).toBe('backspace')
    expect(r.char).toBe('a')
    expect(engine.cursor).toBe(0)
    expect(engine.snapshot().correctChars).toBe(0)
  })

  it('reports missed characters and partial progress before completion', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'abcdef', now: clock.now })
    clock.advance(1000)
    engine.typeChar('a')
    clock.advance(1000)
    engine.typeChar('b')
    const s = engine.snapshot()
    expect(s.complete).toBe(false)
    expect(s.progress).toBeCloseTo(2 / 6, 5)
    expect(s.missedChars).toBe(4)
    expect(s.currentChar).toBe('c')
    expect(s.currentFinger).toBe('l3')
    expect(s.currentKey).toEqual({ key: 'c', shift: false })
  })

  it('does not divide by zero before the first key', () => {
    const engine = new TypingEngine({ target: 'abc' })
    const s = engine.snapshot()
    expect(s.started).toBe(false)
    expect(s.wpm).toBe(0)
    expect(s.rawWpm).toBe(0)
    expect(s.accuracy).toBe(100)
    expect(s.consistency).toBe(100)
  })

  it('finish(override) uses the given elapsed time (time tests)', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'the quick brown fox', now: clock.now })
    for (const ch of 'the quick brown') {
      clock.advance(100)
      engine.typeChar(ch)
    }
    engine.finish(60_000)
    const s = engine.snapshot()
    // 15 correct chars in 1 minute => 3 WPM
    expect(s.elapsedMs).toBe(60_000)
    expect(s.wpm).toBeCloseTo(3, 5)
    expect(s.finished).toBe(true)
    // Keys after finish are ignored.
    expect(engine.typeChar('x').kind).toBe('ignored')
  })
})

describe('TypingEngine — strict mode (lessons, accuracy game)', () => {
  it('blocks wrong keys, does not advance, and still counts the error', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'hi', mode: 'strict', now: clock.now })
    clock.advance(500)
    expect(engine.typeChar('h').kind).toBe('correct')
    clock.advance(500)
    const bad = engine.typeChar('x')
    expect(bad.kind).toBe('blocked')
    expect(bad.expected).toBe('i')
    expect(engine.cursor).toBe(1)
    clock.advance(500)
    const ok = engine.typeChar('i')
    expect(ok.kind).toBe('correct')
    expect(ok.complete).toBe(true)
    // 1000 ms from the first key = 1/60 min. net: 2 chars => 24 WPM; raw: 3 keys => 36 WPM; acc 2/3
    const s = engine.snapshot()
    expect(s.wpm).toBeCloseTo(24, 5)
    expect(s.rawWpm).toBeCloseTo(36, 5)
    expect(s.accuracy).toBeCloseTo((2 / 3) * 100, 5)
    expect(s.errors).toBe(1)
    expect(s.incorrectChars).toBe(0)
  })

  it('ignores backspace by default in strict mode', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'ab', mode: 'strict', now: clock.now })
    clock.advance(100)
    engine.typeChar('a')
    expect(engine.backspace().kind).toBe('ignored')
    expect(engine.cursor).toBe(1)
  })
})

describe('TypingEngine — consistency and weak keys', () => {
  it('gives 100 consistency for a perfectly steady pace', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'abcdefgh', now: clock.now })
    for (const ch of 'abcdefgh') {
      clock.advance(500)
      engine.typeChar(ch)
    }
    // 8 keys, one every 500 ms: 3 full seconds from the first key => raw samples [24, 24, 24]
    const s = engine.snapshot()
    expect(s.perSecondRaw).toEqual([24, 24, 24])
    expect(s.consistency).toBeCloseTo(100, 5)
  })

  it('gives lower consistency for a bursty pace', () => {
    const clock = makeClock()
    const engine = new TypingEngine({ target: 'abcdefgh', now: clock.now })
    // 4 keys in the first second, then 1 key per second
    for (const ch of 'abcd') {
      clock.advance(200)
      engine.typeChar(ch)
    }
    for (const ch of 'efgh') {
      clock.advance(1000)
      engine.typeChar(ch)
    }
    // elapsed 4.8s => 4 full seconds: second 1 has 4 keys(+ maybe 5th at 1.0s), others 1
    const s = engine.snapshot()
    expect(s.consistency).toBeLessThan(80)
    expect(s.consistency).toBeGreaterThan(0)
  })

  it('ranks weak keys by error rate with a minimum number of attempts', () => {
    const clock = makeClock()
    const target = 'eeeeeeaaaaaabbbb'
    const engine = new TypingEngine({ target, now: clock.now })
    const typed = 'eeeeeeaxaaaaaaaa' // position 6 'x' wrong, then position 7 'x'? build explicitly below
    void typed
    for (let i = 0; i < 6; i++) {
      clock.advance(100)
      engine.typeChar('e')
    }
    // Two wrong keys on 'a' out of 6 attempts, one wrong on 'b' out of 4 attempts
    for (let i = 0; i < 6; i++) {
      clock.advance(100)
      engine.typeChar(i < 2 ? 'x' : 'a')
    }
    // rebuild a fresh engine for clean counting
    const e2 = new TypingEngine({ target: 'aaaaaabbbbcccc', now: clock.now })
    for (let i = 0; i < 6; i++) {
      clock.advance(50)
      e2.typeChar(i < 2 ? 'x' : 'a')
    }
    for (let i = 0; i < 4; i++) {
      clock.advance(50)
      e2.typeChar(i < 1 ? 'y' : 'b')
    }
    for (let i = 0; i < 4; i++) {
      clock.advance(50)
      e2.typeChar('c')
    }
    const weak = e2.weakKeys(4)
    expect(weak.map((w) => w.key)).toEqual(['a', 'b', 'c'])
    expect(weak[0].errorRate).toBeCloseTo(2 / 6, 5)
    expect(weak[1].errorRate).toBeCloseTo(1 / 4, 5)
    expect(weak[2].errorRate).toBe(0)
    // minAttempts filters out keys with too few attempts
    expect(e2.weakKeys(5).map((w) => w.key)).toEqual(['a'])
  })
})
