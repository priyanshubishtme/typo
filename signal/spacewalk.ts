import {startPatrol} from './patrol'
import {main,$,data,save,cleanups} from './state'
import {station} from './station'
import './travel.css'

import {flight,gates,targets,type Point} from './flight-plan'
export function spacewalk(walking=false){
 document.title=walking?'Typo • Cabin walk':'Typo • Outside the studio'
 main.innerHTML=`<section class="flightDeck" aria-label="Spacewalk">
 <div class="flightBar"><a href="#home">← Studio</a><output id="navPoint">Leaving the studio…</output><a href="#night" id="downlink" hidden>Visit district ↗</a></div>
 <div id="flightTrack" hidden><strong></strong><progress max="3" value="0" aria-label="Flight rings reached"></progress><span></span></div>
 <div class="flightPad"><div class="flightHelp">Choose a planet. Fly there, match an instrument, then type the reading.</div>
 <div class="flightButtons"><select aria-label="Destination" id="destination">${targets.map((d,i)=>`<option value="${i}">${d.name}</option>`).join('')}</select>
 <button id="pilot">Ring race</button><button hidden id="aim">Face ring</button><button hidden id="cruise">Fly to ring</button><button id="approach">Fly to planet</button><button id="probe">Scan planet</button><button id="steer" aria-expanded="false">Manual controls</button></div>
 <div class="flightButtons manualPad" hidden>${['a','w','s','d','q','e'].map((key,i)=>`<button data-move="${key}" aria-label="${['Left','Forward','Reverse','Right','Down','Up'][i]}">${['←','↑','↓','→','−','+'][i]}</button>`).join('')}</div></div>
 <dialog id="payload"><small>ORBITAL LAB</small><h2></h2><p></p>
 <div id="instruments"></div><div id="slot" role="status">Choose the tool that matches the task.</div>
 <form id="sendReading" hidden><label>Send a reading to Mira. Type <b></b><input required autocomplete="off" autocapitalize="off"></label>
 <button class="btn hot">Transmit</button><output></output></form>
 <button class="btn" id="closeLab">Return to flight</button></dialog></section>`
 const pad=$('.flightDeck'),note=$('#navPoint'),controls=$('.flightPad')
 const scope=new AbortController(),opts={signal:scope.signal},held=new Set<string>()
 const heldPad=$('.manualPad')
 $('#steer').onclick=()=>{heldPad.hidden=!heldPad.hidden;$('#steer').ariaExpanded=String(!heldPad.hidden)}
 const eye:Point=[0,2.27,-5],relay:Point=[-4,2,-10]
 let yaw=0,pitch=0,start=0,previous=0,frame=0,drag=-1,x=0,y=0
 const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
 function face([a,b,c]:Point){
   yaw=Math.atan2(a-eye[0],eye[2]-c)
   pitch=Math.atan2(b-eye[1],Math.hypot(a-eye[0],eye[2]-c))
 }
 const select=$<HTMLSelectElement>('#destination'),lab=$<HTMLDialogElement>('#payload')
 let index=0,approach=false,cruise=false
 const assist=$('#cruise'),track=$('#flightTrack')
 const meter=track.querySelector('progress')!,heading=track.querySelector('strong')!,distanceText=track.querySelector('span')!
 const setCruise=(on:boolean)=>{cruise=on;assist.textContent=on?'Stop assist':'Fly to ring'}
 const patrol=walking?startPatrol(eye,face,()=>held.clear()):null
 if(walking){
   Object.assign(eye,[0,1.76,3.5])
   heldPad.hidden=false
   controls.querySelectorAll('[data-move="q"],[data-move="e"]').forEach(b=>b.remove())
   $('.flightHelp').textContent='Walk with WASD or hold the arrows. Drag to look around. Escape returns to the desk.'
   note.textContent='Cabin walk'
 }
 $<HTMLButtonElement>('#probe').disabled=true
 const pilot=$('#pilot'),aim=$('#aim'),help=$('.flightHelp'),normal=help.textContent
 const calls=['Mira needs a route home.','Beacon one online. Climb right.','Final turn. Descend left.']
 const align=()=>{approach=false;face(gates[flight.gate])}
 aim.onclick=()=>{setCruise(false);align()}
 assist.onclick=()=>{align();setCruise(!cruise)}
 pilot.onclick=()=>{
   flight.active=!flight.active
   pilot.textContent=flight.active?'Planet survey':'Ring race'
   setCruise(false)
   aim.hidden=assist.hidden=track.hidden=!flight.active
   controls.classList.toggle('airRace',flight.active)
   held.clear()
   if(flight.active){
     Object.assign(eye,[0,2.27,-5]);flight.gate=0;meter.value=0;align()
   }else {help.textContent=normal;choose()}
 }
 const choose=()=>{
   index=Number(select.value);approach=false;face(targets[index].at)
   $('#approach').textContent='Fly to '+targets[index].name
 }
 choose()
 select.onchange=choose
 $('#approach').onclick=()=>{if(approach){approach=false;return}choose();approach=true}
 const slot=$('#slot'),form=$<HTMLFormElement>('#sendReading')
 const reply=form.querySelector('output')!,field=form.querySelector('input')!
 let sent=targets.filter((_,i)=>data.extra['report'+i]).length
 const reports=['clouds above earth','red dust on mars','ice around saturn','wind over neptune','mercury cools at night','pressure on venus','radio waves from jupiter','a tilted field on uranus']
 form.onsubmit=e=>{
   e.preventDefault()
   if(field.value.trim().toLowerCase()!==reports[index]){
     reply.textContent='Check the message against the highlighted words.';return
   }
   data.extra['report'+index]=1;save()
   const count=targets.filter((_,j)=>data.extra['report'+j]).length
   sent=count
   const courier=targets.slice(0,4).every((_,j)=>data.extra['report'+j])
   reply.textContent=count===targets.length?'Delivered all eight readings! Survey complete.':courier?'Sky courier ready · '+count+' / 8 readings. Visit Night district or continue.':'Delivered · '+count+' / 8. Earth, Mars, Saturn and Neptune unlock the sky courier.'
   if(courier)$('#downlink').hidden=false
   select.options[index].textContent=targets[index].name+' ✓'
 }
 function report(){
   form.hidden=!data.extra['probe'+index];field.value=''
   $('#instruments').hidden=!form.hidden
   form.querySelector('b')!.textContent=reports[index]
   reply.textContent=data.extra['report'+index]?'Sent ✓':''
 }
 function deploy(id:string){
   const target=targets[index]
   if(id!==target.probe){slot.textContent='Try a different tool. '+target.task;return}
   data.extra['probe'+index]=1;data.extra['planet'+target.chart]=1;save()
   const count=targets.filter((_,i)=>data.extra['probe'+i]).length
   report()
   slot.textContent='✓ '+target.name+' surveyed · '+count+'/8'+(count===8?' · Survey complete!':'')
 }
 function tools(){
   $('#instruments').replaceChildren()
   const candidates=[index,(index+1)%8,(index+5)%8].sort((a,b)=>a-b)
   for(const i of candidates){
   const b=document.createElement('button'),id=targets[i].probe
   b.innerHTML=`<strong>${id}</strong><span>${['Photographs clouds','Collects rock','Counts ice particles','Measures wind speed','Reads temperature','Measures air pressure','Receives radio waves','Measures magnetic fields'][i]}</span>`
   b.draggable=true;b.onclick=()=>deploy(id)
   b.ondragstart=e=>e.dataTransfer?.setData('text/plain',id)
   $('#instruments').append(b)
   }
 }
 slot.ondragover=e=>e.preventDefault()
 slot.ondrop=e=>{e.preventDefault();deploy(e.dataTransfer?.getData('text/plain')||'')}
 $('#probe').onclick=()=>{
   tools()
   lab.querySelector('h2')!.textContent=targets[index].name
   lab.querySelector('p')!.textContent=targets[index].task
   slot.textContent='Choose the tool that matches the task.'
   report();if(!form.hidden)slot.textContent='Instrument connected · '+targets[index].probe
   held.clear();approach=false;lab.showModal()
 }
 $('#closeLab').onclick=()=>lab.close()
 if(walking)face([0,1.61,0]);else face(targets[index].at)
 targets.forEach((d,i)=>{if(data.extra['report'+i])select.options[i].textContent=d.name+' ✓'})
 const release=()=>{held.clear();drag=-1}
 window.addEventListener('blur',release,opts)
 window.addEventListener('keydown',e=>{
   if(lab.open||patrol?.modal.open)return
   if(e.target===select&&e.key.startsWith('Arrow'))return
   if(e.altKey||e.metaKey||e.ctrlKey)return
   if(e.key==='Escape')location.hash='home'
   if(!['a','s','d','w','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(e.key.toLowerCase()))return
   e.preventDefault()
   patrol?.cancel()
   held.add(e.key.toLowerCase())
 },opts)
 window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),opts)
 pad.querySelectorAll<HTMLButtonElement>('[data-move]').forEach(b=>{
   b.onpointerdown=e=>{patrol?.cancel();b.setPointerCapture(e.pointerId);held.add(b.dataset.move!)}
   b.onlostpointercapture=()=>held.delete(b.dataset.move!)
 })
 pad.onpointerdown=e=>{
   if((e.target as Element).closest('a,button,select,dialog'))return
   if(lab.open||patrol?.modal.open)return
   patrol?.cancel();setCruise(false);approach=false;pad.setPointerCapture(e.pointerId);drag=e.pointerId;x=e.clientX;y=e.clientY
 }
 pad.onpointermove=e=>{
   if(drag!==e.pointerId)return
   yaw-=(e.clientX-x)*.005;pitch=clamp(pitch+(e.clientY-y)*.005,-1.38,1.38)
   x=e.clientX;y=e.clientY
 }
 pad.onlostpointercapture=e=>{if(e.pointerId===drag)drag=-1}
 function tick(time:number){
   frame=requestAnimationFrame(tick)
   if(lab.open||patrol?.modal.open)return
   if(!station||!document.body.classList.contains('immersive')){
     if(!controls.hidden)controls.hidden=true
     note.textContent='3D needed · Switch to 3D at the studio'
     return
   }
   if(!start)start=time
   if(controls.hidden)controls.hidden=false
   if(walking&&note.textContent!=='Cabin walk')note.textContent='Cabin walk'
   const dt=Math.min(.06,(time-previous)/1000);previous=time
   const t=data.motion?(time-start)/1000:4
   if(!walking&&t<2.6){
     note.textContent='Airlock · crossing the window'
     const u=clamp(t/2.6,0,1),ease=u*u*(3-2*u),lift=Math.sin(Math.PI*ease)
     const z=3.5-8.5*ease,x=.25*lift,y=1.62+.65*Math.min(1,ease*2)
     station.lookFrom([x,y,z],[x*.6,2.27,z-2],60+9*lift)
     return
   }
   const axis=(a:string,b:string)=>Number(held.has(a))-Number(held.has(b))
   const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
   if(walking){
     patrol?.tick(dt)
     const ahead=axis('w','s'),side=axis('d','a')
     const speed=dt*2.5/Math.max(1,Math.hypot(ahead,side))
     yaw+=axis('arrowright','arrowleft')*dt*1.4
     eye[0]=clamp(eye[0]+speed*(Math.sin(yaw)*ahead+Math.cos(yaw)*side),-2.5,2.5)
     eye[2]=clamp(eye[2]+speed*(-Math.cos(yaw)*ahead+Math.sin(yaw)*side),1.16,4.15)
     eye[1]=1.76+(data.motion&&(ahead||side) ? .02*Math.sin(t*8):0)
     station.lookFrom(eye,[eye[0]+Math.sin(yaw)*Math.cos(pitch),eye[1]+Math.sin(pitch)-.14,eye[2]-Math.cos(yaw)*Math.cos(pitch)],64)
     return
   }
   if(cruise&&held.size)setCruise(false)
   if(cruise)align()
   if(flight.active){
     yaw+=axis('arrowright','arrowleft')*dt*1.4
     pitch=clamp(pitch+axis('arrowup','arrowdown')*dt,-1.35,1.35)
     flight.bank+=(data.motion ? .34*axis('a','d')-flight.bank:-flight.bank)*Math.min(1,dt*6)
   }
   const target=targets[index],gap=distance(eye,target.at)-target.r
   if(held.size||gap<target.r*1.55)approach=false
   if(approach)face(target.at)
   const f=approach||cruise?1:axis('w','s'),r=axis('d','a'),up=axis('e','q')
   const scale=dt*(approach?8:4)/Math.max(1,Math.hypot(f,r,up))
   const dx=Math.sin(yaw),dz=-Math.cos(yaw),p=Math.cos(pitch)
   const next:Point=[clamp(eye[0]+(dx*f*p-dz*r)*scale,-15,15),clamp(eye[1]+(Math.sin(pitch)*f+up)*scale,-7,12),clamp(eye[2]+(dz*f*p+dx*r)*scale,-32,-2.25)]
   const clear=(pt:Point)=>targets.every(d=>distance(pt,d.at)>d.r+.32)&&distance(pt,relay)>.8
   if(clear(next))Object.assign(eye,next)
   else if(approach){
     // Start a clean approach from the window if another globe blocks this bearing.
     Object.assign(eye,[0,2.27,-5])
   }else if(cruise){
     Object.assign(eye,flight.gate?gates[flight.gate-1]:[0,2.27,-5])
   }
   const probe=$<HTMLButtonElement>('#probe')
   if(probe.disabled!==(gap>target.r*1.7))probe.disabled=gap>target.r*1.7
   const label=data.extra['report'+index]?'Review reading':data.extra['probe'+index]?'Type reading':'Scan '+target.name
   if(probe.hidden!==probe.disabled)probe.hidden=probe.disabled
   const travel=$('#approach')
   if(travel.hidden===probe.disabled)travel.hidden=!probe.disabled
   const action=approach?'Stop flight':'Fly to '+target.name
   if(travel.textContent!==action)travel.textContent=action
   if(!flight.active){
     const count=sent
     const tip=!heldPad.hidden?'W / S forward and back · A / D sideways · Q / E altitude · Drag to look':
       approach?'Flying to '+target.name+'. When you arrive, scan the surface.':
       probe.disabled?'Pick a planet and fly there. Match the tool and type a reading for Mira.':
       data.extra['report'+index]?'Reading sent. Choose another planet or try the ring race.':
       'In range. '+target.task+' Choose '+label+'.'
     const instruction=`Survey · ${count}/8   ${tip}`
     if(help.textContent!==instruction)help.textContent=instruction
   }
   if(probe.textContent!==label)probe.textContent=label
   station.lookFrom(eye,[eye[0]+dx*p,eye[1]+Math.sin(pitch),eye[2]+dz*p],63)
   flight.thrust=f>0
   if(flight.active&&flight.gate<gates.length){
     if(distance(eye,gates[flight.gate])<1.25){
       flight.gate++
       data.extra.pilotGates=Math.max(Number(data.extra.pilotGates)||0,flight.gate)
       save()
       if(flight.gate<gates.length)align()
       else {aim.hidden=assist.hidden=true;setCruise(false)}
       meter.value=flight.gate
     }
     const hint=flight.gate===gates.length?'Route lit! Restore the street lights in Night district or return to the planet survey.':
       calls[flight.gate]+' Hold W to fly or choose Fly to ring. Drag to steer.'
     if(help.textContent!==hint)help.textContent=hint
   }
   if(flight.active){
     const g=gates[flight.gate]
     const title=g?'Ring '+(flight.gate+1)+' of 3':'All three rings lit'
     if(heading.textContent!==title)heading.textContent=title
     const angle=g?Math.atan2(g[0]-eye[0],eye[2]-g[2])-yaw:0
     const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
     const cue=!g?'Visit district ↗':Math.abs(turn)>.25?(turn>0?'Turn right →':'← Turn left'):Math.abs(g[1]-eye[1])>1?(g[1]>eye[1]?'Climb ↑':'Descend ↓'):cruise?'Assist on':'Straight ahead ↑'
     if(distanceText.textContent!==cue)distanceText.textContent=cue
   }
   const range=distance(eye,relay)
   if(range<2&&!data.extra.relayVisit){data.extra.relayVisit=1;save()}
   const message=flight.active&&flight.gate===3?'Flight complete · 3/3':flight.active&&!approach&&flight.gate<gates.length?'Ring '+(flight.gate+1)+' · '+distance(eye,gates[flight.gate]).toFixed(1)+' m':approach?'Approaching '+target.name+' · '+Math.ceil(gap)+' m':!probe.disabled?target.name+' · In range':target.name+' · '+Math.ceil(gap)+' m to surface'
   if(note.textContent!==message){
     note.textContent=message
     $('#downlink').hidden=data.extra.pilotGates!==3&&!data.extra.relayVisit&&!targets.slice(0,4).every((_,i)=>data.extra['report'+i])
   }
 }
 frame=requestAnimationFrame(tick)
 cleanups.add(()=>{flight.active=false;flight.thrust=false;flight.bank=0;scope.abort();cancelAnimationFrame(frame);station?.clearLookFrom()})
}
