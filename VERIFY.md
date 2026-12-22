# Checking Night Shift

The browser scripts use Playwright Core and a disposable Edge profile. They do not open the player’s profile. The default executable is the standard Windows Edge installation. Set `BROWSER_EXE` to choose another compatible Chromium executable. The screenshots and run logs go to `.tmp`.

## Release checks

Run the production server from [README](README.md) before starting these tests.

```powershell
$env:TYPO_URL = 'http://127.0.0.1:4297/'
npm.cmd test
node spec/browser.mjs
node spec/course.mjs
node spec/guide.mjs
node spec/expedition.mjs
node spec/arcade.mjs --levels
node spec/flight.mjs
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
| `node spec/phases.mjs 6` | A transmission, dashboard and six emergency scenes |
| `node spec/station.mjs` | Seven replayable story chapters at Low quality |
| `node spec/frames.mjs` | Four 145-character runs and the time to the next animation callback |
| `node spec/league.mjs` | All 54 levels in real time, including nine two-minute campfire shifts |
| `node spec/immersion.mjs` | All repairs and chapters followed by real 15, 60, 180 and 300 second tests |
| `node spec/endurance.mjs` | 24 local five-minute sessions with corrections and four writing modes |

The endurance suite always uses port 4297. If interrupted, set `START_CYCLE` to the first incomplete zero-based round. The log is append-only. Check every completed row for failures and verify unique cycle numbers. An event dispatched exactly at expiry may be rejected. Only accepted events count toward raw WPM.

The arcade suite uses a virtual browser clock for the two-, three- and five-minute choices. Its optional `--levels` pass checks all six games at levels 1 through 9. Use `spec/league.mjs` separately for real-time testing.

The frame probe measures synchronous event handling separately from scheduling the next animation callback. It does not measure monitor refresh, physical keyboard latency or the exact instant the pixels appear.

## Hosted path

```powershell
$env:TYPO_URL = 'https://priyanshubishtme.github.io/typo/nightshift/'
node spec/hosted.mjs
node spec/delivery.mjs
node spec/expedition.mjs
node spec/guide.mjs
node spec/arcade.mjs
node spec/clues.mjs
node spec/browser.mjs
```

The hosted isolation test seeds a simulated older profile in its own browser context and verifies that a transmission and inbox message only modify the new profile. The two previews use different localStorage keys on the same origin.

## Night Shift 09 on GitHub Pages

Preview a468fb5 contains source a9e44af. One disposable Edge context per mode, 1366 × 768, 72 characters per sample. Values in milliseconds. Controls and station ready times are observations from navigation until the relevant selector was visible. Frame values measure time to a requestAnimationFrame callback. They do not measure display latency.

| Setting | Home controls | Station ready | Key handler p95 | Frame callback p95 |
| --- | ---: | ---: | ---: | ---: |
| 2D | 873 | n/a | 0.7 | 19 |
| High | 438 | 4029 | 1.1 | 44 |
| Medium | 851 | 2929 | 0.4 | 19.1 |
| Low | 396 | 1603 | 0.5 | 20.7 |

All four samples accepted all keys. High was slower in this run. Performance depends on the device and network. The home page starts with the flat view while the room loads. The operator view caps High at Medium and can drop to Low after sustained slow frames.

Hosted checks passed for the seven-cache hunt, view switching, saved rewards, guide, 21 new exercises, transcript scrolling, six timed games and profile isolation. All 54 level combinations passed with accelerated time on the local production bundle. The longer real-time endurance and league suites were not rerun for this release.

The course and test flow drew on [TypingMaster](https://www.typingmaster.com/typing-tutor/), [TypingClub](https://www.typingclub.com/) and [Typing.com](https://www.typing.com/student/tests). The user supplied reading, balloon and results references. Passage text, projected HTML controls, terrain geometry and game stages are authored in this checkout.
