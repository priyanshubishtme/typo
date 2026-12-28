# Typo hosted beta

[Open Typo](https://typo-station-beta.onrender.com/) · [Render service](https://dashboard.render.com/web/srv-dcp29gl9fdbs73af2r1g) · [Neon project](https://console.neon.tech/app/projects/nameless-paper-03491858)

Choose **Continue as guest** for browser storage. For cross-device progress, choose **Sign up**, select a cloud account and use that account on the second device. Localhost data and imported files stay on the original device. Password recovery is unavailable.

## Service settings

| Setting | Value |
| --- | --- |
| Source | `priyanshubishtme/typo`, branch `beta` |
| Service | `typo-station-beta`, Node 24, free plan, Singapore |
| Build | `npm ci --include=dev && npm ci --prefix server/profiles && npm run build` |
| Start | `node server/profiles/start.mjs` |
| Health check | `/api/ready` |
| Postgres | Neon project `typo-beta`, AWS Singapore, database `neondb`, schema `typo` |
| Deploys | Select **Manual Deploy → Deploy latest commit** on the Render service for a new beta release. |

The root `render.yaml` describes the separate Veyra Linux lab. Typo uses the standard media catalogue and its own web service. Render supplies the port and public origin. When moving to a custom domain, set `TYPO_ORIGIN` to its exact HTTPS origin without a trailing slash. Account writes check this origin.

## Storage and recovery

1. For a fresh database, run [neon.sql](../server/profiles/neon.sql) as the owner on a direct connection. Set the login credential for `typo_app` using a secure interactive prompt.
2. Store the pooled connection URL for `typo_app` as the Render secret `DATABASE_URL`. Keep the owner URL separate. The service verifies the TLS certificate and checks the table at startup. The app role can read and insert profiles and change the revision and encrypted envelope. It has no delete grant on that table.
3. Check the homepage, API, saved progress and a fresh sign-in after deployment. The readiness endpoint verifies the process is up. It does not poll the database on each request.
4. For rollback, use a previous Neon-compatible build. Test schema changes on a Neon branch and verify a restore before applying them to live data.

The free instance can take time to wake after inactivity. Restarting the service clears in-memory sessions. Sign in again to resume saved cloud progress. The [capacity measurements](CAPACITY.md) cover local traffic. Keep the rollout small until hosted concurrency and database recovery are tested.
