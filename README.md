# Typo • The Last Signal

A 3D typing-practice website built around an original story. Kabir, a tired office worker, finds an old radio at Kestrel Station. Mira, a stranded astronaut, is sending broken messages. Correct typing strengthens her signal.

## Run it

Use Node 24 or newer.

```bash
npm ci
npm run dev        # http://127.0.0.1:5173
npm test           # engine, pool, arcade and story checks
npm run e2e        # browser regression; needs a dev server (see spec/e2e.mjs)
npm run build      # typecheck + production build in dist/
npm run preview    # http://127.0.0.1:4173
```

For a portable copy, put `scripts/serve.mjs` next to `dist/index.html` and run `node serve.mjs`. It serves only on localhost and needs no dependencies.

## What is inside

- **Home** — live 3D station (Threepipe), the Vela hologram, and a one-click way into the story or a test.
- **Story — The Last Signal** — seven chapters. Each chapter has a place, a scene, dialogue, a key-safe practice line, one game, a reward and a kind retry. Clues build the mystery; the ending answers it. See `STORY.md`.
- **Course** — placement test, then seven lessons: home row, top row, bottom row, capitals and punctuation, numbers, symbols, speed. Each lesson has a demo, guided practice and a 95% challenge that restores one station system.
- **Typing test** — Words, Sentences, Paragraphs, Quotes, Code or your own text. Soft, Easy and Hard levels. 15 s, 30 s, 60 s, 3 min or 5 min. Live WPM, raw WPM, accuracy, consistency, errors, weak keys and slow pairs. A per-second graph and saved history.
- **Arcade** — eight typing games with adaptive levels, win and fail rules with pixel-art scenes: Static Swarm, Static Panda, Balloon Post, Night Express, Diner Rush, Key Keeper, Orbit Lock and Grid Lock (a 4×4 number grid solved by typing).
- **Progress** — bests, trend chart, finger speeds, key transition matrix, filterable history.
- **Settings** — graphics level (High, Medium, Low, 2D), reduced motion, 3D hand guides, four audio channels with preview, export, import and reset.

## Routes

`#home`, `#story`, `#map`, `#course`, `#test`, `#games`, `#progress`, `#settings`, `#credits`

## Project layout

```
signal/          app code (TypeScript, no framework)
  main.ts        shell, header, hash router
  engine.ts      typing engine: words, accuracy, consistency, weak keys, pairs
  session.ts     shared typing view (prompt, live metrics, results)
  pools.ts       test content for each mode and level
  chapters.ts    story data: seven key-safe chapters, clues, key check
  story.ts       story flow: dialogue, practice, mission, reward, ending
  arcade.ts      eight games: logic + pixel scenes
  world/         3D station, Vela hologram, camera views, system data
  cast.ts        3D desk actors and story sets
  style/css       design tokens and page styles
spec/            unit tests (Vitest) and one browser regression (spec/e2e.mjs)
public/          world.png scene sheet, cabin.png, licence notices
docs/            CREDITS.md, RESEARCH.md, PROGRESS.md
STORY.md         the full story document
```

## Notes

- Typing text is plain HTML over the 3D canvas. 3D feedback never blocks a key press.
- Progress saves in `localStorage` under `typo.radio.1`. No account, no network calls.
- 2D mode shows a flat keyboard and illustrated panels. It turns on automatically when WebGL2 is missing or the screen is narrow.
- All code, text, sound and pixel art are original. Fonts and libraries are listed in `docs/CREDITS.md`.
