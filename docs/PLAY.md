# Typo · Play guide

[Setup and accounts](../BETA-JOURNEY.md) · [Music and captions](../MEDIA.md)

![Mira and Dot above the lake on the landing page](Typo-HD.png)

This 1920 × 1080 preview shows the landing layout before the seventh cartridge was added.

## First session

1. Select **How to play** to try the F and J keys. **Start typing** takes you to the station, where you can select a quiet 2D keyboard or a 3D desk.
2. Open **Typing course** for placement and guided practice. Follow the finger cues. Pass each challenge at 95% accuracy to unlock the next lesson.
3. Select **Speed test** for a baseline. Corrected mistakes count toward keypress accuracy. Your final text shows what you fixed. Print a named certificate from the result page.
4. Try **Daily practice** for a 30-day routine. A completed lesson, test or game counts toward your active days. The sample on the landing page stays out of your history.
5. In **Flight log**, choose a key and inspect the transitions after it. In **Insights**, choose a game or activity to compare saved sessions.

## Playing the arcade

Click a cartridge to launch quickly. To customize first, select a title from the preview menu, choose a level and a two-, three- or five-minute round. The target panel gives the equivalent pace, required keys and minimum accuracy. A missed character must be retried. Escape pauses and resumes.

| Game | Task | What to watch |
| --- | --- | --- |
| Static swarm | Clear the creatures word by word | The air meter tracks your accuracy. |
| Night express | Race in 20-second sprints | Win at least half the sprints. |
| Camp relay | Keep the campfire burning | Regular keystrokes replace lost heat. |
| Key keeper | Open drawers with Dot | Weak keys and slow pairs come from your history. |
| Orbit lock | Type coordinates to dock | Finish a coordinate to recover a shield. |
| Sky mail | Deliver the highlighted symbol | Use the opposite Shift key. |
| Comet courier | Send each city name with Space | Three clean deliveries activate the boost. A miss anywhere in a city or its final space costs that package. |

For Comet courier, a corrected spelling can advance the plane while the missed package stays uncredited. Backspace reverses a delivery if you erase its space. Higher levels introduce longer destinations and numbered codes. Use **My runs** to reopen the report for that cartridge.

## Stories and media

- **Story** leads to seven rescue chapters. Choose **Treasure hunt** on the island for a separate journal mystery.
- **Titan Hunt** opens a desktop with eight investigations. Read Inbox and Files, listen to the radio and submit answers in Terminal.
- **Night Owl diner** has three After Hours mysteries. Use WASD and drag to look around. At Booth 9 press Enter. The clickable sign is also available.
- **Type to the beat** follows a song or film. Choose a synced collection, press Play and follow the highlighted words. For a recording of your own, see [Tap to sync](../MEDIA.md#time-lyrics-by-ear).

## Design and performance

The landing illustration is drawn at 768 × 324 with a cached skyline and an animated foreground. A visibility observer stops animation offscreen. The landscape respects reduced motion and has its own pause control. The station renderer loads on demand. Jersey 10 is served locally under the SIL Open Font License. The navigation and typing controls remain HTML elements.

The arcade uses a shared 480 × 108 pixel stage with HTML prompts. Game targets and setup information use the same calculations in signal/arcade/rounds.ts. The delivery counter tracks each position so Backspace cannot duplicate a package. Existing daily reports retain their previous address.
