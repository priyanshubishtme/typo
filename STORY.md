# The Last Signal — Story Document

**Project:** Typo · Kestrel Station
**Theme:** a stranded astronaut's signal, rebuilt one clean keystroke at a time
**Tone:** calm, warm, hopeful. Simple English. Small jokes are welcome, cruelty is not.
**Voice of the station:** Vela, a small hologram on the operator desk. She speaks when the signal changes.

This document matches the story that ships in the site. The data lives in
`signal/chapters.ts`; the flow lives in `signal/story.ts`. Tests in
`spec/story.test.ts` keep the two in step.

---

## 1. The world

Kabir works late in an office. At 18:00 the old radio behind the filing
cabinets clicks on by itself. The voice is Mira, an astronaut stranded far
from home. Her signal arrives in pieces. Clean typing makes the signal
stronger. Misses only slow it down.

Between chapters, the island map (`#map`) keeps a case file. Each finished
chapter pins one clue: a call sign, a relay, a direction, a landmark, a time,
a frequency, and at last a rescue. Dot the cat, the diner cook and the round
static creatures all appear along the way.

## 2. The cast

- **Kabir** — the operator. Tired, kind, a little funny. Learns the keys with the player.
- **Mira** — the stranded astronaut. Calm. Her messages are the lessons.
- **Vela** — the station hologram. Guides the player and gives the voice rewards.
- **Dot** — the cat at Kestrel Station. Knows where the relay is.
- **The cook** — at the diner. Remembers Mira, and the mug with the lighthouse.
- **The static creatures** — round and noisy. They clutter the line. Clean words push them away.

## 3. How a chapter works

1. **Scene and dialogue.** A place, a short plot, and a dialogue with speaker badges. Click *Next* to read on, or *Replay voice* to hear the line.
2. **Signal practice.** A typing line that uses only the keys taught so far. Wrong keys wait for you; they do not end the line.
3. **Mission game.** One game, keyed to the chapter. A mission asks for 90% accuracy. On a fail the screen says *Almost there*, gives a kind line, and offers *Try again*.
4. **Reward.** A change in the world, a voice line from Vela, and a clue for the case file.
5. **Final chapter.** A two-minute speed test with every key, a route puzzle, then Balloon Post. The route puzzle refuses a wrong answer and explains why.

The chapter rail lets you replay any chapter you have already unlocked.

## 4. The mystery and the clue order

| Chapter | Clue | Value | What it tells Kabir |
| --- | --- | --- | --- |
| 1 Overtime | Call sign | Mira | The voice has a name. |
| 2 The listening desk | Relay | Island | The signal comes from the island relay. |
| 3 The missing bus | Direction | East | The last bus went east, to the diner. |
| 4 Coffee for two | Landmark | Lighthouse | The mug shows a lighthouse. |
| 5 First light | Time | 06:00 | The lighthouse flashes at six in the morning. |
| 6 A broken orbit | Frequency | Channel 2 | Channel two carries a heartbeat. |
| 7 The road home | Rescue | Home | The route fits together. |

The route is **East coast · 06:00 · Channel 2**. The ending shows the solved
route and a short "Welcome home" card.

## 5. Chapters

### Chapter 1 — Overtime
- **Place:** The office, 18:00. **Scene:** office. **Keys:** home row `a s d f g h j k l ;`.
- **Plot:** Everyone went home at five. At six the old radio behind the filing cabinets clicks on by itself.
- **Dialogue:** Kabir wonders why the printer still runs. Vela hears tapping on the emergency channel. Mira asks him to leave the light on. Kabir answers with the home row. Vela explains that clean keys boost the signal.
- **Practice:** `ask a lad; add salad; a flask falls; alas; a glad dad; all fall; a glass hall; half a flask;`
- **Mission — Static swarm.** Eight round creatures sit on the line. Each cleared word pops one. Reach 95% accuracy. Mission text: `a sad lad asks; a flask falls; a glass; all fall`.
- **Reward:** The line clears and the old radio stays on. Vela: "The signal has a name: Mira." Clue: *Call sign — Mira*.
- **Fail:** "The line breaks. Vela says: no rush. The signal is still there."

### Chapter 2 — The listening desk
- **Place:** Kestrel Station, the desk. **Scene:** the desk. **Keys:** top row `q w e r t y u i o p`.
- **Plot:** Kabir finds the radio behind the old filing cabinets. Dot got there first. Mira can see water on three sides.
- **Dialogue:** Kabir remembers knocking on the wall with his sister. Vela sees where Dot put his paw: the island relay. Mira asks for the coordinates of their old stop. Kabir reaches for the top row. Vela warns of a panda made of keys on the channel.
- **Practice:** `you were quiet; the sky was dark; take the last route; we wait here; your radio is quiet; keep it steady;`
- **Mission — Static panda.** A giant panda made of keys blocks the channel. Right keys push it down, misses let it rise. Eight misses and it wins. Mission text: `you were quiet; the sky was dark; we wait here`.
- **Reward:** The panda sinks below the line. Vela: "The island relay is awake." Clue: *Relay — Island*.
- **Fail:** "The panda bounced back. Vela says: the island is patient."

### Chapter 3 — The missing bus
- **Place:** The bus stop, after dark. **Scene:** bus stop. **Keys:** bottom row `z x c v b n m`, so now all three rows.
- **Plot:** Mira remembers the stop outside the office. The last bus east never came, so they walked to the diner.
- **Dialogue:** Kabir remembers the receipt with the drawing. Mira asks where they walked instead. Kabir says the diner, and that Dot followed them. Mira gives her name. Vela sends them after the last bus east.
- **Practice:** `mira; my name is mira; the island is calm; the bus never came; the coast is cold; i can see the sea; come back to the coast;`
- **Mission — Night express.** Finish the line before the bus leaves. The mission gives 50 seconds. Mission text: `take the last bus east`.
- **Reward:** The bus reaches the depot on time. A ticket glows on the wall: 9 EAST. Vela: "East. The road to the diner." Clue: *Direction — East*.
- **Fail:** "The bus left without you. Vela says: the diner will wait."

### Chapter 4 — Coffee for two
- **Place:** The diner, late night. **Scene:** diner. **Keys:** capitals and punctuation `A a , . ? !`.
- **Plot:** A memory from before the dark sky: a warm diner, a cook, two cups on the counter. One mug matters.
- **Dialogue:** The cook offers the usual order. Kabir asks if Mira left anything. The cook hands him her mug and points to the lighthouse in the glaze. Mira remembers the coffee and the bus. Vela asks Kabir to keep the griddle hot.
- **Practice:** `Mira, can you hear me? Yes! The bus never came. I am near the water. The diner is warm. The cook gave me coffee. Stay, Kabir.`
- **Mission — Diner rush.** Fill the griddle heat to the required number of keys and keep accuracy at 90% or better. Mission text: `Two cups, one road. The diner is warm. Stay, Kabir.`
- **Reward:** The cook slides a mug across the counter. A lighthouse glows in the glaze. Vela: "Hot coffee. Take your time." Clue: *Landmark — Lighthouse*.
- **Fail:** "The memory blurs. Vela says: the diner will wait."

### Chapter 5 — First light
- **Place:** The island relay, dawn. **Scene:** relay. **Keys:** numbers `0 1 2 3 4 5 6 7 8 9`.
- **Plot:** Numbers arrive with the sunrise: a time, a distance, a gate. The lighthouse is only one of two towers in range.
- **Dialogue:** Vela says the relay is 200 km from the capsule. Mira's watch stopped at six, with the sunrise behind the tower. Kabir notes the lighthouse flashes at dawn. Vela asks for the missing cells of the grid. Mira says: 06:00, gate 27.
- **Practice:** `06:00. The lighthouse flashes at 06:00. The relay is 200 km from the coast. I walked 3 miles to the dock. Bus 109 stops at gate 27.`
- **Mission — Grid lock.** A 4×4 number grid has missing cells. Each row, column and 2×2 box uses 1–4 once. Type the missing digits in reading order. Three misses ends the run.
- **Reward:** The station clock blinks 06:00 and holds. Vela: "Six in the morning. Look east." Clue: *Time — 06:00*.
- **Fail:** "The clock slips. Vela says: numbers are patient too."

### Chapter 6 — A broken orbit
- **Place:** Space, above the coast. **Scene:** space. **Keys:** symbols `# @ % ( ) / * = _ > <`.
- **Plot:** The signal reaches space. Mira can see the coast road. One channel is an echo, another is a heartbeat.
- **Dialogue:** Mira sees the coast road below. Vela says channel one is an echo and channel two carries a heartbeat. Kabir has to aim the rescue beam. Vela asks him to lock the code into the docking ring.
- **Practice:** `signal > clear < and alive; link #2 @ 100% (and steady); mira / coast / home; 5 * 3 = 15; home_row = safe;`
- **Mission — Orbit lock.** Type the approach code exactly. Three misses ends the run, so you can miss twice. Mission text: `link #2 @ 100% (steady)`.
- **Reward:** The beam locks onto the planet. Vela: "Channel two carries a heartbeat." Clue: *Frequency — Channel 2*.
- **Fail:** "The marks blur. Vela says: take your time. The marks are still there."

### Chapter 7 — The road home
- **Place:** The coast road, sunrise. **Scene:** the coast. **Keys:** every key.
- **Plot:** One transmission is left. Tower, time and channel must fit together. Then the last message goes across the bay.
- **Dialogue:** Vela asks which tower, time and channel belong together. Kabir names the diner mug, the sunrise and the second heartbeat. Mira says she is on the coastal road, under the road sign. Kabir can hear her now. Vela asks for the final message at his best speed.
- **Final message (timed, 2:00):** `Mira is at the coast. The signal is clear now. You found me. 06:00, coastal road. I walked here. Stay with me. The bus never came. The cook gave me coffee. Kabir. Thank you.`
- **Route puzzle:** Three routes are offered. Only **East coast · 06:00 · Channel 2** fits. A wrong route is refused with a hint from Vela.
- **Mission — Balloon post.** Carry the signal across the bay on three balloons. Each word has its own timer. A wrong key or a late word pops one balloon. All three popped ends the run. Mission text: `Follow the light to the coast road. I am here.`
- **Reward:** The balloon lands by the lighthouse. The coast road is lit from end to end. Vela: "Signal is clear. You found her." Clue: *Rescue — Home*.
- **Ending:** The case file shows the solved route and a "Welcome home" card. Mira is home.
- **Fail:** "A balloon pops, but the coast is still there. Vela says: one more try."

## 6. Key safety

Each chapter teaches one more group of keys. Practice lines and mission text
use only the keys taught up to that chapter:

| Chapter | Keys allowed |
| --- | --- |
| 1 | `a s d f g h j k l ;` and space |
| 2 | chapter 1 + `q w e r t y u i o p` |
| 3 | all lowercase letters, `;` and space |
| 4 | letters, capitals, `. , ? ! ' : -` and space |
| 5 | chapter 4 + digits |
| 6 | letters, digits, common punctuation and symbols |
| 7 | every printable ASCII key |

`keyProblem(chapter, text)` checks this. `spec/story.test.ts` runs it on every
practice line and mission text.

## 7. Where the pieces live

```
signal/chapters.ts   chapter data, the clue order and keyProblem()
signal/story.ts      dialogue, practice, mission, reward, route puzzle, ending
signal/story.css     dialogue card, rail, map, case file, reward card
signal/games.ts      mission plumbing and the eight game definitions
signal/arcade.ts     the pixel scenes and their stop rules
```

To change a chapter, edit `signal/chapters.ts`. Run `npm test` to confirm the
new text is key-safe and the clue order still holds.
