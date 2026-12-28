# Typo beta architecture

[Play guide](PLAY.md) · [Media](../MEDIA.md) · [Account service](../server/profiles/README.md) · [Credits](CREDITS.md)

## Runtime

One Vite build serves the landing page, desk and activities. Hash routes work at a static subpath without server rewrites. The account service can serve the same build at the origin root. A request to `/api/ready` determines whether the cloud option appears.

```mermaid
flowchart TD
    Start[Landing page and station] --> R[Hash router in main.ts]
    R --> T[Course, test and arcade]
    T --> Y[Daily study and guided stage checks]
    Y --> E
    K[Physical keyboard and touch keys] --> E
    I[Mobile input and composition] --> E
    R --> S[Island rescue]
    S --> H[Harbour]
    H --> O[Old town]
    H --> E
    O --> E
    R --> X{Experimental enabled?}
    X -- No --> Lock[Open Settings or return to station]
    X -- Yes --> Hub[Experimental activities]
    Hub --> Q[System puzzles]
    Q --> E
    Hub --> TT[Titan Hunt]
    TT --> E
    Hub --> F[Cabin walk, flight and Night district]
    R --> M[Media player]
    Hub --> L[2D Drone lab]
    F --> L
    F --> CP[Panel checks and planet readings]
    CP --> D
    Hub --> NL[Night Line track and typed dispatch]
    NL --> NS[Night Sky sequence]
    NS --> D
    NL --> D
    L --> P[Quiz and route interpreter]
    T --> E[Run and session]
    S --> E
    M --> C[Media clock and timed cues]
    C --> MS[Media session]
    P --> D[Profile progress]
    E --> D
    F --> D
    D --> G[Flight log and Insights]
    MS --> G
    MS --> MH[Media history]
    R --> V[View selection]
    V --> A[HTML and Canvas 2D]
    V --> B[On-demand WebGL studio]
```

- `experimental` is a boolean in the current guest or encrypted profile. Missing values default to false. This is a UI preference, not an authorization boundary. The router checks it before mounting an optional feature, including nested missions and Insights reports 3 and 15. The report IDs remain stable. Disabling the preference preserves saved progress.
- `signal/main.ts` validates route shapes and switches activities. The Back control exits a live console first. Unknown routes show a recovery page. The old hunt and orbit links return to the current map and station.
- `signal/station.ts` imports the desk, cast and hardware on demand. The narrow station uses a flat layout. `signal/games.ts` passes the nine stages a common frame, target text and score state, so changing the display keeps the rules consistent.
- `signal/story.ts` coordinates dialogue, puzzles and transmissions. `drift.ts` contains the seven Undertow chapters. Act II requires seven island completions or prior harbour progress. The route checks the same condition as the chapter list. `extra.undertow` records completed harbour chapters, and `underLineN` stores reading position. `town.ts` renders the Harbour and Old town routes. `canInvestigate` checks for seven Undertow completions or saved After Hours progress. The legacy `#diner` route redirects to an accessible map.
- `patrol.ts` uses the walking camera and the same panel coordinates as the cabin meshes. A correct typed reading updates `extra.patrol`. Planet reports and rescue ring records are separate from story locks. Signing out and returning to a guest profile switches the active save.
- `signal/parcel.ts` accepts only four named directions with integer steps from 1 to 4. It checks the line budget and every intermediate square. `lab.ts` draws the path. `night-district.ts` animates successful journeys in 3D. A failed route earns no delivery. Insights reads the lowest step count stored per `parcelN`.
- `signal/airplay.ts` follows the media clock. Changes to the player layout keep the active media element. Imported recordings use local browser files. The optional transcription model downloads separately. Live streams and speech capabilities depend on the client and network.

## Learning and input

The guide tracks the furthest topic in `extra.guideStep`. The course uses independent progress for each of these paths.

| Module | State and behaviour |
| --- | --- |
| `century.ts` | `extra.studyDays` and `extra.studyDate` track the last pass on the learner’s local calendar. The source is the 100-entry practice library. |
| `key-path.ts` | The first uncompleted `pathG_S` stage opens next. Previously completed stages remain available. |
| `lab.ts` | The 2D route and 3D district check the same first missing parcel. A successful delivery records the best step count. |
| `games.ts` | Each game remembers an unlocked maximum in `extra.arcadeLevelN` separately from the recommended level. |
| `spacewalk.ts` | Manual flight and steering assist use the same three gate checks. The original four transmissions still control the courier ending. Eight reports complete the full survey. |

`mobile-input.ts` forwards committed text and deletions from the phone keyboard. Keydown events from a connected keyboard use the ordinary round handler. Touch keys send a desk event. Each path uses the same scoring engine. The guide and game unlocks are browser learning rules. A player can change local state or the device clock. Server authorisation must never rely on them.

## Progress and identity

```mermaid
sequenceDiagram
    actor Player
    participant App as Typo in browser
    participant Local as Browser storage
    participant API as Node account service
    participant DB as Neon Postgres or local SQLite
    Player->>App: Finish a session or solve a puzzle
    App->>App: Calculate outcome and update profile
    alt Guest
        App->>Local: Save by deployment path in localStorage
    else Device account
        App->>Local: Write encrypted profile and revision to IndexedDB
    else Cloud account
        App->>API: Send token, expected revision and encrypted profile
        API->>DB: Update only if revision matches
        DB-->>API: Number of changed rows
        API-->>App: Accept or reject save
    end
    opt Keep a personal recording
        App->>Local: Separate unencrypted IndexedDB file
    end
```

```mermaid
erDiagram
    ACCOUNT ||--o{ SESSION : authorizes
    ACCOUNT {
        text name PK
        blob salt
        blob verifier
        integer revision
        text envelope
    }
    SESSION {
        string token PK
        string name FK
        number until
    }
```

The diagram shows the logical relationship. The service uses `typo.accounts` in Neon Postgres on Render and `accounts` in local SQLite. Both adapters use a conditional revision update. Sessions live in process memory and expire on restart. A profile envelope holds encrypted state and extras. The server receives the password during registration and login. The database stores a salted verifier. A device profile and a cloud profile with the same name are separate. Sign-out or reload discards the active decryption key. Conflicting saves do not merge.

The browser keeps up to 100 completed typing sessions, aggregate daily totals and up to 30 media results. Guest progress is editable locally. The challenge calendar is a learning aid and should never authorize paid services or server resources. The app has no password recovery or self-service account deletion.

## Scoring

The first typed character starts a timed run. A pause excludes paused time. WPM uses credited characters divided by five and by active minutes. Raw WPM counts character attempts. Keypress accuracy includes mistakes later corrected. Final-text accuracy evaluates the retained characters. For example, a missed first key, Backspace and six correct characters yield 85.7% keypress accuracy and 100% final-text accuracy. Quick Play on the public landing page leaves no saved result.

## Release checks

Use Node 24 or newer and install both dependency sets as described in [the setup guide](../BETA-JOURNEY.md). From the repository root, start a disposable local server for profile tests. The account check creates a real test account in this database.

```powershell
npm.cmd test
npm.cmd run build
New-Item -ItemType Directory -Force .tmp | Out-Null
$env:TYPO_DB = ".tmp/check-$([guid]::NewGuid()).sqlite"
$env:PORT = "4391"
node server/profiles/start.mjs
```

Run the checks from another shell. Set `BROWSER_EXE` to a Chromium executable if Edge is installed elsewhere. These scripts use isolated browser profiles. Use the standard build for `library.mjs`.

```powershell
$env:TYPO_URL = "http://127.0.0.1:4391/"
foreach ($check in "experimental","phone","visitors","missions","key-path","audio","cabinet","diner","landing","profiles","cloud","quick-play","course","expedition","studio","exterior","pilot","display","desk","arcade","night-shift","playlist","local-media","library","tv") {
    node "spec/$check.mjs"
    if ($LASTEXITCODE -ne 0) { throw "Failed $check" }
}
```

## Mobile release checks

`spec/experimental.mjs` checks the default station, direct URLs, opt-in, reload and Back after opting out, as well as password visibility and sound controls. Optional activity tests explicitly opt in.

`spec/phone.mjs` exercises the guide, daily rollover, a repeated day, locked routes, native text insertion, physical key events, Backspace, the mixer, and a maximised Titan window. It checks 18 routes at 320 × 568, 390 × 780, 667 × 375 and 778 × 700 in a touch-enabled Chromium context. The controls and viewport checks are automated. Before publishing, use a real phone to verify the system keyboard opening and closing, an OTG keyboard, orientation changes and audio output.

`spec/cloud.mjs` verifies that a completed study day and a Titan note survive logout and a fresh browser login. Use a disposable database for this test. `spec/profiles.mjs` also checks local encrypted profiles, guest separation and certificate recovery.

## Delivery and load checks

The profile server indexes the production build on startup. It keeps uncompressed, Brotli and gzip versions of the HTML, JS and CSS in memory. It streams audio and video from disk. A seek requests only the selected byte range. Restart the service after replacing the build. Direct static hosting needs equivalent cache and range support from the hosting provider.

`spec/visitors.mjs` runs six separate guest browser contexts concurrently. `npm run test:capacity -- --steady` starts its own loopback service with a temporary database. See [capacity measurements and limitations](CAPACITY.md) before choosing a rollout size.

## Deployment boundaries

1. Build the `beta` commit with `npm ci` and `npm run build`. Publish only `dist` for static hosting. Never put private data in `public` or `dist`. The optional songbook has separate use restrictions.
2. For cloud accounts, install `server/profiles` dependencies too. The [Render deployment](DEPLOYMENT.md) uses a single Node service with `RENDER_EXTERNAL_URL` for the origin and `DATABASE_URL` for Neon. Other HTTPS hosts must set `TYPO_ORIGIN` and either a Postgres URL or `TYPO_DB` on persistent storage. Restart after a build. See [the service guide](../server/profiles/README.md) for quotas, backups and account support.
3. Serve hashed assets with long caching and revalidate the HTML entry point. Verify byte-range seeking with the chosen host. Check account sync from two devices and restore a backup before opening registration.
4. The build reports large on-demand Three.js and Threepipe chunks and direct eval inside the bundled Threepipe encoder and decoder. Verify the production content security policy against the 3D desk. Check frame rate on target hardware and use Medium or 2D on slower devices. Browser emulation cannot establish physical phone performance.
5. For rollback, redeploy a previously verified beta artifact and retain a private snapshot of the database. A branch push alone gives no evidence of a live deployment.

`spec/missions.mjs` checks the Course links, story locks, three typed rail dispatches and touch and keyboard beacons. `spec/diner.mjs` checks the retired URL, map sizing and all six Old town cases. `spec/pilot.mjs` covers the three cabin readings and ring flight. `spec/exterior.mjs` covers the eight surveys and district controls.
