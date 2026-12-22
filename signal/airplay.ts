import {$,main,cleanups,link,clock,esc,data} from './state'
import {captions,lineScore,targetAt,type Cue} from './captions'
import {demo} from './demo-track'
import {transcribe} from './listen'
import './airplay.css'
import {youtube} from './youtube'
import {library} from './library'
import {practice} from './prompts'
import type {PickItem} from './catalog'

type Track={name:string,file?:File,url?:string,lines:string,pick?:PickItem}
export function airplay(){
 const sample=demo()
 const list:Track[]=[{...sample,name:'Night orbit · demo'}]
 let index=0,url='',work:AbortController|undefined
 let cues:Cue[]=[],active=-2,frame=0,correct=0,total=0,done=false
 let answers:string[]=[]
 let hls:import('hls.js').default|undefined
 let tuning=0
 let remote:ReturnType<typeof youtube>|undefined
 main.innerHTML=`<section class="airplay">
 <div class="airHead"><div><small>KESTREL FM &nbsp; / &nbsp; 09</small><h2>Type to the beat</h2></div><button id="findPicks">Browse library ↓</button>${link('test','Typing test ↗')}</div>
 <div class="airGrid"><div class="airDeck">
 <div class="airTV"><div id="ytBox" hidden></div><video id="movie" playsinline preload="metadata" controls></video>
 <div id="turntable" aria-hidden="true"><div class="record"></div><div class="toneArm"></div></div>
 <span id="onAir">STANDBY</span></div>
 <div class="airSource" hidden><strong id="airTitle"></strong><label class="airPick" id="pair">Use my file<input id="copy" type="file" accept="audio/*,video/*"></label><a id="watch" target="_blank" rel="noopener">Open YouTube ↗</a></div>
 <div id="recordCredit" hidden>Unmodified recording by <a id="artistPage" target="_blank" rel="noopener">Kevin MacLeod · Incompetech</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></div>
 <div id="ytHint" role="status" hidden></div>
 <div class="airTransport"><button id="playMusic" class="btn hot">Play</button>
 <button id="repeatLine">↺ Line</button><label>Speed <select id="speed">${[.25,.5,.75,1,1.25,1.5].map(r=>`<option ${r===1?'selected':''}>${r}×</option>`).join('')}</select></label>
 <label><input id="hold" type="checkbox"> Wait for me</label><button id="restartTrack">Restart</button></div>
 <div id="typingStage" tabindex="0" role="region" aria-label="Type the current lyric. Escape pauses playback.">
 <div class="airMetrics"><span id="timing"></span><span id="score"></span></div>
 <div id="nowLine"></div><progress id="pace" max="1" value="0"></progress><div id="upNext"></div></div>
 <div id="airResult" role="status"></div>
 </div><aside>
 <div id="library"></div>
 <small>01 &nbsp; PLAYLIST</small>
 <label class="airPick">＋ Add songs or videos<input type="file" multiple id="tracks" accept="audio/*,video/*"></label>
 <div id="tracklist"></div>
 <details><summary>Live TV · direct stream</summary>
 <p>Use a trusted direct HTTPS video or HLS (.m3u8) URL. The provider receives your connection. HLS needs cross-origin access. No website links or protected streams.</p>
 <input id="stream" type="url" placeholder="https://…" aria-label="Direct media URL"><button id="tune">Tune in →</button></details>
 <small>02 &nbsp; LYRICS &amp; CAPTIONS</small>
 <div class="airTransport"><label class="airPick">Import text<input type="file" id="lyrics" accept=".lrc,.srt,.vtt,.txt"></label><button id="listen">Transcribe</button></div>
 <textarea id="lines" rows="5" aria-label="Timed lyrics" spellcheck="false" placeholder="[00:00.00] First line&#10;[00:04.00] Next line"></textarea>
 <div class="airTransport"><button id="apply">Apply edits</button><button id="exportLines">Save text ↓</button></div>
 <p id="airNote" role="status"></p>
 <details><summary>How to play</summary><p>Play the demo, then type the highlighted line. Escape pauses. Rehearse with Wait for me or slow the track down. A line counts when it matches exactly.</p>
 <p>Select each track and add an LRC, SRT or VTT file. Plain lines share the track equally. Use timestamps for a stream. Import local files you can use.</p>
 <p>Transcribe downloads an English speech model on demand. Audio stays in your browser. Use clips up to 10 minutes and 180 MiB. Check singing by ear. The queue and text clear on exit.</p></details>
 </aside></div></section>`
 const video=$<HTMLVideoElement>('#movie'),stage=$('#typingStage'),field=$<HTMLTextAreaElement>('#lines')
 video.muted=data.mute
 const syncMute=(e:MouseEvent)=>{
   if((e.target as Element).closest('#mute')){video.muted=data.mute;remote?.mute(data.mute)}
 }
 const header=$('header')
 header.addEventListener('click',syncMute)
 const speed=$<HTMLSelectElement>('#speed'),hold=$<HTMLInputElement>('#hold')
 const note=(s:string)=>$('#airNote').textContent=s
 const track=()=>list[index]
 const duration=()=>remote?.duration??(Number.isFinite(video.duration)?video.duration:0)
 const button=(id:string)=>$<HTMLButtonElement>('#'+id)
 const rate=()=>remote?remote.rate(parseFloat(speed.value)):video.playbackRate=parseFloat(speed.value)
 const pos=()=>remote?.currentTime??video.currentTime
 const paused=()=>remote?.paused??video.paused
 const pause=()=>remote?remote.pause():video.pause()
 const move=(s:number)=>{if(remote)remote.seek(s);else video.currentTime=s}
 const highlight=library($('#library'),pick=>{
   let i=list.findIndex(t=>t.pick?.id===pick.id)
   if(i<0)i=list.push({name:pick.title+' · '+pick.artist,pick,lines:''})-1
   if(i!==index)open(i)
   if(innerWidth<=830)$('.airTV').scrollIntoView({block:'start'})
 })
 $('#findPicks').onclick=()=>{
   $('#library').scrollIntoView({block:'start'})
   $<HTMLInputElement>('#library input').focus({preventScroll:true})
 }
 const next=()=>active<0?cues.find(c=>c.start>pos()):cues[active+1]
 let waiting=false,dirty=false
 function render(){
   const cue=cues[active],typed=answers[active]||''
   const status=done?'Track complete':cue?null:cues.length?'Listen for the next line':remote?'Press play to begin':'Add lyrics or transcribe this track'
   if(status)$('#nowLine').textContent=status
   else $('#nowLine').innerHTML=Array.from(cue.text).map((ch,i)=>{
     const style=i<typed.length?typed[i]===ch?'hit':'miss':i===typed.length?'caret':''
     return '<span class="'+style+'">'+esc(ch)+'</span>'
   }).join('')
   $('#score').textContent=(total?(100*correct/total).toFixed(1)+'% accuracy':'Ready')+(waiting?' · Waiting':'')
   $('#upNext').textContent=done?'Replay or choose your next track':next()?'Next   /   '+next()!.text:''
   button('repeatLine').disabled=!cue
 }
 function seek(){
   waiting=false;done=false;active=-2
   $('#airResult').textContent=''
   tick()
 }
 function tick(){
   cancelAnimationFrame(frame)
   const t=pos(),i=targetAt(cues,t),prev=cues[active]
   const holdAt=prev&&duration()===prev.end?prev.end-.12:prev?.end
   if(!waiting&&!done&&prev&&hold.checked&&t>=holdAt&&!video.seeking&&answers[active]!==prev.text&&!paused()){
     pause();waiting=true;render()
   }
   if(!waiting&&!done&&active!==i){active=i;render()}
   const c=cues[active]
   $<HTMLProgressElement>('#pace').value=c?(t-c.start)/(c.end-c.start):0
   const timing=clock(Math.floor(t))+' / '+(duration()?clock(Math.floor(duration())):remote?'–:––':'LIVE')+' · '+(c?active+1:0)+' of '+cues.length
   if($('#timing').textContent!==timing)$('#timing').textContent=timing
   if(!paused()&&!done)frame=requestAnimationFrame(tick)
 }
 function parse(){
   cues=captions(field.value,duration()||Infinity)
   answers=cues.map(()=>'');correct=total=0;dirty=false
   track().lines=field.value
   if(field.value.trim()&&!cues.length)note('Check the timestamps against this track.')
   seek()
 }
 function stopWork(){
   work?.abort();work=undefined
   button('listen').textContent='Transcribe'
 }
 async function connect(src:string,id:number){
   try{
     const {default:Hls}=await import('hls.js')
     if(id!==tuning)return
     if(!Hls.isSupported())throw Error()
     const stream=hls=new Hls({capLevelToPlayerSize:true,maxBufferLength:20,backBufferLength:10})
     stream.on(Hls.Events.ERROR,(_,event)=>{
       if(!event.fatal||id!==tuning)return
       stream.destroy();hls=undefined
       note('Cannot open HLS. Check the playlist, codec and cross-origin permissions.')
     })
     stream.on(Hls.Events.MANIFEST_PARSED,()=>{if(id===tuning)void play()})
     stream.loadSource(src)
     stream.attachMedia(video)
   }catch{if(id===tuning)note('HLS unavailable in this browser. Try a direct video file.')}
 }
 function open(i:number){
   stopWork()
   ++tuning;hls?.destroy();hls=undefined
   remote?.close();remote=undefined
   cancelAnimationFrame(frame)
   for(const opt of speed.options)opt.disabled=false
   video.pause()
   if(url)URL.revokeObjectURL(url)
   index=i
   const song=track()
   const pick=song.pick
   highlight(pick?.id)
   const embed=!!pick&&!pick.record&&!song.file
   video.hidden=$('#onAir').hidden=embed
   $('#ytBox').hidden=$('#ytHint').hidden=$('#watch').hidden=$('#pair').hidden=!embed
   $('.airSource').hidden=!pick
   $('#recordCredit').hidden=!pick?.record
   if(pick?.record)$<HTMLAnchorElement>('#artistPage').href='https://incompetech.com/music/royalty-free/index.html?isrc='+pick.id
   $('#airTitle').textContent=song.name
   $('#playMusic').textContent='Play'
   $('#onAir').textContent='STANDBY'
   $('.airTV').classList.remove('spinning')
   field.value=song.lines
   url=song.file?URL.createObjectURL(song.file):''
   const stream=song.url&&/\.m3u8$/i.test(new URL(song.url).pathname)&&!video.canPlayType('application/vnd.apple.mpegurl')
   if(embed&&pick){
     video.removeAttribute('src');video.load()
     $<HTMLAnchorElement>('#watch').href='https://www.youtube.com/watch?v='+pick.id
     const notice=(msg:string)=>$('#ytHint').textContent=msg
     notice('Connecting to YouTube…')
     const instructions='Original typing prompts · Import timed lyrics below to follow the words.'
     const prepare=()=>{
       if(!duration()||dirty||song.lines||field.value)return
       field.value=practice(pick,duration())
       parse()
     }
     remote=youtube($('#ytBox'),pick.id,song.name,{
       notice,
       ready(rates){
         for(const opt of speed.options)opt.disabled=rates.length>0&&!rates.includes(parseFloat(opt.value))
         if(speed.selectedOptions[0]?.disabled)speed.value='1×'
         remote?.mute(data.mute);rate();prepare()
         notice(instructions)
       },
       state(live,ended){
         if(live){prepare();if(dirty||done)parse();notice(instructions)}
         playback()
         if(ended)finish()
       }
     })
   }else if(stream){
     video.removeAttribute('src');video.load()
     void connect(song.url!,tuning)
   }else video.src=url||pick?.record||song.url!
   rate()
   $('#turntable').hidden=!pick?.record&&!song.file?.type.startsWith('audio/')
   $('#tracklist').innerHTML=list.map((s,k)=>`<button aria-pressed="${k===i}"><span>${String(k+1).padStart(2,'0')}</span>${esc(s.name)}</button>`).join('')
   main.querySelectorAll<HTMLButtonElement>('#tracklist button').forEach((b,k)=>b.onclick=()=>open(k))
   note(embed?'YouTube plays inside the TV. Automatic transcription is available for local files only.':pick||song.lines?'Press Play, then type the line. Escape pauses.':'Add lyrics or a caption file. Transcribe runs locally for short English clips.')
   button('listen').disabled=!song.file
   parse()
   return stream
 }
 async function play(){
   if(dirty)parse()
   if(done){move(0);parse()}
   waiting=false
   stage.focus({preventScroll:true})
   if(remote)return remote.play()
   try{await video.play()}catch(e){if((e as Error).name!=='AbortError'&&stage.isConnected)note('Playback unavailable. Try a browser-supported file or stream.')}
 }
 function playback(){
   const live=!paused()
   $('#playMusic').textContent=live?'Pause':'Play'
   $('#onAir').textContent=live?'● ON AIR':'STANDBY'
   $('.airTV').classList.toggle('spinning',live)
   if(live){
     waiting=false
     stage.focus({preventScroll:true})
     if(remote&&stage.getBoundingClientRect().bottom>innerHeight&&innerWidth>830){
       $('.airTV').scrollIntoView({block:'start'})
     }
   }
   tick()
 }
 video.onloadedmetadata=()=>{
   if(remote)return
   rate()
   if(dirty)return
   const item=track().pick
   if(item&&!field.value&&duration())field.value=practice(item,duration())
   parse()
 }
 video.onplay=video.onpause=()=>{if(!remote)playback()}
 video.onseeked=()=>{if(!remote)seek()}
 video.onerror=()=>note('Cannot open this media. Try a browser-supported file or direct URL.')
 video.onended=()=>{if(!remote)finish()}
 function finish(){
   done=true;waiting=false
   const completed=cues.filter((c,i)=>answers[i]===c.text).length
   const matched=cues.reduce((n,c,i)=>n+lineScore(c.text,answers[i]),0)
   const all=cues.reduce((n,c)=>n+c.text.length,0)
   render()
   $('#airResult').textContent=all?completed+' / '+cues.length+' lines complete · '+matched+' / '+all+' characters matched · '+Math.round(100*matched/all)+'% coverage':'Playback finished'
   if(index+1<list.length){
     const advance=document.createElement('button')
     advance.textContent='Play next →';advance.onclick=()=>{open(index+1);if(!remote)void play()}
     $('#airResult').append(advance)
   }
 }
 $('#playMusic').onclick=()=>paused()?void play():pause()
 $('#restartTrack').onclick=()=>{pause();move(0);parse();void play()}
 $('#repeatLine').onclick=()=>{
   if(!cues[active])return
   answers[active]='';move(cues[active].start);seek();void play()
 }
 speed.onchange=()=>{rate();stage.focus()}
 hold.onchange=()=>{stage.focus();if(waiting&&!hold.checked)void play()}
 function key(e:KeyboardEvent){
   if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
   if(e.key==='Escape'){pause();return}
   if(e.target!==stage||e.key.length!==1&&e.key!=='Backspace')return
   e.preventDefault()
   if(paused()&&!waiting||done||e.repeat)return
   tick()
   const cue=cues[active]
   if(!cue)return
   const typed=answers[active]
   if(e.key==='Backspace')answers[active]=typed.slice(0,-1)
   else if(typed.length<cue.text.length){
     answers[active]+=e.key;total++
     if(e.key===cue.text[typed.length])correct++
   }
   render()
   if(waiting&&answers[active]===cue.text)void play()
 }
 stage.onclick=()=>stage.focus()
 document.addEventListener('keydown',key)
 field.oninput=()=>{pause();dirty=true;track().lines=field.value;note('Apply edits to reset the score and update the timing.')}
 $('#apply').onclick=()=>{pause();parse();note(cues.length+' timed lines · Play to practise')}
 $<HTMLInputElement>('#copy').onchange=e=>{
   const input=e.target as HTMLInputElement,file=input.files?.[0]
   input.value=''
   const song=track()
   if(!file||!song.pick)return
   list.push({file,name:song.pick.title+' · local file',lines:song.lines,pick:song.pick})
   open(list.length-1)
   note('Playing your file. Check timing or transcribe your local audio. The YouTube version stays in the playlist.')
 }
 $<HTMLInputElement>('#tracks').onchange=e=>{
   const files=e.target as HTMLInputElement,first=list.length
   for(const file of Array.from(files.files||[]))list.push({file,name:file.name,lines:''})
   files.value=''
   if(first<list.length)open(first)
 }
 $('#tune').onclick=()=>{
   try{
     const u=new URL($<HTMLInputElement>('#stream').value)
     if(u.protocol!=='https:'||u.username||u.password)throw Error()
     list.push({name:u.hostname,url:u.href,lines:''})
     if(!open(list.length-1))void play()
   }catch{note('Enter a direct HTTPS media address without credentials.')}
 }
 $<HTMLInputElement>('#lyrics').onchange=async e=>{
   const source=e.target as HTMLInputElement,f=source.files?.[0],song=track()
   if(!f)return
   if(f.size>250000)return void note('Use a caption file under 250 KB.')
   stopWork();pause()
   try{
     const text=await f.text()
     if(track()!==song||!stage.isConnected)return
     field.value=text;parse();note(cues.length+' lines imported · Review, then press Play.')
   }catch{note('Unable to read captions.')}
   source.value=''
 }
 $('#exportLines').onclick=()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([field.value],{type:'text/plain'}))
   a.download='typo-timing.txt';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 $('#listen').onclick=async()=>{
   if(work){stopWork();note('Transcription cancelled.');return}
   const file=track().file
   if(!file||!duration()||duration()>600)return void note('Load a local clip up to 10 minutes or use timed lyrics.')
   if(field.value.trim()&&!confirm('Replace current lyrics with an English transcript?'))return
   video.pause()
   const job=work=new AbortController()
   const original=field.value
   button('listen').textContent='Cancel'
   try{
     const lines=await transcribe(file,job.signal,note)
     if(work!==job)return
     if(field.value!==original)return void note('Edits preserved. Try transcription again to replace them.')
     field.value=lines;parse();note('Review the words and timings before playing.')
   }catch(e){if(work===job)note('Transcription unavailable. '+(e as Error).message+' Import timed lyrics instead.')}
   finally{if(work===job)stopWork()}
 }
 cleanups.add(()=>{
   header.removeEventListener('click',syncMute)
   remote?.close()
   ++tuning;hls?.destroy()
   stopWork();document.removeEventListener('keydown',key)
   video.onerror=video.onplay=video.onpause=video.onended=video.onseeked=video.onloadedmetadata=null
   video.pause();video.removeAttribute('src');video.load()
   cancelAnimationFrame(frame)
   if(url)URL.revokeObjectURL(url)
 })
 open(0)
}
