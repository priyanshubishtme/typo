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
let shot={name:'',line:0,wide:false}
export function frameDialogue(name:string,line:number,wide:boolean){
 shot={name,line,wide}
 characters?.frame(name,line,wide)
}
export function repeatPerformance(){characters?.replay()}
export function talking(name:string,on:boolean){
 voice=name
 speaking=on
 characters?.speak(name,on)
}
let inspect=-1
let pending=false,scheduled=false
let expected:string|null=null
let unavailable=false
let slowFrames=0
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

function needsRoom(){
 return !(view==='overview'&&['night','lab','welcome','games','map','after','diner','nightline','sky','orbit','welcomeInfo','course','test','account','results','missions','insights','progress','credits','titan','music'].includes(document.body.dataset.page||''))&&data.graphics!=='2D'&&!unavailable&&!narrow.matches
}
export function stationView(next:StationView){
 view=next
 const enabled=needsRoom()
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
   station.hands.setReduced(!data.motion)
   station.setView(next)
   if(next==='operator')station.lookFrom([0,1.76,1.38],[0,1.052,.32],56)
   if(next==='story'&&chapter>=0)characters?.frame(shot.name,shot.line,shot.wide)
   if(next==='home')window.dispatchEvent(new Event('stationready'))
   if(next==='window'&&inspect>=0)aim(inspect)
   station.setExpectedChar(expected)
 }else if(enabled&&!pending){
   if(scheduled)return
   scheduled=true
   // Present the working flat UI first, including the user's 2D switch.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     scheduled=false
     if(needsRoom())loadRoom()
   }))
 }
}
function loadRoom(){
   if(pending||station)return
   pending=true
   const loading=document.createElement('span')
   loading.className='roomLoading'
   loading.role='status'
   loading.textContent='Loading 3D room…'
   const wait=setTimeout(()=>document.body.append(loading),450)
   Promise.all([import('../legacy/src/three/station'),import('./cast'),import('./cabin'),import('./hardware')]).then(async([{StationScene},{cast},{cabin},{hardware}])=>{
     if(!stage.getContext('webgl2',{antialias:true}))throw Error('WebGL2 unavailable')
     if(data.graphics==='2D'){pending=false;return}
     station=await StationScene.create({canvas:stage,view,graphics:data.graphics.toLowerCase() as GraphicsLevel,
       online:SYSTEMS.slice(0,data.lesson).map(s=>s.id),reducedMotion:!data.motion})
     const current=station
     hardware(current)
     const render=cabin(current)
     current.viewer.addEventListener('preFrame' as never,((e:{deltaTime:number})=>{
       if((view==='operator'||view==='story')&&data.motion&&!document.hidden&&current.getGraphics()!=='low'){
         slowFrames=Math.max(0,slowFrames+(e.deltaTime>40?1:-1))
         if(slowFrames>=24){slowFrames=0;current.setGraphics('low')}
       }else slowFrames=0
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
   }).finally(()=>{clearTimeout(wait);loading.remove()})
}
export function guideKey(ch:string|null){
 expected=ch
 station?.setExpectedChar(ch)
}
export function adjust(){stationView(view)}
export function pageView(){
 inspect=-1
 const page=document.body.dataset.page
 stationView(page==='home'?'home':'overview')
}
const targets:[number,number,number,number,number][]=[
 [-2.75,1.05,-3.57,3.48,.24],[3,4.25,-14.2,6.7,.28],[-.95,.85,-4.25,2.9,.31],
 [0,2.4,-4.6,4.85,.24],[3.5,1.9,-4.0,2.94,.32],[4.05,1,-2.75,3.08,.29],[7.1,2.2,-16.5,6.7,.275]
]
function aim(i:number){
 const [x,y,z,d,offset]=targets[i]
 const back=i===5?-.95:i===4?-1.92:0
 station?.lookFrom([x+back,y+.35,z+d],[x-d*offset,y,z],48)
}
export function inspectSystem(i:number){
 inspect=i
 stationView('window')
}
export function power(i:number){
 inspectSystem(i)
 station?.bringOnline(SYSTEMS[i].id)
 station?.celebrate()
}
