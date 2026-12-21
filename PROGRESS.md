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
- [ ] Public hosting, if requested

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
