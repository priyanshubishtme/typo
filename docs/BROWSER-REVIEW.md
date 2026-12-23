# Typo beta · Browser review

Use the beta build for this checklist. The [play guide](PLAY.md) covers the controls and the [media guide](../MEDIA.md) explains available tracks, credits and local storage. The numbers below match the original browser pins.

## First visit

| Pin | Where to look | What to try |
| --- | --- | --- |
| 1 | Catch the last train | Tap the message, type, correct a miss and replay. The train follows correct letters. The sample stays out of your record. |
| 2 | Landing page | The public page omits the seven-day activity chart. |
| 3 | Dashboard → Today’s practice | Open the 30-day calendar, choose a day and start its drill. |
| 4 | Footer | Use the grouped practice, account and information links or return to the top. |
| 5 | More to discover | Choose the desk, treasure hunt, Night Owl or Titan Hunt. |
| 6 | Public navigation | Find Dashboard and account access directly. The full app drawer appears only inside the app. |
| 7 | Station header | Check the planet logo, current section and menu. Narrow views move additional routes into the menu. |
| 25 | Story header | Compare the planet wordmark with the landing page. |

## Dashboard and station

| Pin | Where to look | What to try |
| --- | --- | --- |
| 8 | Flight log → Time spent | Resize to a tablet or phone. The summary centers the total and chart above the breakdown. |
| 9 | 30-day challenge | Find personal practice beside the calendar. Complete a scored session to record an active day. |
| 10 | Flight log shortcuts | Jump to slow pairs, finger speeds or history. Pick a key and compare Before and After. Open a finished session for its full report. Finger speed uses clean transitions and needs three samples. |
| 11 | 2D station | Tap F, L, A, S, H in the warm-up. Space sits below the home row. |
| 12 | Guide | Select a topic or use Next. Try the F and J drill. Open a game from the seven descriptions. |
| 18 | 3D keyboard | Click individual keycaps to type the gold letter. Try the same on the lesson demonstration. |
| 28 | Station room | Drag the view, use the wheel to zoom and reset the camera. Use Night Owl to leave the desk. The station is a seated view. The diner has walking controls. |
| 31 | Radio | Use presets and volume at the desk. In Settings use the selector, wheel or plus and minus. These are synthesized stations. |
| 32 | Desk objects | Click the monitor for Titan Hunt. Use the room signs, radio and keyboard. Hold and drag the mug or books to lift them. Release to return them. |

## Songs, games and lessons

| Pin | Where to look | What to try |
| --- | --- | --- |
| 13 | Media → Play | Watch the active cue, count and next line. Leave Wait for me on to finish at your own pace. |
| 14 | Library | Search or choose All, Synced or a collection. |
| 15 | Typing area | Tap the input to type. Check the cue against the changing speed, accuracy, errors and line count. |
| 16 | Library below 840 px | Switch between songs, videos, local files and favorites in the popup. Choosing a track returns to the player. |
| 17 | Short or mobile game | Use Exit without opening the main menu. |
| 19 | Arcade toolbar | Try the compact controls for pause, sound, hands and restart. |
| 20 | Arcade display | Compare the larger game area and on-screen prompts across all cartridges. |
| 21 | Cartridge selector | Select a cartridge, choose the level and time, then press Play. Selecting a cartridge alone keeps the settings open. |
| 22 | Typing test → Text preview | Choose a fixed text for a repeatable passage or drill. |
| 24 | Course | Start with the lesson list. Use Practice library and Check my level beneath the selected lesson. |
| 27 | Typing test | Use the high-contrast display and the WPM and accuracy control. Correct an error and compare both scores on the certificate. |
| 29 | Guided practice | Follow the finger cues. Start by tapping the first key. Use Exit to return to the course. |
| 30 | Lesson demonstration | Pause and step with Next key, or select a playback speed. The demo explains the reach. Guided practice waits for the correct key. |

## Story routes

| Pin | Where to look | What to try |
| --- | --- | --- |
| 23 | Stories → Island map | Choose Rescue or Treasure. The brief appears above the map on small screens. Side links open Night Owl, Night Line and Titan Hunt. |
| 26 | Night Line | Play The empty train, The river underneath and Two cups at dawn. Each chapter unlocks after a connected dispatch. The seven rescue chapters remain a separate campaign. |
| 33 | Night Owl | Walk to the counter or click the laptop. Select Rafi and Noor’s signs for dialogue. Rotate switches and send the train across town. Revisit the diner after a chapter and find the best turn counts in Insights. The city journey takes place on the dispatch board. |

## Verification limits

The [browser regression script](../spec/annotations.mjs) checks selected flows in an isolated Chromium profile. See [verification instructions](../VERIFY.md). Use real phones to evaluate keyboard overlays, touch comfort and speaker output. The standard and songbook builds have different media catalogs. A working cue on one track does not verify every lyric or timestamp.

## Follow-up audit

The original checklist was a set of review instructions. These are the checks run against the updated beta in isolated Edge profiles.

| Area | Evidence | Coverage |
| --- | --- | --- |
| Landing and guide | `landing.mjs` and `guide.mjs` | Six landing widths from 320 to 1920 pixels, sample input, Dashboard calendar, onboarding, 21 exercises and a 750-character wrapping check |
| Station, reports and diner | `review-navigation.mjs` and `diner.mjs` | Footer, matching logo, time chart alignment at 390 and 778 pixels, key pair direction, mouse clicks on 3D keys, radio frequency, fixed text link, Rafi, laptop, walking and three After Hours cases |
| Games and scoring | `annotations.mjs` and `arcade.mjs` | All seven games selected, launched, paused and exited in both graphics modes. Seven timed rounds completed in 2D with a simulated clock. Resolved three rail puzzles and reopened a typing result with corrected accuracy. |
| Audio and captions | `audio.mjs`, `local-media.mjs` and `timing.mjs` | Narration events, mixer, key sounds, mute, imported audio, edits, reload, removal and manual line timing |
| Library | `library.mjs`, `songbook.mjs` and `folk.mjs` | Standard playback of 34 audio choices and six videos. Checked cue bounds and first-key scoring for the 67 optional songs and eight hand-timed recordings plus the matching video. |
| Playlist | `playlist.mjs` | Four curated lists, forward and back, score after changing tracks and favorite order after reload at 390 pixels |

The optional build has 85 synchronized vocal tracks across languages, including 72 English and six Hindi or regional folk recordings. No recordings were added in this update. Source timing and hand transcription still require listening review. Phone checks used browser viewports. The tests do not establish real-device frame rates or speaker quality. Night Line uses a dispatch puzzle for travel. The free-walking area is the diner.
