import {$,data,save} from './state'
import {patrol,type Point} from './flight-plan'

export function startPatrol(eye:Point,face:(target:Point)=>void,stop:()=>void){
 const trips=document.createElement('div')
 trips.className='flightButtons'
 const flight=$('.flightPad .flightButtons')
 flight.hidden=true
 flight.after(trips)
 trips.innerHTML=`<button id="orient">Face panel</button><button id="inspect">Walk to panel</button><a href="#eva">Fly through window ↗</a><a href="#home">Use desk</a>`
 const modal=document.createElement('dialog')
 modal.innerHTML=`<form><small>PRE-FLIGHT CHECK</small><h2></h2>
 <label>Type the panel reading<b></b><input autocomplete="off" required spellcheck="false" autocapitalize="off"></label>
 <output role="status"></output><div class="actions"><button class="btn hot">Confirm</button><button class="btn" type="button">Back</button></div></form>`
 modal.className='inspectionPanel'
 $('.flightDeck').append(modal)
 const help=$('.flightHelp'),action=$('#inspect'),orient=$('#orient')
 const input=modal.querySelector('input')!,status=modal.querySelector('output')!
 let step=Math.min(3,Math.floor(data.extra.patrol||0)),assist=false
 const target=()=>patrol[step]
 const aim=()=>{if(target())face(target().at)}
 const dist=()=>Math.hypot(target().at[0]-eye[0],target().at[2]-eye[2])
 const stopWalk=()=>{assist=false;stop()}
 orient.onclick=()=>{stopWalk();aim()}
 action.onclick=()=>{
   if(assist){stopWalk();return}
   stopWalk()
   if(step===3){step=0;aim();return}
   aim()
   if(dist()>1.65){assist=true;return}
   modal.querySelector('h2')!.textContent=target().label
   modal.querySelector('b')!.textContent=target().code
   input.value='';status.textContent=''
   modal.showModal()
 }
 modal.querySelector<HTMLButtonElement>('button[type=button]')!.onclick=()=>modal.close()
 modal.querySelector('form')!.onsubmit=e=>{
   e.preventDefault()
   if(input.value.trim().toLowerCase()!==target().code){status.textContent='Check the reading, including spaces.';return}
   data.extra.patrol=Math.max(++step,data.extra.patrol||0)
   save();modal.close();aim()
 }
 return {
   modal,
   cancel:()=>{assist=false},
   tick(dt:number){
     if(step===3){
       if(orient.hidden)return
       orient.hidden=true
       action.textContent='Replay patrol'
       help.textContent='3 / 3 checks complete. The airlock is ready. Fly through the window to send a planet report.'
       return
     }
     orient.hidden=false
     if(assist){
       const gap=dist()
       const pace=Math.min(2*dt,Math.max(0,gap-1.4))/gap
       for(const k of [0,2])eye[k]+=(target().at[k]-eye[k])*pace
       aim()
       if(dist()<=1.41)assist=false
     }
     const near=dist()<=1.65
     const label=assist?'Stop walking':near?'Read panel':'Walk to panel'
     const hint=`Check ${step+1}/3 · ${target().label} · ${dist().toFixed(1)} m · ${near?'Read the panel and type its message.':'Walk with WASD or choose Walk to panel. Drag to look around.'}`
     if(action.textContent!==label)action.textContent=label
     if(help.textContent!==hint)help.textContent=hint
   }
 }
}
