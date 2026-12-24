# Typo architecture and release notes

- Typo runs from a static Vite build. [Music practice](MEDIA.md) uses the HTML media clock, local file URLs and an optional speech worker. It does not send scores to Flight Log. HLS playback loads a separate chunk. Model downloads are independent of the game and occur only on request.

Run `npm test` and `npm run build` before publishing.

### Typo

- `signal/main.ts` routes station, story, map, course, tests, games, log and settings. Vite builds static files. Threepipe, Three.js and WebGi plugins support the scene. The keyboard guide, hands, audio, narration, camera, scenery and optional effects are presentation components.
- `signal/session.ts` forwards typing to `signal/engine.ts`. Keypress counts survive corrections. Accuracy is correct character presses divided by all character presses. WPM uses correct words and spaces, raw WPM uses character presses, each divided by five and elapsed minutes. Consistency uses per-second raw speeds. Keyboard analytics assign the standard QWERTY finger for the target key. The fastest finger is an estimate from inter-key timings. No camera or finger sensor is used.
- On completion the session updates accuracy, key and pair counts, bests and the latest 100 results. Daily aggregates in `signal/analytics.ts` support time and coverage views. `signal/coach.ts` ranks missed keys using errors divided by attempts plus four to soften small samples. It otherwise looks for a repeated slow pair with at least three samples averaging 120 ms or more. A short rhythm drill covers the remaining case.
- Typed custom passages are held in the live session. Character counts, timing aggregates and pair information can reveal patterns. Avoid real credentials or confidential text in exercises.
