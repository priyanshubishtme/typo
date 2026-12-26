# Type to the beat

Open Media from the navigation or use #music on your build. The public Pages preview is separate from beta and does not automatically include the noncommercial collection.

## Playlists

Choose **Library → Songs** and open the filter beside Search. Choose **First songs**, **Hindi & folk**, **Indie night** or **World tour**. These four selections use existing vocal recordings. Availability follows the build. **English · synced** and **Hindi + folk · synced** exclude typing drills. The general language filters also include drills.

Select a recording, then press **Play**. The arrows beside the track counter load the previous or next recording in the selected list. Press Play when ready. The arrow buttons beside the playback speed change lines within a recording.

For a personal playlist, star songs or videos in the order you want, open **Saved**, then select a track. Your saved order survives a reload in the same profile. The current queue follows the list you selected from. Choose another result to replace it.

## Browse the built-in library

On a phone or a window narrower than 840 pixels, press **Library**. The collection opens over the player and closes when you choose a track. On wider screens it sits beside the player. Search within Songs, Videos, My files or Saved. The **Synced** filter limits Songs to tracks with timed vocals.

Press **Play**. The current cue, your input and the following line appear below the transport controls. On a phone, tap the input to open the keyboard. Type the highlighted words and use Backspace to correct errors. Watch WPM, raw WPM, accuracy, errors and completed lines below the cue. Escape pauses playback. Use **Lyrics & sync** for caption changes.

- Songs includes vocal tracks with synchronized text and instrumental practice drills. Videos includes Blender films, a U.S. Navy Band performance and a Hindi music video in the full collection. The text lane sits under the picture in both modes. These files play through the Typo player. Use Credits for individual source information.
- My files accepts drag and drop or the upload button. You can select a song or video and matching caption file together. Choose Keep on an imported track to persist its media and captions in IndexedDB. The copy is unencrypted on this device and scoped to the current guest or profile. Anyone with browser storage access can read it. Remove deletes the stored copy. Unsaved imports last only until you leave the player. Clearing site data can delete saved copies. Keep your originals.
- In 3D, drag the case or TV to turn it. Reset angle returns the front view. Drag across the tape to seek. Click the tape controls or the TV screen to start and pause. The two speaker boxes lower and raise song volume. The TV has its own volume controls. Expand TV hides the library and moves the prompt under the picture. Choose Show library to return.
- Use the 2D player button for native video controls. Live TV uses native video because some remote providers allow playback but block texture access. Use a trusted direct HTTPS media link. Watch pages are unsupported.
- Hear line pauses playback and uses a browser speech voice for the current prompt. Enable sound and narrator volume. This feature depends on the system speech service.

## Practice controls

1. Press Play on Night orbit, the original instrumental warm-up. Type the highlighted line exactly, including spaces and punctuation. Backspace corrects a letter. Escape pauses. Click the lyric panel if another control has focus.
2. To practise a song choose **Import files** and select one or several browser-playable files. Select a track in the queue. Import its timed lyrics as LRC, subtitles as SRT or WebVTT, or plain text with one line per cue. Plain lines divide a finite recording evenly.
3. Alternatively choose **Transcribe** for local English recordings up to 10 minutes and 180 MiB. The first use downloads a speech model and runtime. Longer clips require more memory and time. Singing, accents and overlapping instruments can produce incorrect words or timing. Edit the text, then **Apply edits**. Use **Save text** to keep a copy. Changing the active track cancels unfinished transcription.
4. Choose a speed from 0.25× to 1.5×. **Wait for me** pauses at an unfinished line until you correct it. **↺ Line** retries the current cue. **Restart** clears this attempt. The final report measures completed lines and matched characters. Accuracy counts all attempted character keys, including corrected errors. Seeking and replay are allowed, so these sessions are separate from ranked typing tests.
5. **Live TV** takes a direct trusted HTTPS media or HLS playlist address. It does not include a channel subscription. The browser must support the codec. HLS playback may need cross-origin permission from the provider. A moving live window may prevent seeking and pausing. Transcription is available for imported files only. Live streams require separately supplied text timed to the player clock.

Example of an editable two-line timing file

```text
[00:00.00] Station lights
[00:04.50] Signal received
```

## Privacy and dependencies

Open [Media history](https://priyanshubishtme.github.io/typo/nightshift/#music/history) to inspect up to 30 recent summaries. Choose an attempt to see timing, speed, keys, misses and line completion. History pauses the current player. Use Back to player to resume in the same tab. Favorites and summaries use browser storage. Summary data includes track names, timing and scores. No embedded YouTube player is required.

Local media and transcript drafts remain in memory while the page is open. Leaving the player clears them. Model and runtime downloads from Hugging Face and jsDelivr may be cached by the browser. They receive network requests for software, not your recording. Opening a remote stream contacts its provider and any referenced segment servers. Use media you have permission to play.

The browser worker uses [Transformers.js](https://github.com/huggingface/transformers.js) and [Whisper Tiny English](https://huggingface.co/Xenova/whisper-tiny.en). The streaming player loads [hls.js](https://github.com/video-dev/hls.js) when needed. Caption imports follow the timing conventions of [WebVTT](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API), SubRip and LRC. Advanced styling and karaoke tags are outside the supported subset.

## Film credits and timing

- [Sintel](https://durian.blender.org/sharing/) © Blender Foundation | www.sintel.org, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The browser copy is transcoded for smaller downloads and uses the English subtitle track.
- [Elephants Dream](https://orange.blender.org/download/) © 2006 Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org, [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/). The browser copy is transcoded. Its practice track contains selected, approximately timed dialogue, with gaps between excerpts. It is unsuitable as a full accessibility transcript.

Choose Videos, pick a film and press Play. The text area follows the media clock. Enable Wait for me to keep an unfinished line in view. Use Lyrics & sync to adjust timing or supply your own captions. See the in-player Credits link for the selected recording.

## Night Line additions

The standard build has 37 audio choices and eight videos. These include three original Typo Studio backing tracks and two matching short films. Their on-screen lines are beat exercises. Choose the synced lyrics filter for vocal transcriptions. Choose Songs → Hindi + folk · synced for six transcribed performances. Binbataye is available as audio and as a music video. Both use the same timing file. Kirtana and Honge Kaamyab remain timed drills. Files are transcoded to MP3 or H.264/AAC for local playback.

- [Binbataye](https://commons.wikimedia.org/wiki/File:Binbataye_Hindi_pop.oga) by Gadadharadas, recording and transcode [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Honge Kaamyab](https://commons.wikimedia.org/wiki/File:Honge_Kaamyab_Hindi_-_Aao_Milkar_Gaayein.opus) by NCERT Official, Aao Milkar Gaayein. The Commons listing indicates [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) and marks the external source review as pending.
- [Big Buck Bunny](https://peach.blender.org/about/), © 2008 Blender Foundation / www.bigbuckbunny.org, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- [Auld Lang Syne recording](https://commons.wikimedia.org/wiki/File:Auld_Lang_Syne_-_U.S._Navy_Band.ogg) and [video](https://commons.wikimedia.org/wiki/File:United_States_Navy_Band_-_Auld_Lang_Syne.webm), U.S. Navy Band. [Amazing Grace](https://commons.wikimedia.org/wiki/File:Amazing_Grace_-_Sacred_Harp_Singing_Society.ogg), Sacred Harp Singing Society and Alan and John Lomax. [Take Me Out to the Ball Game](https://commons.wikimedia.org/wiki/File:MeekerBallGame.ogg), Edward Meeker, Jack Norworth and Albert Von Tilzer. See the public domain notices and jurisdiction notes on each source page.

## Beta playback guide

Choose Media → Songs → Hindi, Spanish, English or another filter. Choose a track and press Play. WPM and accuracy appear after the first typed key. The station graphics setting applies to both the cassette and television. On supported hardware you can rotate the 3D deck. Live streams use the standard player.

Synced tracks score the provided words. Timed drills score original phrases against the clock. Open Credits for the recording source and licence. The source register is in public/vocals/CREDITS.md and signal/night-records.ts. MP3 conversions and the Binbataye video retain the source licences. Lyrics can be replaced locally with timed captions. Hear line pauses the recording and requests a browser voice when available.

To use your own recording choose My files → Upload audio or video. Add a matching timed caption file or use Lyrics to edit cues. Keep stores the media on this device. Test imported words before a timed session, especially with non-English speech. Imported personal media is never published as part of the catalogue.

## Noncommercial songbook edition

Use npm run songbook for development or npm run build:songbook for the optional noncommercial distribution. See [credits and conditions](noncommercial/README.md). Choose Media → Songs → Synced for all languages or English · synced to exclude the English drills. This build starts on the synced filter and adds 67 English vocal recordings with timed lyric lines. There are 72 English tracks with synced lyrics including three Jamendo recordings from the standard collection and two hand-timed performances. Six additional recordings are available in Hindi + folk · synced. They include one Hindi pop song and five regional folk performances in Roman script. The total of 78 excludes the duplicate music video and seven recordings in other languages. No generated words or instrumentals count toward the synced total.

To check a production build use the account server on port 4391, then run node spec/songbook.mjs. The script checks every optional recording, cue bounds, first line and first-key score. Run node spec/folk.mjs for all eight hand-timed recordings and the matching video, and node spec/timing.mjs to check the line editor. Use node spec/library.mjs on the standard build. Browser tests run with isolated profiles.

## Time lyrics by ear

1. Choose a song or upload a recording you can use. Open Lyrics & sync. Paste the actual lyrics with one line per phrase. Roman Hindi works with a Latin keyboard.
2. Choose Tap to sync. A separate preview plays at the selected speed and volume. Turn off mute before opening the preview if needed.
3. Click Mark line or press Space with that button focused when each phrase begins. Scrub the audio bar to skip instrumental sections. Undo rewinds two seconds for another attempt.
4. Choose Use timings. Save text exports a timestamped copy for your next visit. Apply & return restarts scoring with the new lines. Closing without applying discards your edits.
5. To use saved timestamps later, import them alongside a recording in My files. Keep stores personal files on this device only. The preview does not send your lyrics to the account server.

## Timing review

The repeated opening of Binbataye starts 94 seconds later, verified against the audio waveform. The repeated timing now follows that interval. The same file serves the video. The second verse of Take Me Out to the Ball Game has revised line starts. Instrumental gaps in both recordings have explicit cue ends. All eight hand-timed song files have been checked for nonempty, ordered lines within the recording. Regional spellings and individual line timings remain approximate. The plain LRC export stores starts only.
