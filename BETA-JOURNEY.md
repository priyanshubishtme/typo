# Typo beta · release guide

## Run the combined beta locally

Use Node 24 or newer. From the beta repository root run the following in order.

```sh
npm ci
npm ci --prefix server/profiles
npm run build
node server/profiles/start.mjs
```

Visit [the local station](http://127.0.0.1:4391/). The [songbook](noncommercial/README.md) includes noncommercial and share-alike licences. The instructions above build the standard catalogue. For permitted noncommercial use, substitute `npm run build:songbook`. Restart the server after each build to refresh the asset list. For public hosting see [the service guide](server/profiles/README.md).

[Design and arcade guide](docs/PLAY.md) · [Full HD landscape preview](docs/Typo-HD.png)

## First visit

1. Open the landing page, try the guide, then enter as a guest. Choose 2D for a reading surface or 3D for the station.
2. Take Course → Check my level. Watch the finger movement and follow the highlighted keys. The course library has 100 exercises in seven groups.
3. Use Test → Library for 150 reading choices and 100 skill drills. The reading choices include shorter and longer variations of 15 original scenes. A corrected character turns yellow. An uncorrected one stays red. Editing never erases a missed keystroke from first-pass accuracy.
4. Open the test result, add a name and print or save a PDF. Reopen saved sessions through Insights. Flight Log tracks individual keys and transitions.
5. Choose Story for the island or Titan Hunt for the desktop. Notes are per case. Cinema plays Big Buck Bunny, credited in Media. Arcade rewards clean streaks from five keys onward.
6. Open Account → 30-day challenge to follow the 30-day calendar. When creating a profile you may copy guest settings, notes and practice progress. The guest original remains available.
7. Open Media → Songs. Choose Hindi + folk · synced or English · synced to type with the vocalist. Use [the timing guide](MEDIA.md) for local songs.

See [System architecture](docs/ARCHITECTURE.md) for the route map, save flow, schema and release checks.

## Data flow

    Physical or onscreen key → Run → live feedback
                                ↓
                       completed session
                                ↓
          scores, corrections, per-key statistics, daily totals
                                ↓
        guest → localStorage     profile → encrypted IndexedDB
                                ↓
                  Flight Log / Insights / certificate

    File + text → media cues → scored lines → media history
        ↓ optional Keep
    separate browser IndexedDB for unencrypted local files

The default Pages preview runs from static files. For synced profiles see [the Node account server](server/profiles/README.md). Local profile names are browser-specific. Sign-out and reload discard the active key. The static preview has no cloud login, recovery or cross-device sync. Daily totals survive the 100-session detail limit. The typed certificate name is for printing. No database credentials are shipped. The optional Node deployment uses a separate SQLite database with session-bound, revision-checked profile saves.

## Follow-up

Some interactions still run inside a page. Open Station → Night Owl for the walkable restaurant and three After Hours chapters in addition to the seven rescue chapters. Move with WASD, drag to look and approach Booth 9. Use Enter to interact or click its sign. Escape returns to Station. Eight Titan cases and seven arcade games are available. Cinema and Notes are optional tools. The media library has no commercial streaming embeds. Verify narrator quality with physical speakers. The production build warns about large Threepipe chunks and the dependency's Draco loader using eval.
