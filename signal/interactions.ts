import {Box3,Vector3,Vector2,Raycaster,type Group} from 'threepipe'
import type {StationScene} from '../legacy/src/three/station'
import {data,save} from './state'
import {mix,tune} from './sound'

type Prop={page:string,label:string,body:Group}
export function instrumentDesk(scene:StationScene,props:Prop[]){
 // Intersect world-space props. Screen position follows resizing and camera drift.
 const ray=new Raycaster(),cursor=new Vector2(),contact=new Vector3()
 const targets=props.map(({body,...info})=>{
   body.updateWorldMatrix(true,true)
   return {...info,body,box:new Box3().setFromObject(body)}
 })
 const tip=document.createElement('div')
 tip.className='hotspot'
 tip.ariaHidden='true'
 tip.hidden=true
 document.body.append(tip)
 function active(){
   return (['home','welcome'].includes(document.body.dataset.page||'')||!!document.querySelector('.console'))&&document.body.classList.contains('immersive')
 }
 function find(e:MouseEvent){
   if(!active()||(e.target as Element).closest('button,a,header,.introText,.discovery,footer,.console>.row,.viewport,.crt,dialog'))return
   cursor.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
   ray.setFromCamera(cursor,scene.viewer.scene.mainCamera)
   if(document.querySelector('.console')){
     const hit=ray.intersectObjects(props.map(p=>p.body),true).find(h=>h.object.visible)
     if(!hit)return
     let obj=hit.object
     while(obj.parent&&!props.some(p=>p.body===obj)&&!obj.name.startsWith('key-')&&!['Volume up','Volume down','Tune station','Speaker','Pause or resume'].includes(obj.name))obj=obj.parent
     const prop=props.find(p=>p.body===obj)
     const label=prop?({settings:'Tune station',games:'Lift cup',progress:'Lift books'} as Record<string,string>)[prop.page]:obj.name
     if(!label)return
     return {page:'',label,body:prop?.body}
   }
   let closest=Infinity,hit
   for(const item of targets){
     if(!ray.ray.intersectBox(item.box,contact))continue
     const d=ray.ray.origin.distanceTo(contact)
     if(d<closest){hit=item;closest=d}
   }
   return hit
 }
 let drag:{body:Group,origin:Vector3,x:number,y:number}|undefined
 function release(){
   if(drag)drag.body.position.copy(drag.origin)
   drag=undefined
 }
 window.addEventListener('pointerdown',e=>{
   if(!document.querySelector('.console'))return
   const hit=find(e)
   if(hit?.body&&hit.label.startsWith('Lift')){
     drag={body:hit.body,origin:hit.body.position.clone(),x:e.clientX,y:e.clientY}
     hit.body.position.y+=.12
     e.preventDefault()
   }
 })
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
     body.position.x=origin.x+Math.min(.52,Math.max(-.52,(e.clientX-x)*1.6/innerHeight))
     body.position.y=origin.y+Math.min(.45,Math.max(.05,.12+(y-e.clientY)*1.6/innerHeight))
     return
   }
   const hit=find(e)
   if(!data.motion)scene.lean(0,0)
   else scene.lean(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
   document.body.classList.toggle('pointing',!!hit)
   tip.hidden=!hit
   if(!hit){tip.textContent='';return}
   tip.textContent=hit.label.replace('key-','Press ').replace('Lift ','Hold and drag ')
   tip.style.left=Math.min(innerWidth-195,e.clientX+18)+'px'
   tip.style.top=Math.max(12,e.clientY-46)+'px'
 })
 window.addEventListener('hashchange',leave)
 document.documentElement.addEventListener('pointerleave',leave)
 window.addEventListener('click',e=>{
   if(!e.detail||e.defaultPrevented||e.ctrlKey||e.metaKey)return
   const hit=find(e)
   if(hit){
     leave()
     if(hit.page&&e.defaultPrevented)return
     if(hit.page){location.hash=hit.page;return}
     const action=hit.label
     const click=(q:string)=>document.querySelector<HTMLButtonElement>(q)?.click()
     if(action.startsWith('key-'))window.dispatchEvent(new CustomEvent('deskkey',{detail:action.slice(4)}))
     if(action==='Pause or resume')click('#pause')
     if(action==='Speaker')click('#soundRound')
     if(action==='Tune station'||action.startsWith('Volume')){
       if(data.mute)click('#soundRound')
       if(action==='Tune station'){
         data.radio=(data.radio+1)%3
         data.volume[2] ||= 20
       }else data.volume[2]=Math.min(100,Math.max(0,data.volume[2]+(action==='Volume up'?10:-10)))
       mix();tune();save()
       tip.hidden=false
       tip.textContent=['108.4','96.2','88.5'][data.radio]+' MHz · '+data.volume[2]+'%'
       setTimeout(()=>tip.hidden=true,1200)
     }
   }
 })
 window.addEventListener('keydown',e=>{
   if(active()&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&e.key.length===1)scene.onKey(e.key,true)
 })
}
