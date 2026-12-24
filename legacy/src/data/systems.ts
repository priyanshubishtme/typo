/** Station systems. Each one is repaired by one course module and lights up in the 3D scene. */

export type SystemId = 'life' | 'comms' | 'reactor' | 'shield' | 'nav' | 'archive' | 'engine'

export interface SystemDef {
  id: SystemId
  name: string
  short: string
  /** Accent colour used by the module UI and the 3D system. */
  color: string
  /** One line the station AI says when the system comes online. */
  onlineLine: string
  /** Short description for the station status strip. */
  blurb: string
}

export const SYSTEMS: SystemDef[] = [
  {
    id: 'life',
    name: 'Life Support',
    short: 'LS',
    color: '#7ef0b2',
    blurb: 'Oxygen garden and air scrubbers.',
    onlineLine: 'Air is moving again. The garden is breathing.',
  },
  {
    id: 'comms',
    name: 'Comms Array',
    short: 'CA',
    color: '#5ce1e6',
    blurb: 'Deep-space dish and signal mast.',
    onlineLine: 'The dish turns toward Earth. We can send a message now.',
  },
  {
    id: 'reactor',
    name: 'Reactor Core',
    short: 'RC',
    color: '#ffb454',
    blurb: 'Main power column for the whole deck.',
    onlineLine: 'The core is warm. Power is flowing through the deck.',
  },
  {
    id: 'shield',
    name: 'Shield Grid',
    short: 'SG',
    color: '#c4a1ff',
    blurb: 'Lattice that holds the hull together.',
    onlineLine: 'The lattice is holding. The hull feels solid again.',
  },
  {
    id: 'nav',
    name: 'Navigation',
    short: 'NV',
    color: '#7db8ff',
    blurb: 'Orbit rings and star map.',
    onlineLine: 'Navigation is awake. I can see our orbit again.',
  },
  {
    id: 'archive',
    name: 'Archive Core',
    short: 'AC',
    color: '#ff8fb1',
    blurb: 'Memory racks with every lesson and log.',
    onlineLine: 'The archive is reading. I remember the crew now.',
  },
  {
    id: 'engine',
    name: 'Engine Room',
    short: 'EN',
    color: '#ffd166',
    blurb: 'Drive coils for the burn home.',
    onlineLine: 'The drive coils are singing. The ship is ready to go home.',
  },
]

export const SYSTEM_BY_ID: Record<SystemId, SystemDef> = Object.fromEntries(
  SYSTEMS.map((s) => [s.id, s]),
) as Record<SystemId, SystemDef>

export function systemColor(id: SystemId): string {
  return SYSTEM_BY_ID[id].color
}
