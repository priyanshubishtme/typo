# Kestrel Station

A typing trainer set inside a silent orbital station. Learn touch typing, take timed tests and play emergency games. Every lesson you pass repairs a system of the station and lights it up in 3D around you.

Built with Threepipe, `@threepipe/webgi-plugins`, TypeScript and Vite. The typing text is drawn in HTML over the 3D scene, so it stays sharp and keys respond at once. All progress is saved in this browser (no account, no server).

## Features

- **Course** — 7 modules, 48 lessons: home row, top row, bottom row, capitals, numbers, symbols and speed. Lessons unlock in order by accuracy; stars reward speed and precision.
- **3D station** — Kestrel-9 with Vela's desk hologram, a 3D keyboard, compact operator hands that show which finger to use, and seven systems that power on when their module is complete (Life Support, Comms Array, Reactor Core, Shield Grid, Navigation, Archive Core, Engine Room).
- **Typing test** — 1, 3 or 5 minutes, standard or custom text, live WPM / raw WPM / accuracy / consistency, a speed curve, personal bests and history.
- **Three emergency games** — Hull Breach (accuracy), Pulse Run (speed) and Dead Signal (weak keys). Dead Signal builds its drills from the keys you miss most.
- **Progress dashboard** — summary cards, WPM trend, module bars, keyboard heat map, weak keys, game bests and full test history.
- **Story** — 8 original character scenes with an illustrated crew strip, dialogue, narration, and Play scene controls. Chapters open as systems come online; Vela's voice uses SpeechSynthesis with captions.
- **Station UI** — Vela's welcome card, a station boot sequence, glassy navigation, and tactile 2D keyboard keycaps.
- **Sound** — synthesized keyboard, effects and station ambience (Web Audio), separate volumes for keyboard, game effects and narrator.
- **Comfort** — High / Medium / Low graphics, reduced motion, 2D fallback with a 2D keyboard and colour guide, large typing text.
- **Data** — export / import a JSON backup, reset progress or reset everything.

## Run

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm test          # unit tests (Vitest)
npm run build     # typecheck + production build to dist/
npm run preview   # serve dist/ at http://127.0.0.1:4173
```

The app uses hash routes (`#/`, `#/course`, `#/lesson/:id`, `#/test`, `#/games`, `#/games/:id`, `#/story`, `#/progress`, `#/settings`), so `dist/` works on any static host.

## Controls

- Just start typing on a lesson, test or game. Typing text stays on the page, so there is no box to click.
- `Esc` leaves a lesson or a game run; `Enter` starts or replays a game run.
- `Backspace` fixes a wrong letter in tests and Pulse Run. Lessons, Hull Breach and Dead Signal block wrong keys instead.

## Browser check (optional, developer)

`node scripts/dev-shot.mjs <url> <out.png> [waitMs] [width] [height] [evalJs]` opens a URL in headless Microsoft Edge (or `BROWSER_EXE`) and saves a screenshot. `/?stage=1` opens the 3D debug stage.

## Docs

- `docs/PHASE-0-RESEARCH.md` — research, feature plan, sitemap, visual directions, architecture
- `docs/CREDITS.md` — libraries and asset licences
- `PROGRESS.md` — phase log, decisions and what is next
- `docs/screenshots/` — screenshots from each phase

## Deploy notes

`npm run build` writes a static site to `dist/` (relative base `./`). Upload `dist/` to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3). No environment variables, keys or server code are needed. The repository is not pushed anywhere by this project; the owner decides where it goes.
