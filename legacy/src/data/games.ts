import type { GameId } from '../state/store'

export interface GameMeta {
  id: GameId
  name: string
  tag: string
  skill: string
  blurb: string
  howTo: string
  /** What one score point is called, e.g. "seals". */
  unit: string
  color: string
  /** Lesson module / station system the game is tied to. */
  system: string
}

/** The three emergency games. Each one trains a different skill. */
export const GAMES: GameMeta[] = [
  {
    id: 'hull-breach',
    name: 'Hull Breach',
    tag: 'EMERGENCY 01',
    skill: 'Accuracy',
    blurb: 'Micro-meteors have opened seams across the hull. Type each repair code exactly to seal them before the air runs low.',
    howTo: 'A wrong key does not advance and cracks the hull. Type every code cleanly. Three leaks end the run.',
    unit: 'seals',
    color: '#ff9d6b',
    system: 'sg',
  },
  {
    id: 'pulse-run',
    name: 'Pulse Run',
    tag: 'EMERGENCY 02',
    skill: 'Speed',
    blurb: 'The reactor is pulsing too fast. Feed it words at speed to keep the core inside its safe band.',
    howTo: 'Each word has a short burn timer. Finish the word before the timer ends, or the core loses stability.',
    unit: 'words',
    color: '#ffb454',
    system: 'rc',
  },
  {
    id: 'dead-signal',
    name: 'Dead Signal',
    tag: 'EMERGENCY 03',
    skill: 'Weak keys',
    blurb: 'A garbled transmission is looping on the comms array. Decode tokens built from the keys you miss most.',
    howTo: 'Tokens are made from your weakest keys. Clear each one before the static timer runs out to sharpen them.',
    unit: 'tokens',
    color: '#c4a1ff',
    system: 'ca',
  },
]

export function getGame(id: string): GameMeta | null {
  return GAMES.find((g) => g.id === id) ?? null
}
