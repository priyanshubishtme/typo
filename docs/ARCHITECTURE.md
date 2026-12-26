# Typo beta architecture

[Play guide](PLAY.md) · [Media](../MEDIA.md) · [Account service](../server/profiles/README.md) · [Credits](CREDITS.md)

## Runtime

One Vite build serves the landing page, desk and activities. Hash routes work at a static subpath without server rewrites. The account service can serve the same build at the origin root. A request to `/api/ready` determines whether the cloud option appears.

```mermaid
flowchart TD
    H[Landing page and station] --> R[Hash router in main.ts]
    R --> T[Course, test and arcade]
    R --> S[Rescue, Undertow and Titan Hunt]
    R --> F[Flight and Night district]
    R --> M[Media player]
    R --> L[2D Drone lab]
    F --> L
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

- `signal/main.ts` validates route shapes and switches activities. The Back control exits a live console first. Unknown routes show a recovery page. The old hunt and orbit links return to the current map and station.
- `signal/station.ts` imports the desk, cast and hardware on demand. The narrow station uses a flat layout. `signal/games.ts` passes the nine stages a common frame, target text and score state, so changing the display keeps the rules consistent.
- `signal/story.ts` coordinates dialogue, puzzles and transmissions. `drift.ts` contains the seven Undertow chapters. The island and harbour counters are independent. `extra.undertow` records completed harbour chapters, and `underLineN` stores reading position.
- `signal/parcel.ts` accepts only four named directions with integer steps from 1 to 4. It checks the line budget and every intermediate square. `lab.ts` draws the path. `night-district.ts` animates successful journeys in 3D. A failed route earns no delivery. Insights reads the lowest step count stored per `parcelN`.
- `signal/airplay.ts` follows the media clock. Changes to the player layout keep the active media element. Imported recordings use local browser files. The optional transcription model downloads separately. Live streams and speech capabilities depend on the client and network.

## Progress and identity

```mermaid
sequenceDiagram
    actor Player
    participant App as Typo in browser
    participant Local as Browser storage
    participant API as Node account service
    participant DB as Private SQLite file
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

The diagram shows the logical relationship. Only `accounts` is a SQLite table. Sessions live in process memory and expire on restart. A profile envelope holds encrypted state and extras. The server receives the password during registration and login. The database stores a salted verifier. A device profile and a cloud profile with the same name are separate. Sign-out or reload discards the active decryption key. Conflicting saves do not merge.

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
foreach ($check in "landing","profiles","cloud","quick-play","course","expedition","studio","exterior","pilot","display","desk","arcade","night-shift","playlist","local-media","library","tv") {
    node "spec/$check.mjs"
    if ($LASTEXITCODE -ne 0) { throw "Failed $check" }
}
```

## Deployment boundaries

1. Build the `beta` commit with `npm ci` and `npm run build`. Publish only `dist` for static hosting. Never put private data in `public` or `dist`. The optional songbook has separate use restrictions.
2. For cloud accounts, install `server/profiles` dependencies too. Use a single Node service with `TYPO_ORIGIN` set to the exact public HTTPS origin and `TYPO_DB` set to an absolute path on a private persistent volume. Restart after a build. See [the service guide](../server/profiles/README.md) for quotas, backups and account support.
3. Serve hashed assets with long caching and revalidate the HTML entry point. Verify byte-range seeking with the chosen host. Check account sync from two devices and restore a backup before opening registration.
4. The build reports large on-demand Three.js and Threepipe chunks and direct eval inside the bundled Threepipe encoder and decoder. Verify the production content security policy against the 3D desk. Check frame rate on target hardware and use Medium or 2D on slower devices. Browser emulation cannot establish physical phone performance.
5. For rollback, redeploy a previously verified beta artifact and retain a private snapshot of the database. A branch push alone gives no evidence of a live deployment.
