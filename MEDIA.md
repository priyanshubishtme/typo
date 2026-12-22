# Type to the beat

[Open the player](https://priyanshubishtme.github.io/typo/nightshift/#music) directly or choose it under Typing test or Arcade.

## Browse the built-in library

| Shelf | What to try |
|---|---|
| Songs | Search 100 English hits by artist or title. Choose Hindi in the filter for another 11 songs. |
| Videos | Pick one of 10 comedy selections, five talks or five other videos covering science, travel, film, games and early web history. Some contain mature language. |
| Records | Play five full instrumentals on the turntable. These original, unmodified [Kevin MacLeod recordings](https://incompetech.com/music/royalty-free/) are served by Typo under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and source links](public/licenses.txt). |
| Saved | Press the star next to any selection. Favorites are stored by ID in this browser, including after reload. |

Choose a title, then press Play. The Songs and Videos shelves use the [official YouTube player](https://developers.google.com/youtube/iframe_api_reference) inside the TV. The publisher controls availability, ads and playback restrictions. Localhost may reject music that works on the hosted site. If the player is unavailable, choose **Use my file** for your local version or try Records. The original online entry stays in your queue.

The initial drills use the title, artist and original practice lines. These prompts follow the playback clock and are independent of the sung words or dialogue. Import a timed text file for exact wording. To transcribe, select your own local file. Typo does not extract audio, lyrics or captions from YouTube. You can switch tracks and keep captions during the session.

## Practice controls

1. Press Play on Night orbit, the original instrumental warm-up. Type the highlighted line exactly, including spaces and punctuation. Backspace corrects a letter. Escape pauses. Click the lyric panel if another control has focus.
2. To practise a song choose **Add songs or videos** and select one or several browser-playable files. Select a track in the queue. Import its timed lyrics as LRC, subtitles as SRT or WebVTT, or plain text with one line per cue. Plain lines divide a finite recording evenly.
3. Alternatively choose **Transcribe** for local English recordings up to 10 minutes and 180 MiB. The first use downloads a speech model and runtime. Longer clips require more memory and time. Singing, accents and overlapping instruments can produce incorrect words or timing. Edit the text, then **Apply edits**. Use **Save text** to keep a copy. Changing the active track cancels unfinished transcription.
4. Choose a speed from 0.25× to 1.5×. **Wait for me** pauses at an unfinished line until you correct it. **↺ Line** retries the current cue. **Restart** clears this attempt. The final report measures completed lines and matched characters. Accuracy counts all attempted character keys, including corrected errors. Seeking and replay are allowed, so these sessions are separate from ranked typing tests.
5. **Live TV** takes a direct trusted HTTPS media or HLS playlist address. It does not include a channel subscription. The browser must support the codec. HLS playback may need cross-origin permission from the provider. A moving live window may prevent seeking and pausing. Transcription is available for imported files only. Live streams require separately supplied text timed to the player clock.

Example of an editable two-line timing file

```text
[00:00.00] Station lights
[00:04.50] Signal received
```

## Privacy and dependencies

Search and favorites work in the browser. Selecting a YouTube item contacts YouTube and loads its player API. YouTube and its partners may receive connection and playback data and show advertising. The website stores a list of IDs and display labels for embedded selections. No third-party recording is included in the YouTube catalogue files. The five licensed MP3 files under Records are requested individually when chosen. Each local pairing lasts until you leave the player.

Local media and transcript drafts remain in memory while the page is open. Leaving the player clears them. Model and runtime downloads from Hugging Face and jsDelivr may be cached by the browser. They receive network requests for software, not your recording. Opening a remote stream contacts its provider and any referenced segment servers. Use media you have permission to play.

The browser worker uses [Transformers.js](https://github.com/huggingface/transformers.js) and [Whisper Tiny English](https://huggingface.co/Xenova/whisper-tiny.en). The streaming player loads [hls.js](https://github.com/video-dev/hls.js) when needed. Caption imports follow the timing conventions of [WebVTT](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API), SubRip and LRC. Advanced styling and karaoke tags are outside the supported subset.
