import type { SystemId } from './systems'

export interface StoryChapter {
  id: string
  /** 1-based chapter number. */
  number: number
  title: string
  /** System whose module unlocks this chapter (null = always open). */
  moduleId: SystemId | null
  /** Short label shown above the title. */
  tag: string
  excerpt: string
  paragraphs: string[]
  /** Vela's line at the end of the chapter, read aloud by the narrator. */
  vela: string
}

/** Eight original chapters. Each one opens when its station system is back online. */
export const STORY: StoryChapter[] = [
  {
    id: 'prologue',
    number: 1,
    title: 'The Quiet',
    moduleId: null,
    tag: 'PROLOGUE · RELAY STATION KESTREL-9',
    excerpt: 'The storm has passed. Nothing works yet.',
    paragraphs: [
      'You wake to the sound of your own breathing. The bunk light is red, then amber, then red again. Somewhere far above you a fan tries to turn and gives up.',
      'Kestrel-9 is a relay station between Earth and the outer survey ships. Normally the rooms hum, the screens glow and the kitchen smells of coffee. Right now the station is silent. A solar storm crossed the hull fourteen hours ago and switched every system off.',
      '“Operator,” says a calm voice in your ear. It is Vela, the station AI. She has been running on a single reserve cell. “You are awake. Good. I have checked the systems. Seven are offline. I cannot press keys, and my repair arms are frozen. That leaves you and the console.”',
      'You sit down at the desk and rest your fingers on the home row. The keys are cold. Somewhere behind the wall, a single small light blinks, waiting for the first command.',
    ],
    vela: 'Good morning, Operator. The storm has passed. Nothing works yet. Let us wake this place, one key at a time.',
  },
  {
    id: 'life',
    number: 2,
    title: 'Life Support',
    moduleId: 'life',
    tag: 'CHAPTER 02 · LIFE SUPPORT ONLINE',
    excerpt: 'Air moves again. The garden is breathing.',
    paragraphs: [
      'The first system is the air. Without it, nothing else matters. Vela walks you through the restart panel: a grid of home-row letters, then small words, then full lines about air and gardens.',
      'Your fingers find F and J by touch. Each clean key sends a pulse to the pump room. For a while nothing happens. Then a pipe knocks under the floor, and the fan above your bunk begins to turn.',
      'The green garden lights flicker on at the end of the room. Leaves shine under the lamps. On your status panel the first dot turns from grey to green, and a soft tone tells you that Life Support is back online.',
    ],
    vela: 'Air is moving again, and the garden is breathing. I could almost smell it. Almost.',
  },
  {
    id: 'comms',
    number: 3,
    title: 'Comms Array',
    moduleId: 'comms',
    tag: 'CHAPTER 03 · COMMS ARRAY ONLINE',
    excerpt: 'Earth has not heard from us in two days.',
    paragraphs: [
      'Earth knows the storm hit. Earth does not know that Kestrel survived it. The comms array is buried behind the upper deck, frozen and blind.',
      'Vela gives you short sentences to send as test signals. Each one carries the letters you have learned, and then new ones: T, H, E, then full words with spaces and firm full stops. You type them slowly and send them one by one.',
      'The dish above the hull unlocks from its cradle and turns toward the blue planet in the window. After a long pause the screen prints a line from home: WE HEAR YOU, KESTREL. STAY SAFE.',
    ],
    vela: 'Earth heard us. I sent them your practice sentences as proof. They said, and I quote, that your typing is improving.',
  },
  {
    id: 'reactor',
    number: 4,
    title: 'Reactor Core',
    moduleId: 'reactor',
    tag: 'CHAPTER 04 · REACTOR CORE ONLINE',
    excerpt: 'The core is awake. It needs exact numbers.',
    paragraphs: [
      'The reactor is the heart of Kestrel. It has been cold for too long, and its control rods must be set by hand from the desk console.',
      'Numbers are not like letters. Every digit needs a small reach from the home row and a return. Vela gives you temperature readouts and pressure values. You type each number once, then again faster.',
      'The reactor column in the central room begins to glow amber, then gold. A low hum spreads through the walls, and the cold air from the vents turns warm. The station finally feels awake.',
    ],
    vela: 'The core is warm again. Do keep the numbers tidy, Operator. The reactor has no sense of humour about a mistyped nine.',
  },
  {
    id: 'shield',
    number: 5,
    title: 'Shield Grid',
    moduleId: 'shield',
    tag: 'CHAPTER 05 · SHIELD GRID ONLINE',
    excerpt: 'A calm ship is a ship that is ready.',
    paragraphs: [
      'The storm is gone, but its debris is still out there. Small pieces move in long curves around the station. The shield grid keeps them from touching the hull.',
      'The grid only accepts command codes written in capital letters. Vela teaches you the small trick: hold Shift with one little finger, press the letter with the other, and let go. Clean and even, like a handshake.',
      'Violet light spreads across the outer wall in a soft lattice. A few grains of metal flash against it, far away, and slide past into the dark. Nothing reaches the station.',
    ],
    vela: 'The shield is holding. Nothing gets in without our permission. That includes the dust from the storm.',
  },
  {
    id: 'nav',
    number: 6,
    title: 'Navigation',
    moduleId: 'nav',
    tag: 'CHAPTER 06 · NAVIGATION ONLINE',
    excerpt: 'The rings turn again. Home is a point on the map.',
    paragraphs: [
      'Navigation has to find the way home. To do that, Vela needs exact numbers with symbols: slashes, brackets, equals signs and decimal points. One wrong symbol and the course is off by a thousand kilometres.',
      'You type the burn calculations across the screen while the gyroscope rings begin to spin in the room behind you. Capitals, numbers, symbols — every key you have practised now works together.',
      'A thin blue line appears on the main display. It starts at Kestrel and ends at Earth. The trip will take eleven days. Vela marks the first window on the calendar.',
    ],
    vela: 'Course locked on Earth. Eleven days. I have already picked the film for the first night.',
  },
  {
    id: 'archive',
    number: 7,
    title: 'Archive Core',
    moduleId: 'archive',
    tag: 'CHAPTER 07 · ARCHIVE CORE ONLINE',
    excerpt: 'Every logbook, every song, every letter from home.',
    paragraphs: [
      'The archive holds everything Kestrel has ever saved: repair notes, songs, drawings from school children, letters from families. During the storm the racks lost power and began to fade.',
      'Vela feeds you the oldest entries one by one. They are full of quiet punctuation: commas, apostrophes, question marks and long dashes. Each one takes care to place well.',
      'The archive rack lights up pink from the bottom shelf to the top. The first entry comes back on screen: a clear morning, a cup of coffee, a promise to write soon. All of it is safe.',
    ],
    vela: 'Every logbook, every song, every letter is safe. I would have hated to lose those.',
  },
  {
    id: 'engine',
    number: 8,
    title: 'Engine Room',
    moduleId: 'engine',
    tag: 'CHAPTER 08 · ENGINE ROOM ONLINE',
    excerpt: 'Warm the engines. Kestrel is going home.',
    paragraphs: [
      'The last system is the engine. Its control panel asks for everything at once: letters, capitals, numbers, symbols and steady speed. Vela leaves the long sentences on the screen and watches you work without a single reminder.',
      'Your hands move across the keys in a smooth rhythm you did not have yesterday. The engine pod outside the window turns from grey to gold. A gentle push settles you into your chair.',
      'The stars begin to move. Kestrel is leaving its old place beside the dark and heading for the bright blue point on the display. On the status board all seven systems are online. Vela dims the lights for the night.',
    ],
    vela: 'All systems are online, Operator. Kestrel is going home. Sleep well. I will wake you when the window is blue.',
  },
]

export const STORY_COUNT = STORY.length

export function getChapter(id: string): StoryChapter | null {
  return STORY.find((c) => c.id === id) ?? null
}
