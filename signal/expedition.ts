import {createElement,RotateCcw,RotateCw,ZoomIn,ZoomOut,Focus,Mail} from 'lucide'
const glyph=(i:typeof Mail)=>createElement(i).outerHTML
import {memory,points} from './memories'
import {data,$,main,save,cleanups,pad,link} from './state'
import {chapters,earthMessages} from './transcript'
import {fx,speak,silence} from './sound'
import {play} from './session'
import {station} from './station'
import type {islandModel} from './archipelago'

const locations=['Records office','Radio tower','Bus stop','Night Owl diner','Camp','North antenna','Lighthouse']
const hunt=[
 [2,'A keeper vanished on the last night of the old ferry. Find his ticket at shelter 09.','last bus at nine','A paper ticket','The back reads “two coffees”.'],
 [3,'Follow the ticket to the place that still serves breakfast at midnight.','Two cups, one saucer.','A diner receipt','Someone pencilled a tent beside the total.'],
 [4,'Where would you sleep under canvas, far from the road?','tent 4 by the lake','A tiny compass','It points to the mast nearest the office.'],
 [1,'Find the radio mast on the office side of the island.','relay on channel 7','A brass key','It fits the lock on the second floor.'],
 [0,'Look for two storeys of paper records under a red roof.','file 09: open','A folded chart','It marks the antenna next to the beacon.'],
 [5,'One last antenna stands between camp and the lighthouse.','signal 88.5 MHz','A voice spool','Play it at the lighthouse.'],
 [6,'Find the striped tower that guides ships home.','Leave the light on.','The keeper’s journal','“They saw my lamp from the last ferry. I went aboard and sailed home.” The keeper survived.']
] as const

export function expedition(){
 if(location.hash==='#map/inbox'){
   main.innerHTML=`<section class="panel"><div class="row">${link('map','← Rescue route')}${link('test','Send transmission')}</div><h2>Inbox from Earth</h2>
   ${data.mail.map(i=>`<p>${pad(i+1)} · ${earthMessages[i]}</p>`).join('')||'<p>Type ten correct characters in a test to receive a message from Earth.</p>'}</section>`
   return
 }
 const step=data.treasure
 const finished=step===hunt.length
 let search=false
 const chapter=Math.min(data.chapter,6)
 main.innerHTML=`<div class="chartHeader"><div><small>THE LAST SIGNAL · ${data.chapter}/7 CLUES</small><h2>Island map</h2></div>
 <div class="mapTabs"><button id="routeTab" aria-pressed="true">Rescue route</button><button id="huntTab" aria-pressed="false">Treasure hunt · ${step}/7</button></div></div>
 <nav class="storyShelf" aria-label="Side stories">
 <a href="#diner"><b>Night Owl ↗</b>Walk the diner · ${data.afterHours}/3</a>
 <a href="#nightline"><b>Night Line ↗</b>Route the train · ${data.extra.nightLine||0}/3</a>
 <a href="#titan"><b>Titan Hunt ↗</b>Investigate the files · ${data.titan}/8</a></nav>
 <div class="case"><div><div class="island">${locations.map((name,i)=>`<button title="${name}" aria-label="${i+1} · ${name}" data-id="${i}">${i+1}</button>`).join('')}</div>
 <div class="mapTools"><span id="chartType">Island chart</span><button id="leftTurn" aria-label="Rotate left">↶</button><button id="resetView">Reset</button><button id="rightTurn" aria-label="Rotate right">↷</button><button id="zoomMap">Zoom</button><button id="zoomOut" aria-label="Zoom out" title="Zoom out">${glyph(ZoomOut)}</button></div></div>
 <aside class="manifest"><small id="missionLabel"></small><h3 id="missionName"></h3><p id="missionGoal" aria-live="polite"></p><div class="board"></div></aside></div>
 <div class="letters"><div class="actions">${link('map/inbox',glyph(Mail)+'Inbox ('+data.mail.length+')')}<button id="resumeStory" class="btn hot">${data.chapter===7?'See ending':data.chapter||data.storyLine?'Continue rescue':'Start rescue'}</button></div></div>`
 $('.manifest').prepend($('.letters'))
 for(const [id,label,icon] of [['leftTurn','Rotate left',RotateCcw],['rightTurn','Rotate right',RotateCw],['resetView','Reset view',Focus],['zoomMap','Zoom in',ZoomIn]] as const){
   const b=$('#'+id)
   b.title=b.ariaLabel=label;b.innerHTML=glyph(icon)
 }
 const host=$('.island')
 const markers=Array.from(host.querySelectorAll('button'))
 const tools=$('.mapTools')
 memory(host,4,true)
 let model:ReturnType<typeof islandModel>|undefined
 let disposed=false
 function flat(){
   model?.dispose()
   model=undefined
   host.classList.remove('mode3')
   tools.classList.add('paperMap')
   $('#chartType').textContent='Select a numbered stop'
   markers.forEach((b,i)=>{b.style.left=points[i][0]+'%';b.style.top=points[i][1]+'%'})
 }
 async function relief(){
   try{
     const {islandModel}=await import('./archipelago')
     if(disposed||model)return
     model=islandModel(host,flat)
     host.classList.add('mode3')
     tools.classList.remove('paperMap')
     $('#chartType').textContent='Drag to explore'
   }catch{
     if(disposed)return
     flat()
     $('#chartType').textContent='3D unavailable · 2D chart'
   }
 }
 if(station)station.viewer.enabled=false
 flat()
 if(data.graphics!=='2D'&&innerWidth>760)void relief()
 $('#leftTurn').onclick=()=>model?.turn(-1)
 $('#rightTurn').onclick=()=>model?.turn(1)
 
 $('#zoomMap').onclick=()=>model?.turn(2)
 $('#zoomOut').onclick=()=>model?.turn(-2)
 $('#resetView').onclick=()=>model?.turn(0)
 function open(i:number){location.hash='story/'+(i+1)}
 cleanups.add(()=>{disposed=true;model?.dispose();silence()})
 $('#resumeStory').onclick=()=>open(data.chapter)
 function choose(i:number){
   if(!search)return open(i)
   if(finished)return
   const [id,hint,text,reward,note]=hunt[step]
   if(i!==id){
     $('#missionGoal').textContent=locations[i]+' is quiet. '+hint
     markers[i].classList.add('searched')
     fx('retry')
     return
   }
   silence()
   play({name:'Treasure · '+locations[id],text,strict:true,guide:true,stage:'Type the inscription to open the cache.',
     pass:r=>r.accuracy>=90,after:(_,ok)=>{
       if(!ok)return 'Aim for 90% accuracy. The cache will wait.'
       data.treasure=Math.max(data.treasure,step+1)
       save()
       return reward+' · '+note
     },button:step===6?'Open the collection':'Follow the clue',next:()=>{
       window.dispatchEvent(new Event('hashchange'))
       if(location.hash!=='#map/hunt')$('#huntTab').click()
     }})
 }
 function tab(hunting:boolean){
   search=hunting
   $('.letters').hidden=search
   $('.chartHeader small').textContent=search?'THE MISSING KEEPER · '+step+'/7 CACHES':'THE LAST SIGNAL · '+data.chapter+'/7 CLUES'
   $('#routeTab').ariaPressed=String(!search)
   $('#huntTab').ariaPressed=String(search)
   $('#missionLabel').textContent=search?'A separate mystery · Follow the clues':'CHAPTER '+pad(chapter+1)+' / 07'
   $('#missionName').textContent=search?finished?'The last ferry':'Find the next cache':data.chapter===7?'Mira is home':chapters[chapter].name
   const instruction=search?finished?hunt[6][4]:hunt[step][1]:data.chapter===7?'Choose a stop to replay its mission.':chapters[chapter].objective
   $('#missionGoal').textContent=instruction
   if(search)speak('Vela',instruction)
   else silence()
   $('.board').innerHTML=locations.map((name,i)=>{
     const found=hunt.slice(0,step).find(h=>h[0]===i)
     const label=search?found?found[3]:name:(i<data.chapter?'✓ ':i>data.chapter?'Locked · ':'')+chapters[i].name+' · '+name
     const disabled=search?!!found:i>data.chapter
     const pin=markers[i]
     pin.disabled=disabled
     pin.className=search?found?'found':'':i===data.chapter?'here':i<data.chapter?'found':''
     pin.onclick=()=>choose(i)
     return `<button class="${pin.className}" data-id="${i}" ${disabled?'disabled':''}>${pad(i+1)} · ${label}</button>`
   }).join('')
   main.querySelectorAll<HTMLButtonElement>('.board button').forEach((b,i)=>b.onclick=()=>choose(i))
 }
 $('#huntTab').onclick=()=>{location.hash='map/hunt'}
 $('#routeTab').onclick=()=>{location.hash='map'}
 tab(location.hash==='#map/hunt')
}
