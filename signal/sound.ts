import {talking} from './station'
import {data} from './state'
let ctx:AudioContext|undefined
let beat=0
const channels:GainNode[]=[]
export function mix(){
 if(!ctx)return
 channels.forEach((gain,i)=>gain.gain.setTargetAtTime(data.mute?0:data.volume[i]/100,ctx!.currentTime,.02))
}
let speech=0
function note(hz:number,duration:number,channel:number,at=0,wave:OscillatorType='sine',end=hz){
 if(!ctx||data.mute||!data.volume[channel])return
 const t=ctx.currentTime+at
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=wave
 o.frequency.setValueAtTime(hz,t)
 o.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(.0001,t)
 g.gain.linearRampToValueAtTime(channel===2?.06:.2,t+.005)
 g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(channels[channel])
 o.start(t)
 o.stop(t+duration)
}
export function wake(){
 if(!window.AudioContext)return
 if(!ctx){
   ctx=new AudioContext()
   for(let i=0;i<3;i++){
     const gain=ctx.createGain()
     gain.connect(ctx.destination)
     channels.push(gain)
   }
   mix()
 }
 if(ctx.state==='suspended')void ctx.resume()
}
window.addEventListener('pointerdown',wake)
window.addEventListener('keydown',wake)
window.addEventListener('click',e=>{
 if((e.target as Element).closest('a,button'))fx('tap')
})
export function keySound(ok:boolean){
 const hz=410+Math.random()*85
 note(hz,.06,0,0,'triangle',88)
 note(1800,.025,0,.018,'sine',260)
 if(!ok)note(178,.18,1,0,'triangle',85)
}
const chords={tap:[580,770],win:[330,495,660,831,990],retry:[392,330],radio:[1230,820,1230],pause:[494,392],hit:[660,880],start:[262,392,524]}
export function fx(sound:keyof typeof chords){
 chords[sound].forEach((hz,i)=>note(hz,sound==='tap'?.07:.25,1,i*(sound==='tap'?.035:.085),'triangle'))
}
setInterval(()=>{
 if(document.hidden||!data.volume[2])return
 const root=[110,87.31,130.81,98][Math.floor(beat/8)%4]
 note(root*[2,3,4,5,3,4,6,3][beat%8],1.4,2)
 if(beat%4===0)note(root,2,2)
 beat++
},430)
export function silence(){
 speech++
 talking('',false)
 window.speechSynthesis?.cancel()
}
export function speak(name:string,text:string){
 silence()
 fx('radio')
 talking(name,true)
 const ticket=speech
 const fallback=window.setTimeout(()=>{if(ticket===speech)talking(name,false)},Math.max(900,text.length*53))
 if(!window.speechSynthesis||!data.volume[3]||data.mute)return
 const id=speech
 setTimeout(()=>{
   if(id!==speech||data.mute)return
   const u=new SpeechSynthesisUtterance(text)
   const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')&&v.localService)
   const high=['Mira','Vela'].includes(name)
   u.lang='en-US'
   u.voice=voices[high?1:0]??voices[0]??null
   u.pitch=high?1.1:.91
   u.rate=.95
   u.volume=data.volume[3]/100
   u.onstart=()=>{if(id===speech){clearTimeout(fallback);talking(name,true)}}
   u.onend=u.onerror=()=>{if(id===speech)talking(name,false)}
   speechSynthesis.speak(u)
 },320)
}
