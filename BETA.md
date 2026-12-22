# Veyra · invitation beta

## Product
Use a working desktop to build a second, programmable desktop in 90 daily sessions. The first system stays usable when a program breaks. Day one needs a current desktop browser, a keyboard, and basic familiarity with functions and strings. Aim for up to 30 minutes with an external reference and 15–30 minutes writing and checking a feature. A reference implementation shows the end state from the start.

## Research and decisions
- [CodeCrafters](https://codecrafters.io/challenges/shell) breaks a shell into testable stages. [Nand2Tetris](https://www.nand2tetris.org/course) links projects across layers. Build one function per session, run visible checks, then install the function in the learner’s system.
- [daedalOS](https://github.com/DustinBrett/daedalOS) demonstrates desktop interaction in a browser. Use a modern light workspace, draggable and resizable windows, a dock, original icons, a launcher and a separate guest surface. Keep the two systems visually distinct from Typo.
- [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) and linked API references provide the study material. Link out and give an original assignment, a starter and checks. No copied courses.
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) for files and photos, origin-local history for daily progress. [File API](https://developer.mozilla.org/en-US/docs/Web/API/File_API) imports only user-selected files. Provide local backup and restore.
- [Sandboxed frames](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) host a fresh disposable [worker](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate) per run. Disable network access in the runner and bound execution time. This is a learning tool for your own code, not an adversarial security boundary.
- [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) protects the separate beta package on static hosting. Invitations are random keys in URL fragments. Anyone with a copied link can use it. There is no identity check or revocation of previously downloaded copies. Keep all invitations out of the public repository.

## Delivery plan
1. Verify 3D animation, hands and game regressions. Keep source on beta and deploy only nightshift on codex/typo-preview.
2. Create the study plan, daily checks and guest runtime. Test every reference function and bad submissions.
3. Implement the host desktop, launcher, progress, code lab, files and tester access. Check storage, drag and drop, settings and browser rendering.
4. Publish only encrypted application packages and the entry gate to nightshift/studio. Check signed-out and invited paths, then rerun Typo production probes.

The OS is a browser simulation, with no kernel or host shell access. Only the owner’s local checkout contains the separate studio source repository. Keep its Git history and the local Typo-Veyra folder backed up privately. The public game build never imports studio.
## Packaging and QA

The separate [tester guide](VEYRA.md) covers setup and daily use. Use a current Node version with native TypeScript stripping. Run `npm ci` in the beta checkout and use `npm run build` for a standalone game. To include Veyra, restore the private studio repository into the ignored studio directory on branch beta. Ensure the studio checkout is clean. Then run the following from the parent checkout.

```sh
npm test
npm run build
npx tsc -p studio
node studio/check.mjs
node tools-beta/package.mjs
npm run preview -- --port 4297 --strictPort
```

In a second terminal, run `node studio/editions.mjs`, `node studio/test.mjs` and `node spec/acting.mjs`. Edge on Windows is the default. BROWSER_EXE can point to another Chromium executable. TYPO_URL selects a different site root with trailing slash. Use only a trusted deployment. The studio test uses a private invite. Avoid recording traces or raw invitation URLs.

The packaging script writes the public entry screen and six authenticated encrypted copies in dist/studio and marks the game HTML so the invitation link appears. Each tester downloads one copy. Individual encrypted app modules load on demand and use the browser Cache API. If package code changes, increment the package cache version in studio/library.ts. No studio JavaScript is requested by the game. Only publish dist into nightshift on codex/typo-preview. A plain game rebuild clears the packaged studio and its link.

The private directory is Typo-Veyra under LOCALAPPDATA or the home directory. Open Veyra.html launches the Creator edition directly. Invitations.html has an owner link and five tester links. keys.json is reused for future packages. Keep both files and the versioned private Git bundle outside public repositories and deployments. An invitation grants access to the program. Browser storage is per origin and profile, independent of invitation. This design does not provide accounts, server-side access control or isolated per-tester data within a shared browser.


## Two editions

The owner package includes editable reference programs and boots directly into Orbit. The other five packages open Academy with calendar-based progression. Local state and IndexedDB file stores are separate by edition. Original learner storage keys are retained for upgrades. The edition does not provide administrator access to the host computer.

The [CodeCrafters shell project](https://app.codecrafters.io/courses/shell/overview) inspired the pipeline workshop. Veyra connects the parser and argument exercises to a user-editable loop and executes it in the same constrained runtime. The host owns input and display. The project evaluates a small text pipeline and has no native command execution.

Creator workspaces keep edits between releases. Choose a fresh browser profile to inspect a clean build. The static beta includes an App Store for six first-party tools. Arbitrary third-party packages cannot be installed. The public source branch only has the gate, packaging and game code. The separate private source repository and bundle are required to rebuild Veyra.


## Standalone desktop

See the [current release guide](RELEASE.md) and [Windows compatibility table](SYSTEM.md) for the per-user installer and native program launcher.

The [web app manifest](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) and generated V icons target standalone launchers. The [service worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) only controls the studio subdirectory. Navigation uses the network first, with the invitation screen cached for offline access. The gate caches an encrypted package after successful decryption. Offline preparation checks that this package is available and caches the six encrypted add-ons. Keep the private invitation to unlock a fresh session. Browser caches can be evicted.

The guest desktop has no parent window frame. The desktop switcher changes layers and preserves windows. The host palette and typeface preferences are applied to both layers. File search, calendar notes, activity and check-based suggestions run locally. No external AI service is involved.

## Using the widescreen beta

The [station](https://priyanshubishtme.github.io/typo/nightshift/) offers 3D Station and 2D Focus. Threepipe drives the station camera and scene. The media deck uses the same Three.js build and a video texture with a separate renderer. The HTML prompts stay sharp above the display. GitHub Pages serves the files. The browser runs game logic, renders the scene and receives keyboard and pointer events.

- Start a test or arcade game in 3D. Click the physical keys, the lower monitor buttons for pause and sound, or the radio controls for tuning and volume. Hold and drag the mug or books and release to put them back. The Hands control lets you see the full keyboard.
- Open Typing test and choose Placement test, a timed session or Browse 100 tests. A fixed test ends at the last character. A certificate requires at least five character presses and one second. You may add a name locally and print or save as PDF from the result. It is a personal practice record. Its name is not stored and the certificate does not reopen from history.
- In Flight log, pick T and select After or Before. Accuracy measures attempts at the intended second character following a correct first character. Earlier records without attempt counts show a dash. Finger speed uses standard QWERTY assignments. Click any transition to practise.
- Insights compares recent completed attempts by activity and arcade game. It uses up to 100 typing records and 30 media records. Speed can change with content difficulty. The home screen now links directly to the rescue story, the separate keeper mystery and Titan Hunt. Progress stays in this browser.
- See [media controls and privacy](MEDIA.md). For Linux use [the host guide](server/lab/README.md). Veyra Academy adds 40 project exercises alongside the 90-day path, with Python draft export to Linux Lab. The Windows VM is a separate optional host template requiring verification. The public preview serves encrypted Veyra builds and never runs a VM on GitHub.

