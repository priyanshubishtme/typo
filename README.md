# Kestrel Station

A typing trainer set inside a silent orbital station. Learn touch typing, take timed tests and play emergency games. Every lesson you pass repairs a system of the station and lights it up in 3D.

Built with Threepipe, `@threepipe/webgi-plugins`, TypeScript and Vite. Typing text is drawn in HTML over the 3D scene. Progress is saved in this browser.

## Run

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm test          # unit tests (Vitest)
npm run build     # typecheck + production build to dist/
npm run preview   # serve dist/ at http://127.0.0.1:4173
```

## Docs

- `docs/PHASE-0-RESEARCH.md` — research, feature plan, sitemap, visual directions, architecture
- `docs/CREDITS.md` — libraries and asset licences
- `PROGRESS.md` — phase log and decisions

## Status

Phase 0 (research and plan) is done. Later phases are tracked in `PROGRESS.md`.
