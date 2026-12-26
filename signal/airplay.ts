import {connectTiming} from './mark-lines'
import {notices} from './night-records'
import {speak,silence} from './sound'
import {$,main,cleanups,clock,esc,data} from './state'
import {captions,lrc,targetAt,type Cue} from './captions'
import {demo} from './demo-track'
import {transcribe} from './listen'
import {library,type Track} from './library'
import {practice} from './prompts'
import {shell,glyph} from './media-shell'
import {MediaSession,saveRound} from './media-session'
import './airplay.css'

export function airplay(){
 main.innerHTML=shell()
 const video=$<HTMLVideoElement>('#movie'),stage=$('#typingStage'),field=$<HTMLTextAreaElement>('#lines')
 const input=$<HTMLInputElement>('#singInput')
 const sheet=$<HTMLDialogElement>('#pickSheet'),shelf=$('#library')
 const narrow=matchMedia('(max-width:839px)')
 function dock(){
   sheet.close()
   if(narrow.matches)sheet.append(shelf)
   else sheet.after(shelf)
 }
 dock()
 narrow.addEventListener('change',dock)
 cleanups.add(()=>narrow.removeEventListener('change',dock))
 $('#dismissLibrary').onclick=()=>sheet.close()
 shelf.addEventListener('click',e=>{
   if(sheet.open&&(e.target as Element).closest('.addLocal')){
     e.preventDefault()
     sheet.close()
     $('#tracks').click()
   }
 })
 const hold=$<HTMLInputElement>('#hold'),speed=$<HTMLSelectElement>('#speed'),slider=$<HTMLInputElement>('#seek')
 const dialog=(s:string)=>$<HTMLDialogElement>('#'+s)
 const btn=(s:string)=>$<HTMLButtonElement>('#'+s)
 const note=(msg:string)=>$('#airNote').textContent=msg
 const duration=()=>Number.isFinite(video.duration)?video.duration:0
 let tuning=0,frame=0,active=-2,waiting=false,done=false,url='',run='',disposed=false
 let session=new MediaSession([]),song:Track,work:AbortController|undefined
 let hls:import('hls.js').default|undefined
 let erased='',painting=-1,spooled=-1
 const tape=$('#tape'),depth=data.graphics!=='2D'&&data.motion
 tape.classList.toggle('depth',depth)
 tape.classList.toggle('still',!data.motion)
 if(depth){
   tape.onpointermove=e=>{
     const box=tape.getBoundingClientRect()
     tape.style.setProperty('--pitch',((.5-(e.clientY-box.top)/box.height)*11)+'deg')
     tape.style.setProperty('--yaw',(((e.clientX-box.left)/box.width-.5)*16)+'deg')
   }
   tape.onpointerleave=()=>{tape.style.removeProperty('--pitch');tape.style.removeProperty('--yaw')}
 }
 const host=$('#stereo'),volume=$<HTMLInputElement>('#mediaVolume')
 let rig:ReturnType<typeof import('./stereo').stereo>|undefined
 let three=data.graphics!=='2D',loadingDeck=false
 video.volume=.55
 volume.oninput=()=>{
   if(data.mute&&+volume.value)$('#mute').click()
   video.volume=+volume.value/100
   stage.focus({preventScroll:true})
 }
 function action(id:string){
   if(id.startsWith('Volume')){
     volume.value=String(+volume.value+(id==='Volume up'?10:-10))
     volume.dispatchEvent(new Event('input'))
   }else btn(id).click()
 }
 function fallback(){
   three=false;rig?.dispose();rig=undefined
   present()
   note('Using the standard player on this device.')
 }
 function present(){
   const active=three&&!!rig&&!song.live
   const wide=!!song.video
   $('.airplay').classList.toggle('physical',active)
   $('.airplay').classList.toggle('watching',wide)
   if(!wide)setCinema(false)
   $('#wideTV').hidden=!wide
   $('#watchFilm').hidden=!wide||!!song.live||!video.paused||video.currentTime>0


   $('#angle').hidden=!active
   $('#rigTip').textContent=active?(wide?'Drag to turn the TV':'Drag the tape to seek · Drag the case to turn'):''
   $('#angle').onclick=()=>rig?.reset()

   tape.hidden=!!song.video||active
   video.controls=false
   video.hidden=!song.video||active
   host.hidden=!active
   rig?.show(song.title,!!song.video,active)
   if(three&&!rig&&!loadingDeck&&!song.live){
     loadingDeck=true
     import('./stereo').then(({stereo})=>{
       if(disposed)return
       rig=stereo(host,video,action,fallback,jump)
       present()
     }).catch(()=>{if(!disposed)fallback()}).finally(()=>loadingDeck=false)
   }
 }
 function setCinema(wide:boolean){
   $('.airplay').classList.toggle('cinema',wide)
   $('#leaveTV').hidden=!wide
   $('.airplay').setAttribute('aria-label',wide?'Expanded video and typing practice':'Media player')
   if(wide) $('.airplay').scrollTop=0
   document.querySelector('header')!.inert=wide
   $('#wideTV').textContent=wide?'Exit cinema':'Expand TV'
   $('#wideTV').setAttribute('aria-pressed',String(wide))
 }
 cleanups.add(()=>{document.querySelector('header')!.inert=false})
 $('#leaveTV').onclick=()=>{setCinema(false);$('#wideTV').focus()}
 $('#watchFilm').onclick=()=>{jump(0);void play(false)}
 video.onclick=()=>btn('playMusic').click()
 $('#wideTV').onclick=()=>{setCinema(!$('.airplay').classList.contains('cinema'));stage.focus({preventScroll:true})}

 $('#readLine').onclick=()=>{
   const line=session.cues[active]||session.cues.find(c=>c.start>=video.currentTime)
   if(!line&&!session.draft)return note('Add captions or type a line first.')
   video.pause();session.pause()
   if(data.mute||!data.volume[3])return note('Enable sound and narrator volume to read aloud.')
   if(!window.speechSynthesis)return note('Your browser has no speech synthesis.')
   speak('Vela',line?.text||session.draft)
   note('Press Play to stop the voice and continue.')
 }
 const sample=demo()
 const lib=library({file:sample.file,title:'Night orbit',artist:'Typo Studio',id:'demo',genre:'Instrumentals',kind:'Beat drill',lines:sample.lines},open)
 function save(){
   if(song&&run!==erased&&!saveRound(session,song.file||song.live?'My media':song.title,run))note('History unavailable. This session is temporary.')
 }
 function metrics(){
   $('.airMetrics').hidden=false
   const m=session.report()
   const set=(s:string,v:string)=>{const e=$(s);if(e.textContent!==v)e.textContent=v}
   set('#wpm',String(m.wpm??'—'));set('#raw',String(m.raw))
   set('#score',m.accuracy===null?'—':m.accuracy.toFixed(1)+'%')
   set('#errors',String(m.errors??'—'))
   set('#linesDone',session.graded?m.complete+' / '+m.lines:String(session.dictation.length))
 }
 function render(){
   const cue=session.cues[active],typed=session.answers[active]||''
   const next=session.cues[active+1]&&active>=0?session.cues[active+1]:session.cues.find(c=>c.start>video.currentTime)
   const line=$('#nowLine'),preview=!cue&&next&&video.currentTime===0
   painting=-1
   $('.cueIndex').textContent=session.graded?'Line '+Math.min(session.cues.length,Math.max(1,active+1))+' of '+session.cues.length+(cue?'  ·  '+typed.length+' / '+cue.text.length:''):'Dictation'
   stage.classList.toggle('inlineCue',session.graded)
   const answer=session.graded?typed:session.draft
   if(input.value!==answer)input.value=answer
   input.placeholder=done?'Finished':waiting?'Finish this line to continue':video.paused?'Type to start dictation…':cue?'Type the highlighted words…':session.graded?'Listen for the next line…':'Type what you hear…'
   if(done)line.textContent='Track complete'
   else if(!session.graded)line.textContent=''
   else if(!cue)line.textContent=preview?next.text:next?'Get ready…':'Instrumental outro'
   else{
     let n=0
     line.innerHTML=cue.text.split(' ').map((word,k)=>{
       const chars=Array.from((k?' ':'')+word).map(ch=>{
         const i=n++,cls=i<typed.length?typed[i]===ch?'hit':'miss':i===typed.length?'caret':''
         return '<span class="'+cls+'">'+esc(ch)+'</span>'
       })
       return '<span class="phrase">'+chars.join('')+'</span>'
     }).join('')
     const caret=line.querySelector<HTMLElement>('.caret')
     if(caret&&line.scrollHeight>line.clientHeight){
       const box=line.getBoundingClientRect(),cursor=caret.getBoundingClientRect()
       if(cursor.bottom>box.bottom||cursor.top<box.top)
         line.scrollTop+=cursor.top-box.top-(line.clientHeight-cursor.height)/2
     }else line.scrollTop=0
   }
   $('#upNext').textContent=done?'':preview?'Type here to start · Backspace corrects':waiting?'Waiting · Finish this line to resume':!session.graded?'Enter saves a timed line · No reference score':next?'Next  /  '+next.text:''
   btn('repeatLine').disabled=!cue||!!song.live
   btn('nextLine').disabled=!next||!!song.live
   metrics()
 }
 function tick(){
   cancelAnimationFrame(frame)
   const t=video.currentTime,prev=session.cues[active]
   const threshold=prev?Math.min(prev.end,duration()?duration()-.12:Infinity):Infinity
   if(!waiting&&!done&&prev&&hold.checked&&t>=threshold&&!video.seeking&&session.answers[active]!==prev.text&&!video.paused){
     waiting=true;video.pause();render()
   }
   const i=targetAt(session.cues,t)
   if(!waiting&&!done&&active!==i){
     active=i
     if(session.graded&&active<0)session.pause()
     else if(!video.paused)session.resume()
     render()
   }
   if(!song.video&&duration()){
     const amount=Math.round(28*t/duration())
     if(amount!==spooled){
       spooled=amount
       tape.style.setProperty('--left',48-amount+'%')
       tape.style.setProperty('--right',20+amount+'%')
     }
   }
   const cue=session.cues[active]
   if(cue?.words){
     let at=0;while(cue.words[at+1]<=t)at++
     if(painting!==at){painting=at;stage.querySelectorAll('.phrase').forEach((e,k)=>e.classList.toggle('sung',at===k))}
   }
   $<HTMLProgressElement>('#pace').value=cue?(t-cue.start)/(cue.end-cue.start):0
   btn('seekBack').disabled=btn('seekNext').disabled=!duration()||!!song.live
   slider.max=String(duration()||1);slider.value=String(t);slider.disabled=!duration()||!!song.live
   const timing=clock(Math.floor(t))+' / '+(duration()?clock(Math.floor(duration())):song.live?'LIVE':'--:--')
   if($('#timing').textContent!==timing){$('#timing').textContent=timing;metrics()}
   if(!video.paused&&!done)frame=requestAnimationFrame(tick)
 }
 function reset(){
   save()
   const offset=song.offset||0
   const cues=(song.cues||captions(song.lines||'',duration()||Infinity)).map(c=>({...c,
     start:c.start+offset,end:c.end+offset,words:c.words?.map(w=>w+offset)})).filter(c=>c.end>0)
   if(song.genre==='Instrumentals'&&duration())while(cues.length&&cues.at(-1)!.start>=duration())cues.pop()
   run=crypto.randomUUID();session=new MediaSession(cues)
   done=waiting=false;active=-2
   $('#airResult').textContent=''
   $('#source').textContent=cues.length?(song.kind||'Synced lyrics'):'Dictation'
   hold.disabled=!cues.length||!!song.live
   tick()
 }
 function stopWork(){
   work?.abort();work=undefined
   $<HTMLSelectElement>('#speechLang').disabled=false
   btn('listen').textContent='Transcribe'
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
 async function open(item:Track){
   sheet.close()
   if(song){session.pause();save();session=new MediaSession([])}
   song=item
   const id=++tuning
   stopWork();video.pause();hls?.destroy();hls=undefined
   if(url)URL.revokeObjectURL(url)
   url=item.file?URL.createObjectURL(item.file):''
   $('#airTitle').textContent=item.title
   $('#airTitle').title=item.title
   $('#tapeName').textContent=item.title
   $('#artist').textContent=item.artist
   silence();present()
   btn('watchFilm').hidden=!item.video||!!item.live
   video.playbackRate=Number(speed.value)
   $('#speechLang').hidden=$('#listen').hidden=!item.file||item.id==='demo'
   $('#credit').hidden=!!item.live||!!item.file&&item.id!=='demo'
   $('#editText').textContent='Lyrics & sync'
   const loading=!!item.source&&!item.cues&&!item.lines
   btn('watchFilm').disabled=btn('editText').disabled=btn('playMusic').disabled=loading
   video.removeAttribute('src');video.load()
   const src=url||item.record!
   if(item.live&&/\.m3u8($|\?)/i.test(src)&&!video.canPlayType('application/vnd.apple.mpegurl'))void connect(src,id)
   else video.src=src
   if(loading){
     reset();note('Loading synced lyrics…')
     try{
       const response=await fetch(item.subtitles||item.cueFile||'./vocals/'+item.id+'.json')
       if(!response.ok)throw Error()
       const cues:Cue[]=item.subtitles?captions(await response.text(),Infinity):(await response.json()).cues
       if(!cues.length)throw Error()
       if(id!==tuning||disposed)return
       if(!item.lines){item.cues=cues;item.kind=item.id==='dream'?'Synced excerpts · approximate':item.video&&!item.cueFile?'Synced captions':'Synced lyrics'}
     }catch{if(id!==tuning||disposed)return;note('Lyrics unavailable. Drop a caption file to practise.')}
   }
   if(item.genre==='Instrumentals'&&!item.cues&&!item.lines&&!item.source)item.kind='Beat drill'
   reset();btn('watchFilm').disabled=btn('editText').disabled=btn('playMusic').disabled=false
   note(item.kind==='Timed drill'?'Timed practice phrases · No lyric matching. Add your own text in Lyrics & sync.':item.kind==='Beat drill'?'Instrumental · Type the practice lines in time.':session.graded?'Type on the highlighted line. Wait for me pauses playback until you finish.':item.file?'Choose a language and Transcribe, or drop a caption file.':'Drop timed captions or type by ear. Press Enter after each line.')
   if(loading&&!session.graded)note('Timing unavailable. Retry the track or drop captions.')
 }
 video.onloadedmetadata=()=>{
   $('#watchFilm').hidden=!song.video||!!song.live||!video.paused||video.currentTime>0
   video.playbackRate=Number(speed.value)
   // Author-supplied cue sheets take precedence, including in the editor.
   // Generate a backing-track drill only after the real duration is known.
   if(song.kind==='Beat drill'&&!song.lines&&!song.cues&&duration()){
     song.lines=practice(song,duration())
     note('Instrumental · Type the practice lines in time.')
   }
   if(!session.hits&&song.lines&&!song.cues)reset()
   tick()
 }
 video.onerror=()=>{
   if(!video.getAttribute('src')||disposed)return
   note(video.error?.code===2?'Network interrupted. Choose Play to retry.':'This browser could not decode the recording. Try MP4 with H.264 or WebM.')
 }
 function jump(t:number){
   if(song.live||!duration())return
   waiting=done=false
   video.currentTime=Math.max(0,Math.min(t,duration()))
   active=-2;tick()
 }
 async function play(first=true){
   silence()
   if(video.error&&!song.live)video.load()
   if(done){reset();jump(0)}
   const id=tuning
   if(first&&video.currentTime===0&&session.cues[0]?.start>0&&!song.live){
     if(!duration())await new Promise<void>(resolve=>{
       video.addEventListener('loadedmetadata',()=>resolve(),{once:true})
       setTimeout(resolve,4000)
     })
     if(disposed||id!==tuning)return
     jump(Math.max(0,(session.cues[0]?.start||0)))
   }
   waiting=false;if(document.activeElement!==input)stage.focus({preventScroll:true})
   try{await video.play()}catch(e){if(!disposed&&(e as Error).name!=='AbortError')note('Press Play again after the recording loads.')}
 }
 function playback(){
   const live=!video.paused
   $('#watchFilm').hidden=!song.video||!!song.live||live||video.currentTime>0||waiting
   if(live){
     waiting=false;if(!session.graded||active>=0)session.resume()
     if(document.activeElement!==input)stage.focus({preventScroll:true})
     if(!work)note('Escape pauses · Backspace corrects')
   }else if(!waiting||main.querySelector('dialog[open]')){session.pause();save()}
   $('#playMusic').innerHTML=live?glyph.pause+' Pause':glyph.play+' Play'
   $('#onAir').textContent=live?'ON AIR':waiting?'WAIT':'STANDBY'
   $('.receiver').classList.toggle('playing',live)
   tick();render()
   if(live&&!main.querySelector('dialog[open]')&&document.activeElement!==input){
     const panel=$('.lyricPanel')
     if(panel.getBoundingClientRect().bottom>innerHeight)panel.scrollIntoView({block:'nearest',behavior:'instant'})
   }
 }
 video.onplaying=video.onpause=playback
 video.onwaiting=()=>session.pause()
 video.onseeked=()=>{waiting=false;active=-2;tick()}
 video.onended=()=>{
   done=true;session.pause();session.commit();save();render()
   const m=session.report()
   $('#airResult').textContent=m.lines?m.complete+' / '+m.lines+' lines · '+m.matched+' / '+m.total+' characters · '+Math.round(100*m.matched/m.total)+'% coverage':m.hits+' keystrokes · Open Lyrics to replay your timed lines.'
   note(m.hits?'Practice saved in History.':'Press Play to try again.')
 }
 $('#playMusic').onclick=()=>video.paused?void play():video.pause()
 $('#restartTrack').onclick=()=>{video.pause();reset();jump(0);void play()}
 $('#repeatLine').onclick=()=>{
   const cue=session.cues[active]
   if(!cue)return
   session.update(active,'');jump(cue.start);void play(false)
 }
 $('#nextLine').onclick=()=>{const next=session.cues.find(c=>c.start>video.currentTime+.01);if(next){jump(next.start);void play(false)}}
 const skip=(seconds:number)=>{
   if(!song.live&&duration())jump(Math.max(0,Math.min(duration(),video.currentTime+seconds)))
   stage.focus({preventScroll:true})
 }
 $('#seekBack').onclick=()=>skip(-15)
 $('#seekNext').onclick=()=>skip(15)
 slider.oninput=()=>jump(Number(slider.value))
 slider.onchange=()=>stage.focus()
 speed.onchange=()=>{video.playbackRate=Number(speed.value);stage.focus()}
 hold.onchange=()=>{stage.focus();if(waiting&&!hold.checked)void play(false)}
 function key(e:KeyboardEvent){
   if($('.airplay').hidden)return
   if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||main.querySelector('dialog[open]'))return
   if(e.key==='Escape'&&$('.airplay').classList.contains('cinema')){btn('leaveTV').click();return}
   if((e.target===stage||e.target===input)&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();skip(e.key==='ArrowLeft'?-15:15);return
   }
   if(e.key==='Escape'){waiting=false;video.pause();playback();render();return}
   const idle=!done&&!$('.airplay').hidden&&e.target===document.body
   if((e.target!==stage&&e.target!==input&&!idle)||e.key.length!==1&&!['Backspace','Enter'].includes(e.key))return
   e.preventDefault()
   if(!e.repeat)submit(e.key)
 }
 document.addEventListener('keydown',key)
 stage.onclick=()=>{
   input.focus()
   if(!session.graded&&video.paused&&!waiting&&!done&&!btn('playMusic').disabled)void play()
 }
 input.onpaste=e=>e.preventDefault()
 input.ondrop=e=>e.preventDefault()
 input.onbeforeinput=e=>{
   if(e.isComposing)return
   e.preventDefault()
   if(e.inputType==='deleteContentBackward')submit('Backspace')
   else if(e.inputType==='insertText'&&e.data)for(const c of e.data)submit(c)
 }
 let composing=false
 input.addEventListener('compositionstart',()=>{composing=true})
 input.addEventListener('compositionend',e=>{
   composing=false
   for(const ch of e.data||'')submit(ch)
   render()
 })
 input.oninput=()=>{if(!composing)render()}
 function submit(k:string){
   if(done||btn('playMusic').disabled)return
   const starting=video.paused&&!waiting
   if(starting&&k.length===1)void play()
   tick()
   const index=active<0&&video.currentTime===0&&session.graded?0:active
   if(session.graded&&index<0&&k.length===1){
     note('Listen for the next line. Typing resumes when it appears.')
     return
   }
   session.key(index,k,video.currentTime)
   render()
   if(waiting&&session.answers[active]===session.cues[active]?.text)void play(false)
 }
 const modal=(s:string)=>{session.pause();video.pause();dialog(s).showModal()}
 main.querySelectorAll<HTMLButtonElement>('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog')!.close())
 $('#findPicks').onclick=()=>{video.pause();session.pause();if(narrow.matches)sheet.showModal();else shelf.scrollIntoView()}
 $('.libSearch input').onfocus=()=>video.pause()
 $('#liveTV').onclick=()=>modal('live')
 $('#tune').onclick=()=>{
   try{
     const u=new URL($<HTMLInputElement>('#stream').value)
     if(u.protocol!=='https:'||u.username||u.password||/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname))throw Error()
     dialog('live').close()
     lib.add([{title:u.hostname,artist:'Live TV',record:u.href,video:true,live:true,genre:'Stream',id:crypto.randomUUID()}])
     if(!/\.m3u8$/i.test(u.pathname)||video.canPlayType('application/vnd.apple.mpegurl'))void play()
   }catch{$('#live .warning').textContent='Enter a direct HTTPS media address without credentials.'}
 }
 $('#credit').onclick=()=>{
   const original=!song.source&&(song.video||song.id==='demo'||song.id.startsWith('studio-'))
   $('#creditText').innerHTML=original?'<p>'+esc(song.title)+' · Original Typo production</p>':'<p>'+esc(song.title+' · '+song.artist)+'</p><a href="'+(song.source||'https://incompetech.com/music/royalty-free/index.html?isrc='+song.id)+'" target="_blank" rel="noopener">Recording source ↗</a><a href="'+(song.license||'https://creativecommons.org/licenses/by/4.0/')+'" target="_blank" rel="noopener">Rights & license ↗</a>'+(notices.has(song.id)?'<p>'+esc(notices.get(song.id)!)+'</p>':song.subtitles?'<p>'+(song.id==='dream'?'© 2006 Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org · CC BY 2.5 · Selected dialogue timed by Typo using local speech recognition. Approximate cues.':'© Blender Foundation | '+(song.id==='sintel'?'www.sintel.org':'www.tearsofsteel.org')+' · CC BY 3.0 · English subtitles from Blender.')+' Full film transcoded for browser playback.</p>':song.source?'<p>Timing data from JamendoLyrics. The lyrics were grouped into short lines. Audio unchanged.</p>':'')
   modal('credits')
 }
 connectTiming(video,field)
 $('#editText').onclick=()=>{
   $('#startTiming').hidden=!!song.live
   field.value=song.lines||(song.cues?lrc(song.cues):'')
   $<HTMLInputElement>('#offset').value=String(song.offset||0)
   $('#editor .warning').textContent=''
   btn('dictate').hidden=!session.dictation.length&&!session.draft
   modal('editor')
 }
 $('#dictate').onclick=()=>{session.commit();field.value=session.dictation.join('\n')}
 function apply(text:string,offset=0,kind='Imported lyrics'){
   const fail=(msg:string)=>{note(msg);$('#editor .warning').textContent=msg}
   if(text.length>250000)return fail('Use a caption file under 250 KB.')
   const timed=captions(text,Infinity).length>0
   if(!captions(text,duration()||Infinity).length)return fail('Check the caption format, duration or timestamps.')
   if(!Number.isFinite(offset)||Math.abs(offset)>300)return fail('Enter a shift between -300 and 300 seconds.')
   stopWork();video.pause()
   if(!song.cues||lrc(song.cues)!==text){
     song.cues=undefined;song.lines=text;song.kind=timed?kind:'Estimated timing'
   }
   song.offset=offset;reset();lib.render();lib.update(song);jump(0)
   dialog('editor').close();note('Ready. Press Play to start with the first line.')
 }
 $('#apply').onclick=()=>apply(field.value,Number($<HTMLInputElement>('#offset').value))
 $('#exportLines').onclick=()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([field.value],{type:'text/plain'}))
   a.download='typo-timing.txt';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 async function receive(files:File[]){
   if(!files.length)return
   const text=files.filter(f=>/\.(lrc|srt|vtt|txt)$/i.test(f.name))
   const media=files.filter(f=>/^(audio|video)\//.test(f.type)||/\.(mp3|wav|ogg|m4a|flac|mp4|webm|mov)$/i.test(f.name))
   const base=(f:File)=>f.name.replace(/\.[^.]+$/,'').toLowerCase()
   const id=tuning
   try{
     if(text.some(f=>f.size>250000))throw Error('Captions must be under 250 KB.')
     if(!media.length&&text.length===1){
       const value=await text[0].text()
       if(!disposed&&id===tuning)apply(value)
       return
     }
     if(!media.length)throw Error('Drop a playable song, video or one caption file.')
     const tracks:Track[]=[]
     for(const file of media){
       const sub=text.find(f=>base(f)===base(file))||(media.length===1&&text.length===1?text[0]:undefined)
       const lines=await sub?.text()
       const isVideo=file.type.startsWith('video')||/\.(mp4|webm|mov)$/i.test(file.name)
       tracks.push({file,title:file.name,artist:'Local file',video:isVideo,id:crypto.randomUUID(),genre:isVideo?'Video':'Audio',lines,kind:lines?captions(lines,Infinity).length?'Imported lyrics':'Estimated timing':undefined})
     }
     if(!disposed&&id===tuning){dialog('editor').close();lib.add(tracks)}
   }catch(e){note((e as Error).message)}
 }
 for(const name of ['tracks','lyrics']){
   $<HTMLInputElement>('#'+name).onchange=e=>{
     const input=e.target as HTMLInputElement
     void receive(Array.from(input.files||[]));input.value=''
   }
 }
 function drag(e:DragEvent){
   if(!e.dataTransfer?.types.includes('Files'))return
   e.preventDefault()
   $('.airplay').classList.toggle('dragging',e.type!=='drop')
   if(e.type==='drop')void receive(Array.from(e.dataTransfer.files))
 }
 const leave=(e:DragEvent)=>{if(!e.relatedTarget)$('.airplay').classList.remove('dragging')}
 window.addEventListener('dragover',drag);window.addEventListener('drop',drag);window.addEventListener('dragleave',leave)
 $('#listen').onclick=async()=>{
   if(work){stopWork();note('Transcription cancelled.');return}
   const file=song.file
   if(!file||!duration()||duration()>600)return note('Use a clip up to 10 minutes or drop a caption file.')
   video.pause()
   const select=$<HTMLSelectElement>('#speechLang')
   select.disabled=true
   const job=work=new AbortController()
   btn('listen').textContent='Cancel'
   try{
     const text=await transcribe(file,job.signal,note,$<HTMLSelectElement>('#speechLang').value)
     if(work===job){
       note('Transcript ready. Review the lines and apply to start.')
       $('#editText').click()
       field.value=text
       $<HTMLInputElement>('#offset').value='0'
       $('#editor .warning').textContent='Review the timed lines before applying. Close to keep your existing captions.'
     }
   }catch(err){
     if(work===job){
       const reason=err instanceof Error?err.message:''
       note(/^(No |Use )/.test(reason)?reason:'Transcription unavailable. Check your connection for the speech model, or import timed captions.')
     }
   }
   finally{if(work===job)stopWork()}
 }
 $('#past').onclick=()=>{location.hash='music/history'}
 const pauseForReport=()=>{setCinema(false);video.pause();session.pause();save();silence()}
 const eraseCurrent=()=>{erased=run}
 window.addEventListener('mediapause',pauseForReport)
 window.addEventListener('mediaclear',eraseCurrent)
 cleanups.add(()=>{
   window.removeEventListener('mediapause',pauseForReport)
   window.removeEventListener('mediaclear',eraseCurrent)
 })
 const mute=()=>{video.muted=data.mute}
 mute();$('header').addEventListener('click',mute)
 window.addEventListener('pagehide',save)
 cleanups.add(()=>{
   disposed=true;rig?.dispose();silence();++tuning;save();stopWork();hls?.destroy();cancelAnimationFrame(frame)
   window.removeEventListener('pagehide',save);$('header').removeEventListener('click',mute)
   window.removeEventListener('dragover',drag);window.removeEventListener('drop',drag);window.removeEventListener('dragleave',leave)
   document.removeEventListener('keydown',key)
   video.onplaying=video.onpause=video.onwaiting=video.onended=video.onseeked=video.onloadedmetadata=video.onerror=null
   video.pause();video.removeAttribute('src');video.load();if(url)URL.revokeObjectURL(url)
 })
 void open(lib.initial)
}
