import {data} from './state'
import type {StationScene,StationView,GraphicsLevel} from '../legacy/src/three/station'
import {SYSTEMS} from '../legacy/src/data/systems'
export {SYSTEMS}
export let station:StationScene|undefined
let view:StationView='home'
let pending=false
let expected:string|null=null
let unavailable=false
const stage=document.createElement('canvas')
stage.id='station'
stage.ariaHidden='true'
document.body.prepend(stage)

export function stationView(next:StationView){
 view=next
 const enabled=data.graphics!=='2D'&&!unavailable
 document.body.dataset.view=next
 document.body.classList.toggle('immersive',enabled&&!!station)
 if(station){
   station.viewer.enabled=enabled
   if(!enabled)return
   station.setGraphics(data.graphics as GraphicsLevel)
   station.setReducedMotion(!data.motion)
   station.setHandsVisible(data.hands&&next==='operator')
   station.setView(next)
   station.setExpectedChar(expected)
 }else if(enabled&&!pending){
   pending=true
   import('../legacy/src/three/station').then(async({StationScene})=>{
     if(!stage.getContext('webgl2',{antialias:true}))throw Error('WebGL2 unavailable')
     station=await StationScene.create({canvas:stage,view,graphics:data.graphics as GraphicsLevel,
       online:SYSTEMS.slice(0,data.lesson).map(s=>s.id),reducedMotion:!data.motion})
     stationView(view)
   }).catch(e=>{
     unavailable=true
     console.warn('Using flat instruments',e)
     stationView(view)
   })
 }
}
export function guideKey(ch:string|null){
 expected=ch
 station?.setExpectedChar(ch)
}
export function adjust(){stationView(view)}
export function pageView(){
 const page=document.body.dataset.page
 stationView(page==='home'?'home':page==='test'?'window':'overview')
}
export function power(i:number){
 station?.bringOnline(SYSTEMS[i].id)
 station?.celebrate()
}
