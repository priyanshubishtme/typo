# Typo • The Last Signal

[Browser review and test checklist](docs/BROWSER-REVIEW.md) · [Beta setup](BETA-JOURNEY.md) · [Play guide](docs/PLAY.md) · [HD preview](docs/Typo-HD.png) · [Music licences](MEDIA.md)

[Type to the beat](https://priyanshubishtme.github.io/typo/nightshift/#music) · [Song and video guide](MEDIA.md) · [Veyra courses](COURSES.md) · [Managed desktop](server/desktop/README.md) · [Linux VM](server/lab/README.md)

[Veyra beta and invitation guide](SYSTEM.md) · [Windows installer](https://priyanshubishtme.github.io/typo/nightshift/VeyraSetup.exe) · [Architecture, privacy and deployment](RELEASE.md)

[Titan Hunt](https://priyanshubishtme.github.io/typo/nightshift/#titan) · [Treasure hunt](https://priyanshubishtme.github.io/typo/nightshift/#map/hunt) · [Play Night Shift](https://priyanshubishtme.github.io/typo/nightshift/) · [Training](https://priyanshubishtme.github.io/typo/nightshift/#course) · [Arcade](https://priyanshubishtme.github.io/typo/nightshift/#games)

You’re Kabir on the night desk aboard Kestrel 09. Mira’s capsule is drifting. Repair the station, follow memories from Earth and decide which signal will bring her home.

[Typo video guide](https://priyanshubishtme.github.io/typo/nightshift/first-flight.webm) · [Veyra video guide](https://priyanshubishtme.github.io/typo/nightshift/studio/first-build.webm) · [Server-side Linux setup](server/README.md)

## Getting started

Use a desktop browser with a physical US QWERTY keyboard. The home screen doubles as a menu. The CRT opens Titan Hunt, the keyboard opens transmissions, the receiver opens the music tuner in settings, the books open your flight log and the mug opens the arcade. The seven system lights open the station tour. All destinations also have keyboard-accessible links.

- **How to play** introduces the rescue, finger placement and the first transmission in three steps. Select 2D Focus or 3D Station at the desk.
- **Titan Hunt** turns the monitor into a workstation. Use Inbox, Files and Radio to investigate Norman’s shutdown order. Submit your answer in Terminal, then type the recovery command at 95% accuracy. The four cases save separately and change the ending text. Drag the title bars, minimise to the taskbar or reopen an app from its icon.
- **Course** offers placement, 42 free practice blocks, adjustable demos and seven graded challenges. A 95% challenge restores a system. That repair lowers the corresponding story transmission threshold from 90% to 85%. The course threshold stays at 95%.
- **Typing test** starts on the first character. Choose from seven timers and ten text presets including a fixed two-minute benchmark, tricky spelling and blind practice. Toggle punctuation, numbers and capitals in generated drills. Use the chart button to inspect detailed stats. In 2D you can hide the keyboard. Custom passages use printable ASCII and combine whitespace. A transmission with ten correct characters unlocks a letter on the island chart.
- **Arcade** offers six games with nine levels each. Choose two, three or five minutes. Meet the correct key count and accuracy targets. Night express also needs half the sprints, Camp relay needs a live fire at the finish and Orbit lock needs a remaining shield. Choose a game with Up or Down and launch it with Enter. Each game suggests a level based on your last result.
- **Story** saves the current line and successful transmissions. Reopen a chapter from the island chart. Replay voice or open the transcript to check a clue.
- **Treasure hunt** has seven clues. Rotate or drag the 3D model, or switch to the 2D chart. Pick a location and type its inscription at 90% accuracy to earn the next clue. The collection is separate from the rescue route.
- **Flight log** keeps the 100 most recent finished sessions, personal bests, lifetime key statistics and a separate daily log. Toggle practice time, WPM, accuracy and key coverage on the chart. Hover or focus a date for exact values, then use the arrow keys to move between dates.
- **Keyboard insights** shows finger assignments, speed, accuracy and usage. Select a physical key to see the Shift binding and its incoming and outgoing pairs. Click any pair to practise it. Rankings need three clean arrivals and exclude gaps over two seconds. Finger speed is estimated from US QWERTY assignments. Typo uses no camera or finger tracking.
- **Time spent** includes completed attempts, active time before leaving an unfinished run and visible lesson demo playback. The local end date determines the day. WPM is weighted by duration, accuracy by character attempts and coverage by distinct keys correctly typed in finished runs. Older saves contribute the available results under Earlier sessions because the earlier format lacked outcomes and dated key counts.

Use Escape to pause or resume and Backspace to correct. A correction preserves the original error for accuracy. A guided exercise waits for the requested key. The four audio channels have independent volume controls and zero switches a channel off. Narration uses browser speech synthesis, which depends on available voices. Headphones are optional.

No login is needed. Saves stay in the browser under the deployment path. Clearing site data clears them. The hosted Night Shift profile is separate from the original preview. For reduced GPU use, select Low or 2D in Settings. Narrow screens and browsers without WebGL2 use 2D automatically.

## Run locally

Use Node.js 24 or later in this checkout. The separate ports avoid collisions with other builds.

```powershell
npm.cmd ci
npm.cmd run dev -- --port 5297 --strictPort
```

Open [the development server](http://127.0.0.1:5297/). To run the release build, use the following commands in a second shell.

```powershell
npm.cmd test
# With the local server on port 5297, or set TYPO_URL to its URL
node spec/flight.mjs
node spec/guide.mjs
node spec/arcade.mjs --levels
node spec/expedition.mjs
npm.cmd run build
npm.cmd run preview -- --port 4297 --strictPort
```

Open [the release server](http://127.0.0.1:4297/). Vite emits relative asset URLs. A portable copy can also be served with Node by copying `scripts/serve.mjs` beside the built `index.html` and running `node serve.mjs` from that directory.

## Code and checks

- `signal/main.ts` owns page changes. `signal/engine.ts` owns scoring. `signal/session.ts` keeps printable characters in the DOM.
- `signal/cabin.ts`, `hands.ts`, `hardware.ts` and `cast.ts` extend the Threepipe renderer and keyboard definitions in `legacy/src`. Animated CRT memories, portraits and arcade scenes use native canvas drawing.
- `spec` contains engine, playthrough, layout, timing and accessibility checks. See [verification](VERIFY.md) for commands and [progress](PROGRESS.md) for the design references.
- [Third-party notices](public/licenses.txt) cover the pinned libraries, icons and fonts. The story, scene geometry, pixel drawings and synthesized effects were created for Typo.

The source branch is `codex/nightshift`. [Handover](HANDOVER.md) records the isolated preview location and outstanding work.
