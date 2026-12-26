# Typo · Play guide

[Setup and accounts](../BETA-JOURNEY.md) · [Music and captions](../MEDIA.md)

![Mira and Dot above the lake on the landing page](Typo-HD.png)

The 1920 × 1080 preview shows the beta landing page. Try **Catch the last train** below the mode selector. The train moves with correct characters, and Replay clears the sample without adding a session.

## First session

1. Select **How to play** to try the F and J keys. **Explore station** opens the desk. Click individual keys in the 3D room to type **flash**. The 2D station offers Night Line and Night Sky instead. At 760 pixels wide or less the station uses 2D.
2. Open **Typing course** for placement and guided practice. Choose a lesson, then watch the highlighted keys or use **Next key** to step through each reach. Tap the first key or choose **Guided practice**. The Practice library lets you repeat a drill. Pass each challenge at 95% accuracy to unlock the next lesson.
3. Select **Speed test** for a baseline. Corrected mistakes count toward keypress accuracy. Your final text shows what you fixed. Print a named certificate from the result page.
4. Open **Flight log** and choose **30-day challenge** for a personal drill and calendar. A completed lesson, test or game counts toward your active days. The sample on the landing page stays out of your history.
5. In **Flight log**, choose a key and inspect the transitions after it. In **Insights**, choose a game or activity to compare saved sessions.

## Phone, tablet and keyboard controls

- Use **Guide** at the station to practise F, J and Space by touch. The highlighted key marks the next character. Once you have visited a topic you can return to it from the topic list.
- During a round, choose **Tap for phone keyboard** to use the phone’s keyboard. Tap outside that field to bring the Typo keys back. Shift changes one key, ⇪ toggles capital letters and ⌫ corrects the last character. With an OTG or Bluetooth keyboard, start typing directly in the round. Use a US QWERTY layout for matching symbols.
- On short touch screens, rotate to landscape for a side-by-side prompt and keyboard. In Media, tap the field below the current caption. **Library** opens the song and film picker.
- In Titan Hunt, **Maximise** uses the browser viewport and **Restore** brings the navigation back. At 980 pixels wide or less, switch between open apps using the taskbar.
- In Settings, choose a mixer preset or use the station slider. Tuning while music is off keeps it off. Use **Play music** to start playback.

## Choose a routine

| Where | What unlocks |
| --- | --- |
| Course → 100-day course | One new exercise on the next local date after a 95% pass. A replay never advances another day. |
| Course → All 100 exercises | Pick a drill freely, including between study days. |
| Course → Guided practice | Thirty stages in order, from single keys to paragraphs. |
| Systems | Inspect any system. Solve the current puzzle and type its command before the next puzzle opens. Lessons supply the system power. |
| Flight log → 30-day challenge | Records active days across activities independently of the course. |

**Night missions** links to Drone lab, Night Line, Night Sky and Night Owl. Choose **How to play** inside the diner for the receipt mystery. **Walk inside** in the desktop 3D station lets you explore with WASD and drag to look around. Use **Fly through window** for flight or **Use desk** to return.

## Playing the arcade

Click a cartridge or focus a game and use the arrow keys to move through the list. Small screens show all nine cartridges in a grid. Each game starts at level one. Clear its goal to unlock the next level. You can replay any earned level. Choose a level and a two-, three- or five-minute round. Press **Play** to launch. Use **Exit** to get back to the cartridge selector. The target panel gives the equivalent pace, required keys and minimum accuracy. A missed character must be retried. Escape pauses and resumes.

| Game | Task | What to watch |
| --- | --- | --- |
| Static swarm | Clear the creatures word by word | The air meter tracks your accuracy. |
| Night express | Race in 20-second sprints | Win at least half the sprints. |
| Camp relay | Keep the campfire burning | Regular keystrokes replace lost heat. |
| Key keeper | Open drawers with Dot | Weak keys and slow pairs come from your history. |
| Orbit lock | Type coordinates to dock | Finish a coordinate to recover a shield. |
| Sky mail | Deliver the highlighted symbol | Use the opposite Shift key. |
| Comet courier | Send each city name with Space | Three clean deliveries activate the boost. A miss anywhere in a city or its final space costs that package. |
| Reef pilot | Type repeated letters to steer the sub | Six lights mark the way to the last beacon. |
| Moon garden | Type words with shared endings | Fill all twelve beds and keep your accuracy above the target. |

For Comet courier, a corrected spelling can advance the plane while the missed package stays uncredited. Backspace reverses a delivery if you erase its space. Higher levels introduce longer destinations and numbered codes. Use **My runs** to reopen the report for that cartridge.

## Stories and media

- **Stories** opens Rescue Route. Act I follows Mira through seven island missions. Read the conversation, solve each clue and transmit the highlighted message. Completing a lesson gives a five-point accuracy allowance for its matching mission.
- **Act II · Undertow** is available from the landing page or the expandable row above the map. Complete the seven island chapters first. Returning readers with saved Undertow progress keep their place. Read the voices in the transcript, choose the answer that fits the clue and type the dispatch at 95% accuracy. Each success opens the next chapter, through chapter 14. Read the prior dispatch in the transcript if you return later.
- **Titan Hunt** opens a desktop with 64 cases across eight investigations. Read Inbox and Files, listen to the radio and submit answers in Terminal.
- **Night Owl diner** has six After Hours mysteries. Use WASD and drag to look around. At Booth 9 press Enter. You can also click a sign or open **Destinations**. On a touch screen hold the direction arrows to walk or turn.
- **Night Line** is a separate three-chapter puzzle. Select Rafi or Noor’s name in the diner to hear their side of the story. Click the laptop on the counter, or open Night Line from the 2D station. Turn each track clockwise until the illuminated line connects both arrows, then select **Send train**. A failed dispatch gives a clue. Completed routes unlock the next chapter. Insights keeps your fewest turns for each trip.
- **Type to the beat** follows a song or film. Choose a synced collection, press Play and follow the highlighted words. For a recording of your own, see [Tap to sync](../MEDIA.md#time-lyrics-by-ear).

## Design and performance

The landing illustration is drawn at 768 × 324 with a cached skyline and an animated foreground. A visibility observer stops animation offscreen. The landscape respects reduced motion and has its own pause control. The station renderer loads on demand. Jersey 10 is served locally under the SIL Open Font License. The navigation and typing controls remain HTML elements.

The arcade uses a shared 480 × 108 pixel stage with HTML prompts. Game targets and setup information use the same calculations in signal/arcade/rounds.ts. The delivery counter tracks each position so Backspace cannot duplicate a package. Existing daily reports retain their previous address.

**Night Sky** opens from the station or the Night Line laptop. Dispatch a train to power its beacon. Play the signal and tap the numbered stars in the same order. Replay after a miss. Light all three to guide the morning crew across the river. Insights shows the count under Night Line.

### Pace and playlists

In Typing test, tick **Race a ghost** before starting. The comparison uses your best WPM for the selected test settings, or 25 WPM for a first run. It compares average speeds rather than replaying keystrokes. The course links straight to exercises for the selected lesson.

In Media, search by artist, title or genre in any word order. Each shelf remembers its search while the player stays open. Choose **Clear filters** to recover from an empty search.

In the 3D station, select the passing satellite or use **Night Sky**. The three lights on the monitor show relay status. Grey means no power, amber means ready and mint means complete.

### Outside the studio

Select Explore space at the station to leave the desk. Drag to rotate Earth and use the wheel or +/- to zoom. Select a planet, then scan it. Eight saved scans complete the survey. The map compresses distances and sizes. The display falls back to a flat card without WebGL.

The arrow next to Typo returns to the previous in-app entry. The logo opens the station. The chart icon and the menu both open Insights. Credits is in the menu. Use the radio on the desk or Settings. Drag the books and cup without leaving the room. During a story use left and right arrows to review dialogue or advance, and open Transcript to review clues.

### Arcade and media additions

Reef pilot trains doubled letters and Moon garden trains word endings. Select a cartridge, then choose a level and a round length. Arrow keys move through the cartridges. The indicator reports your position in the list.

Choose Songs → Studio originals for Blue Meridian, Apricot Line and Paper Moons. Two matching animated shorts appear under Videos. These original instrumentals have timed practice text, not vocal lyrics. Use the ±15s buttons or left and right in the typing area. Escape exits cinema first, then pauses. For your own recordings, choose Import files. Transcribe handles English clips. For existing lyrics, paste one line per row and use Tap to sync to timestamp each line as you hear it.

### Titan Records

Open Titan Hunt → Records. Filter the packet table by relay, caller and feed. File the packet ID that matches each dispatch. A wrong ID gives a hint. The evidence checks save independently from the 64 cases. The packet table is fictional and contains no account data.

### Beyond the studio
In the desktop 3D studio, click the window or choose **Fly through window**. Drag to look, use WASD to fly and Q/E to descend or rise. Face Relay and move within two metres for the district downlink. Station turns the camera back towards the studio. Esc docks. In 2D, use the station shortcuts for Night Line, Night Sky or Drone lab instead.

**Night district** is also open directly from the studio. Walk with WASD or the touch arrows. Turn by dragging or pressing left/right. Approach each sign, read the short code between the dots, connect the power, then enter. All three connections light the street. Saved connections survive a return trip. Night Owl leads to Booth 9, Night Line to track switches and Night Sky to beacon alignment.

**After Hours** now has six episodes. Continue from the Rescue route header or Booth 9. After the ferry mystery, compare train departures, find a safe hatch and calculate a braking point. Each chapter needs an answer and a typed dispatch. Rescue progress is independent.

**Titan Hunt → Records** has six evidence requests. The second set uses packet times and caller identities to investigate a false brake order. The first three records stay solved on existing profiles.

**Course → Learn A S D F** teaches eight self-paced patterns. Physical keys and the on-screen keyboard both work. Progress is saved after each pattern. A wrong key waits for a correction. Open lesson 1 after the final pattern to start graded lessons.

**Media → Import files** opens local audio or video. For clips up to ten minutes and 180 MiB, select English, Hindi or Detect speech and press Transcribe. The browser downloads Whisper model files on demand. Audio is processed locally. Check timings and spelling in the editor before applying. Closing the editor discards the draft. Recognition may miss speech or singing. You can also import LRC, SRT or VTT captions.

Arcade cabinets track the longest uninterrupted clean run for each game after finishing a round. The live counter shows the next multiple of ten.

During flight, choose Earth, Mars, Saturn, Neptune, Mercury, Venus, Jupiter or Uranus, then **Approach**. When close enough, choose **Probe**. Drag a science instrument onto the slot or select it by touch or keyboard. Each correct deployment records a mission in the After Hours summary in Insights. These are compressed training distances. Dragging or steering cancels automatic approach.

The rescue finale leads into the mystery at Booth 9. Check **Transcript** in After Hours for the preceding dispatch. Restoring the orbital relay changes Norman’s final briefing.

For browser checks set TYPO_URL to the running beta root and run node spec/exterior.mjs, node spec/diner.mjs and node spec/local-media.mjs. The media check substitutes a timed Hindi worker response so it can run offline. It verifies decoding, draft review, playback and persistence, not model quality.

### Guided practice and arcade focus

Use **Course → Guided practice** for 30 fixed stages across six groups. Complete one stage to open the next. Work through keys, word building, pairs, words and connected text. Each stage records a normal session and personal best accuracy. Mistakes wait for correction and remain in the score. **Insights** counts completed stages separately from the seven course systems.

In the arcade, **Focus** enlarges the game and **Desk** returns to the normal view. A clean run of 10, 25 or 50 consecutive correct keys lights one, two or three stars. A miss resets the chain. Finish the round to keep your best streak.

### Fujiyasu and the sky kite

From the desktop 3D station, choose **Fly through window**. Select each planet, approach, match a probe and type the requested report. Each transmission lights part of the kite. On the street, choose **Cloud walk** to ride up to the relay. Walk to Weather, Dispatch and Fujiyasu and type the reversed signs. The three connections unlock **Relay finale**. The dispatch needs 90% accuracy. With reports from Earth, Mars, Saturn and Neptune, the courier brings a different message to Booth 9. Return to the street with **Street ↓**.

Speech transcription now raises quiet audio before recognition and checks for silent tracks. English uses word timing, while Hindi and automatic detection use segment timing. Check the draft before applying it.

### Quick Play
On the landing page, choose **Try typing**. The passage menu offers four warm-ups and 15 paragraphs from the test library, grouped by difficulty. Choose Glow, Pop or Off to change keystroke feedback without restarting. Reduced motion suppresses the bounce. Replay clears the current run and Next cycles through the passages. Corrections move the train forward but earlier mistakes still count against accuracy. Quick Play does not write to your session history.

## From the studio

Choose **Continue as guest** to practise on this device. To create a profile, choose **Sign in → Sign up**. Choose **Learn keys** for home-row practice or **Typing test** for a timed run.

- **Systems** opens seven short puzzles. Read the scenario, choose an answer and type the instruction. Insights counts solved puzzles separately from lessons. Only a passing lesson powers its system.
- **3D → Fly through window → Fly plane** starts a three-ring rescue flight. Hold W or the on-screen forward arrow to fly. Drag to steer or use the arrow keys to turn and pitch. Use **Face ring** to realign or **Fly to ring** to steer automatically through the remaining gates. The counter and direction hints track your approach. Manual steering cancels assist. Each ring points the plane at the next one. Insights remembers your best ring count. A new flight starts at ring one.
- **Night district** lets you walk with WASD, click a sign or choose a destination from **Walk to**. Enter the displayed code to power the sign, then choose **Enter**. Connect all three signs to unlock **Call the last bus**. Deliver the dispatch at 90% accuracy to meet the passengers at Booth 9.
- **Cloud walk** has three reversed codes. Decode them to open the relay finale. Transmit reports from Earth, Mars, Saturn and Neptune for the sky courier ending. The complete survey covers eight planets.
- **Night Owl** opens the diner. Choose **Start After hours** or **Continue After hours** for the next mystery. Use **Destinations** to visit the laptop and other stops without walking.

## Daily challenge and media controls

Flight log shows your current challenge day and the dates of completed days. Finishing a scored session counts once per local calendar day. Attempts that you leave early do not count. Replay a completed day at any time. Future days stay locked even when opened directly. Today’s practice cycles through all 100 exercises in a shuffled order, with the same exercise available all day.

In Course, use **Hear instructions** to pause the demo and hear the current finger movement. The narrator needs sound enabled. **Next key** advances one step. The ␣ symbol means one tap of the space bar. Guided practice waits for a correct key before moving on.

In Media, focus the highlighted line and start typing. **Play** starts at the first timed cue. **Play from beginning** includes the video introduction. **Wait for me** holds playback until you finish the line. Use **Exit expanded TV** or Escape to leave cinema view. Files without timed text have one dictation field. Enter saves a line.

### Review a practice day

Select a completed day in Flight log and open **View day history** for individual reports. Dates and counts remain available after older reports leave the 100-session history. **Train a finger** starts a targeted reach drill. The finger labels assume standard US QWERTY placement. Even spacing compares the average delay into Space with the delay from Space to the next letter, using correct transitions up to two seconds apart.

The rescue inbox shows the current mission before you receive any messages. Completing a typing test with ten correct characters unlocks one dispatch for the current chapter. Repeat tests in that chapter keep the original dispatch and its date.

### The 3D desk

In the station, click the screen for Titan Hunt. The amber button freezes or resumes the preview. During typing and arcade sessions it pauses and resumes play. The dark button toggles sound. The same housing appears around the media TV with playback controls in the lower rail.

The shared model lives in `signal/display.ts`. The station and media renderers supply the geometry and textures for their respective scenes. Run `node spec/display.mjs` with `TYPO_URL` set to the preview URL to check the physical controls.

## Drone lab

In 2D select **Drone lab** on the station desk. In 3D go to **Night district → Drone lab** and walk up to a sign or pick a stop in **Walk to**. Deliver the three street parcels in order. Use **Cloud walk** to reach the three rooftop missions. The same six deliveries count in both views. Choose **Exit lab** to resume the power grid story.

1. Predict the result of a move. A wrong choice reveals a hint.
2. Read the five-by-five grid from the diamond to the star. North is up. Crosses block movement.
3. Enter one command per line, for example `east(2)` followed by `north(1)`. The buttons insert editable commands. Each move takes one to four steps and every tile on the path must be clear.
4. Choose **Run route** or press Ctrl or Command with Enter. If blocked, edit the indicated line. A valid delivery saves your shortest route length. Reopen a delivery from **Flight log → Insights**.

## Your saved practice

Sign in and select **Account → 30-day challenge** to open the same calendar as Flight log. A completed session marks a practice date. Finishing more sessions that day does not unlock tomorrow. Missed dates do not erase your work.

Use **Credits** in the menu or footer for a list of artists, source links and rights by collection. The player shows timing and adaptation notes for the selected item.
