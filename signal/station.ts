import {data} from './state'
import type {StationScene,StationView,GraphicsLevel} from '../legacy/src/three/station'
import {SYSTEMS} from '../legacy/src/data/systems'
export {SYSTEMS}
export let station:StationScene|undefined
let view:StationView='home'
let characters:ReturnType<typeof import('./cast').cast>|undefined
let chapter=-1,voice='',speaking=false
export function sceneChapter(i:number){
 chapter=i
 characters?.show(i)
 if(i>=0)stationView('story')
 else pageView()
}
export function talking(name:string,on:boolean){
 voice=name
 speaking=on
 characters?.speak(name,on)
}
let pending=false
let expected:string|null=null
let unavailable=false
const stage=document.createElement('canvas')
stage.id='station'
stage.ariaHidden='true'
document.body.prepend(stage)
stage.addEventListener('webglcontextlost',()=>{
 unavailable=true
 stationView(view)
})
stage.addEventListener('webglcontextrestored',()=>{
 unavailable=false
 stationView(view)
})
const narrow=matchMedia('(max-width: 760px)')
narrow.addEventListener('change',()=>stationView(view))

export function stationView(next:StationView){
 view=next
 const enabled=data.graphics!=='2D'&&!unavailable&&!narrow.matches
 document.body.dataset.view=next
 document.body.classList.toggle('immersive',enabled&&!!station)
 if(station){
   station.viewer.enabled=enabled
   if(!enabled)return
   station.clearLookFrom()
   const quality=next==='operator'&&data.graphics==='High'?'medium':data.graphics.toLowerCase() as GraphicsLevel
   if(station.getGraphics()!==quality)station.setGraphics(quality)
   station.setReducedMotion(!data.motion)
   station.setHandsVisible(data.hands&&next==='operator')
   station.setView(next)
   station.setExpectedChar(expected)
 }else if(enabled&&!pending){
   pending=true
   Promise.all([import('../legacy/src/three/station'),import('./cast'),import('./cabin')]).then(async([{StationScene},{cast},{cabin}])=>{
     if(!stage.getContext('webgl2',{antialias:true}))throw Error('WebGL2 unavailable')
     station=await StationScene.create({canvas:stage,view,graphics:data.graphics.toLowerCase() as GraphicsLevel,
       online:SYSTEMS.slice(0,data.lesson).map(s=>s.id),reducedMotion:!data.motion})
     const current=station
     const render=cabin(current)
     current.viewer.addEventListener('preFrame' as never,(()=>{
       const show=view==='story'||view==='home'||view==='operator'||view==='overview'
       render(show,data.motion?performance.now()/1000:0,data.lesson)
       current.vela.group.visible=false
     }) as never)
     characters=cast(station)
     characters.show(chapter)
     characters.speak(voice,speaking)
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
const targets:[number,number,number][]=[
 [-2.75,1.1,-3.1],[3,4.55,-14.2],[-.95,1.35,-4.25],[0,2.4,-4.6],[3.5,1.95,-4],[4.05,1,-2.75],[6.6,2.2,-16.5]
]
export function power(i:number){
 const [x,y,z]=targets[i]
 const distance=i===1||i===6?7:3.7
 stationView('window')
 station?.lookFrom([x,y+.35,z+distance],[x-distance*.24,y,z],48)
 station?.bringOnline(SYSTEMS[i].id)
 station?.celebrate()
}
