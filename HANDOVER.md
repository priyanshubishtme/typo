# Night shift

> This is a historical development log. For current branch instructions, use the [beta setup](BETA-JOURNEY.md) and [release checklist](docs/ARCHITECTURE.md#release-checks).

Work in the independent Documents checkout. Never change main, the other model’s worktree or the original preview root. Branch codex/nightshift. Keep a phase log and update this file every commit. npm ci, npm test, npm run build. Use ports 5297 and 4297 in this checkout.

00 - select the radio cabin and record research and routes. Next — timing audit and independent browser soak
01 - keep correction and word scoring constant time and add a real-clock soak. Next — redesign the world. Nine tests passed. Baseline .tmp/engine.png. Endurance began 19:53 UTC against 4297 in isolated Edge and follows new builds on reload
02a - model the walnut cabin CRT receiver and procedural sunset. Next — rebuild key geometry and articulated finger guides. Verified desk via .tmp/home2.png. The scope and astronaut are dynamic textures
02b - articulate ten fingers over beveled keys and guide opposite Shift. Next — Build the system syllabus and individual guided drills. Edge checks in spec/reach.mjs cover both Shift keys, Space and 5.
03 - teach 21 warm-ups and seven repair challenges with saved mastery. Next — Course script passes wrong-answer gating, all 63 stars and reload. Next add test telemetry and transitions.
04 - chart transmissions and turn finger and pair timing into targeted practice. Next — Ten engine tests and spec/uplink.mjs pass. Build and verify distinct arcade mechanics next.
05a - clear typed words from a living creature keyboard. Next — Edge retested transmission, restart and first emergency. Add the bus race.
05b - chase a rival bus through a scrolling night skyline. Next — Two games and uplink exercised in Edge. Build and test the camp relay and fuel curve next.
05c - sustain a pixel campfire through a timed endurance shift. Next — Edge verified capped fuel, pause, timeout and a full steady shift. Build the key keeper next.
05d - let the station cat recover missed keys and slow pairs. Next — Four games checked in Edge. Next add orbital guidance and review the cabinet selector.
05e - fly through docking rings and choose adaptive arcade levels. Next — Five stages, keyboard selection, difficulty, timeout and review tested. Next unify story scenes with the new cabin.
06a - animate seven Earth memories on the cabin CRT with a physical cast. Next — All seven 3D story shots rendered in Edge. Rework dialogue, puzzles, persistence and speaker cues.
06b - solve a six-clue radio mystery with transcripts and Earth replies. Next — Full Edge flow passed through ending and mobile. Verify unobscured 3D lesson demo and finish the audio pass.
06c - synthesize switch impacts game cues and a voice-aware score. Next — Edge reports local speech start and end, mixer zeroing and distinct key sounds. Profile production frames next.
07a - remove the unused artwork sheets and retired renderers from the build. Next — Edge 24-key sample p95 handler 1.8 ms and next frame 35.1 ms. Test sustained 3D operation and resize.
07b - open a seven-stop 3D tour and rebuild the station hardware. Next — All seven tour stops checked at 1280x720. Corrected dish and clear view of gyro. Review arcade frame and responsiveness.
07c - fit the arcade HUD above the number row on laptop screens. Next — Edge verified six viewport sizes including 1280x720 and a clean guided demo. Finish interaction and accessibility review.
07d - make desk objects clickable with camera-aware ray picking. Next — Verified five object routes after camera transitions. Next verify loss of WebGL and keyboard-only use.
07e - give flat mode a speaking cast and a dedicated radio layout. Next — Edge with WebGL disabled passed story, transcript, saved line and reach checks. League and sustained input regressions running.
07f - namespace profile saves by deployment and label active pages. Next — Ten unit tests, no-WebGL flow and pair drill retested. Publish only to nightshift within the preview branch and check storage isolation.
07g - persist earned clues at victory and update only the active keycaps. Next — Regression reproduced the lost victory, then passed across retry, reload and replay. Retest release on the preview path.
07h - document the controls and add an isolated frame probe. Next — All hosted regression scripts passed. Complete the second full 3D playthrough and remaining real-clock sessions before recording release counts.
07i - preserve hosted playthrough screenshots and arcade evidence. Next — The 45-level run and four 3D test durations passed. Confirm remaining five-minute coverage and record any issues.

## Current release

The public preview is https://priyanshubishtme.github.io/typo/nightshift/ . Application code at f962011 matches the deployed build. Later commits add only tests, evidence and documentation. The preview branch is codex/typo-preview at 66310fa. Leave its existing root and other branches intact. Build and serve commands, isolated save behavior and verification steps are in README.md and VERIFY.md. Evidence is in docs/nightshift/.

No known failing release checks remain. If development continues, use this checkout on codex/nightshift. For additional coverage test real hardware on a slower GPU and check Firefox and Safari voice selection. Read PROGRESS.md for the limits of the measurements. The timed checks were split across a session interruption.
08a - Track daily practice time, outcomes and qualified US key timings. Next — Render the Flight log charts and interactive keyboard. Earlier results have no outcome or dated coverage. Typecheck, 13 unit cases and Edge uplink passed.
08b - Add time breakdown and navigable practice, WPM, accuracy and coverage charts. Next — Expand keyboard analysis and history. Edge flight and uplink pass locally including mobile width and chart interactions.
08c - Build selectable key and finger rankings, four keyboard maps and targeted pair drills. Next — Check full browser regression and legacy save migration before publishing to the isolated preview. Edge key drill and dashboard checks passed.
08d - Verify Flight log migration and reload timing and keep empty date ranges readable. Next — Publish only nightshift and check hosted Flight log, uplink and profile isolation. Local production Edge passed these chart and migration tests. Full browser suite and all 13 unit tests passed.
08e - Record live Flight log checks for release d5023cf on preview 194833b. Next — No deployment pending. Hosted Edge passed flight, uplink and profile isolation with no console errors. Keep the daily log separate from rolling history. Use spec/flight.mjs for future changes.
09a - Move targets into six playable arcade scenes and add timed rounds with recoverable mistakes. Next — Rework hands and camera, reading sessions, training and story. Edge completed all six games on a virtual clock across 120, 180 and 300 seconds. Update earlier short round fixtures.
09b - Correct Threepipe frame units, smooth independent finger taps and widen the station view. Next — Implement multiline tests and results. Reach, home props, keyboard navigation and camp recovery passed on Edge.
09c - Add graded passages, multiline reading, optional live transcript and a pace chart. Next — Expand training and story. Edge verified uplink and Flight log. Input probe processed 24 keys with a median synchronous handler of 0.6 ms on this device.
09d - Build a rotatable island, seven treasure puzzles and mission objectives. Next — Add guided onboarding and course progression. Edge verified 3D rotation, switching to the drawn chart, every cache and story replay.
09e - Guide new players, offer 42 course exercises and streamline live score updates. Next — Finish production browser and network checks. All 42 exercises passed across the original course and expanded practice checks. The map and log suspend the background station.
09f - Separate HTML arcade targets from scene drawing and verify 54 level goals. Next — Publish the isolated preview and run delivery, expedition, onboarding and gameplay checks on the hosted bundle. Local production completed 54 virtual clock runs including game identity assertions.
09g - Record verified Night Shift release a9e44af and hosted timing across four graphics modes. Next — Preview a468fb5 is live. Compare High frame scheduling on physical GPUs before further tuning. Use VERIFY.md for updated suites. No main branch changes.
10a - Define the Titan Hunt product plan and reference layouts. Next — Build the test desk and exercise library first.
10b - Build a copper test desk with nine modes, quick tests, live rating and keyboard controls. Next — Add the direct course grid and case desktop. Uplink and TypeScript passed.
10c - Expose all 42 drills and give arcade cartridges playable previews. Next — Connect the Titan console to the station and story.
10d - Add Titan Hunt with movable apps, four evidence puzzles and scored command missions. Next — Desktop cases passed on both viewport sizes. Rework flight narrative and radio next.
10e - Connect Norman and Mira across seven missions, animate Earth and add a working radio and benchmark. Next — Check the independent Pages release. The production browser passed four rendering modes, the desktop and the revised rescue.
10f - Record hosted graphics timing and desktop, map and arcade verification. Next — Preview a62d138 contains c9fcb09. Retain branch isolation and use VERIFY.md for future hardware comparisons.
11a - Direct story close-ups and animate the cast with dialogue cues, articulated arms and facial expressions. Next — Check production framing, timing and frozen poses after the hand and cabin changes. TypeScript and 16 unit tests passed.
11b - Anchor touch typing to the wrists and animate the cabin and key travel. Next — Continue on beta only. Check production speech, positions and input timing before publishing.
11c - Specify the invitation beta and isolate its private workspace. Next — Use BETA.md for the study plan and release boundaries. The studio is a separate local Git repository.
11d - Stage a four-line diner reunion and carry Norman through reaction shots. Next — Validate both Titan outcomes, stage Luma invitations and publish only the isolated preview
11e - Ship the Luma private desktop gate, controlled packaging and separate tester guide. Next — Open private invitations in LOCALAPPDATA Typo-Luma and confirm the hosted day one workspace. Studio beta 5558cf4 passed the full 90-day simulation locally.
12a - Launch Veyra Creator and learner editions with encrypted app downloads and a shell lab. Next — Private source is at studio 51d5a43. Keep keys and the creator link outside Git. Verify the published Veyra beta and downloads.
12b - Package the standalone Veyra desktop, encrypted offline tools and install icons. Next — Studio 2fd4063. Verify both editions on Pages and the private local Creator launcher before closing.
12c - Record hosted desktop, offline, app catalog and 90-day beta verification. Next — Use the local Typo-Veyra launcher. Keep studio private. For the next iteration, collect tester feedback across devices and check the native install prompt.
13a - Coach the next drill from missed keys and repeated slow transitions. Next — Verify drill in the integrated desktop walkthrough
13d - Install Veyra and Typo in a per-user Windows WebView2 host with explicit native app launch. Next — Ship installer beside the invitation gate and document Windows limits
13e - Document invitations, data handling, project-based study and Windows delivery. Next — Verify live beta, installer checksum and hosted round trip
14 - Add captioned onboarding, twilight styling and private Linux server configuration. Next — Use the owner guide to deploy the optional private Linux desktop and verify streaming
15a - Boot an isolated Alpine VM with a browser terminal and Python HTTP lab. Next — Connect Render to deploy the single-learner Docker blueprint and verify it remotely
15d - Run a real gRPC client with a loopback Greeter and three transport checks. Next — Verify Docker deployment when Render connects
15e - Run a RESP socket lab and pipeline interpreter inside Alpine. Next — Retest the live image on Render
16a - Control desktop downloads with per-seat server checks and a UTC calendar. Next — Connect managed desktop client and exercise live permissions
16b - Require authenticated package requests on managed Veyra servers. Next — Start the private desktop with the new gate
16e - Support private deep links for desktop apps. Next — Verify the course route on the preview
17a - Add programming typing modes and retain timed test choices. Next — Confirm the new preset list in production
17b - Separate short samples from ranked typing records. Next — Review historical scores before any migration
17c - Add a missing page route with clear return links. Next — Verify cabinet routing and upload the preview
17d - Make the arcade screen switchable and remember the round length. Next — Run the cabinet and full screen checks on the production assets
17e - Document the managed desktop and add local restart shortcuts. Next — Use private enrollment before inviting learners to a protected deployment
18a - Boot a resource-limited Linux VM with selectable private disks and program import. Next — Check host storage and a private enrollment policy before cloud use
18b - Explain VM resources, installation and recovery across days. Next — Back up Drive while the VM is stopped
19a - Parse timed lyrics and captions and add optional local speech recognition. Next — Integrate playlist, editable lyric timings and scoring
19b - Type to a song playlist or video and rehearse lines in sync. Next — Keep media local and recheck on the published HTTPS origin
19c - Play HLS streams on demand from the arcade and media console. Next — Recheck playback and media permissions on HTTPS
19d - Publish player instructions, project syllabus and server data flows. Next — Check the public preview against the release files and keep server enrollment private
20a - Curate 100 English songs, 11 Hindi songs and 20 videos with original drills. Next — Connect the shelf to the official embedded player and local caption editor
20b - Connect searchable music and video shelves to the retro screen. Next — Check the production origin for publisher-specific playback restrictions
20c - Include five attributed Kevin MacLeod recordings for the turntable. Next — Keep the credit links with any redistribution
20d - Play the records shelf and pair a private local file with any listing. Next — Verify preview assets and revisit publisher availability before adding titles
21a - Add attributed English recordings with aligned words. Next — Retain attribution and load only the selected recording
21b - Add three licensed international recordings and cue sheets. Next — Retain attribution and load only the selected recording
21c - Complete the multilingual set with four more licensed recordings. Next — Retain attribution and load only the selected recording
21d - Separate hosted audio from videos and measure timed typing independently. Next — Wire the player to the dedicated sessions, library and imports
21e - Remove YouTube and put songs, videos and private imports in one library. Next — Verify the cassette controls and timing against hosted audio
21f - Host the complete Blender film and its English subtitles with source credits. Next — Verify local playback with the new transport
21g - Finish responsive media player and verify playback flows. Next — Publish tested media player preview
21g production preview published to the isolated codex/typo-preview branch. Browser checks passed locally and on GitHub Pages.
21h Next — Gather beta feedback on the Media page.
21i - Add a dedicated upload control to My files. Next — Verify the shelf upload and publish its preview
21i - Add a dedicated upload control to My files. Next — Verify the shelf upload and publish its preview
22a - Chart key transition accuracy and per-mode progress. Next — Fit the live console to the station monitor
22b - Mount games and practice inside the 3D monitor with working desk controls. Next — Add a 3D media deck with playback and speaker controls
22c - Build a playable WebGL tape deck and television with caption narration. Next — Review the new player alongside the home and test updates
22d - Widen the 3D television and add a cinema view with physical transport keys. Next — Verify widescreen playback and caption placement in the production bundle
22e - Enlarge the station CRT and separate rescue, treasure and Titan routes. Next — Build a repeatable test library and printable personal results
22f - Add 100 skill tests and personal star certificates for print or PDF. Next — Recheck timed results and pair charts after packaging
22h - Keep the number row and two caption lines clear on shorter screens. Next — Publish the tested widescreen bundle with the encrypted Academy
22i - Provide installable Linux tools and an optional private Windows VM template. Next — Validate the Windows ISO workflow on a dedicated KVM host before release
22j - Document screen controls, scoring, local history and server requirements. Next — Verify the public preview and check the Windows guest on licensed hardware
23a - Separate the landing tour, station and mission hub and surface rescue actions. Next — Add isolated account storage and the lesson and result routes
23b - Add browser sign-up with separate encrypted profiles and guest saves. Next — Split guided practice and timed trials into focused pages
23c - Separate guided lessons and free exercises and paginate the fixed test library. Next — Review results, history navigation and in-room controls
23d - Split activity reports and show both keypress and corrected text accuracy. Next — Check the changed screen sizes, arcade feedback and test report links
23e - Add three original scored pixel films with synchronized practice prompts. Next — Verify transport, scrubbing and media history after routing changes
23f - Support tape scrubbing, expandable playback and separate media reports. Next — Refine stage feedback, radio controls and responsive presentation
23g - Wire station wheel tuning, music level and physical receiver controls. Next — Check animated arcade and validate production reports
23h - Animate the mail plane and camper, align orbital gates and smooth hand travel. Next — Verify the receiver from home and all course levels
23i - Validate stored records and verify profile isolation and saved certificates. Next — Publish isolated preview after asset check
23j - Document local accounts, navigation, controls and scoring after production checks. Next — Check the hosted build. Server identity and cross-device sync remain outside the static preview
24a - Give Typo a rooftop explorer, 30 playable daily drills and a nine-step interactive guide. Next — Extend the island story and track terminal cases by completed command
24b - Open Story on the island, expand seven chapters and require evidence for eight Titan cases. Next — Verify per-activity history and broaden the media player
24c - Put captions under both players, enable manual 3D steering and add two licensed Blender films. Next — Verify the hosted media player after release
24d - Chart activity history, explain key transitions and extend Flight log to daily and seven-year views. Next — Check the course, test and cabinet controls
24e - Teach finger transitions, preview practice passages and print branded certificates with both accuracies. Next — Make desk manipulation and race timing consistent across views
24f - Add 3D display zoom, draggable desk props and full-length races with moving checkpoints. Next — Verify landing, daily guide and release documentation against the production build
24g - Separate daily drills from courses in reports and support keyboard navigation across the rooftop. Next — Publish the verified build and check the rooftop guide, both players and case persistence on the hosted path
25a - Animate the night line and add a playable scoring demo with weekly activity. Next — Expand licensed media and test the local database
25b - Add five Hindi and English recordings plus two locally played films with attributed timing drills. Next — Connect optional IndexedDB storage for private imports
25c - Remember selected imports and edited captions in IndexedDB and verify deletion. Next — Check the isolated hosted release, then retain removal and import tests for future builds
Separate welcome and account routes and simplify the room menu. Next — Apply shared theme
Unify contrast focus and panel tokens with section accents. Next — Improve station depth
Add interactive diner pendants counter seating and ambient light motes to the station. Next — Expand timed feedback and passages
Add graded reading passages and separate repaired positions from first-pass errors. Next — Expand exercise paths and Titan tools
Extend practice to 100 exercises and add saved case notebooks and cinema to Titan. Next — Check arcade proportions and feedback
Preserve arcade proportions and reward clean key streaks across six games. Next — Add cleared recordings and verify local playback
Add eight attributed recordings with timed practice and show metrics only after input. Next — Check additional Hindi folk recordings and video rights
Add five Hindi folk recordings and a licensed pop video and follow global graphics settings. Next — Verify guest transfer and release build
Offer guest progress transfer and document the beta storage and media workflow. Next — See outstanding items in BETA-JOURNEY.md including server accounts and additional scenes
Open a walkable Night Owl diner and three playable After Hours mysteries. Next — Integrate server accounts and licensed timed vocals
Serve optional encrypted cloud profiles with server-owned sessions and revision checks. Next — Import timed recordings with per-track attribution
Model diner fixtures seating and a jukebox beside the walkable aisle. Next — Package verified vocal tracks separately
Add 28 attributed sung vocal lessons with 479 aligned phrases for noncommercial use. Next — Add separately licensed karaoke tracks and enable the optional songbook
Add 34 artist recordings with licensed karaoke timings and per-track attribution. Next — Finish player filtering and edition checks
Enable the optional synced songbook and add five more licensed vocal tracks. Next — Verify Hindi timing candidates and server workflow
Filter synced English vocals and protect account data from public asset paths. Next — Check remaining Hindi alignments and support accurate manual line timing
Let listeners mark real lyric starts by ear with replay and undo. Next — Continue sourcing Hindi tracks with permission and checked line timings
Sync eight sung recordings by ear and share Hindi timing with the music video. Next — Find another 22 cleared vocal performances and provision the public profile server
Give Typo a lightweight animated landing page and direct routes into practice and story. Next — Expand arcade and review hand-timed song cues
Seven timed rounds and 30 unit tests passed. Both builds passed. Review 3D Courier rendering when workspace credits permit. The HD landing preview predates the seventh cartridge. See docs/PLAY.md.
# Feedback follow-up

The landing page no longer includes the seven-day chart. The 30-day practice plan is available in Flight log, and the landing page directory is limited to four destinations. Arcade cartridge buttons now select a game and leave its settings visible until Play is pressed. The landing navigation links to the plan in Flight log.

See [the browser checklist](docs/BROWSER-REVIEW.md) for controls, limitations and the mapping for pins 1–33. The current beta includes a new Full HD screenshot in docs/Typo-HD.png. Run the local server against the full songbook build for the media check. Rebuild before starting the server, since sirv indexes the static assets at startup.


Review 1–10 and 25. Use Dashboard for the calendar, personal drill and keyboard report shortcuts. Check phone widths with the songbook build before release.

Review 13–16. Below 840 px the library opens as a dialog for songs, videos and files. Test cue entry, waiting and the saved shelf in the full songbook build.

Reviews 11–12, 17–22, 24 and 27–32. Follow the gold key in the station, use Radio for presets or tune in Settings. Select a game to configure it, then Play. Check the console in both graphics modes, including short windows.

Reviews 23, 26 and 33. Open Night Line via the island or the diner laptop. Rotate tracks, send the train and check best turns in Insights. Rescue and treasure keep independent progress.

Input follow-up. The 2D warm-up includes every home-row letter. The first 3D key can start guided practice without a DOM keyboard event target. Use Next key for manual stepping. The mobile player scrolls its cue into view during playback. The island brief and rescue controls precede the map in compact layouts. See spec/annotations.mjs for repeatable checks.

Beta release review. Keep the seven game links in their own grid. A custom test with one corrected miss should record both the initial accuracy and 100% after edits. Use the browser regression script and docs/PLAY.md. The two production builds and 30 unit tests passed. Vite warns about large chunks and eval in Threepipe. Use physical phones for final touch, keyboard and audio review.

Playlist audit. Restored both language-specific synced filters and added four curated mixes, ordered favorites, previous and next track controls, and native video controls for flat playback. The catalog contains the same recordings. See spec/playlist.mjs and MEDIA.md.

Browser audit. Updated landing, course, arcade and standard media tests to follow current navigation. Added real pointer checks in spec/review-navigation.mjs. See docs/BROWSER-REVIEW.md for scope and limitations. Both builds and 30 unit tests passed.

Rescue is the sole island campaign. Retired bookmarks redirect and historical sessions remain archived. Night Line powers Night Sky in order. Check spec/expedition.mjs and spec/annotations.mjs for route and persistence coverage.

The station satellite opens Night Sky. Ghost pace is optional and uses the existing test best. Search state is local to the open player. Run spec/night-shift.mjs against TYPO_URL to check the phone layout, practice link, ghost and shelf filters.

### Solar survey release

Use Node 24+ and the account server in server/profiles/README.md for registration and cross-browser saves. The static build only supports guest and device profiles. Run npm test, npm run build, or npm run build:songbook for the optional catalog. Restart the profile server after each build because it indexes assets on startup.

The station links to #orbit, a lazy-loaded WebGL scene with compressed scale and schematic planets. Profiles store scans and Titan evidence in extra. The new arcade reports use IDs 16 and 17 to preserve old links. Studio originals use Sound-generated instrumentals and silent-frame pixel animations with the matching audio muxed at export. Timed practice text is original and does not represent sung lyrics. Run spec/survey.mjs with TYPO_URL to exercise the survey, back navigation, studio media, Titan Records and all seven rescue missions. Use a disposable database for spec/cloud.mjs.
