# PROGRESS

Living log for Kestrel Station. Update after every phase so a new session can resume.

## Current state

- Phase: **7 — Settings, speed, accessibility, fixes, deployment prep** (done — v1 complete)
- Next: none required. Optional follow-ups: human listen test of sound balance, deploy `dist/` with owner credentials, push to GitHub when the owner asks.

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
- [x] Research: Monkeytype results screen (net vs raw per-second graph, accuracy, consistency, char stats), typing.com progress page (at-a-glance summary + activity), GuerillaType (coaching: slowest keys, personal-best comparison).
- [x] Test room (`src/ui/screens/test.ts`): 1 / 3 / 5 minute lengths, Standard (common-word stream, new text per run) or Custom text (20–2000 chars, whitespace cleaned, validation message), flow mode with Backspace, clock starts on first key, countdown turns red in the last 10 s, Esc starts a fresh transmission.
- [x] Result card: big net WPM, personal-best tag, speed curve (solid running net WPM + dashed raw WPM), 6 stats, character breakdown, slowest keys with a link to Dead Signal, Send another / Same text again / View progress. Saved to store and applied to 3D `transmit()`.
- [x] Test history on the test page (last 8) with View (modal graph) and Delete (confirm modal).
- [x] Progress dashboard (`src/ui/screens/progress.ts`): 6 summary cards (best WPM, avg WPM, avg accuracy, streak, time practised, stars), speed trend chart with 7 days / 30 days / all-time range, 7 module progress bars, keyboard heat map (`keyboardHeatmapHtml`), top weak keys with miss-rate bars, game bests, full test history with view/delete.
- [x] Shared chart helpers: `testChartSvg` in `src/ui/charts.ts`; game metadata in `src/data/games.ts`; `TypingView` now scrolls its line window once per animation frame instead of inside keydown.
- [x] Verified (headless Edge, 1280×800, 2D fallback to keep software WebGL out of the typing loop + 3D checked in Phase 3): real 60 s test typed until timeout → result card, 60-point series, saved record (87.8 WPM, 98% acc), history row; custom text validation + completion (61 chars, 1 wrong key → 98%); dashboard rendered 6 cards, 7 modules, 58 heat-map keys (4 hot), 6 weak rows, trend, 4 history rows, range filter (7 days → 3 tests), view modal chart, delete 4 → 3. No console errors. Screenshots `docs/screenshots/phase-4-*.png`.
- Notes: test WPM uses the full test length; for custom text shorter than the clock the elapsed time is used. The 1-minute headless run was slow only because of software WebGL key dispatch; the typed result was still exact.

### Phase 5 — Games
- [x] Research: stop-on-error (blocked keys) is the right rule for accuracy drills; speed games need a visible per-word timer and forgiving flow mode; weak-key drills should use real feedback from the learner's own error log; first runs must feel fair (short targets, no Backspace traps).
- [x] Games hub (`src/ui/screens/games.ts`): 3 emergency cards with skill, blurb, how-to, personal best and play count; weak-key strip showing the 6 keys Dead Signal will drill now.
- [x] Shared game shell (`src/ui/screens/game.ts`): intro overlay (Start button, Enter or any letter starts), HUD slot, play area, result overlay (big score, detail, personal-best tag, Play again / All games / Progress), Restart button, Esc = abort to intro (hub when idle), key forwarding to the active controller; saves via `store.recordGame` (score + detail + key stats + practice time).
- [x] **Hull Breach** (`src/ui/games/hull-breach.ts`, accuracy, strict): repair codes from `REPAIR_WORDS`, 12 breaches, integrity 100, each blocked wrong key −8 and `station.damage()`; seal all 12 to win, integrity 0 ends the run; HUD integrity bar, seals, wrong keys, accuracy, time; breach pips.
- [x] **Pulse Run** (`src/ui/games/pulse-run.ts`, speed, flow): short words with a per-word burn timer (4.2 s falling to 1.7 s); burn timer starts when the word appears; clean word = +1; wrong letters (glitch) or timer expiry (burnout) cost one of 3 reactor cores; 12 clean words wins; live WPM / accuracy HUD; rAF timer bar.
- [x] **Dead Signal** (`src/ui/games/dead-signal.ts`, weak keys, strict): tokens built from `store.focusWeakKeys(6)` via `makeWeakKeyToken` (4–6 chars); 14 tokens to win; blocked wrong key −8 signal, faded token −15; signal 0 ends the run; drilling chips shown in the play area; rAF static timer.
- [x] 2D fallback: compact 2D keyboard inside each game (`mount2dKeyboard` in `src/ui/games/shared.ts`).
- [x] Verified (headless Edge, 1440×900): hub in 3D high; Hull Breach blocked key → 92% integrity, seal 1 → new code, 13 wrong keys → RUN ENDED result, save written, Enter restarted, Esc → intro; Pulse Run clean word +1, burnout −1 core, glitch −1 core, 3 cores lost → result, Play again → 12 clean words → EMERGENCY CLEARED, best updated; Dead Signal clean token +1, wrong key 100 → 92, fade 92 → 77, 14 tokens → EMERGENCY CLEARED; hub and progress show all three bests; 3D low Hull Breach play renders; no console errors. Screenshots `docs/screenshots/phase-5-*.png`.
- Notes: game HUD/result/records were tested in the 2D fallback (software WebGL makes long key sequences slow in headless Edge); 3D sync uses the same `app.feedback` path already verified in lessons and tests.

### Phase 6 — Story, voice, sound, animation
- [x] Research: layered keyboard click (band-pass noise tick + falling sine "thock", small pitch jitter), smooth gain ramps via `setTargetAtTime`, persistent master gain with separate keyboard / effects / ambience buses, ambience layers as a gain graph, SpeechSynthesis voice pick via `getVoices()` + `voiceschanged` with `utterance.volume`.
- [x] Story data (`src/data/story.ts`): 8 original chapters — prologue + one per system (The Quiet, Life Support, Comms Array, Reactor Core, Shield Grid, Navigation, Archive Core, Engine Room). Each chapter unlocks when its module is complete.
- [x] Story screen (`src/ui/screens/story.ts`, `src/styles/story.css`): chapter list with lock / unread dot / read check, reader with drop cap, Vela quote block with Play voice button, Mark as read & continue, Skip for now, Next chapter, locked state with module progress and a course link, read counter, narration on/off state, closing line when all 8 are read.
- [x] Sound engine (`src/audio/sound.ts`, bodies replaced, API kept): 18 synthesized one-shots (key, space, error, blocked, ui, start, success, fail, online, tick, transmit, seal, crack, burn, zap, static, alarm, hit), keyboard hit throttle (8 ms), separate keyboard / effects buses, station ambience (detuned 55/82.4/110.3/164.8 Hz drone through lowpass, slow 0.07 Hz LFO, filtered air noise), ambience level control, unlock on the first pointer/key gesture, all failures swallowed.
- [x] Narrator: SpeechSynthesis with English voice preference list (picks Microsoft Zira on this machine when no UK voice is installed), volume + enable/disable, cancel before speaking, onend/onerror callbacks, `voiceName()`. App wires voice + caption into the system-online moment and story chapters; captions show Vela's line for 9–11 s.
- [x] Animations kept/added: typing character pop, blocked shake + red flash, reduced-motion variants, system-online ring + chord, story/caption/overlay fades.
- [x] Verified (headless Edge, 1440×900, 3D high): audio context stays silent before the first gesture, starts + ambience on first click, 17 one-shot sounds synthesized with no errors (key/space are throttled when fired in the same 8 ms), voice supported (Microsoft Zira). Story: 8 chapters, 7 locked at start; prologue read → 1/8; locked Life Support chapter shows lock screen + course link; passing the Life module unlocks it; opening a chapter auto-speaks Vela's line and shows the caption; reading through the UI reaches 8/8 with the closing line; narration off shows the toast and no caption; system-online modal shows caption, Continue clears it; chapters read and online systems survive a reload. No console errors. Screenshots `docs/screenshots/phase-6-*.png`.
- Notes: headless Edge has no audio output device, so sounds were checked for synthesis (no errors, counts, context running) but not by ear. Volume balance still needs a human listen.

### Phase 7 — Speed, accessibility, fixes, deployment prep
- [x] Settings screen (`src/ui/screens/settings.ts`, `src/styles/settings.css`, route `#/settings` replaces the last placeholder; the unused `placeholderScreen` helper was removed):
  - Display: graphics High / Medium / Low (with live description and a 3D-unavailable note), 2D view toggle, reduced motion System / On / Off (shows the current state and what the system asks for), finger colour guide, 3D hands, typing text Normal / Large.
  - Sound and voice: keyboard, effects and narrator volume sliders with live % labels and Test buttons (key click, effect chime, spoken Vela line with caption), narrator on/off, read-Vela's-lines-aloud toggle, voice status note (ready + voice name / silent / automatic lines off / no speech voice). Test voice is disabled when the voice is off or unsupported.
  - Data: Export backup (downloads `kestrel-save-YYYY-MM-DD.json`), Import backup (file picker → confirm modal → `store.importJson`, with clear success/error toast), Reset progress (keeps settings) and Reset everything (default settings) with confirm modals; summary line of what is saved.
  - Controls & about: key help (Esc, Enter, Backspace, Tab) and credits line.
- [x] Accessibility pass: skip link ("Skip to main content", visible on keyboard focus, focuses `#screen` without changing the hash), toggle switches are real checkboxes with `aria-label` and visible focus ring, segmented controls expose `aria-pressed`, locked story chapters no longer use `aria-disabled` (they open the lock screen and now carry an `aria-label` / `title` explaining the lock), captions and toasts use `role="status" aria-live="polite"`, decorative canvas/backgrounds are `aria-hidden`, nav marks the current page with `aria-current`.
- [x] Speed pass: typing stays on HTML over the canvas; `TypingView` batches scrolling to one layout read per animation frame; sound calls fail safe and never block keys; production build splits the 3D engine into its own chunk (`three-engine` 2.56 MB raw / 669 kB gzip; app `index` 146 kB raw / 45 kB gzip; `station` 30 kB raw / 11 kB gzip). The 2D view loads without the station rendering cost.
- [x] Bugs fixed: locked story button blocked Playwright/AT (`aria-disabled` removed), settings switch click target (input given z-index), duplicate "Vela:" prefix in captions removed, unused `placeholderScreen` removed, `Settings` screen voice note distinguishes off / silent / manual.
- [x] Verified (headless Edge, 1440×900, dev + production preview): settings e2e — graphics high/medium/low change store + top badge; 2D toggle adds `fallback-2d` and `LOW · 2D` badge; motion On/Off/System sets `reduced-motion` body class and store value; colour guide, hands, text scale; sliders update store + labels; narrator volume 0 → silent note and Test voice toast; voice off disables Test; test buttons synthesize sounds (+3 plays) and Test voice shows the caption; export downloads `kestrel-save-2026-12-21.json` (version 2, lessons, settings); import shows confirm modal and replaces progress + settings; reset progress clears lessons and keeps settings; reset everything restores defaults (high, 60%, 80% narrator); invalid JSON import shows an error toast and changes nothing. No console errors.
- [x] Final screenshots from the production preview (`docs/screenshots/final-*.png`): home (3D High, 6/7 systems online), home Low graphics, home 2D fallback, lesson in 2D fallback with keyboard guide, course, progress (full page), story, games hub, test room, settings (full page).
- [x] Production build: `npm run build` passes (only a harmless `eval` warning from threepipe's bundled Draco decoder); `npm run preview` serves `dist/` and all routes render with zero console errors.
- [x] Docs: README rewritten (features, run, routes, controls, deploy notes), `docs/CREDITS.md` updated (sound path, research list, font/OFL note). `PROGRESS.md` (this file) closed out.
- Notes: deployment needs the owner's host credentials and was not done. Git history is local only; nothing was pushed. `.tmp/` scratch files were removed.

## How to resume

1. Read this file and `docs/PHASE-0-RESEARCH.md`.
2. Run `npm install`, `npm test`, `npm run build`.
3. Start dev server: `npm run dev` (127.0.0.1:5173).
4. Browser check: `node scripts/dev-shot.mjs <url> <out.png> [waitMs] [w,h] [evalJs]` (needs Microsoft Edge or set `BROWSER_EXE`; screenshots go to `docs/screenshots/`).
5. Work on the first unchecked item. Commit each phase with a clear message.

## v2 rework (started 2026-12-21, after owner review)

Owner feedback on v1: 3D typing/keyboard looks poor, story has no characters, UI is weak, research was not deep enough. Owner mentioned reference screenshots, but none arrived in the chat. Full handoff prompt: `docs/V2-HANDOFF-PROMPT.md`.

Decisions for v2:
- 3D: add **Vela as a hologram character** on the operator desk; rebuild hands (no long tube forearms); brighten/dress the room; retune the `operator` camera and lesson layout so the 3D keyboard, hands and Vela are visible in the lower half of typing screens.
- Story: 8 chapters become character scenes with a cast of 8 (`src/data/cast.ts`, original inline SVG portraits): Vela, You, Mara Okafor (life), Kenji Sato (comms), Tomas Brandt (reactor), Nadia Kern (shield), Captain Sol Arias (nav), Lila age 9 (archive letter). Chapter unlock rule stays the same.
- UI: refresh tokens/components, nicer 2D keycaps, boot overlay, home welcome card from Vela.

### Implemented
- [x] Vela hologram integrated into the 3D station, with typing feedback, online-energy brightness, wall sign, floor lights and desk mug; operator camera retuned.
- [x] Compact 3D gloves replace the long forearms.
- [x] Eight original cast members and eight chapters retain their ids and unlock rule; story UI now has a crew strip, character stage, speaker highlighting, dialogue bubbles, narration, Play scene / Stop, click-to-read lines and read counter.
- [x] Story styles support reduced motion and narrow screens; at 900×900 the page has no horizontal overflow (the crew strip and chapter rail scroll within their own containers).
- [x] Typing layout leaves the lower scene visible in 3D lessons, with lighter adjustments for tests and games. The 2D fallback layout remains separate and unchanged.
- [x] Shared UI refreshed with a glass topbar, active navigation pill, amber primary buttons, page entrance, larger gradient hero, card hover treatment, Vela welcome card, boot overlay and bevelled 2D keycaps.
- [x] `README.md` and `docs/CREDITS.md` updated. Cast portraits and the Vela hologram are original code art; reference images are inspiration only.

### Checked
- [x] `npx tsc --noEmit`, `npm test` (46 tests), and `npm run build`.
- [x] Headless Edge screenshots at 1440×900: home with 3D High, 3D lesson, 2D lesson, test, game, story prologue, unlocked Life Support scene, and boot overlay. Screenshots are in `docs/screenshots/v2-*.png`.
- [x] Story interaction: eight lessons passed in browser automation to unlock Life Support; verified crew, six dialogue bubbles, Mara speaker highlighting, six still-locked chapters, and Play scene / Stop visibility.
- [x] Typing interaction: 51 lesson characters accepted with 51 correct and zero incorrect; result appeared. This automated run is not a general performance guarantee.
- [x] Lesson text remains HTML above the 3D scene. The 900×900 story page document width was 900px; no page-level horizontal overflow.

### Not checked
- [ ] Sound quality by ear; a human listening check is still needed.
- [ ] Typing performance on physical devices and browsers beyond the automated browser run.
- [ ] Deployment; no push was made.

### Local commits
- `587d8dc` — story character scene styling.
- `c9b0ae2` — reveal the 3D practice scene.
- `5088fa6` — shared UI polish and Vela home card.
- Documentation and screenshot evidence are updated locally; nothing was pushed.

