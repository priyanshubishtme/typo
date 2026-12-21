import { TypingEngine, type EngineSnapshot, type EngineMode, type KeyResult } from '../engine/typingEngine'

export interface TypingViewOptions {
  target: string
  mode: EngineMode
  allowBackspace?: boolean
  maxLines?: number
  large?: boolean
  now?: () => number
  onResult: (result: KeyResult, engine: TypingEngine) => void
  onComplete: (snapshot: EngineSnapshot, engine: TypingEngine) => void
}

/**
 * HTML typing surface. One span per character. Key presses update exactly one or
 * two spans, so typing stays instant no matter what the 3D scene is doing.
 */
export class TypingView {
  readonly el: HTMLDivElement
  readonly engine: TypingEngine
  private readonly lines: HTMLDivElement
  private readonly spans: HTMLSpanElement[] = []
  private readonly maxLines: number
  private readonly popTimers = new WeakMap<HTMLSpanElement, number>()
  private cur = -1
  private shakeTimer: number | undefined
  private blockTimers = new WeakMap<HTMLSpanElement, number>()
  private scrollRaf = 0
  private lastShift = -1

  constructor(private readonly options: TypingViewOptions) {
    this.engine = new TypingEngine({ target: options.target, mode: options.mode, allowBackspace: options.allowBackspace, now: options.now })
    this.maxLines = options.maxLines ?? 3
    this.el = document.createElement('div')
    this.el.className = 'type-view' + (options.large ? ' large' : '')
    this.el.style.setProperty('--type-lines', String(this.maxLines))
    this.el.setAttribute('role', 'textbox')
    this.el.setAttribute('aria-readonly', 'true')
    this.el.setAttribute('aria-label', 'Typing text. Type the highlighted text with your keyboard.')
    this.lines = document.createElement('div')
    this.lines.className = 'type-lines'
    this.el.appendChild(this.lines)
    this.build()
    this.setCurrent(0)
  }

  private build(): void {
    const text = this.options.target
    let word: HTMLSpanElement | null = null
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]
      if (ch === ' ') {
        word = null
        const space = document.createElement('span')
        space.className = 'ch space'
        space.textContent = ' '
        this.lines.appendChild(space)
        this.spans.push(space)
        continue
      }
      if (!word) {
        word = document.createElement('span')
        word.className = 'word'
        this.lines.appendChild(word)
      }
      const span = document.createElement('span')
      span.className = 'ch'
      span.textContent = ch
      word.appendChild(span)
      this.spans.push(span)
    }
  }

  /** Focus the cursor on a target index and keep it visible. */
  setCurrent(index: number): void {
    if (this.cur >= 0) this.spans[this.cur]?.classList.remove('current')
    this.cur = index
    const span = this.spans[index]
    if (!span) return
    span.classList.add('current')
    this.scrollTo(span)
  }

  /**
   * Scroll the line window to keep the cursor visible. Layout reads happen once
   * per animation frame, never inside the keydown handler, so long texts stay fast.
   */
  private scrollTo(_span: HTMLSpanElement): void {
    if (this.scrollRaf) return
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0
      const cur = this.spans[this.cur]
      if (!cur) return
      const lineHeight = cur.offsetHeight || 48
      if (!lineHeight) return
      const lineIndex = Math.round(cur.offsetTop / lineHeight)
      const anchor = Math.max(0, this.maxLines - 2)
      const shift = Math.max(0, lineIndex - anchor) * lineHeight
      if (shift === this.lastShift) return
      this.lastShift = shift
      this.lines.style.transform = `translateY(${-shift}px)`
    })
  }

  /** Handle one keydown event. Returns true when the key was consumed. */
  handleKey(e: KeyboardEvent): boolean {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return false
    if (e.key === 'Backspace') {
      e.preventDefault()
      const res = this.engine.backspace()
      if (res.kind === 'backspace') {
        const span = this.spans[res.index]
        if (span) {
          span.classList.remove('correct', 'incorrect', 'pop')
          this.setCurrent(res.index)
        }
      }
      this.options.onResult(res, this.engine)
      return true
    }
    if (e.key.length !== 1) return false
    e.preventDefault()
    if (this.engine.isFinished) return true
    const res = this.engine.typeChar(e.key)
    this.applyResult(res)
    this.options.onResult(res, this.engine)
    if (res.complete) {
      const snapshot = this.engine.snapshot()
      this.options.onComplete(snapshot, this.engine)
    }
    return true
  }

  private applyResult(res: KeyResult): void {
    const span = this.spans[res.index]
    switch (res.kind) {
      case 'correct': {
        if (span) {
          span.classList.remove('incorrect', 'pop')
          span.classList.add('correct')
          void span.offsetWidth
          span.classList.add('pop')
          const prev = this.popTimers.get(span)
          if (prev) window.clearTimeout(prev)
          this.popTimers.set(
            span,
            window.setTimeout(() => span.classList.remove('pop'), 190),
          )
        }
        this.setCurrent(res.index + 1)
        break
      }
      case 'incorrect': {
        if (span) {
          span.classList.remove('correct', 'pop')
          span.classList.add('incorrect')
        }
        this.setCurrent(res.index + 1)
        break
      }
      case 'blocked': {
        if (span) {
          span.classList.remove('blocked')
          void span.offsetWidth
          span.classList.add('blocked')
          const prev = this.blockTimers.get(span)
          if (prev) window.clearTimeout(prev)
          this.blockTimers.set(
            span,
            window.setTimeout(() => span.classList.remove('blocked'), 230),
          )
        }
        this.shake()
        break
      }
      default:
        break
    }
  }

  private shake(): void {
    this.el.classList.remove('shake')
    void this.el.offsetWidth
    this.el.classList.add('shake')
    window.clearTimeout(this.shakeTimer)
    this.shakeTimer = window.setTimeout(() => this.el.classList.remove('shake'), 220)
  }
}
