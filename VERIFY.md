# Checking Night Shift

The browser scripts use Playwright Core and a disposable Edge profile. They do not open the player’s profile. The default executable is the standard Windows Edge installation. Set `BROWSER_EXE` to choose another compatible Chromium executable. The screenshots and run logs go to `.tmp`.

## Release checks

Run the production server from [README](README.md) before starting these tests.

```powershell
$env:TYPO_URL = 'http://127.0.0.1:4297/'
npm.cmd test
node spec/browser.mjs
node spec/course.mjs
node spec/reach.mjs
node spec/uplink.mjs
node spec/cabinet.mjs
node spec/fire.mjs
node spec/clues.mjs
node spec/audio.mjs
node spec/fallback.mjs
node spec/tour.mjs
node spec/responsive.mjs
node spec/props.mjs
```

The engine tests cover the 60 WPM / 66 raw example, corrected mistakes, complete words, time buckets, population variance, backtracking and running pace. The main browser script uses a real 15-second test and simulated longer timers. The immersion and endurance suites below exercise real deadlines.

| Additional check | What it exercises |
| --- | --- |
| `node spec/phases.mjs 5` | A transmission, dashboard and five emergency scenes |
| `node spec/station.mjs` | Seven replayable story chapters at Low quality |
| `node spec/frames.mjs` | Four 145-character runs and the time to the next animation callback |
| `node spec/league.mjs` | All 45 levels, including nine continuous real-time campfire shifts |
| `node spec/immersion.mjs` | All repairs and chapters followed by real 15, 60, 180 and 300 second tests |
| `node spec/endurance.mjs` | 24 local five-minute sessions with corrections and four writing modes |

The endurance suite always uses port 4297. If interrupted, set `START_CYCLE` to the first incomplete zero-based round. The log is append-only. Check every completed row for failures and verify unique cycle numbers. An event dispatched exactly at expiry may be rejected. Only accepted events count toward raw WPM.

The frame probe measures synchronous event handling separately from scheduling the next animation callback. It does not measure monitor refresh, physical keyboard latency or the exact instant the pixels appear.

## Hosted path

```powershell
$env:TYPO_URL = 'https://priyanshubishtme.github.io/typo/nightshift/'
node spec/hosted.mjs
node spec/clues.mjs
node spec/browser.mjs
```

The hosted isolation test seeds a simulated older profile in its own browser context and verifies that a transmission and inbox message only modify the new profile. The two previews use different localStorage keys on the same origin.

