import {Box3,Vector3,Vector2,Raycaster,type Group} from 'threepipe'
import type {StationScene} from '../legacy/src/three/station'
import {data} from './state'

type Prop={page:string,label:string,body:Group}
export function instrumentDesk(scene:StationScene,props:Prop[]){
 // Intersect world-space props. Screen position follows resizing and camera drift.
 const ray=new Raycaster(),cursor=new Vector2(),contact=new Vector3()
 const targets=props.map(({body,...info})=>{
   body.updateWorldMatrix(true,true)
   return {...info,box:new Box3().setFromObject(body)}
 })
 const tip=document.createElement('div')
 tip.className='hotspot'
 tip.ariaHidden='true'
 tip.hidden=true
 document.body.append(tip)
 function active(){
   return document.body.dataset.page==='home'&&document.body.classList.contains('immersive')
 }
 function find(e:MouseEvent){
   if(!active()||(e.target as Element).closest('button,a,header,footer'))return
   cursor.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
   ray.setFromCamera(cursor,scene.viewer.scene.mainCamera)
   let closest=Infinity,hit
   for(const item of targets){
     if(!ray.ray.intersectBox(item.box,contact))continue
     const d=ray.ray.origin.distanceTo(contact)
     if(d<closest){hit=item;closest=d}
   }
   return hit
 }
 function leave(){
   scene.lean(0,0)
   tip.hidden=true
   document.body.classList.remove('pointing')
 }
 window.addEventListener('pointermove',e=>{
   if(!active())return
   const hit=find(e)
   if(!data.motion)scene.lean(0,0)
   else scene.lean(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
   document.body.classList.toggle('pointing',!!hit)
   tip.hidden=!hit
   if(!hit){tip.textContent='';return}
   tip.textContent=hit.label+'  ↗'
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
     location.hash=hit.page
   }
 })
 window.addEventListener('keydown',e=>{
   if(active()&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&e.key.length===1)scene.onKey(e.key,true)
 })
}
