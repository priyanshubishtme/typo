# Type to the beat

[Open the player](https://priyanshubishtme.github.io/typo/nightshift/#music) directly or select Media in the navigation.

## Browse the built-in library

- Songs includes vocal tracks with synchronized text and instrumental practice drills. Videos includes three Blender films. The text lane sits under the picture in both modes. These files play through the Typo player. Use Credits for individual source information.
- My files accepts drag and drop or the upload button. You can select a song or video and matching caption file together. Local tracks are available during this visit. Keep your own copy of the files.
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
