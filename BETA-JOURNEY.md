# Typo beta · release guide

[Open the hosted beta](https://typo-station-beta.onrender.com/) or review [how Render and Neon are configured](docs/DEPLOYMENT.md).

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

1. Choose **Continue as guest** to explore immediately. Open **Guide** at the station for a walkthrough. Narrow screens use 2D. On desktop, the 3D station also offers Cabin patrol and Fly through window.
2. Open **Course → Placement test** for a starting point. Choose **Guided practice** for 30 stages from individual keys to paragraphs, or **All 100 exercises** to repeat a skill freely.
3. Pick a routine in **Course → Daily practice**. The **30-day challenge** counts active days across lessons, tests and games. The **100-day course** requires a 95% pass and opens the next exercise on the next local date.
4. Choose **Typing test**. The library offers 150 passage choices and 100 skill drills. Backspace repairs the final text. Keypress accuracy still counts the original mistake. To earn a printable certificate, complete a test lasting at least one second with at least five character attempts. Add a name and select **Print or save PDF**.
5. Use **Flight log** for typing history and key transitions. Choose **Insights** within Flight log to compare activities and reopen results.
6. Choose **Type to the beat** for songs, videos and local files. The standard build has 37 songs and eight videos. Select a synced track to practise timed lines. See [media and timing](MEDIA.md) for file imports and captions.

## Find a game or story

Choose **Settings → Experimental → Browse experiments** for side activities. On subsequent visits, open **Experimental** at the station. Turn the switch off in Settings to return to core activities. This preserves your scores.

| Destination | What to do |
| --- | --- |
| Stories → Island | Solve clues and type transmissions to complete Star Rescue, chapters 1–7. |
| Stories → Harbour | Complete the island to begin Undertow, chapters 8–14. |
| Stories → Old town | Complete Undertow to open After Hours, chapters 15–20. The six mysteries are here now. Older diner links redirect to an accessible map. |
| Experimental → Titan Hunt | Inspect files and radio clues, then submit answers in Terminal. There are 64 cases in eight investigations. |
| Arcade | Select one of nine games, choose the round length and press Play. Each game tracks nine levels independently. |
| Experimental → Night missions | Solve a programming quiz and type a route in Drone lab. In Night Line, connect the tracks and type a departure order. Each train powers a Night Sky beacon. |

For the cabin, eight planet surveys, ring race and Night district, see [the player guide](docs/PLAY.md#beyond-the-studio).

## Where progress goes

| Entry option | Storage and recovery |
| --- | --- |
| Guest | The current browser stores progress in local storage for this deployment path. Clearing site data removes it. |
| Device profile | The browser stores an encrypted profile in IndexedDB. Sign in again in the same browser to reopen it. |
| Cloud profile | The Node account service stores an encrypted profile in Neon Postgres on Render. A local server without `DATABASE_URL` uses SQLite. Sign in again after a reload or server restart. Concurrent edits can conflict. |

You can copy guest progress when creating a profile. The guest save remains separate. Files saved with **Keep** stay in a separate, unencrypted browser database on the original device. The certificate name is for printing. Daily totals outlast the 100 most recent detailed sessions.

Static hosting supports guest and device profiles. Cloud sign-in requires the [account service](server/profiles/README.md) on the same origin. The [architecture guide](docs/ARCHITECTURE.md) explains how scores, media history and profile revisions move through the app.

## Before inviting players

Run the [release checklist](docs/ARCHITECTURE.md#release-checks) with a disposable database. The [capacity report](docs/CAPACITY.md) covers the local workload, authentication limits and remaining checks for a public launch. Pushing the beta branch alone does not publish a deployment.
