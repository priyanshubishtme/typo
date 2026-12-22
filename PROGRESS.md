# Typo • Night shift
Isolated redesign from 7f0f323. Work began 19:49 UTC, 21 December. Changes belong only to codex/nightshift and its preview directory. The previous branch and the Desktop checkout belong to other work.

## 0 — design and routes
Three directions compared against the supplied references
- A title illustration with orbiting navigation. Strong silhouette, little opportunity to teach hand position.
- A side-scrolling pixel city. Good for memories and arcade action, weak continuity with the physical desk.
- A first-person radio cabin. Selected because one environment can teach the keyboard, show the recovery of seven systems, and make the CRT an actual playable surface. Warm desk light, charcoal hardware, ivory keys, green phosphor. Printed labels and controls stay readable in HTML. Earth memories use animated low-resolution scenery.

Station → guided course or story → emergency arcade → transmission test → flight log. The chart, sound, graphics, credits and history remain reachable independently. No login.

## Research and implementation sequence
1. [Monkeytype](https://monkeytype.com/about) separates word speed and raw speed. Preserve every attempt when correcting. Audit time buckets and punctuation.
2. [ThreeViewer](https://threepipe.org/docs/classes/ThreeViewer) and [plugin licensing](https://threepipe.org/package/webgi-plugins.html) support a single scene and optional effects. Keep the pinned r177 builds under Apache 2.0. Procedural surfaces, independent hands, layered sky.
3. [TypingClub](https://www.typingclub.com/) uses guidance, repetition and stars. Break each system into shorter focus exercises and a mastery check.
4. [Typing.com](https://support.typing.com/en/articles/9047745) separates duration choices. Keep duration and text selection separate. Plot speed and mistakes.
5. [Typing.com accuracy game](https://www.typing.com/blog/check-fun-new-game-boost-typing-accuracy/) links consequences to missed keys. Give each emergency a different rule, not just a new target string.
6. [Web Speech](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API) voice lifecycle drives dialogue. Combine a physical operator station with personal memories of Earth.
7. [Vite](https://vite.dev/guide/static-deploy.html) relative asset paths allow a separate preview. Check keyboard navigation, sustained input and frame time.

- [x] 00 - select the radio cabin and record research and routes
- [x] 01 - keep correction and word scoring constant time and add a real-clock soak
- [x] 02a - model the walnut cabin CRT receiver and procedural sunset
- [x] 02b - articulate ten fingers over beveled keys and guide opposite Shift
- [x] 03 - teach 21 warm-ups and seven repair challenges with saved mastery
- [x] 04 - chart transmissions and turn finger and pair timing into targeted practice
- [x] 05a - clear typed words from a living creature keyboard
- [x] 05b - chase a rival bus through a scrolling night skyline
- [x] 05c - sustain a pixel campfire through a timed endurance shift
- [x] 05d - let the station cat recover missed keys and slow pairs
- [x] 05e - fly through docking rings and choose adaptive arcade levels
- [x] 06a - animate seven Earth memories on the cabin CRT with a physical cast
- [x] 06b - solve a six-clue radio mystery with transcripts and Earth replies
- [x] 06c - synthesize switch impacts game cues and a voice-aware score
- [x] 07a - remove the unused artwork sheets and retired renderers from the build
- [x] 07b - open a seven-stop 3D tour and rebuild the station hardware
- [x] 07c - fit the arcade HUD above the number row on laptop screens
- [x] 07d - make desk objects clickable with camera-aware ray picking
- [x] 07e - give flat mode a speaking cast and a dedicated radio layout
- [x] 07f - namespace profile saves by deployment and label active pages
- [x] 07g - persist earned clues at victory and update only the active keycaps
- [x] 07h - document the controls and add an isolated frame probe
- [x] 07i - preserve hosted playthrough screenshots and arcade evidence
