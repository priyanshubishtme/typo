import {Vector3,Vector2,Raycaster,type Group} from 'threepipe'
import type {StationScene} from '../legacy/src/three/station'
import {data,save} from './state'
import {mix,tune} from './sound'

type Prop={page:string,label:string,body:Group}
export function instrumentDesk(scene:StationScene,props:Prop[],press:(id:string,down:boolean)=>void,togglePreview:()=>void){
 // Intersect world-space props. Screen position follows resizing and camera drift.
 const ray=new Raycaster(),cursor=new Vector2()
 const tip=document.createElement('div')
 tip.className='hotspot'
 tip.ariaHidden='true'
 tip.hidden=true
 document.body.append(tip)
 function active(){
   return (['home','welcome'].includes(document.body.dataset.page||'')||!!document.querySelector('.console,.demoCopy'))&&document.body.classList.contains('immersive')
 }
 function find(e:MouseEvent){
   if(!active()||(e.target as Element).closest('#dialPopup,button,a,header,.introText,.lessonScreen,.demoCopy,.prep,#reach,.cityGuide,footer,.console>.row,.viewport,.crt,dialog'))return
   cursor.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
   ray.setFromCamera(cursor,scene.viewer.scene.mainCamera)
   const round=!!document.querySelector('.console,.demoCopy')
   const hit=ray.intersectObjects(props.filter(p=>p.body.visible&&p.body.parent?.visible).map(p=>p.body),true).find(h=>h.object.visible)
   if(!hit)return
   let obj=hit.object
   while(obj.parent&&!props.some(p=>p.body===obj)&&!obj.name.startsWith('key-')&&!['Volume up','Volume down','Tune station','Speaker','Pause or resume'].includes(obj.name))obj=obj.parent
   const prop=props.find(p=>p.body===obj)
   if(!round&&prop)return prop
   const label=prop?({settings:'Tune station',games:'Lift cup',progress:'Lift books'} as Record<string,string>)[prop.page]:obj.name
   if(!label)return
   return {page:'',label,body:prop?.body}
 }
 let drag:{body:Group,origin:Vector3,x:number,y:number}|undefined
 let moved=false
 const displacement=new Vector3()
 // Claim a prop drag before the free-look handler starts turning the whole desk.
 window.addEventListener('click',e=>{
   if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
   moved=false
 },true)
 let button=''
 function release(){
   if(button){press(button,false);button=''}
   if(drag)drag.body.position.copy(drag.origin)
   drag=undefined
 }
 window.addEventListener('pointerdown',e=>{
   moved=false
   if(e.button!==0)return
   const hit=find(e)
   if(hit?.label==='Pause or resume'||hit?.label==='Speaker'){
     button=hit.label
     press(button,true)
   }
   if(hit?.body&&(hit.label.startsWith('Lift')||hit.page==='games'||hit.page==='progress')){
     drag={body:hit.body,origin:hit.body.position.clone(),x:e.clientX,y:e.clientY}
     hit.body.position.y+=.12
     e.preventDefault()
   }
 },true)
 window.addEventListener('pointerup',release)
 window.addEventListener('pointercancel',release)
 window.addEventListener('blur',release)
 function leave(){
   release()
   scene.lean(0,0)
   tip.hidden=true
   document.body.classList.remove('pointing')
 }
 window.addEventListener('pointermove',e=>{
   if(!active())return
   if(drag){
     const {body,origin,x,y}=drag
     const dx=e.clientX-x,dy=e.clientY-y
     if(Math.hypot(dx,dy)>5)moved=true
     const cam=scene.viewer.scene.mainCamera
     const depth=body.getWorldPosition(displacement).distanceTo(cam.position)
     const unit=2*depth/(innerHeight*cam.projectionMatrix.elements[5])
     displacement.set(dx*unit,-dy*unit,0).applyQuaternion(cam.quaternion)
     body.position.copy(origin)
     body.position.x+=Math.max(-1.7,Math.min(1.7,displacement.x))
     body.position.y+=Math.max(.05,Math.min(.88,.12+displacement.y))
     body.position.z+=Math.max(-.42,Math.min(.5,displacement.z))
     return
   }
   const hit=find(e)
   if(!data.motion)scene.lean(0,0)
   else scene.lean(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
   document.body.classList.toggle('pointing',!!hit)
   tip.hidden=!hit||!!document.querySelector(".console,.lessonScreen")
   if(!hit){tip.textContent='';return}
   tip.textContent=hit.label.replace('key-','Press ').replace('Lift ','Hold and drag ')
   if(hit.page==='games'||hit.page==='progress')tip.textContent+=' · Drag to lift'
   tip.style.left=Math.min(innerWidth-195,e.clientX+18)+'px'
   tip.style.top=Math.max(12,e.clientY-46)+'px'
 })
 window.addEventListener('hashchange',leave)
 document.documentElement.addEventListener('pointerleave',leave)
 const panel=document.createElement('aside')
 panel.id='dialPopup'
 panel.hidden=true
 panel.innerHTML=`<div class="row"><b>Station radio</b><button aria-label="Close tuner">×</button></div>
 <label>Music <output></output><input aria-label="Music volume" type="range" min="0" max="100"></label>
 ${['108.4 · Night shift','96.2 · Late bus','88.5 · First light'].map((text,i)=>'<button data-preset="'+i+'">'+text+'</button>').join('')}
 <small>Click a station to tune. Click the volume bar to set the level.</small>`
 document.body.append(panel)
 const slider=panel.querySelector('input')!
 const presets=panel.querySelectorAll<HTMLButtonElement>('[data-preset]')
 function close(){panel.hidden=true}
 panel.querySelector('button')!.onclick=close
 window.addEventListener('hashchange',close)
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target as Node))close()})
 window.addEventListener('keydown',e=>{
   if(!panel.hidden&&e.key==='Escape'){e.stopImmediatePropagation();close()}
 },true)
 function adjust(preset?:number,value?:number){
   if(data.mute){
     const unmute=document.querySelector<HTMLButtonElement>('#soundRound')||document.querySelector<HTMLButtonElement>('#mute')
     if(unmute)unmute.click()
     else data.mute=false
   }
   if(preset!==undefined){
     data.radio=(preset+3)%3
     data.volume[2] ||= 25
     tune()
   }
   if(value!==undefined)data.volume[2]=Math.min(100,Math.max(0,value))
   mix();save()
   slider.value=String(data.volume[2])
   panel.querySelector('output')!.textContent=slider.value+'%'
   presets.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===data.radio)))
   panel.hidden=false
 }
 window.addEventListener('opentuner',()=>{if(active())adjust(data.radio)})
 slider.oninput=()=>adjust(undefined,+slider.value)
 presets.forEach((b,i)=>b.onclick=()=>adjust(i))
 let tick=-Infinity
 window.addEventListener('wheel',e=>{
   if(!active()||e.ctrlKey||!e.deltaY)return
   const hit=find(e)
   const inPanel=panel.contains(e.target as Node)
   const volume=inPanel?!!(e.target as Element).closest('label'):hit?.label.startsWith('Volume')||hit?.label==='Speaker'
   if(!volume&&!inPanel&&hit?.page!=='settings'&&hit?.label!=='Tune station')return
   e.preventDefault()
   if(e.timeStamp-tick<95)return
   tick=e.timeStamp
   const delta=Math.sign(e.deltaY)
   if(volume)adjust(undefined,data.volume[2]-delta*5)
   else adjust(data.radio+delta)
 },{passive:false,capture:true})
 window.addEventListener('click',e=>{
   if(!e.detail||e.defaultPrevented||e.ctrlKey||e.metaKey)return
   const hit=find(e)
   if(hit){
     leave()
     if(hit.page==='settings'||hit.label==='Tune station')return adjust(data.radio)
     if(hit.page==='games'||hit.page==='progress')return
     if(hit.page){location.hash=hit.page;return}
     const action=hit.label
     const click=(q:string)=>document.querySelector<HTMLButtonElement>(q)?.click()
     if(action.startsWith('key-'))window.dispatchEvent(new CustomEvent('deskkey',{detail:action.slice(4)}))
     if(action==='Pause or resume'){if(document.querySelector('#pause'))click('#pause');else if(document.querySelector('#watch'))click('#watch');else togglePreview()}
     if(action==='Speaker')click(document.querySelector('#soundRound')?'#soundRound':'#mute')
     if(action.startsWith('Volume'))adjust(undefined,data.volume[2]+(action==='Volume up'?10:-10))
   }
 })
}
