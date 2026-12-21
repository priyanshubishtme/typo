# Typo • The Last Signal
## Current state
Work on codex/last-signal in the Desktop typo repository. The redesign lives in signal/, spec/ and public/. The previous implementation is archived in legacy/. Historical docs and screenshots describe that implementation. The owner's local STORY.md and ui-design/ are reference material and are intentionally untracked.

## Run and verify
- Use Node 24 or newer and npm ci. On Windows use npm.cmd when shell scripts are blocked.
- npm run dev -- --port 5187 starts the local site. npm test runs six engine checks. npm run build checks types and produces dist/.
- With the server running use node spec/browser.mjs. It launches headless Edge with a clean profile. BROWSER_EXE overrides the Edge path and TYPO_URL sets the base URL including trailing slash.
- Run npm run preview -- --port 4191 and set TYPO_URL to http://127.0.0.1:4191/ to test production assets.
- The branch is pushed. No hosted deployment or merge has been made.

## Code map
- main.ts owns navigation. state.ts provides local save typo.radio.1, active-view cleanup and shared helpers. No accounts. Never upload the owner's image references.
- engine.ts keeps submitted text separate from all keypresses. Timing uses only adjacent clean transitions within two seconds. Finger timing assumes US QWERTY. History keeps 100 results and WPM bests separately. No custom text is stored as a passage.
- session.ts owns pause, restart, key handling and the HTML typing prompt. keyboard.ts starts in 2D. desk.ts and room.ts are dynamically loaded Three.js modules. receiver.ts draws Vela. sound.ts uses browser audio and speech synthesis.
- course.ts, tests.ts, games.ts and story.ts share the session component. Story advances when the player collects a clue. It can be played independently from the 95% course gates.

## Remaining checks and improvements
- Profile hardware keyboard latency and GPU frame times on real devices. Software WebGL reported ReadPixels warnings during screenshot capture. No hardware frame budget has been verified.
- Listen to narrator voice and effects on Windows, macOS and mobile. Speech varies by installed voices. The printed dialogue works without speech. Current browser tests exercise controls but do not judge audio quality.
- Typing is designed for a physical keyboard. Test additional layouts and add touch/IME input if expanding beyond the current English layout.
- The translucent hand guides are simplified geometry. Refine joint animation and deepen the individual arcade mechanics if continuing the art pass.
- Continue checkpointing at or before 500 authored lines with this handover and PROGRESS.md. Preserve unrelated local files.
Phase 0 — continue the existing app. Reconnect legacy station components. Current brief explicitly selects Threepipe. Keep main unchanged.
Phase 1 — seven engine tests pass. Next integrate station.
Phase 2 - reconnect Threepipe station cameras mechanical board hands and Vela. Next — connect lessons to real systems. Active station files under legacy/src/three are shared with signal. Build warns on bundled Draco and chunk size. Edge desk and operator captures in .tmp
Phase 3 - route lesson completions to seven persistent station repairs. Next — test transmissions and history. Life support camera checked in Edge. Push pending DNS recovery
Phase 4 - transmit tests to Earth and filter saved sessions by activity. Next — emergency responses. Edge verified the test result and history graph with spec/phases.mjs
Phase 5 - add five emergency scenarios and targeted weak-pair practice. Next — build speaking characters. Each emergency launched and restarted with Edge screenshots in .tmp. Retest final scores with browser suite
Phase 6 - stage seven story scenes with speaking 3D actors and animated props. Next — performance accessibility and deployment. Seven 3D scenes verified with spec/station.mjs. Use signal/cast.ts and legacy/src/three for actors and station. Original illustrations for 2D mode
