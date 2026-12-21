# Kestrel Station — implementation checklist

Source of truth for the requested product scope. Check an item only after it has
been implemented and verified in a browser or by a focused test. Existing v1
features are marked complete where the current code and `PROGRESS.md` support
that status; newly supplied Last Signal requirements remain open until retested.

## Phase 0 — Research and plan

- [x] Read the supplied `STORY.md` and the duplicate pasted story attachment.
- [x] Review all 15 `ui-design/` references and map mood/layout ideas to original work.
- [x] Check Threepipe and webgi-plugin documentation and the installed package licences.
- [x] Preserve original story/artwork and use reference images for inspiration only.
- [x] Record this checklist and decisions in `PLAN.md` / `PROGRESS.md`.

## Phase 1 — Typing engine

- [x] Keep HTML typing text above the 3D scene; key handling does not await 3D work.
- [x] Preserve WPM = correct characters / 5 / minutes and raw WPM = typed characters / 5 / minutes.
- [x] Preserve accuracy = correct keystrokes / all printable keystrokes; Backspace does not erase errors.
- [x] Keep weak-key and consistency calculations covered by tests.
- [ ] Verify Shift, Caps Lock, Backspace, overlapping key events, tab switching and pause/resume behavior.
- [ ] Track slow letter pairs and explain WPM, raw WPM, accuracy, consistency, errors and weak keys in plain language.

## Phase 2 — 3D world

- [x] Keep the Threepipe + `@threepipe/webgi-plugins` station, High / Medium / Low graphics and 2D fallback.
- [x] Keep a finger-guided 3D keyboard, operator hands and Vela hologram; key reactions remain off the critical key path.
- [x] Build original pixel-art story scenes with visible Kabir, Mira, Vela, cook, cat and friendly static sprites; render the story canvas in the chapter page.
- [x] Verify the story canvas and character sprites are visible on the 3D wall display at its story camera angle in the headless WebGL browser.
- [ ] Recheck wall-display brightness and typing smoothness on a physical GPU.
- [ ] Verify calm typing visuals, reduced motion, browser rendering and 2D equivalents.

## Phase 3 — Course

- [x] Keep the seven-module, 48-lesson sequential course and current key/finger guidance.
- [x] Enforce a minimum 95% pass-accuracy threshold on every lesson.
- [x] Keep each story mission target within keys taught by its module; enforce with a unit test.
- [ ] Add a placement test and connect its result to a suitable starting lesson without skipping fundamentals unsafely.
- [ ] Add demo, guided practice, challenge and result stages to every course lesson.
- [ ] Add weak-key review lessons and connect each module to its Last Signal chapter.

## Phase 4 — Test and progress

- [x] Keep locally saved results, WPM/accuracy/consistency, graphs, history and weak-key reporting.
- [ ] Add 15-second, 60-second, 3-minute and 5-minute tests.
- [ ] Add words, sentences, paragraphs, code and custom-text sources.
- [ ] Show slow letter pairs and simple explanations for every metric.
- [ ] Verify empty, loading and error states, graph behavior and saved personal bests.

## Phase 5 — Games

- [x] Keep the existing Hull Breach, Pulse Run and Dead Signal games.
- [ ] Provide at least five distinct story-linked game modes for accuracy, burst speed, endurance, weak keys, punctuation and numbers.
- [ ] Use typing-first visual play with optional drag-and-drop interactions; include levels, scoring, pause, restart and adaptive difficulty.
- [ ] Tie each Last Signal side mission to its learned keys, character dialogue and world reward.
- [ ] Verify each game in 3D and 2D, including failure/retry and persistence.

## Phase 6 — Story, sound and animation

- [x] Replace the unrelated story with the supplied seven-chapter **The Last Signal** (Kabir, Mira, Vela, the cook, cat and keyboard static).
- [x] Connect chapters in order to home row, top row, bottom row, capitals/punctuation, numbers, symbols and speed; lock later chapters behind completed modules.
- [x] Add original character portraits, pixel-art scene sprites, dialogue, key-safe typing targets, rewards and kind retries.
- [x] Add story intro, world-map navigation, saved read/mission progress, course links and an optional keyboard-accessible static-clearing moment.
- [x] Confirm the Threepipe wall display shows the Chapter 1 story scene; other chapter textures use the same path but were not individually inspected.
- [ ] Connect story mission progress to games and side missions.
- [x] Keep Web Audio sound effects, station ambience and SpeechSynthesis voice.
- [ ] Add independent sound/music/narrator off controls and volumes; verify synthesized sound and report that listening needs a human.

## Phase 7 — Polish and deployment

- [x] Keep responsive navigation, accessibility hooks, reduced-motion support and local export/import/reset controls.
- [ ] Add the requested Credits route/page (the credits document now records the story source, code art and external licences).
- [ ] Verify loading, empty and error states on Home, story intro, world map, lesson, test, games, progress, settings and credits.
- [x] Run typecheck, unit tests, production build and browser checks for the story at desktop and 900px; inspect screenshots.
- [x] Update `PROGRESS.md` with verified outcomes, unchecked work and the next step. Commit locally; do not push without the owner's request.
