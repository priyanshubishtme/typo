# Credits and Asset Licences

Typo was created by Priyanshu Bisht. The station, cast, landscapes, arcade art, movement puzzles and sound effects use procedural graphics and audio. For third-party recordings and films, see [Media](../MEDIA.md), the in-app Credits page and the selected recording’s credit panel. The Last Signal plot and character source were supplied by the project owner.

## Runtime libraries

| Item | Version | Licence | Source | Use |
| --- | --- | --- | --- | --- |
| threepipe | 0.8.0-r177.1 | Apache-2.0 | https://threepipe.org / https://github.com/repalash/threepipe | 3D viewer, scene graph, post-processing pipeline, camera, lights |
| @threepipe/webgi-plugins | 0.9.0-r177.1 | Apache-2.0 (release after 0.8.0; checked in `node_modules/@threepipe/webgi-plugins/LICENSE`) | https://threepipe.org/package/webgi-plugins.html | Bloom, screen-space reflections, SSAO, TAA (High graphics) |
| three.js | r177 (three-modded, via threepipe) | MIT | https://threejs.org | Geometry, materials, math (used through threepipe) |
| @fontsource/space-grotesk | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/space-grotesk | UI typeface (Space Grotesk by Florian Karsten) |
| @fontsource/jetbrains-mono | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/jetbrains-mono | Typing text typeface (JetBrains Mono by JetBrains) |

The fonts are bundled through `@fontsource` packages (font files and their OFL licence text are in `node_modules/@fontsource/*`).

Kabir, Mira, Vela, the diner cook, the desk cat and the friendly keyboard static are from the owner-provided story. Their portraits are original inline SVG; scene artwork is drawn in Canvas 2D and shown on the story page and Threepipe wall display. User-provided reference images were reviewed for mood and layout only; no reference artwork, logos or text were copied.

## Runtime assets

| Asset | Source | Licence |
| --- | --- | --- |
| Station room, window, Earth texture, stars, systems | Generated in code (`src/three/`) | Original work |
| 3D keyboard caps, key legends, hands | Generated in code (`src/three/`) | Original work |
| Vela hologram, character portraits, pixel-art story scenes and 3D story display | Generated from original code, inline SVG and Canvas 2D (`src/three/vela.ts`, `src/data/cast.ts`, `src/data/lastSignalCast.ts`, `src/data/storyArtwork.ts`, `src/three/story-display.ts`) | Original work |
| Keyboard sounds, game effects, ambience | Synthesized with Web Audio API (`src/audio/sound.ts`) | Original work |
| Narrator voice | Browser SpeechSynthesis API, voice chosen by the browser | No bundled audio |
| Lesson texts, word lists, repair codes | Written for this project (`src/data/`, `src/engine/words.ts`) | Original work |
| The Last Signal plot and character source | Supplied in `STORY.md` by the project owner | Owner-provided |
| UI icons, charts, heat map, 2D keyboard | Generated in code (`src/ui/`) | Original work |

## Development tools (not shipped to users)

| Tool | Licence |
| --- | --- |
| Vite | MIT |
| TypeScript | Apache-2.0 |
| Vitest | MIT |
| playwright-core | Apache-2.0 |

## Reference sites (research only, no assets copied)

TypingClub (edclub), typing.com, Monkeytype, TypePlay, Nitro Type, GuerillaType, ZType. Only ideas, learning flow and metric definitions were studied; all lessons, texts, UI copy, code and art here are original.
