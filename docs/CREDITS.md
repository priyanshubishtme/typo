# Credits and Asset Licences

All art, text, lessons, story, games and sounds in Kestrel Station are original and made for this project, unless listed below.

## Runtime libraries

| Item | Version | Licence | Source | Use |
| --- | --- | --- | --- | --- |
| threepipe | 0.8.0-r177.1 | Apache-2.0 | https://threepipe.org / https://github.com/repalash/threepipe | 3D viewer, scene graph, post-processing pipeline, camera, lights |
| @threepipe/webgi-plugins | 0.9.0-r177.1 | Apache-2.0 (release after 0.8.0; checked in `node_modules/@threepipe/webgi-plugins/LICENSE`) | https://threepipe.org/package/webgi-plugins.html | Bloom, screen-space reflections, SSAO, TAA (High graphics) |
| three.js | r177 (three-modded, via threepipe) | MIT | https://threejs.org | Geometry, materials, math (used through threepipe) |
| @fontsource/space-grotesk | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/space-grotesk | UI typeface (Space Grotesk by Florian Karsten) |
| @fontsource/jetbrains-mono | 5.x | SIL Open Font License 1.1 | https://fontsource.org/fonts/jetbrains-mono | Typing text typeface (JetBrains Mono by JetBrains) |

The fonts are bundled through `@fontsource` packages (font files and their OFL licence text are in `node_modules/@fontsource/*`).

## Runtime assets

| Asset | Source | Licence |
| --- | --- | --- |
| Station room, window, Earth texture, stars, systems | Generated in code (`src/three/`) | Original work |
| 3D keyboard caps, key legends, hands | Generated in code (`src/three/`) | Original work |
| Vela hologram, cast portraits, story character artwork | Generated from original code and inline SVG (`src/three/vela.ts`, `src/data/cast.ts`) | Original work |
| Keyboard sounds, game effects, ambience | Synthesized with Web Audio API (`src/audio/sound.ts`) | Original work |
| Narrator voice | Browser SpeechSynthesis API, voice chosen by the browser | No bundled audio |
| Lesson texts, word lists, repair codes, story chapters | Written for this project (`src/data/`, `src/engine/words.ts`) | Original work |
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
