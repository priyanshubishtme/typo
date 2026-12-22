// Original test content for The Last Signal. Every pool is ASCII so the typing
// engine and the on-screen keyboard can map each character.
export type Level='Soft'|'Easy'|'Hard'
export type TestMode='Words'|'Sentences'|'Paragraphs'|'Quotes'|'Code'
export type Mode=TestMode|'Custom'

export const LEVELS:{id:Level,name:string,note:string}[]=[
 {id:'Soft',name:'Soft',note:'Short, kind words. Lowercase only. Full stops only.'},
 {id:'Easy',name:'Easy',note:'Everyday words, capitals and common marks.'},
 {id:'Hard',name:'Hard',note:'Long words, numbers, symbols and quotes.'}
]
export const MODES:{id:Mode,name:string,note:string}[]=[
 {id:'Words',name:'Words',note:'A stream of single words.'},
 {id:'Sentences',name:'Sentences',note:'One short sentence after another.'},
 {id:'Paragraphs',name:'Paragraphs',note:'Short passages with a little story.'},
 {id:'Quotes',name:'Quotes',note:'Lines from the world of The Last Signal.'},
 {id:'Code',name:'Code',note:'Small JavaScript-style lines.'},
 {id:'Custom',name:'Custom',note:'Paste your own text.'}
]
export const DURATIONS=[15,30,60,120,180,300,600]
export const durationLabel=(s:number)=>s<60?s+' sec':s/60+' min'

const softWords=`a an am as at be by do go he if in is it me my no of on or so to up us we
ash ask bag bat bed bee big bin bit box bug bun bus cab can cap car cat cup cut dad day den dew dig dim dip dog dot dry ear eat egg end fan far fat fed few fig fin fit fix fly fog for fox fun fur gap gas gem get got gum gun had ham has hat hay hem hen hid him hip hit hog hop hot how hub hug hut ice ink jam jar jaw jet job jog joy jug key kid kin kit lad lap law lay led leg let lid lip lit log lot low mad man map mat may men met mid mix mob mom mop mud mug nap net new nib nod not now nut oak oar odd off old one our out own pad pan pat paw pea peg pen pet pie pig pin pit pot pub pup put rag ram ran rat raw red rib rid rig rim rip rob rod rot row rub rug run rut sad sat saw sea see set sew she shy sin sip sir sit six ski sky sly sob sod son sow spy sub sum sun tab tag tan tap tar tax tea ten the tie tin tip toe ton too top toy try tub tug two van vat vet via vow wag war was wax way web wed wet who why wig win wit wok won wow yes yet you zip zoo`.split(/\s+/)

const easyWords=`about above across after again always answer around arrive basket before behind beside better blanket bottle bridge bright butter cabin cable candle careful carpet center channel circle coffee corner counter cousin current curtain daytime dinner doctor dollar doorway dragon drawer during evening every family feather finish flower forest forget forward friend garden gather gentle glass golden gravel guitar harbor hello hidden holiday honest horizon hundred island journey kettle kitchen ladder lantern later letter listen little machine magnet market meadow memory message mirror moment morning mountain mystery narrow nature neighbor night notice number offer often orange orbit order outside packet paint paper pardon parrot pattern pencil people pepper perfect picture planet pocket polite porter potato powder present pretty purple puzzle question quiet radio rabbit reason record repeat ribbon river rocket saddle safety sailor sandal screen season second secret sentence shadow shoulder signal silent simple single sister sketch sleep small smile smoke solar solid something sound space speaker spring square stadium station steady stone storm story straight strange street strong summer supper surface surprise swallow sweet table taken teacher tender thanks thicket thinking thunder ticket timber together tomato tonight tower track train travel treasure treat trouble tunnel turtle twelve under until valley velvet village voyage waiting wander wanted watch water weather weave welcome whisper window winter wise without wonder wooden world write writer yellow yesterday young`.split(/\s+/)

const hardWords=`Kestrel Kabir Mira Vela Saturday November December astronaut telescope frequency transmission constellation extraordinary lighthouse archipelago electricity mysterious chocolate marmalade keyboard typewriter temperature heartbeat midnight sunrise moonlight quietness brightness thunderstorm underground adventure afternoon apartment butterfly calculate carefully classroom complicated dangerous different direction discovery dishwasher everything everywhere experiment explanation furniture generous grandfather grandmother handwriting happiness important incredible invitation jellyfish knowledge laboratory landscape lemonade listening literature magazine mathematics mechanical microphone newspaper nightmare notebook orchestra paragraph passenger peppermint photograph pineapple playground population probably professional punctuation refrigerator remarkable restaurant sandwiches September signature somewhere spaceship strawberry sunflower supermarket surprising swimming telephone television tomorrow tradition umbrella understand vacation vegetable waterfall wonderful 06:00 06:12 200 600 1984 100% #2 $40 3.5 27% 1,000 Q&A radio-wave harbor-side coast-road deep-space lost-and-found can't don't won't isn't wasn't we're they've Mira's Kabir's Vela's check-in 18:00 +5 =15 (east) "home" x-ray`.split(/\s+/)

const softSentences=[
 'the cat sleeps on the warm desk.',
 'a small boat goes out to sea.',
 'we drink milk by the old lamp.',
 'the rain stops at noon.',
 'the road is long and bright.',
 'my map is on the desk.',
 'the bus stops near the park.',
 'you can hear the sea from here.',
 'the lamp is on the top shelf.',
 'a bird sits on the wire.',
 'the key is in the box.',
 'the sun sets over the bay.',
 'i can see the coast from here.',
 'do not let the fire go out.',
 'the man in the coat waits.',
 'she left a cup on the table.',
 'the radio plays a soft tune.',
 'we walk home in the rain.',
 'the sky is clear and blue.',
 'the diner is warm at night.',
 'a cup of tea sits by the map.',
 'the old bus hums down the lane.',
 'he keeps the lamp on all night.',
 'the tide comes in at six.'
]

const easySentences=[
 'The last bus left just after six.',
 'Mira, can you hear me from the coast?',
 'The cook set two cups on the counter.',
 'A gray cat curled up beside the lamp.',
 'Keep the signal clear and steady, Kabir.',
 'The island looked small from the tower.',
 'We walked east until the road ended.',
 'Is anyone listening on channel two?',
 'The old radio hummed all night long.',
 'Forget the noise; keep typing at your own pace.',
 'The lighthouse flashed at six in the morning.',
 'Dot found a warm spot on the desk.',
 'Would you like coffee with your toast?',
 'The rain stopped, and the sky turned gold.',
 'She typed the last word and smiled.',
 'The map was pinned beside the window.',
 'A quiet voice came through the static.',
 'Wait for the beep, then leave your message.',
 'Every key you press makes the signal stronger.',
 'The diner lights stayed on for the late bus.'
]

const hardSentences=[
 'At 06:00, Mira\'s radio picked up a signal from Kestrel-9 (channel #2), 200 km away.',
 'The cook asked, "Two coffees?" and set a saucer of milk on the counter for Dot.',
 'Signal strength rose 18% after Kabir typed "coast road" at exactly 06:12.',
 'Three clues helped: the diner mug (100% clear), the sunrise, and a second heartbeat on channel #2.',
 'Wait, don\'t rush & don\'t panic; a steady 40 WPM beats a sloppy 80 WPM!',
 'The bus never came, so Mira walked 6 km east to the dock (gate #27).',
 'Check the relay: 600 hours of battery, 200 km of range, and one very tired operator.',
 'By 07:30, the whole island knew: "She is alive, and she is coming home."',
 'The bill came to $14.50; the cook smiled and said, "Coffee\'s on the house."',
 'Channel 1 = echo, Channel 2 = heartbeat, Channel 3 = noise (do not use!).',
 'Dot slept through 12 busy hours, 4 buses, and one very loud thunderstorm.',
 'Press Shift + 2 to type @, then add #2 to reach the relay at 50% power.',
 'Mira typed 35 words, paused, and added: "The light is still on. So am I."',
 'If the accuracy stays above 95%, the arcade unlocks the next level (Lv 02).'
]

const softParagraphs=[
 'the old desk sits by the window. a lamp is on. the cat sleeps on the mat. the sea is calm.',
 'we wait for a sound from the sky. the moon is up. the road is quiet. a cup of milk goes cold.',
 'the bus stops at the corner. a man in a long coat gets off. he walks to the diner. the door is warm.',
 'the map is on the wall. a red pin marks the bay. the boat is small. the tide is low.',
 'the rain taps on the roof. a dog sleeps by the door. the lamp is low. the house is warm.',
 'the radio is on. a soft voice comes from it. we sit and we listen. the night is long.'
]

const easyParagraphs=[
 'Every night at six, Kabir sat at the retro desk and turned the dial. Most nights there was only static. On this night, a soft voice broke through the noise. "Can you hear me?" it asked.',
 'The diner stayed open late. The cook kept the coffee hot, and a gray cat kept watch from the window. Nobody asked why the radio behind the counter was always on.',
 'Mira drew the island from memory: the bay, the bus stop, and the long road to the coast. She folded the map and placed it beside the lamp. Then she began to type.',
 'The arcade hummed with small round creatures. They jumped on the keys and jumbled the letters. Kabir took a slow breath and kept his fingers on the home row.',
 'Dot walked across the desk and sat on the warm keyboard. The signal flickered, then settled. Cats do not hurry, and good typing does not either.',
 'At sunrise, the lighthouse stopped flashing. The relay light turned green. Somewhere far above the island, a capsule turned toward home.'
]

const hardParagraphs=[
 'At 06:00 the relay woke up: 3 green lights, 200 km of range, and a signal at 18%. Kabir typed the call sign "Kestrel-9 (CH #2)" and waited. The answer came back in 4 seconds: "Mira here. Reading you 100%."',
 'The rescue plan had three parts: (1) aim the beam east, (2) hold channel #2 at 06:00, and (3) keep typing! "Don\'t stop," said Vela. "Every clean word adds 5% to her signal."',
 'The diner menu was simple: coffee ($2), toast ($3), eggs & jam ($6), and a saucer of milk for Dot (free). The cook wiped the counter and said, "Take your time, kid; the bus is always late."',
 'Mira\'s log, day 12: "I walked 6 km along the coast road. My watch stopped at 06:00. I saw a light in the east: a lighthouse, or a way home? Signal 42% and rising."',
 'By 07:30, the whole island listened: the cook, the bus driver, and the cat on the counter! The message was 4 words long: "Mira is coming home." It repeated at 100%.',
 'Three keys, one clue: press Shift + 6 for ^, hold the relay for 600 hours, and keep accuracy at 98%+. "Easy," said Kabir. "Just don\'t blink!"',
 'The bus stop sign still reads "9 EAST (last bus 18:00)". Mira sat there for 600 hours, or so it felt. "Next time," she wrote, "I\'ll bring a better antenna & a thermos."'
]

const softQuotes=[
 'home. please. stay.',
 'no rush. the signal is still here.',
 'the island is patient.',
 'i heard you. one more time.',
 'the diner will wait.',
 'numbers are patient too.',
 'the marks are still there.',
 'the coast is still there.',
 'the cat waits.',
 'the room stays warm.',
 'keep sending.',
 'stay with me.'
]

const easyQuotes=[
 'Home row first. The room is listening.',
 'The signal has a name now: Mira.',
 'The bus never came, so I kept walking.',
 'Hot coffee, then the bus, then nothing.',
 'I am near water. Near a coast, I think.',
 'The cook gave me coffee and a place to sit.',
 'Channel two carries a heartbeat.',
 'At six, the lighthouse flashes at dawn.',
 'I can hear you now, Kabir.',
 'Signal is clear. You found her.',
 'The cat came onto the desk and settled.',
 'Let a steady beat carry you through the spaces.'
]

const hardQuotes=[
 '"k... a... can you hear me?" - the first words from the dark.',
 'Rescue route: East coast, 06:00, Channel 2 (heartbeat).',
 'Signal > clear < and alive; Mira / coast / home.',
 '"The bus never came," she typed. "So I walked 6 km to the coast."',
 '100% signal! (After 600 hours, 200 km, two coffees & one very patient cat.)',
 '"Kabir. Thank you." - the last line of the log, timestamp 06:12.',
 'Channel 1 = echo; Channel 2 = heartbeat; Channel 3 = static (ignore!).',
 'home_row = safe; link #2 @ 100%; coast-road = 200 km east.',
 'At 06:00, the lighthouse flashed; at 06:01, the whole island knew.',
 '"Stay for coffee," said the cook. "You\'ve earned it: 40 WPM & 98% accuracy!"'
]

const softCode=[
 'add(a, b)',
 'go(home)',
 'lamp(on)',
 'send(signal)',
 'wait(one)',
 'read(map)',
 'keep(calm)',
 'walk(west)',
 'open(door)',
 'mix(tea, milk)'
]

const easyCode=[
 'const lamp = true;',
 'let signal = 42;',
 'if (ready) send(message);',
 'for (let i = 0; i < 5; i++) { pulse(i); }',
 'function sum(a, b) { return a + b; }',
 'const keys = ["A", "B"];',
 'let power = Math.max(0, level - 1);',
 'radio.listen("channel-2");',
 'const home = ["a", "s", "d", "f"];',
 'while (bus.waiting) { keepWalking(); }',
 'const cat = { name: "Dot", tired: true };',
 'export function hello(name) { return "Hi " + name; }'
]

const hardCode=[
 'const signal = await relay.read("channel-2", { at: "06:00", km: 200 });',
 'if (accuracy >= 95 && wpm > 40) unlock("next-chapter");',
 'const route = ["island", "bay", "coast-road"].join(" > ");',
 'function pulse(n = 3) { return Array(n).fill("@").join(""); }',
 'try { transmit(clue, 2); } catch (err) { console.warn(err, 100%); }',
 'const ok = keys.filter((k) => !weak.has(k)).slice(0, 6);',
 'for (const [id, ms] of pairs) if (ms > 250) slow.push({ id, ms });',
 'export default class Relay { #power = 100; on() { return this.#power; } }',
 'const msg = `Mira @ ${new Date().toISOString().slice(0, 5)} - 200 km`;',
 'await Promise.all([aim("east"), listen(2), keepTyping({ wpm: 40 })]);'
]

export const POOLS:Record<TestMode,Record<Level,string[]>>={
 Words:{Soft:softWords,Easy:easyWords,Hard:hardWords},
 Sentences:{Soft:softSentences,Easy:easySentences,Hard:hardSentences},
 Paragraphs:{Soft:softParagraphs,Easy:easyParagraphs,Hard:hardParagraphs},
 Quotes:{Soft:softQuotes,Easy:easyQuotes,Hard:hardQuotes},
 Code:{Soft:softCode,Easy:easyCode,Hard:hardCode}
}

export const testName=(mode:TestMode,level:Level,seconds:number)=>`Test · ${mode} · ${level} · ${seconds}s`

// Enough text for the slowest typist to run out the clock on every duration.
export function buildTest(mode:TestMode,level:Level,seconds:number,random:()=>number=Math.random){
 const pool=POOLS[mode][level]
 const pick=()=>pool[Math.floor(random()*pool.length)]
 const count=mode==='Words'?Math.ceil(seconds*2.4)+8
 :mode==='Sentences'?Math.ceil(seconds/2.2)+6
 :mode==='Paragraphs'?Math.ceil(seconds/11)+3
 :mode==='Quotes'?Math.ceil(seconds/6)+4
 :Math.ceil(seconds/5)+6
 return Array.from({length:count},pick).join(' ')
}

// Soft prose must stay lowercase with full stops only. Easy prose may use
// capitals and common marks but no digits. Hard allows anything printable.
export function levelProblem(text:string,level:Level,code=false){
 if(!/^[ -~]+$/.test(text))return 'Use standard keyboard characters only.'
 if(code)return ''
 if(level==='Soft'&&/[^a-z. ]/.test(text))return 'Soft text must be lowercase with full stops only.'
 if(level==='Easy'&&/[^A-Za-z.,?!\'"\-;: ]/.test(text))return 'Easy text cannot use digits or symbols.'
 return ''
}
