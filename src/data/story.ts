import type { CastId } from './cast'
import type { SystemId } from './systems'

export type StorySpeaker = CastId | 'narrator'

export interface StoryLine {
  who: StorySpeaker
  text: string
}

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
  /** Characters who appear in this chapter, in order of appearance. */
  cast: CastId[]
  /** The scene: narration and character dialogue, in reading order. */
  lines: StoryLine[]
  /** Vela's closing line, read aloud by the narrator. */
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
    cast: ['vela', 'you'],
    lines: [
      { who: 'narrator', text: 'You wake to the sound of your own breathing. The bunk light is red, then amber, then red again. Somewhere far above you a fan tries to turn and gives up.' },
      { who: 'narrator', text: 'Kestrel-9 is a relay station between Earth and the outer survey ships. Normally the rooms hum, the screens glow and the kitchen smells of coffee. Right now the station is silent. A solar storm crossed the hull fourteen hours ago and switched every system off.' },
      { who: 'vela', text: 'Operator. You are awake. Good. I have been running on one reserve cell, and I have been very bored.' },
      { who: 'you', text: 'Vela? What happened? Where is everyone?' },
      { who: 'vela', text: 'The storm shut down seven systems. The crew are sealed in their sections: Mara in the garden, Kenji on the outer mast, Tomas in the core room, Nadia on the hull, Captain Arias in the nav pod. Their doors open when their systems do.' },
      { who: 'you', text: 'So it is just us.' },
      { who: 'vela', text: 'Just us, and a keyboard. My repair arms are frozen. You are the only one on Kestrel who can press keys.' },
      { who: 'narrator', text: 'You sit down at the desk and rest your fingers on the home row. The keys are cold. Behind you, a small hologram flickers into life: Vela, in her pilot suit, with her two hair buns and a headset she is very proud of. Somewhere behind the wall, a single small light blinks, waiting for the first command.' },
      { who: 'vela', text: 'Good morning, Operator. The storm has passed. Nothing works yet. Let us wake this place, one key at a time.' },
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
    cast: ['vela', 'you', 'mara'],
    lines: [
      { who: 'narrator', text: 'The first system is the air. Without it, nothing else matters. Vela walks you through the restart panel: a grid of home-row letters, then small words, then full lines about air and gardens.' },
      { who: 'vela', text: 'Start with the air. F and J first, then D, K, S, L, A and the semicolon. Your fingers already know the way.' },
      { who: 'narrator', text: 'Your fingers find F and J by touch. Each clean key sends a pulse to the pump room. For a while nothing happens. Then a pipe knocks under the floor, and the fan above your bunk begins to turn.' },
      { who: 'narrator', text: 'The green garden lights flicker on at the end of the room. Leaves shine under the lamps. An intercom crackles.' },
      { who: 'mara', text: 'Hello? Is that you on the console? It is Mara. The garden door just unlocked. I am alive, and so are my tomatoes.' },
      { who: 'you', text: 'Mara! Are you hurt?' },
      { who: 'mara', text: 'Only my pride. I was sealed in with three trays of basil. I had air, water and a very poor crossword. The basil did not help with the crossword.' },
      { who: 'vela', text: 'Air is moving again, and the garden is breathing. I could almost smell it. Almost.' },
      { who: 'mara', text: 'Keep typing, Operator. When my door opens all the way, the first thing I make is coffee. For everyone.' },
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
    cast: ['vela', 'you', 'kenji'],
    lines: [
      { who: 'narrator', text: 'Earth knows the storm hit. Earth does not know that Kestrel survived it. The comms array is buried behind the upper deck, frozen and blind.' },
      { who: 'vela', text: 'The dish is locked in its cradle. Kenji is out on the mast. He can turn it by hand, but he needs a signal from us to lock the aim.' },
      { who: 'narrator', text: 'Vela gives you short sentences to send as test signals. Each one carries the letters you have learned, and then new ones: T, H, E, then full words with spaces and firm full stops.' },
      { who: 'kenji', text: 'Kestrel, this is Sato on the mast. I can see your practice sentences on my glove screen. They are getting better. Keep them coming and I will steer the dish.' },
      { who: 'you', text: 'How is it out there, Kenji?' },
      { who: 'kenji', text: 'Cold. Quiet. A great view of Earth. And no coffee.' },
      { who: 'narrator', text: 'The dish unlocks from its cradle and turns toward the blue planet in the window. After a long pause the screen prints a line from home: WE HEAR YOU, KESTREL. STAY SAFE.' },
      { who: 'kenji', text: 'They heard us! They also said my haircut looks fine. It was not in the signal, but I know they were thinking it.' },
      { who: 'vela', text: 'Earth heard us. I sent them your practice sentences as proof. They said, and I quote, that your typing is improving.' },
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
    cast: ['vela', 'tomas', 'you'],
    lines: [
      { who: 'narrator', text: 'The reactor is the heart of Kestrel. It has been cold for too long, and its control rods must be set by hand from the desk console.' },
      { who: 'tomas', text: 'Console? Tomas here, in the core room. No pressure, but the reactor is asleep and I am sitting next to a very large, very quiet battery.' },
      { who: 'vela', text: 'Numbers now. Every digit is a small reach from the home row, and then a return. Tomas will read the values.' },
      { who: 'tomas', text: 'Temperature, pressure, and one big nine that I do not trust. Type each one once, then again faster.' },
      { who: 'narrator', text: 'Numbers are not like letters. You type the readouts slowly, then with a steadier beat. The reactor column in the central room begins to glow amber, then gold. A low hum spreads through the walls, and the cold air from the vents turns warm.' },
      { who: 'tomas', text: 'There she is. I can hear her singing. Twenty years in the core room and I still get goosebumps.' },
      { who: 'you', text: 'Is it safe?' },
      { who: 'tomas', text: 'Safe as houses. Warm houses with a very good furnace. Come by when this is over and I will make the coffee.' },
      { who: 'vela', text: 'The core is warm again. Do keep the numbers tidy, Operator. The reactor has no sense of humour about a mistyped nine.' },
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
    cast: ['vela', 'nadia', 'you'],
    lines: [
      { who: 'narrator', text: 'The storm is gone, but its debris is still out there. Small pieces move in long curves around the station. The shield grid keeps them from touching the hull.' },
      { who: 'nadia', text: 'Kern here. I am outside on the hull. It is mostly black up here and full of fast little rocks. The grid only takes capital letters, so hold Shift with a little finger and let the other hand do the work.' },
      { who: 'vela', text: 'Shift and a letter, then let go. Clean and even, like a handshake.' },
      { who: 'you', text: 'Are you safe out there, Nadia?' },
      { who: 'nadia', text: 'Safe enough. My suit is warm and the view is worth the walk. Type clean codes and I will keep my boots on this hull.' },
      { who: 'narrator', text: 'Violet light spreads across the outer wall in a soft lattice. A few grains of metal flash against it, far away, and slide past into the dark. Nothing reaches the station.' },
      { who: 'nadia', text: 'The shield is holding! Nothing gets in without our permission. That includes the dust from the storm. I am coming in for cocoa.' },
      { who: 'vela', text: 'The shield is holding. Nothing gets in without our permission. That includes the dust from the storm.' },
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
    cast: ['sol', 'you', 'vela'],
    lines: [
      { who: 'narrator', text: 'Navigation has to find the way home. To do that, Vela needs exact numbers with symbols: slashes, brackets, equals signs and decimal points. One wrong symbol and the course is off by a thousand kilometres.' },
      { who: 'sol', text: 'Operator, this is Captain Arias. I am in the nav pod. Vela says you have the console. Good. My hands are not what they were, and I need a course home.' },
      { who: 'you', text: 'Good to hear your voice, Captain.' },
      { who: 'sol', text: 'Numbers, slashes, brackets, equals signs and decimal points. One wrong symbol and we land in the wrong ocean. Take your time.' },
      { who: 'narrator', text: 'You type the burn calculations across the screen while the gyroscope rings begin to spin in the room behind you. Capitals, numbers, symbols: every key you have practised now works together.' },
      { who: 'narrator', text: 'A thin blue line appears on the main display. It starts at Kestrel and ends at Earth. The trip will take eleven days.' },
      { who: 'sol', text: 'Course locked on Earth. Eleven days. I never doubted you, Operator. I did doubt the coffee machine, but never you.' },
      { who: 'vela', text: 'Course locked on Earth. Eleven days. I have already picked the film for the first night.' },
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
    cast: ['vela', 'you', 'lila'],
    lines: [
      { who: 'narrator', text: 'The archive holds everything Kestrel has ever saved: repair notes, songs, drawings from school children, letters from families. During the storm the racks lost power and began to fade.' },
      { who: 'narrator', text: 'Vela feeds you the oldest entries one by one. They are full of quiet punctuation: commas, apostrophes, question marks and long dashes. Each one takes care to place well. The archive rack lights up pink from the bottom shelf to the top.' },
      { who: 'vela', text: 'The archive is reading. I remember the crew now. And something else. A file I had almost forgotten. From Earth. Not from the crew.' },
      { who: 'lila', text: 'Hello Kestrel! My name is Lila and I am nine. My class wrote to you for our space project. My teacher says you are far away, past the moon. Do you like it there? Do you have a cat? Write back if you can. Love, Lila.' },
      { who: 'narrator', text: 'The file opens on screen: a clear morning, a cup of coffee, a promise to write soon. It is a letter from a girl who has never left Earth, kept safe in a dark rack for years.' },
      { who: 'you', text: 'You kept it.' },
      { who: 'vela', text: 'I keep everything. That is the job. But I read this one when the station is quiet.' },
      { who: 'you', text: 'Then we write back when we get home.' },
      { who: 'vela', text: 'Every logbook, every song, every letter is safe. I would have hated to lose those.' },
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
    cast: ['vela', 'you', 'tomas', 'nadia', 'kenji', 'mara', 'sol'],
    lines: [
      { who: 'narrator', text: 'The last system is the engine. Its control panel asks for everything at once: letters, capitals, numbers, symbols and steady speed.' },
      { who: 'vela', text: 'This is the last one. Letters, capitals, numbers, symbols and steady speed. I will stay quiet and watch you work.' },
      { who: 'narrator', text: 'Your hands move across the keys in a smooth rhythm you did not have yesterday. The engine pod outside the window turns from grey to gold. A gentle push settles you into your chair.' },
      { who: 'tomas', text: 'Engine room is green! I can feel her in my boots!' },
      { who: 'nadia', text: 'Shield is holding. Go on, Operator. Take us out slow.' },
      { who: 'kenji', text: 'Comms are clear. Earth is watching.' },
      { who: 'mara', text: 'The garden is coming with us. I brought basil. Everyone gets a leaf.' },
      { who: 'sol', text: 'Then let us go home. Operator, when you are ready.' },
      { who: 'narrator', text: 'The stars begin to move. Kestrel is leaving its old place beside the dark and heading for the bright blue point on the display. On the status board all seven systems are online. Vela dims the lights for the night.' },
      { who: 'vela', text: 'All systems are online, Operator. Kestrel is going home. Sleep well. I will wake you when the window is blue.' },
    ],
    vela: 'All systems are online, Operator. Kestrel is going home. Sleep well. I will wake you when the window is blue.',
  },
]

export const STORY_COUNT = STORY.length

export function getChapter(id: string): StoryChapter | null {
  return STORY.find((c) => c.id === id) ?? null
}
