import {main,$,data,save,cleanups} from './state'
import {station} from './station'
import './travel.css'

type Point=[number,number,number]
export function spacewalk(){
 document.title='Typo • Outside the studio'
 main.innerHTML=`<section class="flightDeck" aria-label="Spacewalk">
 <div class="flightBar"><a href="#home">← Studio</a><output id="navPoint">Leaving the studio…</output><a href="#orbit">Planet chart</a><a href="#night" id="downlink" hidden>Visit district ↗</a></div>
 <div class="flightPad"><div class="flightHelp">WASD to fly · Drag to look · Q / E altitude · Esc to dock</div>
 <div class="flightButtons"><button data-face="earth">Earth</button><button data-face="relay">Relay</button><button data-face="home">Station</button></div>
 <div class="flightButtons">${['a','w','s','d','q','e'].map((key,i)=>`<button data-move="${key}" aria-label="${['Left','Forward','Reverse','Right','Down','Up'][i]}">${['←','↑','↓','→','−','+'][i]}</button>`).join('')}</div></div></section>`
 const pad=$('.flightDeck'),note=$('#navPoint')
 const scope=new AbortController(),opts={signal:scope.signal},held=new Set<string>()
 const eye:Point=[0,2.27,-5],earth:Point=[6.24,4.72,-21.54],relay:Point=[-4,2,-10]
 let yaw=0,pitch=0,start=0,previous=0,frame=0,drag=-1,x=0,y=0
 const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
 function face([a,b,c]:Point){
   yaw=Math.atan2(a-eye[0],eye[2]-c)
   pitch=Math.atan2(b-eye[1],Math.hypot(a-eye[0],eye[2]-c))
 }
 face(earth)
 const release=()=>{held.clear();drag=-1}
 window.addEventListener('blur',release,opts)
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return
   if(e.key==='Escape')location.hash='home'
   held.add(e.key.toLowerCase())
 },opts)
 window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),opts)
 pad.querySelectorAll<HTMLButtonElement>('[data-move]').forEach(b=>{
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.move!)}
   b.onlostpointercapture=()=>held.delete(b.dataset.move!)
 })
 pad.querySelectorAll<HTMLButtonElement>('[data-face]').forEach(b=>b.onclick=()=>face(b.dataset.face==='earth'?earth:b.dataset.face==='relay'?relay:[0,1.6,0]))
 pad.onpointerdown=e=>{
   if((e.target as Element).closest('a,button'))return
   pad.setPointerCapture(e.pointerId);drag=e.pointerId;x=e.clientX;y=e.clientY
 }
 pad.onpointermove=e=>{
   if(drag!==e.pointerId)return
   yaw-=(e.clientX-x)*.005;pitch=clamp(pitch+(e.clientY-y)*.005,-1.38,1.38)
   x=e.clientX;y=e.clientY
 }
 pad.onlostpointercapture=e=>{if(e.pointerId===drag)drag=-1}
 function tick(time:number){
   frame=requestAnimationFrame(tick)
   if(!station||!document.body.classList.contains('immersive')){
     note.textContent='3D needed · Switch to 3D at the studio or open Planet chart'
     return
   }
   if(!start)start=time
   const dt=Math.min(.06,(time-previous)/1000);previous=time
   const t=data.motion?(time-start)/1000:4
   if(t<2.6){
     note.textContent='Airlock · crossing the window'
     const u=clamp((t-.75)/1.85,0,1),z=3.5-8.5*u*u*(3-2*u)
     station.lookFrom([0,2.27,z],[0,2.27,z-2],60)
     return
   }
   const axis=(a:string,b:string)=>Number(held.has(a))-Number(held.has(b))
   const f=axis('w','s'),r=axis('d','a'),up=axis('e','q')
   const scale=dt*4/Math.max(1,Math.hypot(f,r,up))
   const dx=Math.sin(yaw),dz=-Math.cos(yaw),p=Math.cos(pitch)
   const next:Point=[clamp(eye[0]+(dx*f*p-dz*r)*scale,-15,15),clamp(eye[1]+(Math.sin(pitch)*f+up)*scale,-7,12),clamp(eye[2]+(dz*f*p+dx*r)*scale,-32,-2.25)]
   const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
   if(distance(next,earth)>4.1&&distance(next,relay)>.8)Object.assign(eye,next)
   station.lookFrom(eye,[eye[0]+dx*p,eye[1]+Math.sin(pitch),eye[2]+dz*p],63)
   const range=distance(eye,relay)
   if(range<2&&!data.extra.relayVisit){data.extra.relayVisit=1;save()}
   const message=data.extra.relayVisit?'Relay online · Night Owl signal received':'Find the gold relay · '+range.toFixed(1)+' m'
   if(note.textContent!==message){
     note.textContent=message
     $('#downlink').hidden=!data.extra.relayVisit
   }
 }
 frame=requestAnimationFrame(tick)
 cleanups.add(()=>{scope.abort();cancelAnimationFrame(frame);station?.clearLookFrom()})
}
