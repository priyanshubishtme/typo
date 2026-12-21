# Progress

Last update: 2026-12-21

## Done

### App shell
- Hash routes: `#home`, `#story`, `#map`, `#course`, `#test`, `#games`, `#progress`, `#settings`, `#credits`.
- Header with nav, mute button and settings. 2D mode and reduced motion are first-class options.
- Save in `localStorage` under `typo.radio.1`. Export, import and progress reset in Settings.

### Typing test
- Modes: Words, Sentences, Paragraphs, Quotes, Code, Custom.
- Levels: Soft, Easy, Hard. Each pool is checked by tests for its level rules.
- Times: 15 s, 30 s, 60 s, 3 min, 5 min. The last setup is remembered.
- Metrics: WPM, raw WPM, accuracy, consistency, errors, correct, incorrect, seconds, per-second raw graph, weak keys, slow pairs.
- Best-WPM table per mode, level and time. "How the numbers work" explainer. New text button. Pause and restart.
- Custom text needs at least 10 characters and rejects characters a keyboard cannot type.

### Course
- Placement test, then seven lessons: home row, top row, bottom row, capitals and punctuation, numbers, symbols, speed.
- Each lesson: key demo with finger names, guided practice (wrong keys wait), then a challenge at 95% accuracy that restores one station system (shown on Home as systems online).
- Review button from your own weak keys.

### Arcade
- Eight games with 480×140 pixel scenes drawn in code and previews on the hub:
  Static Swarm, Static Panda, Balloon Post, Night Express, Diner Rush, Key Keeper, Orbit Lock, Grid Lock.
- Miss limits are real stop rules: Panda ends at 8 misses, Balloon Post at 3 popped balloons, Orbit Lock and Grid Lock at 3 misses.
- Adaptive level 1–9 per game, next-level button, best score per game, kind fail text and retry.

### Story — The Last Signal
- Seven chapters in `signal/chapters.ts`: Overtime, The listening desk, The missing bus, Coffee for two, First light, A broken orbit, The road home.
- Each chapter: place, plot, dialogue with speaker badges and voice, key-safe practice line, one game mission, reward voice line, clue and fail text.
- Chapter rail with replay of unlocked chapters, island map with pins, case file with seven clues, route puzzle in chapter 7, timed two-minute final message, new ending.
- `STORY.md` documents the shipped story. `spec/story.test.ts` checks structure, key safety for every chapter and the clue order.

### Docs and cleanup
- Removed old handover files, legacy code, stale screenshots and old browser scripts.
- `README.md` describes the current app and layout. `docs/RESEARCH.md`, `docs/PROGRESS.md`, `docs/CREDITS.md`, `STORY.md` are current.

## Checks

- `npx tsc --noEmit` passes.
- `npm test` passes: 4 files, 16 tests (engine, pools, arcade grid, story).
- `TYPO_URL=http://127.0.0.1:5173/ node spec/e2e.mjs` passes against a dev server (headless Edge). It covers:
  home, the test lab (all modes, levels, times, custom text, a real 15 s clock, pause, best table), course placement and all seven lessons including a failed challenge and retry, all eight games (win, next level, Panda, Balloon Post and Grid Lock fails), the full seven-chapter story including a mission fail and retry, the route puzzle, ending, map, settings persistence, export, import, reset, credits, 390 px mobile overflow checks, and a 3D smoke check (home, story scene, typing over the 3D canvas).
- `npm run build` passes.

## Known limits

- The browser regression needs a local Edge or Chromium (`BROWSER_EXE`) and a running dev server.
- Narration uses the browser speech synthesizer, so voice availability and quality depend on the browser.
- Story practice lines for chapters 1–6 wait for wrong keys and do not fail; the fail and retry paths live in the missions, the chapter 7 clock and the course challenge.
- Grid Lock always needs the digits in reading order; drag or click input is not offered because typing is the lesson.

## Ideas for later

- Daily challenge with a fixed seed.
- Printable certificate for completing all seven systems and the story.
- More story scenes for chapters that reuse a place.
