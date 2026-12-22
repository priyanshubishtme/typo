// Each entry is a continuous dispatch. Shuffling happens between paragraphs.
const journals=[
 [
  'The night bus stops at the end of the road. I step out and look up at the stars. One of them moves. I wave at it and walk home.',
  'At the diner, a cat sleeps by the door. The cook puts two cups on the table. One is for me. I hope the other one will be used soon.',
  'Mira can see my island from her ship. She says it looks like a leaf on the sea. I turn on the light so she can find the way back.',
  'I have an old map in my bag. The blue line goes to the lake. The red line goes to the tower. Tonight I need to follow both.',
  'The lamp over the desk is warm. I sit down and put my hands on the keys. Two green lights tell me that my friend is still awake.'
 ],[
  'The first time I saw Earth from orbit, I looked for borders. I had drawn them so often in school that I expected a fine black line through every mountain range. All I could see was weather.',
  'At closing time the cook counts the coins twice. Tonight he leaves the register open, folds a napkin into a little boat, and sets it sailing across the polished counter. There is a name inside the sail.',
  'Rainwater had collected in the hollow letters above the bus shelter. Every time a truck passed, a little of the word East came down on my jacket. By midnight I was wearing most of it.',
  'We built the receiver from parts we found at the harbour. A length of copper wire became an aerial. A broken clock gave us a dial. My sister supplied the patience to tune it.',
  'The photograph was taken a few seconds before the launch. Everyone else is looking at the rocket. My father is looking at me, waiting to see what wonder looks like on a familiar face.'
 ],[
  'At 03:17, an unmarked transmitter interrupted our weather forecast. "Keep the west channel clear," said a voice I recognised. The transmission lasted 4.8 seconds, just long enough to change the course of our expedition.',
  'Our navigator called the manoeuvre a "controlled disagreement with gravity." We cut thrust by 12%, rolled through 90 degrees, and watched the horizon rearrange itself in the narrow rectangle of the observation window.',
  'The archive lists 1,204 departures from Pier 9. Only one entry lacks a destination: a midnight crossing on 23 September. In the margin, someone has pencilled a question. What if the lighthouse was moving?',
  'Calibration took longer than expected. First, the receiver registered a persistent 60 Hz hum. Then, despite three independent checks, our instruments placed the source approximately 2.5 kilometres beneath the ocean floor.',
  'My appointment was for 08:45 on platform B-12. The station clock, a remarkably inaccurate contraption, displayed two contradictory times. Neither accounted for the additional 37 seconds we had spent in orbit.'
 ]
]
const extraWords=[
 'sun water dog ice key rain tree low near far high turn back way blue open house ship bus car lamp end good well slow fast take next time air',
 'quiet story engine corner rhythm escape lantern empty sudden carry signal before minute bright garden return silver shadow window station forest',
 'accommodate occurrence manoeuvre silhouette atmospheric extraordinary parallel circumference hypotheses fluorescent observatory trajectory transmission'
]
const literary=[
 'At dawn, an unmarked transmitter interrupted our weather forecast. "Keep the west channel clear," said a voice I recognised. The warning lasted several seconds, just long enough to change the course of our expedition.',
 'Our navigator called the manoeuvre a "controlled disagreement with gravity." We reduced thrust, rolled through ninety degrees, and watched the horizon rearrange itself in the narrow rectangle of the observation window.',
 'The archive lists hundreds of departures from the east pier. Only one entry lacks a destination: a midnight crossing in September. In the margin, someone has pencilled a question. What if the lighthouse was moving?',
 'Calibration took longer than expected. First, the receiver registered a persistent hum. Then, despite three independent checks, our instruments placed the source approximately two kilometres beneath the ocean floor.',
 'My appointment was for noon on platform B. The station clock, a remarkably inaccurate contraption, displayed two contradictory times. Neither accounted for the additional minute we had spent in orbit.'
]
export function passages(level:number,numbers=true){return level===2&&!numbers?literary:journals[level]}
export function vocabulary(level:number){return extraWords[level].split(' ')}
export const snippets=[
 ['let time = 0;', 'if (ready) start();', 'const cat = "Dot";', 'return a + b;', 'speed += 1;'],
 ['const signal = 42;', 'if (ready) send(message);','for (let i = 0; i < 5; i++) { pulse(i); }',
 'function sum(a, b) { return a + b; }','const keys = ["A", "B"];','let power = Math.max(0, level - 1);'],
 ['const live = ships.filter(({ fuel }) => fuel >= 0.25);','if (!log?.length) throw new Error("Empty log");',
 'const gain = Math.max(0, Math.min(1, raw / 255));','routes.map(([x, y]) => ({ x: x + 1, y }));']
]
