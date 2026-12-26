# Typo account server

From the repository root with Node 24 or newer, run npm ci, npm ci --prefix server/profiles, npm run build, then node server/profiles/start.mjs. Local use creates .tmp automatically. For the noncommercial music edition replace npm run build with npm run build:songbook. The database must remain outside dist. Visit http://127.0.0.1:4391/ and choose Cloud account in the sign-up form. Run node spec/cloud.mjs against a disposable local database to check two browser profiles.

For a public deployment use a single Node web service on beta with the same build and start commands. Set TYPO_ORIGIN to the exact public HTTPS origin without a trailing slash. Mount a private persistent disk and set TYPO_DB to an absolute SQLite file on that disk, outside dist. Never serve the database, logs or backups. Terminate TLS at the host and apply request and signup quotas at the proxy. Use at least 1 GB RAM. Monitor disk usage, configure backups and test restore. No cross-origin API or server on static Pages.

The browser encrypts the profile using the password. The server receives credentials during authentication over HTTPS and stores a separate salted scrypt verifier, username, revision and encrypted profile. This is not zero-knowledge authentication. Opaque tokens stay in memory for up to eight hours. Reload or restart requires signing in again. A stale save is rejected. Finish syncing before closing the tab. Simultaneous edits do not merge. Kept recordings remain on the original device.

Cloud profiles are separate from local ones. A guest can copy progress at registration. Password recovery and self-service deletion are unavailable. Before public registration provide account support, deletion and retention policies. This beta has no public server provisioned.
## Operating limits

The single process runs two password checks at once and queues up to six more. Sign-in and registration share a budget of 40 attempts per minute across the process. Each handle also has an eight-attempt window of five minutes that clears on successful authentication. A full queue or exhausted budget returns HTTP 429 with a Retry-After value. Expiring sessions are held in memory, with a ceiling of 1,000. Save requests still use revision checks. A conflicting write returns HTTP 409.

Run `npm run test:capacity -- --steady` from the repository root after a build. It uses a disposable local server and database and never contacts a deployment. Read the [measurement report](../../docs/CAPACITY.md) for the tested traffic mix and release limits.
