# Typo beta release checks

**Decision — suitable for a controlled beta.** The standard production bundle passed the local checks. The shared account service remains the main limit for a public launch. A burst of twelve simultaneous logins admitted eight and returned HTTP 429 to four. Keep guest entry available and stagger invitations.

The [hosted beta](DEPLOYMENT.md) uses Render with Neon. These benchmark figures describe the earlier local SQLite configuration only.

## What was exercised

The test environment ran Windows, Node 26.15.0 and a local Edge browser. The client and Node service shared one machine. The standard build excluded the optional noncommercial songbook.

- TypeScript and Vite completed the production build. All 38 unit tests passed across nine files.
- All 24 browser scripts in the [release checklist](ARCHITECTURE.md#release-checks) passed across the review runs. Coverage included the guide, course progression, account sync, saved reports, story locks, cabin patrol, planet surveys, arcade rounds, radio, 45 local media sources, uploads and TV playback. Account and media checks ran again on the updated server.
- Six isolated guest browsers ran at the same time. Three used touch emulation. Each completed a custom test, corrected a mistake, checked both accuracy scores and reopened a saved report. One printed a PDF. The separate phone check examined 18 routes at four viewport sizes.
- A disposable SQLite database accepted all 240 sequential profile updates across eight accounts. Two competing writes at the same revision produced one success and one conflict. A restart preserved the saved profile and invalidated the old session. A fresh process successfully opened a snapshot and returned the earlier revision.

These are automated user journeys. No human usability panel, physical phone, OTG device or public staging environment was involved. The local transcription test substitutes a worker response and does not evaluate speech recognition quality.

## Measured service behavior

The HTML, entry JavaScript and stylesheet totalled 621,372 bytes uncompressed and 197,275 bytes with Brotli, a 68% reduction. This excludes fonts, media and lazy-loaded 3D modules. A one-byte video request previously returned a 26,487,686-byte file. The updated server returns one byte. The checks also cover suffix ranges, open-ended ranges, invalid offsets, HEAD requests, conditional caching and gzip negotiation.

| Local workload | Clients | Requests | Result | 95th percentile |
| --- | ---: | ---: | --- | ---: |
| Guest burst | 8 | 160 | All served | 7.5 ms |
| Guest burst | 32 | 640 | All served | 23.7 ms |
| Guest burst | 64 | 1,280 | All served | 26.7 ms |
| Paced visitors | 128 | 7,680 | All served | 8.0 ms |
| Concurrent registration | 8 | 8 | All created | 1,745.9 ms |
| Profile saves | 8 | 240 | All saved | 15.5 ms |
| Concurrent login | 12 | 12 | 8 accepted, 4 throttled | 1,621.1 ms |

Each burst worker issued 20 requests sequentially, rotating through HTML, JS, CSS, a 64 KiB video range and the readiness endpoint. Paced workers waited 500 ms between requests and reused cache validators after the first round. Over 30.53 seconds the service averaged 252 requests per second, including 1,920 full responses, 1,536 partial responses and 4,224 cache validations. This is a short local sample. It cannot predict simultaneous real players, sustained streaming capacity or internet latency. Server timings include local request and response transfer. The timings exclude browser rendering and client-side encryption.

The previous server accepted two registrations out of eight. It now queues up to six behind the two running checks. The service still limits sign-in and registration to 40 attempts per minute across all users and holds up to 1,000 in-memory sessions. See the [account service limits](../server/profiles/README.md#operating-limits).

## Repeat the checks

From the repository root, install dependencies using the lockfiles on a clean checkout. Use Node 24 or newer.

```powershell
npm ci
npm ci --prefix server/profiles
npm test
npm run build
npm run test:capacity -- --steady
```

The capacity script starts a private loopback process, generates test accounts, restores a snapshot and removes its temporary database. Omit `--steady` for the shorter check. To run the browser suite, follow the [two-shell instructions](ARCHITECTURE.md#release-checks). A production build must finish before the server starts.

## Before opening public registration

1. Stage the same artifact on the intended host with HTTPS, private persistent storage and a backup schedule. Check media seeking and cache behavior through the actual proxy or CDN.
2. Measure a sustained session at the expected arrival rate and video mix. Track sign-in throttles, save conflicts, CPU, memory, network traffic and disk growth. A busy launch requires additional account capacity. The hosted service uses shared Postgres storage. Tokens, rate limits and the sign-in queue are still local to one process.
3. Verify mobile typing, OTG, audio and 3D frame rate on physical devices. The build still warns about large on-demand bundles and direct eval in the Threepipe dependency. Verify the deployment content security policy with the 3D room.
4. Rehearse restoring an actual host backup and rolling back the app. Check the account support and deletion process. Keep test accounts separate from live profiles.
