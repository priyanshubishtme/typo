# Verifying Typo beta

For the current release, use the [standard build instructions](BETA-JOURNEY.md), then the [24 browser checks](docs/ARCHITECTURE.md#release-checks). The cloud test registers an account, so use the disposable database in the checklist.

Run `npm run test:capacity -- --steady` from the repository root after building. The script starts its own loopback server and checks media ranges, caching, concurrent requests, conflicting saves and recovery from a SQLite snapshot. See [measured capacity and rollout limits](docs/CAPACITY.md).

## Earlier Night Shift and optional edition checks

The sections below preserve older test commands and preview URLs for reference. Some selectors, media counts and routes are specific to those builds. The optional songbook has [separate licence terms](noncommercial/README.md).

## Browser annotation checks

Run `npm run build:songbook` and start the local profile server with `PORT=4492`. Restart the server after rebuilding so the static file index includes the latest hashed assets. Run `node spec/annotations.mjs`. Override `TYPO_URL` with a URL ending in a slash to use a different local server. The check uses a fresh browser context, WebGL and the first synced song. See the [browser checklist](docs/BROWSER-REVIEW.md) for manual review.

For the follow-up audit, set `TYPO_URL` to the running songbook server and run these browser checks from the repository root.

```powershell
$env:TYPO_URL = 'http://127.0.0.1:4492/'
foreach ($check in 'annotations','review-navigation','playlist','songbook','folk','timing','local-media','audio','diner','arcade','landing','guide') {
    node "spec/$check.mjs"
    if ($LASTEXITCODE) { throw "$check failed" }
}
```

Run `node spec/library.mjs` separately with `TYPO_URL` pointing to the standard production build. Its count assertions cover the 34 standard audio choices and six videos. The songbook build adds optional recordings. The navigation check uses the 778 × 782 review viewport with reduced motion for reproducible 3D mouse positions.

## Release checks

Run the production server from [README](README.md) before starting these tests.

```powershell
$env:TYPO_URL = 'http://127.0.0.1:4297/'
npm.cmd test
node spec/browser.mjs
node spec/titan.mjs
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
node spec/titan.mjs
```

The hosted isolation test seeds a simulated older profile in its own browser context and verifies that a transmission and inbox message only modify the new profile. The two previews use different localStorage keys on the same origin.

## Titan Hunt 10 on GitHub Pages

Source c9fcb09, preview a62d138. The release module was index-D-NoX0KW.js. A disposable Edge profile at 1366 × 768 typed 72 characters per mode on the published build. All four positions reached 72 and the browser reported no console or page errors during the probe. Times are milliseconds.

| Mode | Home usable | Station available | Key handler p95 | Next frame callback p95 |
| --- | ---: | ---: | ---: | ---: |
| 2D | 694 | — | 0.9 | 28.1 |
| High | 387 | 4286 | 0.4 | 20.3 |
| Medium | 856 | 2471 | 0.4 | 19.8 |
| Low | 530 | 2521 | 0.4 | 18.9 |

The first frame after a key may reach the display later than its callback. Network, GPU and installed voices vary. The 3D library is loaded separately and contributes about 450 kB compressed. Vite reports its size and direct eval inside Threepipe. No bundle warning was suppressed.

- Hosted checks passed for the desktop, four recovery commands, free practice access, benchmark, modifiers, map switching, seven caches, separate save key, Earth inbox and custom test. The six screens checked at 390 px had no horizontal document overflow.
- Local verification included 13 unit tests, the production build, all seven lessons and rescue chapters, a wrong answer and retry, saved progress, WebGL fallback, mouse targets, Shift reaches, audio start and stop, and 54 arcade levels with the accelerated browser clock. The course tests distinguish completing a drill from restoring a system.
- The story and desktop share a case. Norman accidentally linked a training simulation to Mira’s craft. The four desktop cases affect the reunion and can be replayed separately. No access to the host computer is required.
- Use the 2D focus switch for low-power devices. For the next performance comparison, run delivery.mjs on a physical integrated GPU and compare cold and warm cache measurements separately.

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

## Veyra standalone beta · preview 3198071

Game and packaging source 04486df on beta. Private desktop runtime 2fd4063 with updated checks in 0485919, also on beta. The local Typo-Veyra folder holds the owner launcher, private invitations and versioned source bundles. Keep this folder private.

Using disposable Edge profiles on the hosted site, both studio/editions.mjs and studio/test.mjs completed without browser console errors. The owner launcher opened the deployed Creator workspace. The learner check advanced the start date in the temporary profile to exercise all 90 installations and 270 reference cases. This simulates the schedule. It does not measure outcomes over 90 real days.

- Verified incorrect key denial, the next-day lock, reload, private link handling, tab lock, starter checks, bad JavaScript, time limits, reference preview and profile separation.
- Verified the shell workshop and installed filters, concurrent window focus, minimize and maximize, drag and drop, file search, IndexedDB photos and notes, calendar persistence, export and restore.
- Verified Focus, Board, Sketch PNG export, Calculator keyboard input, Keys and Soundscape playback controls. Audio quality was not evaluated.
- Verified offline reload and calculator launch after offline preparation. Tested manifest and service worker delivery. Browser installation prompts and OS shortcuts depend on the device and were not tested.
- An additional hosted probe selected all six palettes and five font stacks, switched workspace layers and confirmed an incorrect submission produced a Daily review suggestion.

The workspace is a browser simulation. It runs its own catalog and learner JavaScript. The static beta has no account backend, cross-device sync or identity-based authorization. Local storage is shared across learner invitations within the same browser profile.
