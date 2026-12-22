import {station} from './station'
import {cleanups,data} from './state'

// Orbit only the station. Lesson and arcade cameras stay calibrated to the display.
export function tourCamera(landing:boolean){
 const controller=new AbortController(),signal=controller.signal
 let yaw=0,lift=0,scale=1,drag=false,moved=false,x=0,y=0
 const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
 function apply(){
   if(!station||station.getView()!=='home')return
   if(landing){station.viewer.enabled=scrollY<innerHeight&&!document.hidden;if(!station.viewer.enabled)return}
   const t=landing&&data.motion?clamp(scrollY/innerHeight,0,1):0
   const r=innerWidth/innerHeight
   const d=3.5*scale*Math.max(1,1.45/r)
   const a=yaw+.54*t
   const offset=-.462*Math.max(1.45,r)*scale
   station.lookFrom([offset+Math.sin(a)*d,1.89+lift+.65*t,Math.cos(a)*d],[offset,1.12,0],44)
 }
 function clear(){yaw=lift=0;scale=1;apply()}
 const nav=document.querySelector('.deskTools')!
 nav.insertAdjacentHTML('beforeend','<button id="resetRoom" title="Drag the room to turn. Scroll to zoom.">Reset view</button>')
 document.querySelector<HTMLButtonElement>('#resetRoom')!.onclick=clear
 const inRoom=(e:MouseEvent)=>document.body.classList.contains('immersive')&&!(e.target as Element).closest('#dialPopup,a,header,button,dialog,.introText,.cityGuide')
 window.addEventListener('pointerdown',e=>{
   if(e.defaultPrevented||e.button||!inRoom(e))return
   moved=false;drag=true;x=e.clientX;y=e.clientY
 },{signal})
 window.addEventListener('pointermove',e=>{
   if(!drag)return
   if(!moved&&Math.hypot(x-e.clientX,y-e.clientY)<5)return
   moved=true
   yaw=clamp(yaw+(x-e.clientX)*.005,-1.15,1.15)
   lift=clamp(lift+(e.clientY-y)*.004,-.74,1.26)
   x=e.clientX;y=e.clientY;apply()
 },{signal})
 window.addEventListener('pointerup',()=>{drag=false},{signal})
 window.addEventListener('pointercancel',()=>{drag=false;moved=false},{signal})
 window.addEventListener('click',e=>{if(moved&&inRoom(e)){e.stopImmediatePropagation();e.preventDefault()}moved=false},{capture:true,signal})
 window.addEventListener('wheel',e=>{
   if(e.defaultPrevented||landing||!inRoom(e)||e.ctrlKey)return
   e.preventDefault();scale=clamp(scale+Math.sign(e.deltaY)*.07,.69,1.35);apply()
 },{signal,passive:false})
 for(const event of ['stationready','resize','scroll','pageshow'])window.addEventListener(event,apply,{signal})
 apply()
 document.addEventListener('visibilitychange',apply,{signal})
 cleanups.add(()=>controller.abort())
}
