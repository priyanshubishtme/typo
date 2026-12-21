# Phase 0 — Research, Feature Plan, Sitemap and Visual Direction

Date: 2026-12-21

## 1. Product name

**KESTREL STATION** — a typing trainer set inside a silent orbital station.
Tagline: *Wake the station, one key at a time.*

## 2. Research

### 2.1 Learning flow (TypingClub)

Sources: typingclub.com course outline, TypingClub help docs on difficulty and stars, edclub.com.

- Lessons are short and sequential. New keys arrive two at a time, then a review, then a practice, then a word/sentence lesson.
- Order: home row (f j, d k, s l, a ;, g h) → top row → bottom row → capitals, numbers, symbols → speed passages.
- Every lesson has a minimum accuracy to pass and a speed goal. Stars show quality. You repeat a lesson until it passes; then the next one unlocks.
- Instant per-character feedback, an on-screen keyboard with hands, and a progress page with WPM, accuracy, a key heatmap and per-finger data.

**What we take:** the gradual key order, short lessons, accuracy-first unlock rule, stars, a 3D keyboard with finger guidance and a weak-key heatmap.

**What we change:** instead of jungle badges, each lesson repairs one node of a station system. Full modules switch a system on in the 3D scene. Lesson text is original and written for the station setting.

### 2.2 Typing test (typing.com)

Sources: typing.com tests page, TypingClub / typing.com support articles on WPM and accuracy.

- 1, 3 and 5 minute timed tests. The timer starts on the first key. You may take them as often as you like.
- WPM uses "5 characters = 1 word", spaces included. Accuracy is shown separately from speed.
- Progress pages show streaks, average speed, average accuracy, time spent and the keys you miss most.
- Typing.com removed Net WPM (= WPM × accuracy) because it pushed people to rush and make more errors.

**What we take:** 1/3/5-minute tests, a timer that waits for the first key, separate speed and accuracy, personal history, an improvement summary (first vs latest vs best).

**What we add:** custom text, a result graph, a per-key weak-key report, and a "transmission to Earth" story wrapper.

### 2.3 Metric formulas

Sources: Monkeytype "About" page and test-stats source notes, TypePlay "How we measure", The Typing Hub metric definitions.

| Metric | Formula |
| --- | --- |
| WPM (net) | `(correct characters / 5) ÷ minutes` — a character is correct when the typed character matches the target at that position, spaces included. Backspacing a mistake and fixing it recovers WPM. |
| Raw WPM | `(all characters typed / 5) ÷ minutes` — every printable key press, right or wrong, including characters typed past the end. |
| Accuracy | `correct key presses ÷ all printable key presses × 100`. Backspace never erases an error. |
| Consistency | Per-second raw WPM samples. `c = standard deviation ÷ mean`. `score = 100 × (1 − tanh(c + c³/3 + c⁵/5))`. With fewer than 2 full seconds the score is 100. |
| Characters | correct / incorrect / extra / missed, counted when the run ends. |
| Weak keys | Per expected key: misses ÷ attempts. Rank keys with enough attempts. |

### 2.4 Typing games

Sources: ZType, Nitro Type, TypeRacer, Typing of the Dead reviews; TypeCraft and TypeLords game write-ups.

- **Falling-word shooters (ZType):** fast word recognition and accurate bursts. Each word is one target. Good for accuracy under time pressure.
- **Races / burst games:** push sustained speed with a risk of failure when you slow down.
- **Adaptive trainers (keybr):** focus practice on the keys a learner misses most.

**Original games we build:**

| Game | Emergency story | Skill trained | Core rule |
| --- | --- | --- | --- |
| **Hull Breach** | Micro-meteors open leaks in the hull | Accuracy | Type each repair code exactly. A wrong key cracks the hull. A missed breach costs 15 integrity. |
| **Pulse Run** | Ride a fuel pulse through a debris field | Speed | Type each word before the burn timer ends. Clear words to add distance. Three mistakes end the run early. |
| **Dead Signal** | Jamming drones drown the station channel | Weak keys | Tokens are built from the keys you miss most. Type them exactly to retune the channel. |

### 2.5 Tech research (Threepipe, webgi plugins, voice)

Sources: threepipe.org getting started, threepipe.org/package/webgi-plugins, npm registry, GitHub `repalash/threepipe`.

- **Threepipe** is the successor path for WebGi: a Three.js-based viewer with a plugin pipeline and post-processing. Current npm `latest` is `0.7.0` (Apache-2.0). The `three-r177` lane (`threepipe@0.8.0-r177.1`) pairs with `@threepipe/webgi-plugins@0.9.0-r177.1`.
- **Licence check:** `@threepipe/webgi-plugins@0.8.0` and older ship under the older webgi licence. The docs say releases after 0.8.0 are Apache-2.0. We checked the installed files: `@threepipe/webgi-plugins@0.9.0-r177.1` ships the Apache License 2.0, and `threepipe@0.8.0-r177.1` is Apache-2.0. **We install that pair.**
- Plugins available and free: `BloomPlugin`, `SSReflectionPlugin`, `SSGIPlugin`, `SSContactShadowsPlugin`, `TemporalAAPlugin`, `DepthOfFieldPlugin`, `OutlinePlugin`, plus Threepipe core plugins (`SSAOPlugin`, `SSAAPlugin`, `GBufferPlugin`).
- **Running headless / in a browser:** we test with Playwright Core driving the installed Microsoft Edge in headless mode with software WebGL (SwiftShader).
- **Narrator voice:** the browser SpeechSynthesis API. It needs no key, no account and no audio files. The voice volume is controlled per utterance.
- **Sound effects:** generated with the Web Audio API (oscillators + noise buffers). No third-party samples, so no extra licence.
- **3D art:** all station, keyboard and hand geometry is built in code with Three.js primitives and canvas textures. No external models or textures, so no extra licence.

### 2.6 Reference accessibility notes

- TypingClub advertises screen-reader support, keyboard-only use and adjustable difficulty. We add: full keyboard control, ARIA live regions for results and status, visible focus rings, a 2D fallback, reduced motion, large text option, and shape + colour cues for errors (underline as well as red).

## 3. Feature plan

### 3.1 Core experience

- HTML typing text over a full-screen 3D scene. Typing logic runs on `keydown` and updates DOM directly. 3D reactions go through a small queue that is drained once per frame, so heavy effects never block a key press.
- 3D scene: operator deck with desk, window, Earth, stars, console, 3D keyboard with legends, two hands with colour-coded fingers, and seven station systems that light up.
- The 3D keyboard highlights the next key and the finger that should press it (in the key and in the hand). Pressed keys sink and glow. Correct keys glow in the system colour, mistakes flash coral and shake.
- Graphics: **High** (Bloom, SSR, SSAO, TAA, MSAA, full render scale), **Medium** (Bloom, MSAA, scale 1), **Low** (no post effects, scale 0.75). **2D fallback** replaces WebGL with a CSS scene and a 2D keyboard. **Reduced motion** removes drifting, pulses and burst effects.
- Audio: three independent volume controls — keyboard, game effects, narrator voice. All can be muted.

### 3.2 Course (7 modules, 48 lessons)

Each module is one station system. A lesson passes on accuracy. The next lesson unlocks only after a pass. Stars: 1 = pass, 2 = speed goal, 3 = stretch accuracy and speed goal.

| # | Module | Station system | Skill | Lessons |
| --- | --- | --- | --- | --- |
| 1 | Life Support | Oxygen garden | Home row `f j d k s l a ; g h` | 8 |
| 2 | Comms Array | Dish and signal mast | Top row `r u e i t y w o q p` | 7 |
| 3 | Reactor Core | Reactor column | Bottom row `v m c , x . z / b n` and full alphabet | 7 |
| 4 | Shield Grid | Window shield lattice | Capitals with both Shift keys | 6 |
| 5 | Navigation | Orbit rings and star map | Numbers `1–0` | 7 |
| 6 | Archive Core | Memory racks | Symbols `; ' - = [ ] : " ? + _ { } < >` | 7 |
| 7 | Engine Room | Drive coils | Speed and rhythm | 6 |

(Counts are finalised in `src/data/course.ts`; the course test checks that every lesson text uses only keys taught up to that lesson.)

### 3.3 Typing test

- 1, 3 or 5 minutes. Standard word stream or custom text.
- Live timer, WPM and accuracy. Result: WPM, raw WPM, accuracy, consistency, characters, errors, weak keys, per-second graph.
- History saved locally, with trend chart and first/latest/best summary.

### 3.4 Games

Three games, each with an intro, 60-second run (or until integrity is zero), live HUD, result card, best score, and targeted weak-key practice. All games feed the weak-key stats.

### 3.5 Story and voice

- 8 chapters (prologue + one per system + ending). A chapter opens when its system comes online.
- The station AI **Vela** narrates chapters and key story beats. Play/pause, beat-by-beat reading, volume control.
- Systems come online with a short cinematic line, a voice line and a 3D light-up.

### 3.6 Progress dashboard

- Summary cards, WPM history chart, module progress, weak-key keyboard heatmap, top weak keys, test history, game bests, practice time and day streak.

### 3.7 Data

- All data in `localStorage` under `kestrel.save.v2`. Settings, lesson bests, test history, game scores, weak-key totals, story flags, daily practice log.
- Export and import as JSON. Reset with confirmation.

### 3.8 Out of scope for v1 (honest limits)

- No login and no server. Data stays in this browser.
- Desktop with a physical keyboard first. Touch input is not a target.
- Public deployment needs repository or hosting credentials from the owner. Phase 7 prepares and checks the production build.

## 4. Sitemap

```
#/                     Home / Station overview
#/course               Course map (7 modules, 48 lessons)
#/lesson/:id           Lesson typing session → result
#/test                 Test setup → running → result (in one screen)
#/games                Game hub
#/games/:id            Game session → result (hull-breach | pulse-run | dead-signal)
#/story                Story chapters (prologue + 7 systems)
#/progress             Progress dashboard
#/settings             Settings (graphics, motion, sound, data)
```

Global UI: top bar (logo, nav, graphics badge, settings), narrator caption bar, toast area, system-online modal.

## 5. Three visual directions

### A. "Dormant to Dawn" — cold hull, warm systems (CHOSEN)

A dark navy/charcoal station lit by cold blue starlight and a thin amber desk rim. Dormant systems are almost black. Each restored system adds its own glow colour, so the room visibly warms up as the learner improves. Typing text sits on frosted dark glass in warm white; errors are coral; the next key glows in the active system colour.

- Type: Space Grotesk (UI) + JetBrains Mono (typing text). Both OFL.
- Why it wins: the light-up is the progress bar. It makes the story ("the station wakes up") visible without reading. Dark glass keeps HTML text sharp over a moving 3D scene. It is calm enough to type for 5 minutes.

### B. "Retro-futurist NASA terminal"

Cream panels, navy ink, orange accents, CRT-green status text, bevel buttons. Strong personality, very readable, but flat lighting gives little reason for a 3D scene, and the bright UI fights the 3D background.

### C. "Neon holo-deck"

Magenta/cyan synthwave grid, heavy bloom, chrome. Striking, but bloom + neon reduce text contrast, tempt over-use of heavy effects, and feel less like a silent, lonely station.

## 6. Chosen direction and design system

**Direction A.**

| Token | Value | Use |
| --- | --- | --- |
| `--bg-0` | `#050912` | page base |
| `--bg-1` | `#0a1322` | panels |
| `--bg-2` | `#111d31` | raised panels |
| `--line` | `rgba(148, 180, 255, .14)` | hairlines |
| `--text` | `#eaf1ff` | main text |
| `--muted` | `#8ea3c4` | secondary text |
| `--amber` | `#ffb454` | primary action, caret |
| `--ok` | `#7ef0b2` | correct |
| `--bad` | `#ff6b7a` | mistakes |
| System colours | LS `#7ef0b2`, CA `#5ce1e6`, RC `#ffb454`, SG `#c4a1ff`, NV `#7db8ff`, AC `#ff8fb1`, EN `#ffd166` | module + 3D system accents |

Finger colours (shared by 3D hands, 3D keys and 2D keyboard):
left pinky `#ff8fa3`, left ring `#ffb454`, left middle `#ffd166`, left index `#7ef0b2`, thumbs `#9fb4d8`, right index `#5ce1e6`, right middle `#7db8ff`, right ring `#c4a1ff`, right pinky `#ff8fb1`.

Layout:

- Desktop ≥ 1280 px primary; usable from 1024 px. A full-viewport 3D stage behind a translucent UI layer.
- Top bar 56 px: wordmark, 6 nav links, graphics badge, settings.
- Typing screens: header strip (mode + timer/progress) → typing glass panel (3 lines visible) → live metric chips → optional 2D keyboard.
- Content screens (course, test setup, games, story, progress, settings): centred column max-width 1120 px with glass cards over the scene.

## 7. Architecture

```
index.html
src/
  main.ts               bootstrap
  app.ts                router and screen lifecycle
  engine/               keyboard layout + finger map, metrics, TypingEngine, word lists
  data/                 course (modules, lessons), story chapters, systems
  state/store.ts        save state, localStorage, stats helpers
  audio/                synth SFX + ambient, SpeechSynthesis narrator
  three/                station scene, 3D keyboard, 3D hands (lazy loaded)
  ui/                   shell, screens, typing view, 2D keyboard, chart, heatmap
  games/                game framework + 3 games
  styles/               design tokens, layout, screens
tests/                  Vitest unit tests (engine, course data, store)
scripts/                Playwright browser smoke test (screenshots)
docs/                   research, credits, screenshots
```

## 8. Phase order and commits

0. Docs + scaffold → commit `docs: ...`
1. Engine + tests → commit
2. 3D station, keyboard, camera, lighting → commit
3. Course → commit
4. Test + dashboard → commit
5. Games (one commit per game)
6. Story, voice, sound, animation → commit
7. Speed, accessibility, bug fixes, deployment prep → commit
