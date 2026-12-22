# Managed Veyra desktop

This is a standalone browser desktop for the six beta invitations. On this PC open **Veyra Server.html** in the private Typo-Veyra folder for Creator access. For a learner use [the local sign-in page](http://127.0.0.1:4391/) and paste a tester link. A managed save is separate from the hosted preview. The server on 4391 controls Veyra downloads. The dedicated Linux VM gateway on 4389 has a different password.

## Run or update

With an existing private build run `node server/desktop/prepare.mjs` after packaging. Then run `node serve.mjs` inside `%LOCALAPPDATA%\Typo-Veyra\service` with Node 24 or later. Leave the terminal open. The generated service directory contains the gateway, compiled encrypted packages, invitation digests and expected outputs. Rebuild from a trusted checkout. Keep it private and never commit it. Restart the process on policy changes. To reproduce the release order see [RELEASE.md](../../RELEASE.md).

## What the server enforces

- Bearer invitations identify a seat. Each authenticated package request must match its own seat. A missing token gets 401. A locked or different seat gets 403. Invalid endpoints return a 404 page. The server limits failed authorization attempts and request body size.
- Creator receives all app tools. A learner starts with the first Academy installation. The browser runs the learner code in a worker, then submits the exercise index and three outputs. The server checks the answer vector, ordering and UTC day. Successful installs advance a SQLite record keyed by the invitation digest. Prior levels can be reviewed. The next unlock is at midnight UTC. The app store checks this record when delivering each add-on. Local clock and storage changes cannot authorize a protected download. The server never runs arbitrary learner code.
- The submitted outputs are evidence of correct answers only. They do not establish authorship. Prior downloads, the static preview, browser code, local lessons, optional project courses and solutions remain inspectable. Old invitations may still fetch historical static beta packages. There is no universal anti-cheat guarantee. For private enrollment use a new deployment with separately generated invitations and never publish that deployment’s files.
- Server state includes invitation digests, expected outputs, completed build count and the next eligible timestamp. Drafts, photos and local app state stay in the browser unless exported. Do not share the launcher or a bearer link. Lock removes the token from that tab. Tickets do not expire automatically. Rotate compromised seats and restart the private service.
- This service is for trusted testers. Before any public enrollment use individual accounts, private storage, revocable short-lived sessions, edge rate limiting and a security review. In particular do not expose the local port over plain HTTP. See [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

## Deployment

The public Render Blueprint is only for the Linux lab. The managed desktop image must be built separately from the generated private service directory. Its Dockerfile copies only the listed runtime files. Use a private registry or private build context and HTTPS. Mount a persistent writable disk and set STATE_DB to a SQLite path on it. The default container location under /tmp is ephemeral. Keep one replica with SQLite. Back up the database separately from user exports.

Run `node server/desktop/test.mjs` for in-memory authorization and calendar checks. In the private source checkout run `node studio/devices-test.mjs` against the local service using a Chromium executable supplied in BROWSER_EXE. It uses fake media devices, a temporary browser profile and the private invitation file. No personal camera or microphone is used by the automated test.
