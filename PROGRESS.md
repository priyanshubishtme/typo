# PROGRESS

Living log for Kestrel Station. Update after every phase so a new session can resume.

## Current state

- Phase: **3 — Course + app shell** (done)
- Next: Phase 4 — typing test + progress dashboard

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
- [x] Threepipe viewer with webgi plugins (Bloom / SSR / SSAO / TAA), graphics presets High / Medium / Low
- [x] station room, window, Earth (canvas texture), stars, lighting, 4 camera views (operator, overview, home, window)
- [x] 3D keyboard with legend atlas, finger-colour guide, expected-key + Shift glow, press animation
- [x] 3D hands (operator gloves): fingertip glow, finger lift + reach, tap animation
- [x] seven systems: life support tanks, comms dish, reactor column, shield lattice, nav rings, archive rack, engine pod — dormant → online with flash
- [x] `onKey`, `onBlockedKey`, `setExpectedChar`, `bringOnline`, `transmit`, `damage`, `settle` hooks for the UI
- [x] browser screenshots at 1440×900 (operator / home / overview / window, medium + high) — see `docs/screenshots/`
- Notes: High = Bloom + SSReflection + SSAO + TemporalAA + render scale up to 1.5; Medium = Bloom, scale 1; Low = no post, scale 0.75. Brain dump of tuning: hands moved behind the home row so the keys stay readable; comms dish, engine pod and Earth placed inside the operator window frame.
- Dev harness: `/?stage=1&view=operator&g=medium&online=all` (`src/devStage.ts`) — replaced by the real app shell in Phase 3.

### Phase 3 — Course + app shell
- [x] App shell (`src/app.ts`): topbar, hash router (`#/`, `#/course`, `#/lesson/:id`, placeholders for `#/test`, `#/games`, `#/story`, `#/progress`, `#/settings`), lazy 3D load, runtime 2D fallback when WebGL fails, settings applied live (graphics, motion, colour guide, hands, text size, volumes)
- [x] 7-module course map (`src/ui/screens/course.ts`): module cards, locked / next / passed lesson pills, stars, best WPM, system status
- [x] Lesson runner (`src/ui/screens/lesson.ts`): strict mode, 3-line HTML text, focus-key chips with finger colours, live WPM / accuracy / consistency / time, Restart + Exit (Esc)
- [x] Result card: pass/fail, stars, 6 stats, weak keys with miss rate, next lesson / retry / course
- [x] Module complete → "System is online" modal, 3D system powers on, camera goes to overview, caption line (voice hook ready)
- [x] Home screen: hero, resume CTA, status card, 7-system strip
- [x] 2D fallback: CSS scene + interactive 2D keyboard with finger colours, expected-key glow and press feedback
- [x] Design tokens + full stylesheet (`src/styles/main.css`, `src/styles/screens.css`), Space Grotesk + JetBrains Mono via `@fontsource` (both OFL)
- [x] Tests: 46 unit tests pass, `tsc --noEmit` clean. Browser (headless Edge, 1440×900): lesson 1 typed with one blocked wrong key → 98% accuracy, 3 stars, save written; ls-01..07 passed → ls-08 typed → "Life Support is online" modal, caption, system chip ONLINE, Continue → `#/lesson/ca-01`; 2D fallback lesson shows 2D keyboard and expected key; low graphics home renders; screenshots `docs/screenshots/phase-3-*.png`. No console errors.
- Notes: strict lessons count a blocked wrong key as an error (accuracy drops) and do not advance. Weak-key chips on the result card hide keys with a 0% miss rate.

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
4. Browser check: `node scripts/dev-shot.mjs <url> <out.png> [waitMs] [w,h] [evalJs]` (needs Microsoft Edge or set `BROWSER_EXE`; screenshots go to `docs/screenshots/`).
5. Work on the first unchecked item. Commit each phase with a clear message.
