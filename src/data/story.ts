import type { SystemId } from './systems'
import type { SignalCastId } from './lastSignalCast'

export type StorySpeaker = SignalCastId | 'narrator'

export type StorySceneId = 'desk' | 'island-map' | 'coast' | 'diner' | 'office' | 'space' | 'coast-road'

export interface StoryLine {
  who: StorySpeaker
  text: string
}

export interface StoryMission {
  title: string
  skill: string
  target: string
  instruction: string
  reward: string
  retry: string
}

export interface StoryChapter {
  id: string
  number: number
  title: string
  scene: StorySceneId
  /** The course module whose skill this chapter rehearses. */
  moduleId: SystemId
  /** Module which must be complete before this chapter opens. */
  unlockAfter: SystemId | null
  tag: string
  excerpt: string
  cast: SignalCastId[]
  lines: StoryLine[]
  vela: string
  mission: StoryMission
}

export const STORY: StoryChapter[] = [
  {
    id: 'home-row',
    number: 1,
    title: 'The Listening Desk',
    scene: 'desk',
    moduleId: 'life',
    unlockAfter: null,
    tag: 'CHAPTER 01 · HOME ROW',
    excerpt: 'A projector wakes. One fragile signal reaches Kabir.',
    cast: ['kabir', 'vela', 'mira', 'cat', 'static'],
    lines: [
      { who: 'narrator', text: 'Late in the evening, Kabir turns on the old listening desk. A lamp still works. The round keyboard is cold. A small projector puck blinks once.' },
      { who: 'kabir', text: 'I heard you once. I kept the station on.' },
      { who: 'vela', text: 'I am here, Kabir. The signal is very small. We can listen slowly.' },
      { who: 'mira', text: 'k... a... can you hear me?' },
      { who: 'narrator', text: 'The cat settles beside the mug. A few round bits of static gather near the keys. They are only noise. The first clean letters make the projector glow.' },
      { who: 'kabir', text: 'I hear you. I am still here.' },
    ],
    vela: 'No rush. The signal is still there.',
    mission: {
      title: 'Hold the line',
      skill: 'Home-row accuracy',
      target: 'a sad lad asks; a glad lass adds all',
      instruction: 'Keep your fingers on the home row. Let the static pass; type the signal cleanly.',
      reward: 'The projector steadies. Vela stands a little taller, and the desk lamp warms.',
      retry: 'No rush. The signal is still there. Try the line again.',
    },
  },
  {
    id: 'island-map',
    number: 2,
    title: 'The Island Path',
    scene: 'island-map',
    moduleId: 'comms',
    unlockAfter: 'life',
    tag: 'CHAPTER 02 · TOP ROW',
    excerpt: 'A map wakes. A path points toward the quiet coast.',
    cast: ['kabir', 'vela', 'mira', 'static'],
    lines: [
      { who: 'narrator', text: 'Morning reaches the window. The island map returns one green shape at a time. Beyond it, the sea is a thin blue line.' },
      { who: 'mira', text: 'The bus left. The sky went dark. I kept walking.' },
      { who: 'vela', text: 'The top row opens the map. A path is visible, but its end is not clear yet.' },
      { who: 'kabir', text: 'I can see the island. Keep sending.' },
      { who: 'narrator', text: 'A little route appears on the map. The static hops around the letters, then settles when the line is typed.' },
    ],
    vela: 'The island is patient. We have time to follow the path.',
    mission: {
      title: 'Island line',
      skill: 'Top-row reach',
      target: 'the sky is quiet; the way is still',
      instruction: 'Reach to the top row without lifting your wrists. Follow the line across the island map.',
      reward: 'One path on the island map lights toward the coast.',
      retry: 'The map can wait. Let your hands rest, then try again.',
    },
  },
  {
    id: 'coast-signal',
    number: 3,
    title: 'Near the Water',
    scene: 'coast',
    moduleId: 'reactor',
    unlockAfter: 'comms',
    tag: 'CHAPTER 03 · BOTTOM ROW',
    excerpt: 'The signal gives a name and a direction: Mira, near the sea.',
    cast: ['kabir', 'vela', 'mira', 'cat', 'static'],
    lines: [
      { who: 'narrator', text: 'The map route ends beside the coast. The signal reaches the bottom row, and a name arrives without breaking apart.' },
      { who: 'mira', text: 'Mira. M i r a. I am near water. Near a coast, I think.' },
      { who: 'kabir', text: 'Mira. I have your name now.' },
      { who: 'vela', text: 'The name is clear. The place is not. Keep the line steady.' },
      { who: 'narrator', text: 'The cat steps onto the desk. On the screen, a pale road runs down to the sea.' },
    ],
    vela: 'I heard you. The name is safe with us.',
    mission: {
      title: 'Name the line',
      skill: 'Full alphabet reach',
      target: 'mira is near the coast',
      instruction: 'Use all three letter rows to send Mira’s name and the first clear place clue.',
      reward: 'The signal resolves into Mira’s name. The cat curls beside the keyboard.',
      retry: 'The coast is still there. Try the name once more.',
    },
  },
  {
    id: 'diner-memory',
    number: 4,
    title: 'The Diner Light',
    scene: 'diner',
    moduleId: 'shield',
    unlockAfter: 'reactor',
    tag: 'CHAPTER 04 · CAPITALS & PUNCTUATION',
    excerpt: 'A warm diner memory appears between the broken words.',
    cast: ['mira', 'cook', 'cat', 'vela'],
    lines: [
      { who: 'narrator', text: 'A capital letter opens a memory. There is a diner counter, a warm window, and a cook who remembers Mira.' },
      { who: 'mira', text: 'The cook said I could stay. The coffee was warm.' },
      { who: 'cook', text: 'Hot coffee, take your time. The bus can wait a minute.' },
      { who: 'vela', text: 'This is a memory, not the station. I will keep the image on the screen.' },
      { who: 'narrator', text: 'A cat watches from the diner window. The room at the desk stays quiet while the memory comes into focus.' },
    ],
    vela: 'The diner will wait. We can read the message carefully.',
    mission: {
      title: 'Memory line',
      skill: 'Capitals and punctuation',
      target: 'Mira, the coffee is warm. I am here.',
      instruction: 'Use Shift for capitals, then place each comma and full stop carefully.',
      reward: 'The diner window glows on the desk screen. The cook’s warm light stays in the log.',
      retry: 'The memory has not gone. Take a breath and try the sentence again.',
    },
  },
  {
    id: 'office-clock',
    number: 5,
    title: 'The Office Clock',
    scene: 'office',
    moduleId: 'nav',
    unlockAfter: 'shield',
    tag: 'CHAPTER 05 · NUMBERS',
    excerpt: 'A time and a distance connect Kabir’s memory to Mira’s route.',
    cast: ['kabir', 'mira', 'vela'],
    lines: [
      { who: 'narrator', text: 'The numbers arrive as a time: 0600. Kabir remembers the office where he first heard the signal, late at night, after the last bus.' },
      { who: 'kabir', text: 'I was at the office when the first message came through.' },
      { who: 'mira', text: '0600 hours. The coast is about 200 km from the island road.' },
      { who: 'vela', text: 'A time and a distance. The clue is becoming a place.' },
      { who: 'narrator', text: 'The old clock on the desk display stops at 0600. The island route and the coast line up.' },
    ],
    vela: 'Numbers can be patient too. We have the time and the distance.',
    mission: {
      title: 'Time line',
      skill: 'Number-row control',
      target: 'Mira waits at 0600; the road is 200 km from home.',
      instruction: 'Read the digits in groups. Keep the letters and punctuation just as steady.',
      reward: 'The clock settles at 0600. The coast is 200 km along the route.',
      retry: 'The clock will keep the time. Try the readout again.',
    },
  },
  {
    id: 'space-signal',
    number: 6,
    title: 'The Quiet Between',
    scene: 'space',
    moduleId: 'archive',
    unlockAfter: 'nav',
    tag: 'CHAPTER 06 · SYMBOLS',
    excerpt: 'Symbols reveal the shape of the signal beyond the island.',
    cast: ['mira', 'vela', 'static'],
    lines: [
      { who: 'narrator', text: 'The signal opens into a field of stars. Mira is still there, small against a quiet horizon.' },
      { who: 'mira', text: 'signal > weak < but alive. I am still here. Somewhere.' },
      { who: 'vela', text: 'The marks show direction. The underscore joins the final part of the coordinate.' },
      { who: 'narrator', text: 'Round static drifts around the symbols. It cannot hurt Mira. It only makes the message harder to read.' },
    ],
    vela: 'Take your time. The marks are still there.',
    mission: {
      title: 'Shape the line',
      skill: 'Symbols and punctuation',
      target: 'signal > weak < but alive / still_here',
      instruction: 'Read the slashes and brackets as part of the signal. Type every mark exactly.',
      reward: 'The route draws a clear line through the stars toward the coast.',
      retry: 'The shape has only blurred. Take your time and type it again.',
    },
  },
  {
    id: 'coast-road',
    number: 7,
    title: 'The Last Signal',
    scene: 'coast-road',
    moduleId: 'engine',
    unlockAfter: 'archive',
    tag: 'CHAPTER 07 · SPEED & ENDURANCE',
    excerpt: 'The clues meet at the coast road. Mira’s message is whole.',
    cast: ['kabir', 'mira', 'vela', 'cook', 'cat'],
    lines: [
      { who: 'narrator', text: 'The name, 0600, the distance and the coast road fit together. Mira is beneath a road sign, close enough for the receiver to find her.' },
      { who: 'mira', text: 'The bus never came. I walked. I am at the coast.' },
      { who: 'kabir', text: 'Mira, I hear you now. Stay with me.' },
      { who: 'vela', text: 'Signal is clear. You found her.' },
      { who: 'narrator', text: 'The room settles. The cat sleeps. On the screen, a small road sign stands above the sea.' },
      { who: 'mira', text: 'Kabir. Thank you.' },
    ],
    vela: 'The signal was a person. You listened, one key at a time, and brought it home.',
    mission: {
      title: 'Hold the signal',
      skill: 'Speed with accuracy',
      target: '0600 hours, 200 km. Mira is at the coast road. The signal is clear. Kabir. Thank you.',
      instruction: 'Keep an even rhythm across the full message. Accuracy matters more than a rushed start.',
      reward: 'The station grows warm. The coast road appears on the display, and Mira’s signal is whole.',
      retry: 'The coast is still there. Rest your hands, then send the last line again.',
    },
  },
]

export const STORY_COUNT = STORY.length

export function getChapter(id: string): StoryChapter | null {
  return STORY.find((chapter) => chapter.id === id) ?? null
}

export function chapterForModule(moduleId: SystemId): StoryChapter | null {
  return STORY.find((chapter) => chapter.moduleId === moduleId) ?? null
}
