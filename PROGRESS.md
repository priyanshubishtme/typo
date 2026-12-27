# Typo • Night shift

> This is a historical development log. For current branch instructions, use the [beta setup](BETA-JOURNEY.md) and [release checklist](docs/ARCHITECTURE.md#release-checks).

Isolated redesign from 7f0f323. Work began 19:49 UTC, 21 December. Changes belong only to codex/nightshift and its preview directory. The previous branch and the Desktop checkout belong to other work.

## 0 — design and routes
Three directions compared against the supplied references
- A title illustration with orbiting navigation. Strong silhouette, little opportunity to teach hand position.
- A side-scrolling pixel city. Good for memories and arcade action, weak continuity with the physical desk.
- A first-person radio cabin. Selected because one environment can teach the keyboard, show the recovery of seven systems, and make the CRT an actual playable surface. Warm desk light, charcoal hardware, ivory keys, green phosphor. Printed labels and controls stay readable in HTML. Earth memories use animated low-resolution scenery.

Station → guided course or story → emergency arcade → transmission test → flight log. The chart, sound, graphics, credits and history remain reachable independently. No login.

## Research and implementation sequence
1. [Monkeytype](https://monkeytype.com/about) separates word speed and raw speed. Preserve every attempt when correcting. Audit time buckets and punctuation.
2. [ThreeViewer](https://threepipe.org/docs/classes/ThreeViewer) and [plugin licensing](https://threepipe.org/package/webgi-plugins.html) support a single scene and optional effects. Keep the pinned r177 builds under Apache 2.0. Procedural surfaces, independent hands, layered sky.
3. [TypingClub](https://www.typingclub.com/) uses guidance, repetition and stars. Break each system into shorter focus exercises and a mastery check.
4. [Typing.com](https://support.typing.com/en/articles/9047745) separates duration choices. Keep duration and text selection separate. Plot speed and mistakes.
5. [Typing.com accuracy game](https://www.typing.com/blog/check-fun-new-game-boost-typing-accuracy/) links consequences to missed keys. Give each emergency a different rule, not just a new target string.
6. [Web Speech](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API) voice lifecycle drives dialogue. Combine a physical operator station with personal memories of Earth.
7. [Vite](https://vite.dev/guide/static-deploy.html) relative asset paths allow a separate preview. Check keyboard navigation, sustained input and frame time.

- [x] 00 - select the radio cabin and record research and routes
- [x] 01 - keep correction and word scoring constant time and add a real-clock soak
- [x] 02a - model the walnut cabin CRT receiver and procedural sunset
- [x] 02b - articulate ten fingers over beveled keys and guide opposite Shift
- [x] 03 - teach 21 warm-ups and seven repair challenges with saved mastery
- [x] 04 - chart transmissions and turn finger and pair timing into targeted practice
- [x] 05a - clear typed words from a living creature keyboard
- [x] 05b - chase a rival bus through a scrolling night skyline
- [x] 05c - sustain a pixel campfire through a timed endurance shift
- [x] 05d - let the station cat recover missed keys and slow pairs
- [x] 05e - fly through docking rings and choose adaptive arcade levels
- [x] 06a - animate seven Earth memories on the cabin CRT with a physical cast
- [x] 06b - solve a six-clue radio mystery with transcripts and Earth replies
- [x] 06c - synthesize switch impacts game cues and a voice-aware score
- [x] 07a - remove the unused artwork sheets and retired renderers from the build
- [x] 07b - open a seven-stop 3D tour and rebuild the station hardware
- [x] 07c - fit the arcade HUD above the number row on laptop screens
- [x] 07d - make desk objects clickable with camera-aware ray picking
- [x] 07e - give flat mode a speaking cast and a dedicated radio layout
- [x] 07f - namespace profile saves by deployment and label active pages
- [x] 07g - persist earned clues at victory and update only the active keycaps
- [x] 07h - document the controls and add an isolated frame probe
- [x] 07i - preserve hosted playthrough screenshots and arcade evidence

## Release review · 22 December 2026

[Play Night Shift](https://priyanshubishtme.github.io/typo/nightshift/) · [Screenshots and measured results](docs/nightshift/README.md) · [Repeat the checks](VERIFY.md)

- [x] Source and deploy branches isolated. Application code at f962011. Hosted static files in codex/typo-preview at 66310fa, under nightshift/ only. Original preview directory preserved. The hosted-profile test found no changes to the simulated older profile.
- [x] TypeScript, Vite and ten Vitest tests passed, including 60 WPM, 66 raw WPM and 85.7% corrected accuracy.
- [x] Headless Edge exercised all seven lessons, 21 warm-ups, 63 stars, retries, reloads and the seven 3D repair views. Opposite Shift, Space and 5 were checked explicitly.
- [x] Tested the 15, 60, 180 and 300 second deadlines against a real clock on the hosted application. Separate 2D endurance checks covered 24 five-minute sessions over successive builds. The interrupted round was rerun. All 24 completed records were independently checked for accepted keys, incorrect attempts, accuracy and raw WPM.
- [x] Passed five arcade games at nine levels each in a fresh browser profile. Regression cases include a missed-coordinate failure, race timeout, fuel loss, pause, adaptive difficulty and reload.
- [x] Verified all seven chapters, six clue decisions, wrong answers, retries, replay, immediate saves, ending, chart and Earth mail. Voice start and end callbacks fired with installed Edge voices. Mixer gains and key sounds were tested independently.
- [x] Verified WebGL-disabled fallback, reduced motion, desktop HUD dimensions, narrow pages, keyboard navigation of the cabinet, click targets and saved options. No page exceptions or console errors in the completed hosted checks.
- [x] Compared frames with and without the depth and normals pass. The smaller time saving in the alternative build came with washed-out lighting. Retained original lighting. See [web.dev input guidance](https://web.dev/articles/optimize-inp) and [WCAG motion guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

### Boundaries of verification

The measured browser was Edge on Windows. Other browser engines, subjective narration quality and sustained rates on the player's GPU remain unverified. The first load of the 3D library is about 528 kB gzipped. Vite reports the large chunk and direct eval warnings inside Threepipe's decoder bundle. Finger timing assumes US QWERTY, custom passages use printable ASCII with normalized spaces, and speech depends on local browser support.
- [x] 08a - Track daily practice time, outcomes and qualified US key timings
- [x] 08b - Add time breakdown and navigable practice, WPM, accuracy and coverage charts
- [x] 08c - Build selectable key and finger rankings, four keyboard maps and targeted pair drills
- [x] 08d - Verify Flight log migration and reload timing and keep empty date ranges readable
- [x] 08e - Record live Flight log checks for release d5023cf on preview 194833b
- [x] 09a - Move targets into six playable arcade scenes and add timed rounds with recoverable mistakes
- [x] 09b - Correct Threepipe frame units, smooth independent finger taps and widen the station view
- [x] 09c - Add graded passages, multiline reading, optional live transcript and a pace chart
- [x] 09d - Build a rotatable island, seven treasure puzzles and mission objectives
- [x] 09e - Guide new players, offer 42 course exercises and streamline live score updates
- [x] 09f - Separate HTML arcade targets from scene drawing and verify 54 level goals
- [x] 09g - Record verified Night Shift release a9e44af and hosted timing across four graphics modes
- [x] 10a - Define the Titan Hunt product plan and reference layouts
- [x] 10b - Build a copper test desk with nine modes, quick tests, live rating and keyboard controls
- [x] 10c - Expose all 42 drills and give arcade cartridges playable previews
- [x] 10d - Add Titan Hunt with movable apps, four evidence puzzles and scored command missions
- [x] 10e - Connect Norman and Mira across seven missions, animate Earth and add a working radio and benchmark
- [x] 10f - Record hosted graphics timing and desktop, map and arcade verification
- [x] 11a - Direct story close-ups and animate the cast with dialogue cues, articulated arms and facial expressions
- [x] 11b - Anchor touch typing to the wrists and animate the cabin and key travel
- [x] 11c - Specify the invitation beta and isolate its private workspace
- [x] 11d - Stage a four-line diner reunion and carry Norman through reaction shots
- [x] 11e - Ship the Luma private desktop gate, controlled packaging and separate tester guide
- [x] 12a - Launch Veyra Creator and learner editions with encrypted app downloads and a shell lab
- [x] 12b - Package the standalone Veyra desktop, encrypted offline tools and install icons
- [x] 12c - Record hosted desktop, offline, app catalog and 90-day beta verification
- [x] 13a - Coach the next drill from missed keys and repeated slow transitions
- [x] 13d - Install Veyra and Typo in a per-user Windows WebView2 host with explicit native app launch
- [x] 13e - Document invitations, data handling, project-based study and Windows delivery
- [x] 14 - Add captioned onboarding, twilight styling and private Linux server configuration
- [x] 15a - Boot an isolated Alpine VM with a browser terminal and Python HTTP lab
- [x] 15d - Run a real gRPC client with a loopback Greeter and three transport checks
- [x] 15e - Run a RESP socket lab and pipeline interpreter inside Alpine
- [x] 16a - Control desktop downloads with per-seat server checks and a UTC calendar
- [x] 16b - Require authenticated package requests on managed Veyra servers
- [x] 16e - Support private deep links for desktop apps
- [x] 17a - Add programming typing modes and retain timed test choices
- [x] 17b - Separate short samples from ranked typing records
- [x] 17c - Add a missing page route with clear return links
- [x] 17d - Make the arcade screen switchable and remember the round length
- [x] 17e - Document the managed desktop and add local restart shortcuts
- [x] 18a - Boot a resource-limited Linux VM with selectable private disks and program import
- [x] 18b - Explain VM resources, installation and recovery across days
- [x] 19a - Parse timed lyrics and captions and add optional local speech recognition
- [x] 19b - Type to a song playlist or video and rehearse lines in sync
- [x] 19c - Play HLS streams on demand from the arcade and media console
- [x] 19d - Publish player instructions, project syllabus and server data flows
- [x] 20a - Curate 100 English songs, 11 Hindi songs and 20 videos with original drills
- [x] 20b - Connect searchable music and video shelves to the retro screen
- [x] 20c - Include five attributed Kevin MacLeod recordings for the turntable
- [x] 20d - Play the records shelf and pair a private local file with any listing
- [x] 21a - Add attributed English recordings with aligned words
- [x] 21b - Add three licensed international recordings and cue sheets
- [x] 21c - Complete the multilingual set with four more licensed recordings
- [x] 21d - Separate hosted audio from videos and measure timed typing independently
- [x] 21e - Remove YouTube and put songs, videos and private imports in one library
- [x] 21f - Host the complete Blender film and its English subtitles with source credits
- [x] 21g - Finish responsive media player and verify playback flows
- [x] Publish the local media library, licensed film, and responsive player to isolated beta preview
- [x] 21i - Add a dedicated upload control to My files
- [x] 21i - Add a dedicated upload control to My files
- [x] 22a - Chart key transition accuracy and per-mode progress
- [x] 22b - Mount games and practice inside the 3D monitor with working desk controls
- [x] 22c - Build a playable WebGL tape deck and television with caption narration
- [x] 22d - Widen the 3D television and add a cinema view with physical transport keys
- [x] 22e - Enlarge the station CRT and separate rescue, treasure and Titan routes
- [x] 22f - Add 100 skill tests and personal star certificates for print or PDF
- [x] 22h - Keep the number row and two caption lines clear on shorter screens
- [x] 22i - Provide installable Linux tools and an optional private Windows VM template
- [x] 22j - Document screen controls, scoring, local history and server requirements
- [x] 23a - Separate the landing tour, station and mission hub and surface rescue actions
- [x] 23b - Add browser sign-up with separate encrypted profiles and guest saves
- [x] 23c - Separate guided lessons and free exercises and paginate the fixed test library
- [x] 23d - Split activity reports and show both keypress and corrected text accuracy
- [x] 23e - Add three original scored pixel films with synchronized practice prompts
- [x] 23f - Support tape scrubbing, expandable playback and separate media reports
- [x] 23g - Wire station wheel tuning, music level and physical receiver controls
- [x] 23h - Animate the mail plane and camper, align orbital gates and smooth hand travel
- [x] 23i - Validate stored records and verify profile isolation and saved certificates
- [x] 23j - Document local accounts, navigation, controls and scoring after production checks
- [x] 24a - Give Typo a rooftop explorer, 30 playable daily drills and a nine-step interactive guide
- [x] 24b - Open Story on the island, expand seven chapters and require evidence for eight Titan cases
- [x] 24c - Put captions under both players, enable manual 3D steering and add two licensed Blender films
- [x] 24d - Chart activity history, explain key transitions and extend Flight log to daily and seven-year views
- [x] 24e - Teach finger transitions, preview practice passages and print branded certificates with both accuracies
- [x] 24f - Add 3D display zoom, draggable desk props and full-length races with moving checkpoints
- [x] 24g - Separate daily drills from courses in reports and support keyboard navigation across the rooftop
- [x] 25a - Animate the night line and add a playable scoring demo with weekly activity
- [x] 25b - Add five Hindi and English recordings plus two locally played films with attributed timing drills
- [x] 25c - Remember selected imports and edited captions in IndexedDB and verify deletion
- [x] Separate welcome and account routes and simplify the room menu
- [x] Unify contrast focus and panel tokens with section accents
- [x] Add interactive diner pendants counter seating and ambient light motes to the station
- [x] Add graded reading passages and separate repaired positions from first-pass errors
- [x] Extend practice to 100 exercises and add saved case notebooks and cinema to Titan
- [x] Preserve arcade proportions and reward clean key streaks across six games
- [x] Add eight attributed recordings with timed practice and show metrics only after input
- [x] Add five Hindi folk recordings and a licensed pop video and follow global graphics settings
- [x] Offer guest progress transfer and document the beta storage and media workflow
- [x] Open a walkable Night Owl diner and three playable After Hours mysteries
- [x] Serve optional encrypted cloud profiles with server-owned sessions and revision checks
- [x] Model diner fixtures seating and a jukebox beside the walkable aisle
- [x] Add 28 attributed sung vocal lessons with 479 aligned phrases for noncommercial use
- [x] Add 34 artist recordings with licensed karaoke timings and per-track attribution
- [x] Enable the optional synced songbook and add five more licensed vocal tracks
- [x] Filter synced English vocals and protect account data from public asset paths
- [x] Let listeners mark real lyric starts by ear with replay and undo
- [x] Sync eight sung recordings by ear and share Hindi timing with the music video
- [x] Give Typo a lightweight animated landing page and direct routes into practice and story
- [x] Add Comet courier, goals, game and After Hours reports, lyric corrections and Full HD play guide.

- [x] Move the practice calendar to Flight log and give the station an interactive warm-up.
- [x] Add a narrow-screen media library, typed cue input, lesson stepping and small-window game controls.
- [x] Connect Night Owl to Night Line, three rail puzzles with a separate record of best turns.
