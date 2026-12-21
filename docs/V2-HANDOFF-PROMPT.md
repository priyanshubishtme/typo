# Kestrel Station v2 — handoff prompt

Copy the block below into a new chat to finish the v2 rework.

---

You are the lead designer, 3D developer, game designer and tester for **Kestrel Station**, a browser typing-practice game. The repo is `C:\Users\priya\OneDrive\Desktop\typo` (Git Bash on Windows, Node 26, npm 11). Remote: https://github.com/priyanshubishtme/typo (`main`). Do not push unless I ask. Commit each finished step locally with a clear message and the footer `🤖 Generated with Freebuff` / `Co-Authored-By: Freebuff <noreply@freebuff.com>`.

## What exists (v1, all pushed)
- Stack: Threepipe `0.8.0-r177.1` + `@threepipe/webgi-plugins@0.9.0-r177.1` (Apache-2.0), TypeScript 5.9, Vite 8, Vitest 5, playwright-core 1.66 (headless Edge + SwiftShader).
- 46 unit tests pass, `npx tsc --noEmit` clean, `npm run build` passes (only a harmless threepipe Draco `eval` warning).
- Features: 7-module course (48 lessons), typing test (1/3/5 min + custom text + graph + history), 3 games (Hull Breach, Pulse Run, Dead Signal), progress dashboard, 8-chapter text-only story, WebAudio synth SFX + SpeechSynthesis narrator (Vela), settings (graphics High/Medium/Low, 2D fallback, reduced motion, colour guide, hands, text scale, 3 volumes, export/import/reset), hash routes `#/ #/course #/lesson/:id #/test #/games #/games/:id #/story #/progress #/settings`, save key `kestrel.save.v2`.
- Key files: `src/app.ts` (shell, router, station hooks), `src/three/station.ts` (1077 lines: room, Earth, 7 systems, keyboard, hands, camera views `operator|overview|home|window`), `src/three/keyboard3d.ts`, `src/three/hands3d.ts`, `src/three/textures.ts`, `src/ui/screens/{home,course,lesson,test,games,game,story,progress,settings}.ts`, `src/ui/games/*.ts`, `src/ui/{typingView,keyboard2d,charts,dom}.ts`, `src/engine/{keyboard,metrics,typingEngine,words}.ts`, `src/state/store.ts`, `src/data/{course,story,systems,games}.ts`, `src/audio/sound.ts`, `src/styles/{main,screens,dashboard,games,story,settings}.css`. Read `PROGRESS.md` and `docs/PHASE-0-RESEARCH.md` first.
- Dev: `npm run dev` → http://127.0.0.1:5173 (check if a server is already running; Vite command-lock rejects a second one). Preview: `npm run preview` → 4173. Screenshot helper `scripts/dev-shot.mjs` uses headless Edge (`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`, args `--enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader --ignore-gpu-blocklist --enable-webgl --disable-gpu-sandbox --autoplay-policy=no-user-gesture-required`). Software WebGL is slow; use `fallback2d:true` for long key-sequence tests and 3D screenshots for visuals.

## Why v2: the owner rejected v1
The owner said: "I wanted a 3D game of typing… the typewriting and keyboard is trash… the story has no characters… the UI is not good enough… it needs a lot of research." The owner also said they were sending reference screenshots, but **no screenshots ever arrived** — ask for them again at the start if they still want to share them.

## Already done for v2 (committed, not wired in yet)
- `src/three/vela.ts` — `Vela3D` class: a hologram character for the operator desk (projector puck, light cone, stylised figure with bob hair + two buns + headset/mic, floating rings, orbiting motes, scan ring, blinking eyes, talking mouth, `react(correct)`, `setSpeaking(bool)`, `setEnergy(ratio)`, `update(dt,time)`). Local coords: y=0 is desk top.
- `src/data/cast.ts` — `CAST` (vela, you, mara, kenji, tomas, nadia, sol, lila), `CAST_LIST`, original inline SVG portraits `portraitSvg(id, size)`.
- Neither file is imported anywhere yet.

## v2 research (already done, use it)
- **Typefall** (typefall.gmsudo.com): dark scene + one warm accent; flat crisp reading text; 3D belongs to the caret, keyboard and falling letters. **Typing AI** (typing-ai.netlify.app): hands are a strong reference — subtle, timed to input. **Switch Lab**: per-key spring physics. **LazyTyping 3D**: next key amber, Backspace red on error. **ThreeUI halftone keyboard**: backlit board, cone light. **Typewriter desk demos**: named camera views (close on keys / medium on prompt / wide on room).
- **Monkeytype/keybr**: typed text bright, future text dim, one accent + one error colour, caret as a first-class feature, virtual keyboard with pressed/next states. **TypingClub**: story unfolds as you type. **Epistory/Nanotale/Key Knights/Cryptmaster**: a companion character who reacts to your typing; dialogue in speech bubbles; characters carry the story.
- **Three.js craft**: hemisphere + directional key light (not flat), ACES tonemap + exposure, selective bloom, fresnel rim light, low-poly with strong shapes, avoid long crude tube geometry.

## What to build for v2 (in this order, verify each with screenshots)

### 1. 3D scene + Vela character + hands (biggest complaint)
- Wire `Vela3D` into `StationScene` (`src/three/station.ts`): place it on the desk left of the keyboard (try x ≈ -0.82, y = 0.622 desk top, z ≈ 0.08, `rotation.y ≈ 0.3`). Add to `buildConsole`/a new `buildVela()`, update it in `update()` with `setEnergy(onlineCount / 7)`, call `vela.react(correct)` from `onKey`/`onBlockedKey`, `vela.setSpeaking(true/false)` from `app.showCaption`/`voice` when Vela speaks. Add `debugState` field + `settle()` hook. Hide it with `hands` off? No — keep it always, it is the guide.
- Rebuild `src/three/hands3d.ts`: the current forearms are long tubes that cross the screen and look like rods. Make compact stylised hands: no long forearm (short cuff only), rounded organic palm (scaled spheres instead of one flat box), tapered finger segments with coloured glowing tips, remove the noisy stripes on the back of the hand. Hands must read clearly from the operator camera and never cover the keyboard legends.
- Brighten and dress the room (currently dim, half black): raise hemisphere/key light, give offline systems a visible faint glow, add cheap props built in code (wall sign "KESTREL-9" via canvas texture, floor guide lights, ceiling pipes, a mug on the desk, cables, plant box), add tonemap exposure tuning if available.
- Retune camera presets in `VIEWS`: the `operator` view must put the 3D keyboard + hands + Vela in the lower ~half of the 1440×900 screen (try pos `[0, 1.42, 1.62]`, target `[0, 0.72, -0.9]`, fov 58; verify with screenshot and adjust). Check the `home` and `overview` views still show the systems and Earth. Consider adding a close "keyboard" view or using `debugCam`/`lookFrom` to frame shots.

### 2. Typing screens show the 3D scene
- In 3D mode (not `body.fallback-2d`), the lesson screen overlay currently hides the 3D keyboard behind the big panel. Change the layout for `body[data-route='lesson']:not(.fallback-2d)`: compact header + typing panel at the top (max-width ~860px, centred), and leave the bottom ~40% of the viewport clear so the 3D keyboard, hands and Vela are visible. Do the same for the running test panel (`#/test`) and game play area if it fits; keep the 2D fallback layout unchanged.
- Keep HTML typing text over the canvas; typing must never lag; never block keys on 3D.

### 3. Story with real characters
- Rewrite `src/data/story.ts`: keep `StoryChapter` fields `id, number, title, moduleId, tag, excerpt, vela` and add `cast: CastId[]` and `lines: Array<{ who: CastId | 'narrator'; text: string }>`. Keep the 8 chapters (The Quiet, Life Support, Comms Array, Reactor Core, Shield Grid, Navigation, Archive Core, Engine Room) and the same unlock rule (chapter opens when its module is complete). Write original dialogue scenes: chapter 1 introduces Vela and mentions the sealed crew; 2 = Mara Okafor (botanist sealed in the oxygen garden); 3 = Kenji Sato (comms engineer on the outer mast); 4 = Tomas Brandt (reactor engineer); 5 = Nadia Kern (shield technician on the hull); 6 = Captain Sol Arias (nav pod); 7 = Vela + a letter from Lila, age 9, in the archive; 8 = all crew on the radio + Vela's closing line. Use the cast in `src/data/cast.ts` (`portraitSvg` for art).
- Rebuild `src/ui/screens/story.ts` + `src/styles/story.css`: left chapter list (keep lock/read/unread states), right a **scene stage**: big portraits of the chapter's cast with the current speaker highlighted, speech bubbles (`who` + portrait chip + text), narration paragraphs as prose, a "Play Vela's line" button (SpeechSynthesis, caption, existing `canSpeak()` rules), a **"Play scene"** control that steps through the lines (auto-highlight the speaker; optional TTS for Vela), Mark as read & continue / Skip / Next with existing store methods (`markChapterRead`), locked state with module progress and a course link, read counter, closing line at 8/8. Add a "The crew" cast strip on the story page. Must work in 2D and 3D, no console errors.
- Add a Vela portrait + short welcome line card on the home screen (`src/ui/screens/home.ts`), so a character greets the player.

### 4. UI polish (owner: "the UI is even not better")
- Refresh tokens and shared components in `src/styles/main.css` + `src/styles/screens.css`: richer background, glassier topbar, gradient amber primary button, better nav active state, card hover lift, page fade-in, stronger typography scale (hero h1 bigger, gradient accent), nicer 2D keyboard keycaps (bevel/gradient), and a boot overlay (`#boot`, CSS in `main.css`, markup + class toggle in `src/app.ts`): "WAKING THE STATION…" with a ring animation while `body.station-loading`, hidden when station ready or in 2D.
- Make the result cards, course cards, games hub and progress page use the same upgraded look. Keep reduced-motion rules. Keep accessibility (skip link, focus rings, aria-live, real checkboxes).
- Do not break: the 46 unit tests, `npx tsc --noEmit`, `npm run build`, 2D fallback, settings, data export/import/reset.

### 5. Verify and close
- After each step: `npx tsc --noEmit`, `npm test`, and browser checks with the headless screenshot helper at 1440×900 (home in 3D high, lesson in 3D with keyboard visible, story scenes, games, 2D lesson). Look at the screenshots and fix what looks bad.
- Update `PROGRESS.md` (a "v2" section with decisions, files, what was checked and what was not) and `docs/CREDITS.md` (cast portraits/hologram are original code art). Keep `README.md` accurate.
- Commit each step locally. Push only if the owner asks. Report only what you checked; say what you did not check (sound by ear still needs a human).

## Hard rules
- Do not claim something is done if you did not see it work. UI changes you did not view are unverified.
- Typing text stays HTML over the 3D scene. 3D reactions never block key presses.
- All art, text, sound and code are original or permissively licensed; no external asset downloads without a licence check.
- Keep local save key `kestrel.save.v2`; do not change metric formulas (net WPM = correct chars/5/min, accuracy = correct keypresses/all keypresses, consistency = Kogasa, <2 samples = 100).
