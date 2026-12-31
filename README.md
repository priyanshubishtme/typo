# Typo • The Last Signal

**Where to start**

Begin with a short typing lesson and repeat it once. Compare error patterns before increasing speed. Try an unfamiliar passage to check whether the improvement carries over.

[Open Typo beta](https://typo-station-beta.onrender.com/) · [Deployment guide](docs/DEPLOYMENT.md)

Learn touch typing in a space station. Start with four keys, work up to a paragraph, then use those skills to guide a rescue or type along with a song.

[Play guide](docs/PLAY.md) · [Beta setup](BETA-JOURNEY.md) · [Release checks and capacity](docs/CAPACITY.md) · [System architecture and data flow](docs/ARCHITECTURE.md) · [Credits](docs/CREDITS.md) · [Media and licences](MEDIA.md)

![Typo landing page](docs/Typo-HD.png)

This is the **beta** source. A Git push updates the source branch. A static deployment serves the compiled browser app. Cloud profiles require the [account service](server/profiles/README.md) with persistent storage. The separate desktop project is documented in [SYSTEM.md](SYSTEM.md).

## Getting started

On a phone, tap the lit keys or choose **Tap for phone keyboard** during a round. A connected OTG or Bluetooth keyboard can type directly. Finger cues follow US QWERTY. The station uses 2D on narrow screens.

Choose **Continue as guest** for immediate access. The station and menu lead to **Course**, **Typing test**, **Media**, **Arcade** and **Stories**. Compare results in **Flight log → Insights**. The speaker controls typing sounds, narration and media playback.

For optional activities, open **Settings → Experimental** and choose **Browse experiments**. The switch starts off. It adds an Experimental link to the station and menu. Switch it off again to hide those activities and keep their progress. On a desktop in 3D, the monitor, window and satellite normally open Typing test, Stories and Media. With experiments enabled they open Titan Hunt, flight and Night Sky.

- **How to play** introduces the rescue, finger placement and the first transmission in a guided tour. Finish each guide step to open the next one. Select Guide at the desk to return.
- **Titan Hunt** turns the monitor into a workstation. Use Inbox, Files and Radio to investigate Norman’s shutdown order. Submit your answer in Terminal, then type the recovery command at 95% accuracy. The 64 cases span eight investigations. Solving the first investigation changes the ending dialogue. Choose Maximise to fill the browser. On smaller screens use the icons and taskbar to switch between apps.
- **Course** offers placement, a 30-day activity challenge, 100 free practice exercises, a separate 100-day plan, 30 guided stages, adjustable demos and seven graded challenges. A 95% challenge restores a system. That repair lowers the corresponding story transmission threshold from 90% to 85%. The course threshold stays at 95%.
- **Typing test** starts on the first character. Choose from seven timers and text presets including a fixed two-minute benchmark, tricky spelling and blind practice. Toggle punctuation, numbers and capitals in generated drills. Enable Race a ghost for a pace comparison. Open the result for the performance chart. In 2D you can hide the keyboard. Custom passages use printable ASCII and combine whitespace. A transmission with ten correct characters unlocks a letter on the island chart.
- **Arcade** offers nine games with nine levels each. Choose two, three or five minutes. Meet the correct key count and accuracy targets. Night express also needs half the sprints, Camp relay needs a live fire at the finish and Orbit lock needs a remaining shield. Choose a game with the arrow keys and select Play. Pass a level to open the next one for that game. Replaying earlier levels preserves earned access.
- **Stories** follows a single route through Island (1–7), Harbour (8–14) and Old town (15–20). Solve each clue and send the message to open the next chapter. Revisit earlier places without losing your progress.
- **Drone lab** offers six coding puzzles. Predict the outcome and type a short movement program. Start from Experimental or select Drone lab while walking the 3D Night district.
- **Media** plays songs and films, imports local files and follows timed captions. Use Expand TV for a larger player with the typing field underneath.
- **Night Line** powers three Night Sky beacons. Rotate tracks, connect the route and type the departure order. Then play the signal and repeat the star numbers using keys or taps.
- **Flight log** keeps the 100 most recent finished sessions, personal bests, lifetime key statistics and a separate daily log. Toggle practice time, WPM, accuracy and key coverage on the chart. Hover or focus a date for exact values, then use the arrow keys to move between dates.
- **Keyboard insights** shows finger assignments, speed, accuracy and usage. Select a physical key to see the Shift binding and its incoming and outgoing pairs. Click any pair to practise it. Rankings need three clean arrivals and exclude gaps over two seconds. Finger speed is estimated from US QWERTY assignments. Typo uses no camera or finger tracking.
- **Time spent** includes completed attempts, active time before leaving an unfinished run and visible lesson demo playback. The local end date determines the day. WPM is weighted by duration, accuracy by character attempts and coverage by distinct keys correctly typed in finished runs. Older saves contribute the available results under Earlier sessions because the earlier format lacked outcomes and dated key counts.

Use Escape to pause or resume and Backspace to correct. A correction preserves the original error for accuracy. A guided exercise waits for the requested key. The four audio channels have independent volume controls and zero switches a channel off. Narration uses browser speech synthesis, which depends on available voices. Headphones are optional.

Guest saves stay in the browser under the deployment path. Clearing site data clears them. Account offers device profiles and, when the server is available, cloud sync. For reduced GPU use, select Medium or 2D in Settings. Narrow screens and browsers without WebGL2 use 2D automatically.

## Run locally

Use Node.js 24 or newer. From a clean checkout, install both dependency sets and run the standard production build.

```powershell
npm.cmd ci
npm.cmd ci --prefix server/profiles
npm.cmd test
npm.cmd run build
node server/profiles/start.mjs
```

Open [the local station](http://127.0.0.1:4391/) when the server is ready. This is the default port. If you set `PORT`, open that port instead. Restart the service after rebuilding.

For front-end development, run `npm.cmd run dev` and open [Vite](http://127.0.0.1:5173/). For release testing, follow the [browser checklist](docs/ARCHITECTURE.md#release-checks) with an isolated database. Run `npm.cmd run test:capacity -- --steady` after building for the [local load and restore checks](docs/CAPACITY.md).

## Code and checks

- `signal/main.ts` owns page changes. `signal/engine.ts` owns scoring. `signal/session.ts` keeps printable characters in the DOM.
- `signal/cabin.ts`, `hands.ts`, `hardware.ts` and `cast.ts` extend the Threepipe renderer and keyboard definitions in `legacy/src`. Animated CRT memories, portraits and arcade scenes use native canvas drawing.
- `spec` contains engine, playthrough, layout, timing and accessibility checks. See [verification](VERIFY.md) for commands and [progress](PROGRESS.md) for the design references.
- [Third-party notices](public/licenses.txt) cover the pinned libraries, icons and fonts. The story, scene geometry, pixel drawings and synthesized effects were created for Typo.

The [release checklist](docs/ARCHITECTURE.md#release-checks) covers the current beta. Older release and handover notes document earlier builds.

## Code reuse

The [MIT license](LICENSE) applies to original source code contributed by Priyanshu Bisht and participating collaborators who authorized this license. This grant excludes third-party code, artwork, media, fonts, model weights, datasets, personal documents and branding. Existing notices and attribution requirements remain in effect.
