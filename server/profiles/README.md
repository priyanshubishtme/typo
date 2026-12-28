# Typo account server

From the repository root with Node 24 or newer, run npm ci, npm ci --prefix server/profiles, npm run build, then node server/profiles/start.mjs. Local use creates .tmp automatically. For the noncommercial music edition replace npm run build with npm run build:songbook. The database must remain outside dist. Visit http://127.0.0.1:4391/ and choose Cloud account in the sign-up form. Run node spec/cloud.mjs against a disposable local database to check two browser profiles.

The [hosted beta](../../docs/DEPLOYMENT.md) uses a single Render web service with a pooled Neon `DATABASE_URL`. Render must have this secret or startup fails. For other HTTPS services set `TYPO_ORIGIN` to the public origin without a trailing slash. For SQLite outside Render, use a persistent private `TYPO_DB` outside `dist`. Keep backups and logs private. For a larger rollout, provision at least 1 GB RAM and retest memory pressure during concurrent logins.

The browser encrypts the profile using the password. The server receives credentials during authentication over HTTPS and stores a separate salted scrypt verifier, username, revision and encrypted profile. This is not zero-knowledge authentication. Opaque tokens stay in memory for up to eight hours. Reload or restart requires signing in again. A stale save is rejected. Finish syncing before closing the tab. Simultaneous edits do not merge. Kept recordings remain on the original device.

Cloud profiles are separate from local ones. A guest can copy progress at registration. Password recovery and self-service deletion are unavailable. Before public registration provide account support, deletion and retention policies.
## Operating limits

The single process runs two password checks at once and queues up to six more. Sign-in and registration share a budget of 40 attempts per minute across the process. Each handle also has an eight-attempt window of five minutes that clears on successful authentication. A full queue or exhausted budget returns HTTP 429 with a Retry-After value. Expiring sessions are held in memory, with a ceiling of 1,000. Save requests still use revision checks. A conflicting write returns HTTP 409.

Run `npm run test:capacity -- --steady` from the repository root after a build. It uses a disposable local server and database and never contacts a deployment. Read the [measurement report](../../docs/CAPACITY.md) for the tested traffic mix and release limits.
