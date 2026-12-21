# Typo rebuild checklist
- [x] Independent HTML, TypeScript, CSS and Three.js application
- [x] Engine and six formula, timing and correction tests
- [x] 3D radio room, animated receiver, mechanical keyboard, guidance and 2D fallback
- [x] Placement, seven demos, practice, challenges, 95% gates and weak-key review
- [x] Four durations, five sources, personal bests, history, graphs and key transition matrix
- [x] Five adaptive arcade games with canvas scenes, levels, scores, pause and restart
- [x] Seven chapters, map, clue collection, wrong-choice retry and rescue
- [x] Four audio channels, narration, settings, credits and local persistence
- [x] Edge regression including lessons, all games, all chapters, 390px layouts and timers
- [ ] Hardware latency, listening tests and wider browser coverage
- [x] GitHub Pages preview from the isolated codex/typo-preview branch

## Decisions and research
[TypingClub](https://www.typingclub.com/) emphasizes hand guidance and repetition.
[Typing.com](https://www.typing.com/student/tests) separates test lengths.
[Monkeytype](https://monkeytype.com/about) keeps attention on the line of text.
Selected a focused HTML typing line inside a playable cabinet with separate keyboard guidance.
[Keychron Q1](https://www.keychron.com/collections/keychron-q-series-keyboard/products/keychron-q1-qmk-custom-mechanical-keyboard) informed the two-tone case. [JetBrains Mono](https://www.jetbrains.com/lp/mono/) is used with ligatures disabled for code and prompts.
The user's formulas define scoring. Correct spaces belong to the preceding word. Idle full seconds count toward consistency.

## Reference translation
The hand diagrams and typewriter references informed the mechanical keys and finger markers. The creature board, campsite, night city and space references became independently rendered arcade scenes. The diner, bus stop, office and astronaut became original story illustrations. The case board and island inspired the map and rescue puzzle. The retro system and web references informed the test cabinet, pixel headings and station controls. The private reference images are not shipped.

Production build verified in headless Edge. All seven 3D chapter screens loaded separately with no console errors. The main run used real time for 15 seconds and simulated time for longer tests.

## Station integration — phase 0
Preserve the current Typo branch, saves, course, tests and story. No merge to main.
Three directions considered
1. Illustrated title screen and chapter cards. Clear on small screens but separates typing from the story.
2. Free roaming station. Strong presence but movement competes with typing.
3. Seated operator station. Selected for proximity to the keyboard and direct feedback from repairs.

Sitemap — station → course → demonstration → guided → challenge → restored system. Station → Earth link → test → graph → progress. Station → emergency arcade → response → review. Story → island chart → chapters → extraction. Settings and credits remain available.

Research by phase
- Engine uses [Monkeytype](https://dev.monkeytype.com/about) word scoring and the supplied numerical tests. Add a complete live readout.
- [ThreeViewer](https://threepipe.org/docs/classes/ThreeViewer) with [WebGi plugins](https://threepipe.org/package/webgi-plugins.html). Both three-r177 packages ship Apache 2.0. Reuse station geometry and Vela, adapt the camera and keyboard.
- [TypingClub](https://www.typingclub.com/) uses hand guidance and practice until mastery. Couple each unlock with a system.
- [Typing.com](https://www.typing.com/student/tests) separates timed runs. Make each a transmission.
- [Accuracy game](https://www.typing.com/blog/check-fun-new-game-boost-typing-accuracy/) informs the emergency drills. Prioritize misses.
- [Speech end](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/end_event) for speaking states and [animation frames](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) for independent character motion.
- [Vite deployment](https://vite.dev/guide/static-deploy.html) for base-relative production hosting.
- [x] Live raw, accuracy, consistency, error, character and weak-key feedback. Seven tests passed. Edge capture .tmp/phase1.png.
- [x] Phase 2 - reconnect Threepipe station cameras mechanical board hands and Vela
- [x] Phase 3 - route lesson completions to seven persistent station repairs
- [x] Phase 4 - transmit tests to Earth and filter saved sessions by activity
- [x] Phase 5 - add five emergency scenarios and targeted weak-pair practice
- [x] Phase 6 - stage seven story scenes with speaking 3D actors and animated props

## Production regression
- [x] Seven engine checks, typecheck, production build. Threepipe bundles produce chunk size and Draco direct eval warnings.
- [x] Edge with software WebGL ran the station and guided typing. The rest of the end-to-end suite used 2D for all seven course challenges, five emergency levels, chapter rescue, settings, mobile width and timers. No JS errors in the regression.
- [x] Low graphics rendered the seven chapter sets separately. .tmp/actor0.png through actor6.png are browser captures.
- [x] Synthetic 24-character check in Edge at 1280×800 measured 0.4 ms median synchronous dispatch and 15.7 ms median to the next animation callback in one run. This does not measure real keyboard-to-display latency.
- [x] [Public preview](https://priyanshubishtme.github.io/typo/) returned HTTP 200. Edge opened the 3D chapter, advanced a line and accepted five test keystrokes. [Deployment](https://github.com/priyanshubishtme/typo/actions/runs/50879142756) succeeded. Physical hardware testing remains open.
- [x] Phase 7 - tune typing updates graphics fallback and accessible controls and package preview
