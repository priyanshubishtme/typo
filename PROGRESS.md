# PROGRESS

Living log for Kestrel Station. Update after every phase so a new session can resume.

## Current state

- Phase: **1 — Typing engine** (done)
- Next: Phase 2 — 3D station, keyboard, hands, camera, lighting

## Decisions

| # | Decision | Why |
| --- | --- | --- |
| 1 | Name: **Kestrel Station**, station AI: **Vela** | Short, calm, easy to say; "Vela" is a constellation, fits the space setting. |
| 2 | Visual direction A "Dormant to Dawn" | Restored systems add light, so progress is visible in 3D; dark glass keeps text sharp. |
| 3 | `threepipe@0.8.0-r177.1` + `@threepipe/webgi-plugins@0.9.0-r177.1` | Both Apache-2.0 (checked LICENSE). Older webgi-plugins releases are not. |
| 4 | All 3D art, sounds and text are generated in code | No asset licence risk, small download, full control. |
| 5 | Narrator = SpeechSynthesis API | No key, no account, no audio files; volume per utterance. |
| 6 | Net WPM = correct chars/5/min, accuracy = correct keypresses/all keypresses, consistency = Kogasa function of per-second raw WPM | Matches Monkeytype/TypePlay definitions that we researched. |
| 7 | Two engine modes: `strict` (lessons & accuracy game: a wrong key does not advance) and `flow` (tests & speed game: wrong key advances and is marked) | TypingClub-like lessons; Monkeytype-like tests. |
| 8 | Lesson unlock: strictly sequential; pass = accuracy ≥ lesson goal | "Unlock by accuracy first"; simple to understand. |
| 9 | Hash routing (`#/course`) | Works on any static host, including GitHub Pages, without server rewrites. |
| 10 | Progress in `localStorage` key `kestrel.save.v2` | No login in v1. |

## Phase log

### Phase 0 — Research, plan, sitemap, visual direction
- [x] Research: TypingClub flow, typing.com tests, metric formulas, typing games, Threepipe + webgi plugins docs and licences.
- [x] `docs/PHASE-0-RESEARCH.md` with feature plan, sitemap, 3 visual directions, chosen direction + tokens + architecture.
- [x] `docs/CREDITS.md` asset/licence list.
- [x] Scaffold: Vite + TypeScript + Threepipe + webgi plugins, dependencies installed.
- Tests: `npm run build` on scaffold placeholder.

### Phase 1 — Typing engine
- [x] keyboard layout + finger map (`src/engine/keyboard.ts`)
- [x] metrics (WPM, raw, accuracy, consistency, weak keys) (`src/engine/metrics.ts`)
- [x] TypingEngine (strict + flow, backspace, per-second samples, keystroke log) (`src/engine/typingEngine.ts`)
- [x] Vitest unit tests (`tests/*.test.ts`): 25 tests pass, typecheck clean

### Phase 2 — 3D station
- [ ] Threepipe viewer, graphics presets, 2D fallback hook
- [ ] station room, window, Earth, stars, lighting, camera views
- [ ] 3D keyboard + legends + finger colours + press animation
- [ ] 3D hands + finger highlight + tap animation
- [ ] seven systems, dormant → online light-up
- [ ] browser screenshots + tuning

### Phase 3 — Course
- [ ] 7 modules, 47 lessons, data tests
- [ ] course map, lesson runner, result card, stars, unlocking

### Phase 4 — Test + dashboard
- [ ] 1/3/5-minute tests, custom text, result graph, history
- [ ] progress dashboard: cards, charts, weak-key heatmap

### Phase 5 — Games
- [ ] shared game framework
- [ ] Hull Breach (accuracy)
- [ ] Pulse Run (speed)
- [ ] Dead Signal (weak keys)

### Phase 6 — Story, voice, sound, animation
- [ ] story chapters + unlock
- [ ] narrator (SpeechSynthesis) with voice volume
- [ ] keyboard + game + ambient synth sounds with volumes
- [ ] system-online cinematic, typing animations

### Phase 7 — Speed, accessibility, fixes, deployment prep
- [ ] performance pass, accessibility pass, regression test in browser
- [ ] production build check, deploy notes
- [ ] final README

## How to resume

1. Read this file and `docs/PHASE-0-RESEARCH.md`.
2. Run `npm install`, `npm test`, `npm run build`.
3. Start dev server: `npm run dev` (127.0.0.1:5173).
4. Browser check: `node scripts/smoke.mjs` (needs Microsoft Edge or set `BROWSER_EXE`; screenshots go to `docs/screenshots/`).
5. Work on the first unchecked item. Commit each phase with a clear message.
