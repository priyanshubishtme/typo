import {delivery} from './performance'
import {talking} from './station'
import {data} from './state'
let ctx:AudioContext|undefined
let beat=0
let impulse:AudioBuffer|undefined
let speaking=false
let synth:SpeechSynthesisUtterance|undefined
const announce=(message:string)=>{
 const status=document.getElementById('voiceState')
 if(status)status.textContent=message
}
function actor(name:string,active:boolean){
 if(!active)delivery.end()
 speaking=active
 document.body.dataset.talking=String(active)
 talking(name,active)
 mix()
}
const channels:GainNode[]=[]
export function mix(){
 if(!ctx)return
 channels.forEach((gain,i)=>gain.gain.setTargetAtTime(data.mute||i===2&&document.body.dataset.page==='music'?0:data.volume[i]/100*(speaking&&i===2?.18:1),ctx!.currentTime,.02))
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
   ctx=new AudioContext({latencyHint:'interactive'})
   impulse=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.33),ctx.sampleRate)
   const samples=impulse.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1
   for(let i=0;i<3;i++){
     const gain=ctx.createGain()
     gain.connect(ctx.destination)
     channels.push(gain)
   }
   mix()
 }
 if(ctx.state==='suspended')void ctx.resume()
}
function texture(channel:number,hz:number,level:number,length:number,delay=0,pan=0){
 if(!ctx||data.mute||!data.volume[channel]||!impulse)return
 const t=ctx.currentTime+delay
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 const amp=ctx.createGain(),position=ctx.createStereoPanner()
 src.buffer=impulse
 filter.type='bandpass'
 filter.frequency.value=hz
 filter.Q.value=1.4
 position.pan.value=pan
 amp.gain.setValueAtTime(level,t)
 amp.gain.exponentialRampToValueAtTime(.0001,t+length)
 src.connect(filter).connect(amp).connect(position).connect(channels[channel])
 src.start(t)
 src.stop(t+length+.01)
}
window.addEventListener('pointerdown',wake)
window.addEventListener('keydown',wake)
window.addEventListener('click',e=>{
 if((e.target as Element).closest('a,button'))fx('tap')
})
export function keySound(ok:boolean,key='f'){
 const space=key===' ',erase=key==='Backspace'
 const pitch=(space?147:erase?256:345)+Math.random()*44
 const left='qwertasdfgzxcvb12345'.includes(key.toLowerCase())
 const pan=space?0:left?-.25:.25
 // Mechanical switch, body resonance and the quieter return of the spring.
 texture(0,space?900:3600,.44,.04,0,pan)
 texture(0,5300,.19,.027,.034,pan)
 note(pitch,.064,0,0,'triangle',pitch*.43)
 note(pitch*3,.027,0,.023,'sine',pitch*.9)
 if(!ok){
   note(180,.24,1,0,'triangle',71)
   note(120,.14,1,.03,'triangle',69)
 }
}
export function cue(game:number){
 const pitches=[740,392,220,988,584,880,523,659,784]
 const f=pitches[game]
 texture(1,[2200,980,1300,4800,2100,3600,1500][game],.16,.17)
 note(f,.12,1,0,'sine',f*(game===0?1.65:1.05))
 note(f*1.5,.18,1,.065,'triangle')
 if(game===2)texture(1,3800,.18,.14,.08)
 if(game===4)note(f*2,.19,1,.14)
}
const chords={tap:[580,770],win:[330,495,660,831,990],retry:[392,330],radio:[1230,820,1230],pause:[494,392],hit:[660,880],start:[262,392,524]}
export function fx(sound:keyof typeof chords){
 if(sound==='radio')texture(1,2100,.18,.25)
 if(sound==='win')texture(1,380,.16,.24)
 chords[sound].forEach((hz,i)=>note(hz,sound==='tap'?.07:.25,1,i*(sound==='tap'?.035:.085),'triangle'))
}
const music=[
 [110,165,220,261.63,329.63,493.88],
 [87.31,130.81,174.61,220,261.63,392],
 [130.81,196,261.63,329.63,392,523.25],
 [98,146.83,196,246.94,329.63,440]
]
setInterval(()=>{
 if(document.hidden||document.body.dataset.page==='music'||!ctx||!data.volume[2]||data.mute)return
 const chord=music[(Math.floor(beat/12)+data.radio)%music.length].map(f=>f*[1,.75,1.125][data.radio])
 const step=beat%12
 if(!step){
   note(chord[0],4.6,2)
   note(chord[1],4.4,2,.12)
   note(chord[3],3.6,2,.24)
 }
 const j=[[2,-1,4,5,-1,3,4,-1,2,3,-1,-1],[1,2,-1,4,-1,1,3,-1,5,4,3,-1],[3,-1,-1,1,-1,3,2,-1,-1,4,-1,-1]][data.radio][step]
 if(j>=0)note(chord[j]*2,1.55,2)
 if(document.body.dataset.page==='games'||data.radio===1){
   if(step%3===0)note(102,.22,2,0,'sine',44)
   if(step%2)texture(2,6300,.12,.1)
 }
 beat++
},365)
export function tune(){
 wake()
 mix()
 beat=0
 fx('radio')
 note([440,330,495][data.radio],1.4,2,.16)
}
export function silence(){
 speech++
 actor('',false)
 if(synth)window.speechSynthesis?.cancel()
 synth=undefined
}
export function speak(name:string,text:string){
 silence()
 fx('radio')
 delivery.begin(text,performance.now())
 actor(name,true)
 const id=speech
 const fallback=window.setTimeout(()=>{if(id===speech)actor(name,false)},Math.max(900,text.length*68))
 if(!window.speechSynthesis||!data.volume[3]||data.mute){
   announce(data.mute||!data.volume[3]?'Voice muted':'Speech is unavailable. Captions stay on.')
   return
 }
 announce('Connecting to the station…')
 window.speechSynthesis.getVoices()
 setTimeout(()=>{
   if(id!==speech||data.mute)return
   const u=synth=new SpeechSynthesisUtterance(text)
   const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')&&v.localService)
   const style:Record<string,[number,number,number]>={Norman:[0,.79,.95],Kabir:[0,.94,.98],Mira:[1,1.06,.95],Cook:[0,.8,.91],Vela:[2,1.15,1.02]}
   const [which,pitch,rate]=style[name]??style.Vela
   const preferred:Record<string,RegExp>={Norman:/Mark|George/i,Mira:/Zira|Samantha|Hazel/i,Kabir:/David|Daniel/i,Cook:/Mark|Alex/i,Vela:/Aria|Victoria|Zira/i}
   u.voice=voices.find(v=>preferred[name]?.test(v.name))??voices[which%Math.max(1,voices.length)]??null
   u.lang=u.voice?.lang||'en-US'
   u.pitch=pitch
   u.rate=rate
   u.volume=data.volume[3]/100
   u.onboundary=e=>{
     if(id===speech&&e.name==='word')delivery.word(e.charIndex,performance.now())
   }
   u.onstart=()=>{
     if(id!==speech)return
     delivery.begin(text,performance.now())
     clearTimeout(fallback)
     actor(name,true)
     announce('Speaking · '+(u.voice?.name||'System voice'))
   }
   const finish=(message:string)=>{
     if(id!==speech)return
     synth=undefined
     actor(name,false)
     announce(message)
   }
   u.onend=()=>finish('Voice ready')
   u.onerror=()=>finish('Voice unavailable. Captions stay on.')
   speechSynthesis.speak(u)
 },310)
}
