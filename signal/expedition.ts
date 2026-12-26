import {canDive} from './state'
import {createElement,RotateCcw,RotateCw,ZoomIn,ZoomOut,Focus,Mail} from 'lucide'
const glyph=(i:typeof Mail)=>createElement(i).outerHTML
import {memory,points} from './memories'
import {data,$,main,cleanups,pad,link} from './state'
import {drift} from './drift'
import {chapters,earthMessages} from './transcript'
import {silence} from './sound'
import {station} from './station'
import type {islandModel} from './archipelago'

const locations=['Records office','Radio tower','Bus stop','Night Owl diner','Camp','North antenna','Lighthouse']
export function expedition(){
 const chapter=Math.min(data.chapter,6)
 const current=chapters[chapter]
 const saved=Math.min(drift.length,Math.floor(data.extra.undertow||0))
 if(location.hash==='#map/inbox'){
   main.innerHTML=`<section class="panel earthMail"><div class="row">${link('map','← Rescue route')}${link('test','Send transmission')}</div>
   <small>EARTH LINK · ${data.mail.length} RECEIVED</small><h2>Inbox from Earth</h2>
   <article class="nextRescue"><small>${data.chapter===7?'RESCUE COMPLETE':'MISSION '+pad(chapter+1)+' · '+locations[chapter]}</small>
   <h3>${data.chapter===7?'Mira is home':current.name}</h3><p>${data.chapter===7?'Replay a chapter from the rescue map.':current.objective}</p>
   <p>${data.mail.includes(chapter)?(data.chapter<6?'Finish this chapter to unlock the next transmission.':'Final dispatch received.'):'Finish a typing test with ten correct characters to receive the dispatch for this chapter.'}</p></article>
   ${[...data.mail].reverse().map((i,j)=>`<details ${j?'':'open'}><summary>${pad(i+1)} · ${locations[i]} ${data.extra['dispatchDate'+i]?new Date(data.extra['dispatchDate'+i]).toLocaleDateString():''} ${j?'':' · Latest'}</summary><p>${earthMessages[i]}</p></details>`).join('')}
   ${link('story/'+Math.min(8,data.chapter+1),data.chapter===7?'See ending':'Resume rescue · '+locations[data.chapter],'btn hot')}</section>`
   return
 }
 main.innerHTML=`<div class="chartHeader"><div><small>STAR RESCUE · ${data.chapter+saved}/14 CHAPTERS</small><h2>Rescue route</h2></div><a class="btn" href="#after/${Math.min(data.afterHours+1,6)}">After Hours · ${data.afterHours}/6 ↗</a></div>
 <details class="undertow"><summary>Act II · Undertow — ${saved}/7 <span>${!canDive()?'Locked · Finish Act I':saved===7?'Replay':drift[saved].name} ▾</span></summary>
 <p>A diver is ringing a bell under the harbour. Follow the signal through seven new rescue missions. ${canDive()?'Pick the highlighted chapter to continue.':'Bring Mira home first.'}</p>
 <div>${drift.map((d,i)=>canDive()&&i<=saved?link('undertow/'+(i+1),pad(i+8)+' · '+d.name+(i<saved?' ✓':' →'),i===saved?'btn ready':'btn'):'<span>'+pad(i+8)+' · '+d.name+' (locked)</span>').join('')}</div></details>
 <div class="case"><div><div class="island">${locations.map((name,i)=>`<button title="${name}" aria-label="${i+1} · ${name}" data-id="${i}">${i+1}</button>`).join('')}</div>
 <div class="mapTools"><span id="chartType">Island chart</span><button id="leftTurn" aria-label="Rotate left">↶</button><button id="resetView">Reset</button><button id="rightTurn" aria-label="Rotate right">↷</button><button id="zoomMap">Zoom</button><button id="zoomOut" aria-label="Zoom out" title="Zoom out">${glyph(ZoomOut)}</button></div></div>
 <aside class="manifest"><progress aria-label="Rescue chapters completed" max="7" value="${data.chapter}"></progress><small id="missionLabel"></small><h3 id="missionName"></h3><p id="missionGoal" aria-live="polite"></p><details class="briefing"><summary>How to complete this rescue</summary><p>${current.clue}</p><ol><li>Read the conversation. Use Previous to check a clue.</li><li>Choose the answer that fits the evidence.</li><li>Type the transmission to finish the mission.</li></ol></details><div class="board"></div></aside></div>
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
 $('#missionLabel').textContent='CHAPTER '+pad(chapter+1)+' / 07'
 $('#missionName').textContent=data.chapter===7?'Mira is home':chapters[chapter].name
 $('#missionGoal').textContent=data.chapter===7?'Choose a stop to replay its mission.':chapters[chapter].objective
 $('.board').innerHTML=locations.map((name,i)=>{
   const pin=markers[i]
   pin.disabled=i>data.chapter
   pin.className=i===data.chapter?'here':i<data.chapter?'found':''
   pin.onclick=()=>open(i)
   return `<button class="${pin.className}" data-id="${i}" ${pin.disabled?'disabled':''}>${pad(i+1)} · ${i<data.chapter?'✓ ':pin.disabled?'Locked · ':''}${chapters[i].name} · ${name}</button>`
 }).join('')
 main.querySelectorAll<HTMLButtonElement>('.board button').forEach((b,i)=>b.onclick=()=>open(i))
}
