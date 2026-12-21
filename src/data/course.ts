import type { SystemId } from './systems'

/** One course module = one station system. */
export interface Module {
  id: SystemId
  /** Skill tag shown on the course map. */
  skill: string
  /** Order in the course, starting at 1. */
  order: number
  tagline: string
  lessons: Lesson[]
}

export interface Lesson {
  id: string
  moduleId: SystemId
  title: string
  /** Keys introduced or practised in this lesson. */
  focus: string[]
  hint: string
  /** Text to type. Only keys taught up to this lesson may appear. */
  text: string
  /** Minimum accuracy (%) to pass and unlock the next lesson. */
  passAccuracy: number
  /** Speed goal for the second star (WPM). */
  goalWpm: number
}

export const MIN_PASS_ACCURACY = 95

const lesson = (
  id: string,
  moduleId: SystemId,
  title: string,
  focus: string[],
  hint: string,
  text: string,
  passAccuracy: number,
  goalWpm: number,
): Lesson => ({ id, moduleId, title, focus, hint, text, passAccuracy: Math.max(MIN_PASS_ACCURACY, passAccuracy), goalWpm })

export const MODULES: Module[] = [
  {
    id: 'life',
    order: 1,
    skill: 'Home row',
    tagline: 'Anchor your fingers on the home row and wake the air garden.',
    lessons: [
      lesson('ls-01', 'life', 'F and J — anchor keys', ['f', 'j'], 'Rest your index fingers on F and J. Feel the small bumps under them.', 'fff jjj fj jf fjf jfj ff jj fjj jff fjf jfj f j f j', 90, 14),
      lesson('ls-02', 'life', 'D and K', ['d', 'k'], 'Reach up from F to D with the left middle finger. The right middle finger reaches from J to K.', 'dd kk dk kd df jk fd kj dkf jkd ddd kkk fdk jkd d k d k', 90, 16),
      lesson('ls-03', 'life', 'S and L', ['s', 'l'], 'Left ring finger on S, right ring finger on L. Let the other fingers stay on their home keys.', 'ss ll sl ls sf lk ds kl sad lad ask all lass lads', 90, 18),
      lesson('ls-04', 'life', 'A and ;', ['a', ';'], 'Left pinky on A, right pinky on the semicolon. Pinkies are slow and steady.', 'aa ;; a; ;a as; l;k d;f j;l add all ask dad fad lad sad flask salad', 91, 19),
      lesson('ls-05', 'life', 'G and H', ['g', 'h'], 'Stretch your index fingers inward: F to G, J to H. Return home after each key.', 'gg hh gh hg gag hag gas has flag glad flash half dash', 91, 20),
      lesson('ls-06', 'life', 'Home row words', ['a', 's', 'd', 'f', 'g', 'h', 'k', 'l', ';'], 'Eyes on the text, not on your hands. Keep the rhythm even.', 'dad had a flask; a lad had salad; all glass falls; half a flash', 92, 22),
      lesson('ls-07', 'life', 'Home row review', ['f', 'j', 'd', 'k', 's', 'l', 'a', ';', 'g', 'h'], 'A full home row check. Keep every finger on its own keys.', 'asdf jkl; asdf jkl; salad flask glass hall fall dash flag glad', 92, 24),
      lesson('ls-08', 'life', 'Home row shift', ['a', 's', 'd', 'f', 'g', 'h', 'k', 'l', ';'], 'Longer phrases now. Breathe and keep your accuracy above 93%.', 'dad had half a glass; a glad lad shall ask; all fall as glass falls; a flask had ash', 93, 26),
    ],
  },
  {
    id: 'comms',
    order: 2,
    skill: 'Top row',
    tagline: 'Reach up to the top row and bring the deep-space dish back online.',
    lessons: [
      lesson('ca-01', 'comms', 'R and U', ['r', 'u'], 'Left index finger stretches up to R, right index finger to U. Come back to F and J.', 'rr uu ru ur fr ju dr ku jug rug fur lurk hurl', 91, 20),
      lesson('ca-02', 'comms', 'E and I', ['e', 'i'], 'Left middle finger to E, right middle finger to I. Keep your wrists still.', 'ee ii ei ie de ki fe ji red lid kid rid idle side ride', 91, 22),
      lesson('ca-03', 'comms', 'T and Y', ['t', 'y'], 'Left index finger reaches to T, right index finger to Y. Both sit on the inner column.', 'tt yy ty yt try dry fry duty tidy dirty truly tyre stay', 92, 24),
      lesson('ca-04', 'comms', 'W and O', ['w', 'o'], 'Left ring finger to W, right ring finger to O. Return to S and L after each press.', 'ww oo wo ow wood word world would work door slow grow floor flow', 92, 26),
      lesson('ca-05', 'comms', 'Q and P', ['q', 'p'], 'Left pinky reaches to Q, right pinky to P. The hardest reach in the top row: relax your hand.', 'qq pp qp pq quit quite quiet quip quail equal paper pepper proper purple', 92, 27),
      lesson('ca-06', 'comms', 'Top row words', ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], 'Mixed words from both rows. Read one word ahead.', 'a quiet red star; power is low; the water is pure; the radio is ready', 93, 29),
      lesson('ca-07', 'comms', 'Top row review', ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], 'Keep the pace steady and let the fingers find the keys.', 'we prepare the radio; our gear is ready; keep the power low; the field is quiet', 93, 31),
    ],
  },
  {
    id: 'reactor',
    order: 3,
    skill: 'Bottom row',
    tagline: 'Learn the bottom row and the full alphabet. The core will warm up.',
    lessons: [
      lesson('rc-01', 'reactor', 'V and M', ['v', 'm'], 'Left index finger drops to V, right index finger drops to M. The wrists stay in place.', 'vv mm vm mv move very save give game view fever never', 92, 26),
      lesson('rc-02', 'reactor', 'C and ,', ['c', ','], 'Left middle finger to C, right middle finger to the comma. Tap lightly.', 'cc ,, c, ,c can car care rice come cool, voice, comma, ocean', 92, 28),
      lesson('rc-03', 'reactor', 'X and .', ['x', '.'], 'Left ring finger to X, right ring finger to the period. Return to S and L.', 'xx .. x. .x box fox fix six next exam extra exact. exit. ox.', 93, 29),
      lesson('rc-04', 'reactor', 'Z and /', ['z', '/'], 'Left pinky reaches down to Z, right pinky to the slash. Small moves only.', 'zz // z/ /z zip zone zero size quiz zoo and/or km/h', 93, 29),
      lesson('rc-05', 'reactor', 'B and N', ['b', 'n'], 'Left index finger reaches down-right to B, right index finger down-left to N.', 'bb nn bn nb ban bin bone bank cabin number brown blank', 93, 30),
      lesson('rc-06', 'reactor', 'Full alphabet', ['a', 'z'], 'Every letter is now in play. Type the pangrams with a calm rhythm.', 'the quick brown fox jumps over the lazy dog. pack my box with five dozen liquor jugs.', 94, 32),
      lesson('rc-07', 'reactor', 'Bottom row review', ['z', 'b', 'n'], 'A final check of the bottom row before you move on.', 'the lazy fox jumps over the calm brown dog; five dozen boxes; exact number zero.', 94, 34),
    ],
  },
  {
    id: 'shield',
    order: 4,
    skill: 'Capitals',
    tagline: 'Use both Shift keys without losing your place. The shield grid will hold.',
    lessons: [
      lesson('sg-01', 'shield', 'Left Shift — right hand', ['Shift', 'J', 'K', 'H', 'M', 'N', 'O', 'U'], 'Hold the left Shift with your left pinky while the right hand types capitals.', 'Jim, Kim, Hal, Mom, Nora, Olga, Uma', 92, 26),
      lesson('sg-02', 'shield', 'Right Shift — left hand', ['Shift', 'D', 'C', 'B', 'T', 'V', 'A', 'W', 'Z'], 'Hold the right Shift with your right pinky while the left hand types capitals.', 'Dad, Cara, Ben, Tess, Vera, Alex, Wren, Zac', 92, 28),
      lesson('sg-03', 'shield', 'Sentence starts', ['Shift', '.'], 'Start every sentence with a capital and a Shift key on the other hand.', 'The station is quiet. We are ready. Send the signal.', 93, 30),
      lesson('sg-04', 'shield', 'Names and places', ['Shift'], 'Names and places take capitals. Keep your thumbs relaxed.', 'Earth, Mars, Kepler, Vega, Orion, Europa, Asia, Luna, Triton.', 93, 32),
      lesson('sg-05', 'shield', 'Acronyms and codes', ['Shift'], 'Acronyms stay in capitals: keep Shift held for the whole word.', 'NASA, ISS, USB, CPU, KESTREL, ORBIT, EARTH, LUNA, DECK', 94, 34),
      lesson('sg-06', 'shield', 'Capital review', ['Shift'], 'Mix of sentence starts, names and capitals. Aim for 94%.', 'Operator Seven reports, Kestrel Station is calm. Send the report to Earth.', 94, 36),
    ],
  },
  {
    id: 'nav',
    order: 5,
    skill: 'Numbers',
    tagline: 'Type numbers without looking down. Navigation will find the orbit again.',
    lessons: [
      lesson('nv-01', 'nav', '4 and 7', ['4', '7'], 'Left index finger owns both 4 and 5. Right index finger owns 6 and 7.', '44 77 47 74 447 774 4747 7474 4/7 7,4 47.4', 92, 24),
      lesson('nv-02', 'nav', '3 and 8', ['3', '8'], 'Left middle finger reaches up to 3, right middle finger up to 8.', '33 88 38 83 383 838 3388 8833 3/8 8,3 38.3', 92, 24),
      lesson('nv-03', 'nav', '2 and 9', ['2', '9'], 'Left ring finger to 2, right ring finger to 9. Return to S and L after each press.', '22 99 29 92 292 929 2299 9922 2/9 9,2 29.9', 92, 24),
      lesson('nv-04', 'nav', '1 and 0', ['1', '0'], 'Left pinky reaches to 1, right pinky to 0. Keep the pinky relaxed.', '11 00 10 01 101 010 1100 0011 1/0 0,1 10.1', 92, 24),
      lesson('nv-05', 'nav', '5 and 6', ['5', '6'], 'Both index fingers stretch inward: 5 with the left, 6 with the right.', '55 66 56 65 565 656 5566 6656 5/6 6,5 56.5', 92, 24),
      lesson('nv-06', 'nav', 'Number row', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], 'Real station readouts now. Read the digits in groups.', 'Sector 47, orbit 3, relay 8, code 29 10 56, channel 84.', 94, 34),
      lesson('nv-07', 'nav', 'Number review', ['1', '0'], 'Decimals and codes. Return your fingers to the home row after every number.', 'Relay 3 is at 84.2, relay 7 is at 29.6, and code 1056 is set.', 95, 36),
    ],
  },
  {
    id: 'archive',
    order: 6,
    skill: 'Symbols',
    tagline: 'Punctuation and symbols bring the memory racks back. Every log is yours again.',
    lessons: [
      lesson('ac-01', 'archive', "; and '", [';', "'"], 'Right pinky handles both the semicolon and the apostrophe. Do not look down.', "it's; don't; can't; we're; that's; here's; who's; isn't", 92, 28),
      lesson('ac-02', 'archive', '- and =', ['-', '='], 'Right pinky on minus and equals. Short, light taps.', 're-check the low-power line; x = 4; y = 9; total = 13;', 93, 30),
      lesson('ac-03', 'archive', ': \" ? + _', [':', '"', '?', '+', '_'], 'Shifted symbols use the Shift key on the opposite hand.', 'Note: wait; ask "who?" and "why?"; a_b; 2 + 2 = 4; 3 + 5 = 8;', 93, 30),
      lesson('ac-04', 'archive', '[ and ]', ['[', ']'], 'Right pinky reaches up to the bracket keys. Return to the home row after each one.', 'array[0], list[1], code[x], grid[4] = 9, set[a] and set[b]', 94, 32),
      lesson('ac-05', 'archive', '{ } < >', ['{', '}', '<', '>'], 'Braces and angle brackets. Keep your eyes on the log.', 'if x < 4 { y = 2; } and if y > 1 { x = 0; }', 94, 32),
      lesson('ac-06', 'archive', 'Symbols review', ['[', ']', '"', '?', '+'], 'A mixed log entry with the symbols you have learned.', 'it\'s done: a_b = [1, 2, 3]; total = 6 + 4; ask "who?" or "why?".', 95, 34),
      lesson('ac-07', 'archive', 'Final punctuation', ['(', ')', '%', '"'], 'The archive is almost awake. Keep accuracy high and do not rush.', 'Earth: "Relay 7 is live (orbit 84.2). Signal = strong; power > 90%."', 95, 36),
    ],
  },
  {
    id: 'engine',
    order: 7,
    skill: 'Speed',
    tagline: 'Put it all together with rhythm and speed. Light the drive coils and head home.',
    lessons: [
      lesson('en-01', 'engine', 'Common words', ['a', 'e', 't'], 'Speed comes from accuracy. Let the common words flow as whole shapes.', 'the and for that with this from they have were what when your said each', 95, 42),
      lesson('en-02', 'engine', 'Bigrams', ['t', 'h', 'e'], 'Think in pairs of letters: th, he, in, er. Keep the rhythm even.', 'th he in er an re on at en nd the there them then they that this with', 95, 45),
      lesson('en-03', 'engine', 'Short bursts', ['e', 't'], 'Two short sentences. Do not speed up past your accuracy.', 'time runs fast on a quiet ship. keep your hands calm and your eyes on the screen.', 95, 48),
      lesson('en-04', 'engine', 'Pangrams', ['a', 'z'], 'Every letter, capital letters included. Hold the Shift with the opposite hand.', 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.', 96, 50),
      lesson('en-05', 'engine', 'Long sentence', ['e', 's'], 'One long line. Breathe once in the middle and keep the same pace.', 'A steady rhythm beats a fast start; slow down for a breath, then let the words flow.', 96, 52),
      lesson('en-06', 'engine', 'Engine sprint', ['a', 'e', 'n', 'r'], 'The last lesson. Type it clean, then take the station home.', 'Wake the station, key by key; light every deck, send the word to Earth, and bring Kestrel home again.', 96, 55),
    ],
  },
]

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons)
export const TOTAL_LESSONS = ALL_LESSONS.length

const lessonIndex = new Map<string, { lesson: Lesson; module: Module; number: number }>()
ALL_LESSONS.forEach((lesson, i) => {
  const module = MODULES.find((m) => m.id === lesson.moduleId)!
  lessonIndex.set(lesson.id, { lesson, module, number: i + 1 })
})

export function getLesson(id: string): { lesson: Lesson; module: Module; number: number } | null {
  return lessonIndex.get(id) ?? null
}

export function getModule(id: SystemId): Module | null {
  return MODULES.find((m) => m.id === id) ?? null
}

export function lessonNumber(id: string): number {
  return lessonIndex.get(id)?.number ?? 0
}

export function nextLessonInCourse(id: string): Lesson | null {
  const i = ALL_LESSONS.findIndex((l) => l.id === id)
  if (i < 0 || i + 1 >= ALL_LESSONS.length) return null
  return ALL_LESSONS[i + 1]
}

/**
 * Characters allowed in a module's lesson texts: everything taught up to and
 * including that module. Used by the course test to keep lessons honest.
 */
export function allowedCharsForModule(moduleId: SystemId): Set<string> {
  const allowed = new Set<string>([' '])
  const add = (chars: string) => {
    for (const ch of chars) allowed.add(ch)
  }
  add('asdfghjkl;')
  if (moduleId === 'life') return allowed
  add('rueitywoqp')
  if (moduleId === 'comms') return allowed
  add('vmc,x.z/ bn')
  if (moduleId === 'reactor') return allowed
  if (moduleId === 'shield') {
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') allowed.add(ch.toUpperCase())
    return allowed
  }
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') allowed.add(ch.toUpperCase())
  add('1234567890')
  if (moduleId === 'nav') return allowed
  if (moduleId === 'archive') {
    add("'=[]\\`-")
    for (const ch of '~!@#$%^&*()_+{}|:"<>?') allowed.add(ch)
    return allowed
  }
  // engine: full keyboard
  for (const ch of '`1234567890-=[]\\;\',./') allowed.add(ch)
  for (const ch of '~!@#$%^&*()_+{}|:"<>?') allowed.add(ch)
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') allowed.add(ch.toUpperCase())
  return allowed
}
