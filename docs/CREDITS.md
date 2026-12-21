# Credits and Asset Licences

All artwork, UI copy, lessons, games, story text and sounds in Typo are original and made for this project, unless listed below.

## Runtime libraries

| Item | Version | Licence | Source | Use |
| --- | --- | --- | --- | --- |
| threepipe | 0.8.0-r177.1 | Apache-2.0 | https://threepipe.org / https://github.com/repalash/threepipe | 3D viewer, scene graph, post-processing pipeline, camera, lights |
| @threepipe/webgi-plugins | 0.9.0-r177.1 | Apache-2.0 (release after 0.8.0; licence checked in `node_modules/@threepipe/webgi-plugins/LICENSE`) | https://threepipe.org/package/webgi-plugins.html | Bloom, screen-space reflections, SSAO, TAA (High graphics) |
| three (three-modded) | 0.177.10001-rc.1 | MIT | https://threejs.org | Geometry, materials, math (used through threepipe) |
| lucide | 1.x | ISC | https://lucide.dev | UI icons |
| @fontsource/press-start-2p | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/press-start-2p | Display typeface (Press Start 2P by CodeMan38) |
| @fontsource/space-grotesk | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/space-grotesk | UI typeface (Space Grotesk by Florian Karsten) |
| @fontsource/jetbrains-mono | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/jetbrains-mono | Typing text typeface (JetBrains Mono by JetBrains) |

The fonts are bundled through `@fontsource` packages. Font files and their OFL licence text are in `node_modules/@fontsource/*`. Third-party licence notices are collected in `public/licenses.txt`.

## Runtime assets

| Asset | Source | Licence |
| --- | --- | --- |
| Station room, window, Earth texture, stars, systems, Vela hologram | Generated in code (`signal/world/`) | Original work |
| 3D keyboard caps, key legends, hand guides, desk actors, story sets | Generated in code (`signal/world/`, `signal/cast.ts`, `signal/desk.ts`) | Original work |
| Pixel scene sheet and cabin illustration | `public/world.png`, `public/cabin.png` — made for this project with OpenAI image generation | Original work |
| Arcade scenes, characters, creatures and grids | Drawn in code on a 480×140 canvas (`signal/arcade.ts`) | Original work |
| 2D keyboard and hand hints | Drawn in code (`signal/keyboard.ts`) | Original work |
| Keyboard sounds, game effects, music | Synthesized with the Web Audio API (`signal/sound.ts`) | Original work |
| Narrator voice | Browser SpeechSynthesis API, voice chosen by the browser | No bundled audio |
| Lessons, pools, story chapters and clues | Written for this project (`signal/pools.ts`, `signal/chapters.ts`, `signal/course.ts`) | Original work |

## Development tools (not shipped to users)

| Tool | Licence |
| --- | --- |
| Vite | MIT |
| TypeScript | Apache-2.0 |
| Vitest | MIT |
| playwright-core | Apache-2.0 |

## Reference sites (research only, no assets copied)

TypingClub, typing.com, TypingMaster, Monkeytype. Only ideas, learning flow and metric definitions were studied. See `docs/RESEARCH.md`. All lessons, texts, UI copy, code and art here are original.
