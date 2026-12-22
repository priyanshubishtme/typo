# Typo beta · release guide

## First visit

1. Open the landing page, try the guide, then enter as a guest. Choose 2D for a reading surface or 3D for the station.
2. Take Course → Placement. Watch the finger movement and follow the highlighted keys. The course library has 100 exercises in seven groups.
3. Use Test → Library for 150 reading choices and 100 skill drills. The reading choices include shorter and longer variations of 15 original scenes. A corrected character turns yellow. An uncorrected one stays red. Editing never erases a missed keystroke from first-pass accuracy.
4. Open the test result, add a name and print or save a PDF. Reopen saved sessions through Insights. Flight Log tracks individual keys and transitions.
5. Choose Story for the island or Titan Hunt for the desktop. Notes are per case. Cinema plays Big Buck Bunny, credited in Media. Arcade rewards clean streaks from five keys onward.
6. Open Account → Daily practice to follow the 30-day calendar. When creating a profile you may copy guest settings, notes and practice progress. The guest original remains available.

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

Some interactions still run inside a page. Open Station → Night Owl for the walkable restaurant and three After Hours chapters in addition to the seven rescue chapters. Move with WASD, drag to look and approach Booth 9. Use Enter to interact or click its sign. Escape returns to Station. Eight Titan cases and six arcade games are available. Cinema and Notes are optional tools. The media library has no commercial streaming embeds. Verify narrator quality with physical speakers. The production build warns about large Threepipe chunks and the dependency's Draco loader using eval.
