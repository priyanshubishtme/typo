import {createElement,Radio,Upload,History,Tv,Settings2,RotateCcw,Play,Pause,Repeat1,StepForward,FileText,Music2,Disc3,Star,X,Search,Mic,FolderOpen} from 'lucide'
const icon=(i:typeof Radio)=>createElement(i).outerHTML
export const glyph={play:icon(Play),pause:icon(Pause),star:icon(Star),song:icon(Music2),video:icon(Tv),disc:icon(Disc3),folder:icon(FolderOpen),upload:icon(Upload)}
const selectFile=(id:string,label:string,accept:string)=>`<label class="fileKey">${label}<input type="file" id="${id}" accept="${accept}" ${id==='tracks'?'multiple':''}></label>`
const reel='<div class="hub"><span></span></div>'
const deck=`<div id="tape" aria-hidden="true">
 <div class="speaker"></div>
 <div class="cassette"><div class="tapePaper">
 <div class="paperTop"><b>A</b><span id="tapeName">Typo Studio</span><b>90</b></div>
 <div class="stripe"></div>
 <div class="rollers">${reel}<div class="spool"><span></span></div>${reel}</div>
 <div class="tapeType">STEREO &nbsp; / &nbsp; NORMAL POSITION</div></div>
 <div class="trap"><span>•</span><span>●</span><span>●</span><span>•</span></div></div>
 <div class="speaker"></div></div>`
const dialog=(id:string,title:string,body:string)=>`<dialog id="${id}" aria-label="${title}"><div class="dialogHead"><h3>${title}</h3><button data-close aria-label="Close">${icon(X)}</button></div>${body}</dialog>`

export function shell(){
 return `<section class="airplay">
 <div class="airHead"><h2>Type to the beat</h2>
 <div class="airTools"><button id="findPicks">Library</button><button id="liveTV">${icon(Radio)} Live TV</button>
 <button id="past">${icon(History)} History</button>
 ${selectFile('tracks',icon(Upload)+' Import files','audio/*,video/*,.lrc,.srt,.vtt,.txt')}</div></div>
 <button id="leaveTV" type="button" hidden>× Exit expanded TV</button><div class="airGrid"><div class="airDeck">
 <section class="receiver">
 <div class="faceplate">
 <div class="maker"><button id="wideTV" type="button" hidden>Expand TV</button><button id="angle" hidden>Reset angle</button><span id="rigTip"></span><span id="onAir">STANDBY</span></div>
 <div class="airTV"><button id="watchFilm" hidden>▶ Play from beginning</button><div id="stereo" hidden></div>${deck}<video id="movie" playsinline preload="metadata" hidden></video></div>
 <div class="display"><div class="trackID"><b id="airTitle"></b><span id="artist"></span></div>
 <div id="queueBar" hidden role="group" aria-label="Playlist">
 <button id="previousSong" aria-label="Previous track">‹</button><span id="queuePosition"></span><button id="nextSong" aria-label="Next track">›</button></div>
 <button id="credit" hidden>Credits</button><span id="timing"></span></div>
 <input type="range" aria-label="Seek" min="0" max="1" step=".05" id="seek" value="0">
 <div class="transport"><button id="playMusic">${glyph.play} Play</button>
 <button id="seekBack" aria-label="Back 15 seconds">−15s</button><button id="seekNext" aria-label="Forward 15 seconds">+15s</button>
 <button id="restartTrack" title="Restart track" aria-label="Restart track">${icon(RotateCcw)}</button>
 <button id="repeatLine" title="Retry current line" aria-label="Retry current line">${icon(Repeat1)}</button>
 <button id="nextLine" title="Jump to next line" aria-label="Jump to next line">${icon(StepForward)}</button>
 <select id="speed" aria-label="Playback speed">${[.25,.5,.75,1,1.25,1.5].map(r=>`<option value="${r}" ${r===1?'selected':''}>${r}×</option>`).join('')}</select>
 <label class="volumeLabel">Vol <input type="range" aria-label="Media volume" min="0" max="100" value="55" id="mediaVolume"></label>
 <label><input id="hold" type="checkbox" checked> Wait for me</label></div></div></section>
 <section class="lyricPanel">
 <div class="lyricHead"><span id="source"></span><div>
 <select id="speechLang" hidden aria-label="Transcription language"><option value="en">English</option><option value="hi">Hindi</option><option value="auto">Detect speech</option></select>
 <button id="listen" hidden>${icon(Mic)} Transcribe</button>
 <button id="readLine" title="Pause and read this line aloud">Hear line</button><button id="editText">${icon(FileText)} Lyrics</button></div></div>
 <div id="typingStage" tabindex="0" role="region" aria-label="Typing area. Left and right skip 15 seconds. Escape exits cinema or pauses.">
 <div class="cueIndex"></div><div id="nowLine"></div>
 <input id="singInput" aria-label="Type the current line" placeholder="Type what you hear" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"><div id="upNext"></div><progress id="pace" max="1" value="0"></progress></div>
 <div class="airMetrics" hidden><span><b id="wpm">—</b>WPM</span><span><b id="raw">—</b>Raw WPM</span>
 <span><b id="score">—</b>Accuracy</span><span><b id="errors">—</b>Errors</span><span><b id="linesDone">—</b>Lines</span></div>
 <div id="airNote" role="status"></div><div id="airResult" role="status"></div>
 </section></div>
 <dialog id="pickSheet" aria-label="Media library"></dialog><aside id="library"><div class="libHead"><h3>Library</h3><span id="libCount"></span><button id="dismissLibrary" aria-label="Close library">${icon(X)}</button></div>
 <div class="shelves"></div>
 <div class="libSearch"><label>${icon(Search)}<input type="search" placeholder="Find a track" aria-label="Search library"></label>
 <select aria-label="Filter collection"></select></div>
 <div class="picks"></div><div class="libTip" id="libTip"></div></aside></div>
 <div class="dropNotice">Drop audio, video or captions here</div>
 ${dialog('live','Live TV',`<p>Use a direct stream from a provider that allows playback here.</p><ol>
 <li>Copy the provider’s secure stream address ending in .m3u8 or a playable media file such as .mp4.</li>
 <li>Paste it below and select Tune in. Website pages and protected channels won’t play.</li>
 <li>Type what you hear and press Enter after each line. Open Lyrics &amp; sync to export your lines.</li></ol>
 <p>Live channels use the browser player. They can restrict seeking. Your browser connects directly to the provider.</p>
 <input type="url" id="stream" placeholder="https://…" aria-label="Direct stream address"><p class="warning" role="alert"></p>
 <button id="tune">Tune in</button>`)}
 ${dialog('editor','Lyrics & timing',`<div id="timingInput"><div class="actions">${selectFile('lyrics','Import captions','.srt,.lrc,.vtt,.txt')}
 <button id="exportLines">Save text ↓</button><button id="dictate">Use my typing</button></div>
 <p>Drop LRC, SRT or VTT here, or paste one line per cue. Tap along to time plain text, or apply directly for evenly spaced lines. Applying starts a new attempt.</p>
 <textarea id="lines" rows="6" aria-label="Timed lyrics" placeholder="[00:03.00] First line&#10;[00:07.50] Second line"></textarea>
 </div>
 <section id="timingPanel" hidden>
 <p id="timingPosition"></p>
 <strong id="timingLine" aria-live="polite"></strong>
 <p id="timingNext"></p>
 <audio id="timingAudio" controls></audio>
 <p>Mark each line as the singer starts it. Use Space while Mark line has focus. Undo rewinds for another try.</p>
 <div class="actions"><button id="markLine">Mark line</button><button id="undoLine">Undo</button>
 <button id="finishTiming">Use timings</button><button id="cancelTiming">Cancel</button></div></section>
 <div class="actions" id="applyRow"><button id="startTiming" title="Play the track and mark when each line begins">Tap to sync</button><label>${icon(Settings2)} Shift lyrics <input type="number" step=".1" value="0" min="-300" max="300" id="offset"> s</label>
 <button id="apply">Apply & return</button></div><p class="warning" role="alert"></p>`)}
 ${dialog('credits','Recording credits','<div id="creditText"></div>')}
 </section>`
}
