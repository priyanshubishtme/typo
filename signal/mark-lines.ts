import {$,cleanups} from './state'
import {captions,stamp} from './captions'

// Use independent playback so scrubbing while marking lines never affects a score.
export function connectTiming(player:HTMLVideoElement,field:HTMLTextAreaElement){
 const editor=$<HTMLDialogElement>('#editor')
 const audio=$<HTMLAudioElement>('#timingAudio')
 const panel=$('#timingPanel'),message=$('#editor .warning')
 const start=$<HTMLButtonElement>('#startTiming'),mark=$<HTMLButtonElement>('#markLine')
 const undo=$<HTMLButtonElement>('#undoLine'),finish=$<HTMLButtonElement>('#finishTiming')
 const offset=$<HTMLInputElement>('#offset')
 let lines:string[]=[],points:number[]=[]
 function update(){
   const n=points.length
   $('#timingPosition').textContent=n+' / '+lines.length+' marked'
   $('#timingLine').textContent=lines[n]??'All lines timed'
   $('#timingNext').textContent=lines[n+1]?'Next · '+lines[n+1]:''
   undo.disabled=n===0
   finish.disabled=n!==lines.length
   mark.disabled=n===lines.length
   if(mark.disabled){audio.pause();finish.focus()}
 }
 function close(){
   panel.hidden=true
   $('#timingInput').hidden=false
   $('#applyRow').hidden=false
   audio.pause()
   audio.removeAttribute('src')
   audio.load()
   lines=[];points=[]
   message.textContent=''
 }
 start.onclick=()=>{
   message.textContent=''
   if(!player.currentSrc||!Number.isFinite(player.duration)) {
     message.textContent='Wait for a recording to load. Live channels cannot be timed.'
     return
   }
   if(!field.value.trim()||field.value.length>250000){
     message.textContent='Paste lyrics first, one line at a time, up to 250 KB.'
     return
   }
   lines=captions(field.value,player.duration).map(c=>c.text)
   if(!lines.length){message.textContent='No lines found. Check your captions.';return}
   panel.hidden=false
   $('#timingInput').hidden=true
   $('#applyRow').hidden=true
   points=[]
   audio.src=player.currentSrc
   audio.playbackRate=player.playbackRate
   audio.volume=player.volume
   audio.muted=player.muted
   update()
   mark.focus()
   void audio.play().catch(()=>{if(!panel.hidden)message.textContent='Press play on the audio bar to listen.'})
 }
 mark.onclick=()=>{
   const t=Math.round(audio.currentTime*100)/100
   if(t<=(points.at(-1)??-1)||t>=player.duration){
     message.textContent='Move past the previous mark and before the end of the track.'
     return
   }
   message.textContent=''
   points.push(t)
   update()
 }
 mark.onkeydown=e=>{
   if(e.code!=='Space')return
   e.preventDefault()
   if(!e.repeat)mark.click()
 }
 undo.onclick=()=>{
   const t=points.pop()
   if(t===undefined)return
   message.textContent=''
   audio.currentTime=Math.max(points.at(-1)??0,t-2)
   update()
   mark.focus()
 }
 finish.onclick=()=>{
   if(lines.length!==points.length)return
   field.value=lines.map((s,i)=>'['+stamp(points[i])+'] '+s).join('\n')
   offset.value='0'
   close()
   $('#apply').focus()
 }
 $('#cancelTiming').onclick=()=>{close();start.focus()}
 editor.addEventListener('close',close)
 cleanups.add(()=>{editor.removeEventListener('close',close);audio.pause();audio.removeAttribute('src');audio.load()})
}
