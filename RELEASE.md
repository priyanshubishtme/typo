# System architecture and release notes

## Current Typo beta

Use the [release and architecture guide](docs/ARCHITECTURE.md) and [player guide](docs/PLAY.md) for this branch. The notes below are historical.

## Browser beta 19

- Typo runs from a static Vite build. [Music practice](MEDIA.md) uses the HTML media clock, local file URLs and an optional speech worker. It does not send scores to Flight Log. HLS playback loads a separate chunk. Model downloads are independent of the game and occur only on request.
- The Veyra web package is built from private source revision `080df61`. See [Courses](COURSES.md) for the six tracks. On the owner machine, package the studio after the Vite build, then use `node server/desktop/prepare.mjs` to refresh the separate [managed desktop](server/desktop/README.md). Copying the public files alone does not provide server authorization. Browser device tests use simulated streams and verify capture, the microphone meter, test-tone playback state, stopping devices and viewing a local photo. Check real hardware and browser permissions separately.
- The [Linux service](server/lab/README.md) uses a separate WebSocket connection, host authentication and a single guest. The boot configuration and import bytes travel to that host. Disk persistence requires LAB_STORAGE. Private launchers, keys, SQLite state and raw disks do not belong in the public repository. The owner PC checks covered oversized RAM rejection, a Python import and a second boot from a saved drive. Cloud builds and public multitenant use remain unverified.
- Publish only the generated nightshift subtree on the isolated preview branch. Keep the earlier Windows installer if a fresh native build has not been tested. The installer in this release is the prior version. Use the browser for current features. The desktop and Linux endpoints have separate lifecycles. A public preview update cannot migrate saved browser profiles or provision a Render account.

### Release checks

Run `npm test` and `npm run build` before private packaging. Set TYPO_URL to the served root including the trailing slash. Run `node spec/programming.mjs`, `node spec/retro-display.mjs` and `node spec/music.mjs`. For a trusted HTTPS playlist set HLS_SAMPLE and run `node spec/hls.mjs`. Test speech recognition manually with a short spoken recording. The local check used synthetic English speech. The model can mishear singing.

Run `node server/desktop/test.mjs` for the simulated Academy calendar and invalid requests. Run `node server/lab/check.mjs` with the prepared local VM service running. For `node server/lab/drive-check.mjs`, set LAB_IMAGE, QEMU and QEMU_SHARE to absolute paths for the prepared guest, emulator and firmware folder. It uses a separate temporary disk and localhost port 4398. A simulated 90-day calendar cannot establish host uptime.

[Owner and learner guide](SYSTEM.md) · [Technical background](BETA.md) · [Typing verification](VERIFY.md)

## Why this architecture

Fast typing, a programmable desktop and local Windows integration have different performance and trust requirements. The game handles keystrokes synchronously in HTML. The 3D renderer can load later and run at reduced quality. Veyra boots in a separate document when invited. The native host supplies operating system integration through its own menu without exposing host methods to a lesson.

```mermaid
flowchart LR
  A[User input] --> B[Typo HTML session]
  B --> C[Scoring engine]
  B --> D[Threepipe scene or 2D]
  C --> E[Local history and coaching]
  B -->|home link| F[Veyra invitation screen]
  F -->|decrypt invited package| G[Host desktop]
  G --> H[Academy and Code]
  H -->|inputs| I[Sandboxed frame and worker]
  I -->|results| J[Checks and installation]
  J --> K[My OS]
  K -->|installed commands| I
  G --> L[Local settings and virtual files]
  M[Windows application] -->|WebView2| B
  M -->|WebView2| F
  M -->|native menu only| N[Windows program or installed WSL]
```

### Typo

- `signal/main.ts` routes station, story, map, course, tests, games, log and settings. Vite builds static files. Threepipe, Three.js and WebGi plugins support the scene. The keyboard guide, hands, audio, narration, camera, scenery and optional effects are presentation components.
- `signal/session.ts` forwards typing to `signal/engine.ts`. Keypress counts survive corrections. Accuracy is correct character presses divided by all character presses. WPM uses correct words and spaces, raw WPM uses character presses, each divided by five and elapsed minutes. Consistency uses per-second raw speeds. Keyboard analytics assign the standard QWERTY finger for the target key. The fastest finger is an estimate from inter-key timings. No camera or finger sensor is used.
- On completion the session updates accuracy, key and pair counts, bests and the latest 100 results. Daily aggregates in `signal/analytics.ts` support time and coverage views. `signal/coach.ts` ranks missed keys using errors divided by attempts plus four to soften small samples. It otherwise looks for a repeated slow pair with at least three samples averaging 120 ms or more. A short rhythm drill covers the remaining case.
- Typed custom passages are held in the live session. Character counts, timing aggregates and pair information can reveal patterns. Avoid real credentials or confidential text in exercises.

### Veyra

- `tools-beta/index.html` is the public gate. The private `studio` project builds a host window manager, study apps, virtual drive, guest desktop and downloadable packages. `studio/course.ts` defines 90 functions and three examples per function. `studio/lectures.ts` maps the nine tracks to guided experiments. `studio/shellLab.ts` implements the host's guided text pipelines.
- `studio/runtime.ts` runs user JavaScript against serialized inputs inside a disposable Worker in a sandboxed iframe. The frame has an opaque origin, a restrictive content policy and a 1.1-second worker timeout. Results are checked before the solution is installed. The guest calls those functions again at runtime. The host shell, guest command pipeline and native menu have separate implementations. Do not run untrusted submissions or open untrusted backups.
- `studio/main.ts` manages windows and desktop navigation. `studio/tools.ts` serves settings and virtual folders. Imported files are copies. The six optional apps are first-party modules from `studio/packs`. They are fetched individually, verified during decryption and loaded into the host. Installing arbitrary plugins is outside the beta.
- `native/Desktop.cs` maps packaged assets to a private HTTPS origin in [WebView2](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/working-with-local-content). Navigation is restricted to that origin. User-initiated HTTPS study links open externally. Host objects and web messages are disabled following [Microsoft’s security guidance](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/security). The menu passes no command text from the website to Windows. `native/Setup.cs` extracts the release to a versioned directory, then creates shortcuts. `native/build.ps1` pins the [WebView2 SDK](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4402.50) by SHA-256 and includes the SDK license and notices.

## Data inventory

| Data | Where it goes | Retention and controls |
| --- | --- | --- |
| Typo progress, game scores, preferences, timing and key statistics | localStorage key `typo.radio.1` plus site path | Retained in this browser profile until site data is removed. Daily totals are separate from the 100-result window. |
| Invitation | URL fragment or pasted text → Web Crypto → sessionStorage `veyra.invite` | The fragment is removed from the address bar. Lock clears the session key. A copied private link still works. |
| Desktop profile, drafts, installed functions, settings, notes, calendar, badges, visits, app state | localStorage `luma.workspace.v1` for learner or `veyra.owner.v1` for Creator | Local save including up to 500 activity events and 100 host terminal commands. Included in Veyra exports. |
| Virtual documents and photos | IndexedDB `luma.drive.v1` or `veyra.owner.drive.v1` | Local copies included in the same-edition JSON backup. Exported backups are readable. |
| Public shell and encrypted packages | Cache Storage, with a service worker scoped to the hosted studio | Can be cleared or evicted. Cached copies can outlive an invitation change. |
| Web delivery | Browser requests to GitHub Pages for public assets, numbered encrypted seats and selected add-ons | Hosting providers receive request metadata including the requested path and IP. Fragments are absent from HTTP requests. External study links contact their own providers. |
| Native program selection | Windows user session | Runs in the host OS. Each launched application has its own data practices. |

There is no product analytics backend, user account server or cloud save. Audio synthesis uses Web Audio and speech uses available browser or OS voices, preferring local English voices. System voice behavior varies. Browser storage is per origin and profile. Other pages on the same GitHub Pages origin share that security boundary. Use a dedicated origin and authenticated backend before handling sensitive or regulated data. The private bundle is an invitation mechanism, not centralized identity or DRM.

## Build and publish

Use an isolated `beta` checkout, recent Node with TypeScript stripping support, npm, Git and Microsoft Edge. Set `BROWSER_EXE` for another Chromium executable. Windows packaging needs x64 Windows, the .NET Framework compiler, WebView2 and PowerShell. The private source is separate. Recover `studio` from the owner’s versioned Git bundle using `git clone -b beta <private-bundle-path> studio` if missing. Keep `keys.json` in the original private directory to preserve issued links. Back up both separately from the checkout.

```powershell
git branch --show-current
git -C studio status -sb
npm.cmd ci
npm.cmd test
npm.cmd run build
npx.cmd tsc -p studio
node studio/check.mjs
node tools-beta/package.mjs
& ./native/build.ps1
npm.cmd run preview -- --port 4297 --strictPort
```

The package step requires a clean committed private beta. It creates separate Creator and Learner builds, encrypts each seat and tool with AES-GCM and fresh nonces, generates local invitations, writes a private source bundle and injects the Veyra link. Rebuilding the game clears `dist`, so repeat both packaging steps afterwards. The public repository alone builds Typo. Static hosting works because rendering, scoring, decryption and lesson execution run on the client.

In a second shell, run the game, desktop and integrated checks in that order. Browser tests use isolated profiles. The 90-day walkthrough advances a simulated calendar and installs the reference functions.

```powershell
$env:TYPO_URL='http://127.0.0.1:4297/'
foreach ($suite in 'browser','delivery','fallback','flight','guide','titan','responsive','uplink') {
  node "spec/$suite.mjs"
  if ($LASTEXITCODE) { throw $suite }
}
node studio/editions.mjs
node studio/test.mjs
node studio/journey.mjs
```

Run the packaged `Veyra.exe --verify` on the owner machine for the gate, Creator boot, Calculator, Typo and return navigation test. The diagnostic uses a new temporary profile. It skips Creator-specific checks if the local owner launcher is absent. Exit 0 indicates success.

Push public source to `beta`. Publish only `dist` contents under `nightshift/` in a separate checkout of `codex/typo-preview`. Preserve other previews. Exclude private source, keys, unencrypted invitations and local saves. Check the public URL and compare the downloaded installer hash with the local build. To roll back, restore just that directory from the last known good preview commit and publish a new commit. To update Windows, run the desired installer again. No changes to main are needed.

## Browser project extension

The private source adds `studio/cacheLab.ts`, which runs four user-written command handlers with the existing isolated runtime. `studio/linux.ts` implements a browser connection via a sandboxed frame to an opt-in HTTPS endpoint. Server configuration is in [server](server/README.md). No public compute endpoint is provisioned. The browser contacts the selected server directly. Use a trusted endpoint. Veyra sends no invite or application session to it.

`node studio/projects.mjs` verifies video playback, handler installation, drag and drop and a mocked remote frame. `node studio/walkthrough.mjs` regenerates the two recordings with Playwright and its FFmpeg helper against a packaged local preview. Videos are published from public and require a rebuild after recording. Redis drafts and installed handlers are stored with the edition profile and included in export. Previously installed learner tools survive upgrade.

## Verification record for the Windows release before the browser project extension

- 19 unit tests passed. Local production tests exercised courses, tests, arcade, story, fallback, responsive layouts, Flight Log, onboarding and desktop missions. The 72-key automated probe measured p95 key handler time of 0.3–0.5 ms on this machine across four graphics modes. Browser frame scheduling and end-to-end input latency are separate measurements.
- The checks covered 270 serializable examples, 90 simulated installs, rejected invitations, code timeouts, offline tools, both editions, storage, backup restore, file operations and the return trip. The combined test also verified all nine quizzes, the six-command tutorial, wallpaper and dock persistence, and a personalized drill.
- The Windows package was built, installed under the current account and verified on that PC. The installer is unsigned. The check did not run third-party Windows programs, test a clean Windows machine, install Linux or test WSLg. Vite reports direct-eval warnings in the bundled Threepipe dependency. These are build warnings.
- Windows installer SHA-256 for this release is `8DD7158819BD703C7FF8C295A192926542F37B2DA514445E1FABC79A24C82549`. Rebuilding generates a different package.
