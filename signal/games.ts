import {lock} from './arcade/lock'
import {keeper} from './arcade/keeper'
import {camp} from './arcade/camp'
import {express} from './arcade/express'
import {swarm} from './arcade/swarm'
import {painter,type PixelStage} from './arcade/paint'
import {createElement,Bug,Bus,Flame,KeyRound,Orbit,Play} from 'lucide'
import {cleanups} from './state'
import {station} from './station'
import {play} from './session'
import {analyze,type Run} from './engine'
import {$,main,data,pad} from './state'
import {cue} from './sound'
import './arcade.css'
const games=[
 ['Static swarm','Accuracy','Clear the creatures with at least 95% accuracy.'],
 ['Night express','Burst speed','Race the last bus. Finish before the clock runs out.'],
 ['Camp relay','Endurance','Keep the fire lit. Type steadily at 90% accuracy.'],
 ['Key keeper','Weak keys','Unlock the drawers with your missed keys. Aim for 90%.'],
 ['Orbit lock','Numbers & punctuation','Enter the coordinates. You can miss twice.']
]
const alarms=[
 ['Oxygen leak','Static has crossed the air sensors. Break each cluster with a clean word.','Air pressure steady.'],
 ['Evacuation','Send the departure order before the warning light reaches the gate.','All passengers accounted for.'],
 ['Power failure','Keep the ground relay burning until sunrise.','Backup power is stable.'],
 ['Damaged circuits','Reconnect the keys that drop out most often.','Keyboard circuits restored.'],
 ['Docking alert','Enter the approach coordinates before the third miss.','Docking clamps engaged.']
]
const stages:PixelStage[]=[swarm,express,camp,keeper,lock]
const samples=['star glow wave moon home sky','run fly go zip','the wind over the camp','fdjklspa','42.5 67:8']
const colors=['#fa956b','#89ddce','#fcc774','#efa2da','#93b6f5']
const icons=[Bug,Bus,Flame,KeyRound,Orbit]
function difficulty(i:number){
 return data.arcade[games[i][0]]?.next??1
}
export function gamesPage(){
 let selected=0
 main.innerHTML=`<small>KESTREL 09 / EMERGENCY SIMULATOR</small><h2>Typo Arcade</h2>
 <section class="machine">
 <div class="slots">${games.map(([title,skill],i)=>`<button class="cartridge" data-game="${i}" style="--rail:${colors[i]}">
 ${createElement(icons[i]).outerHTML}<span>${title}<small>${skill}</small></span>
 <code>LV ${pad(difficulty(i))}</code></button>`).join('')}</div>
 <div class="cabinet">
 <small class="screenTitle"></small>
 <div class="inset"><canvas></canvas></div>
 <div class="row"><h3></h3><code id="record"></code></div><p id="rules"></p>
 <div class="row"><button class="btn hot" id="launch">${createElement(Play).outerHTML} Play</button>
 <label>Level <select id="level">${Array.from({length:9},(_,i)=>`<option value="${i+1}">${pad(i+1)}</option>`).join('')}</select></label></div>
 </div></section>`
 const p=painter($<HTMLCanvasElement>('.inset canvas'))
 const level=$<HTMLSelectElement>('#level')
 const render=()=>stages[selected](p,{energy:.88,text:samples[selected],at:0,misses:0,progress:.35,clock:.5,time:0,t:data.motion?performance.now()/1000:0,hurt:1,burst:1,showcase:true,level:+level.value})
 const controls=Array.from(main.querySelectorAll<HTMLButtonElement>('.cartridge'))
 function select(i:number){
   selected=i
   const [title,,goal]=games[i]
   const previous=data.history.filter(h=>h.name.startsWith(title))
   const high=Math.max(data.arcade[title]?.best||0,...previous.map(h=>h.score))
   $('.machine').style.setProperty('--accent',colors[i])
   $('.screenTitle').textContent='0'+(i+1)+'  /  '+alarms[i][0].toUpperCase()
   $('.cabinet h3').textContent=title
   $('#rules').textContent=goal
   $('#record').textContent='BEST  '+high+' PTS'
   level.value=String(difficulty(i))
   controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   render()
 }
 controls.forEach((b,i)=>{
   b.onpointerenter=b.onfocus=()=>{if(i!==selected)select(i)}
   b.onclick=()=>game(i,undefined,i===selected?+level.value:difficulty(i))
   b.onkeydown=e=>{
     if(!['ArrowUp','ArrowDown'].includes(e.key))return
     e.preventDefault()
     controls[(i+(e.key==='ArrowUp'?4:1))%controls.length].focus()
   }
 })
 select(0)
 $('#launch').onclick=()=>game(selected,undefined,+level.value)
 if(data.motion){
   const timer=setInterval(()=>{if(!document.hidden)render()},80)
   cleanups.add(()=>clearInterval(timer))
 }
}
type Mission={title:string,text:string,reward:string,assisted:boolean,earn:()=>void,complete:()=>void}
export function game(i:number,mission?:Mission,level?:number){
 const [title,,goal]=games[i]
 const lv=level??difficulty(i)
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6).join('')||'fjdk'
 // Rehearse the actual transitions that took longest, then the individual missed keys.
 const slow=analyze(data.stats).pairs.filter(p=>/^[a-z]{2}$/.test(p.key)&&[...p.key].some(k=>weak.includes(k))).slice(0,4)
 const pick=(pool:string)=>pool[Math.floor(Math.random()*pool.length)]
 const list=['star glow wave moon home sky',['run fly go zip','skip past the bus','go now turn right','hold the next stop','switch to lane two','catch the last ride','sprint across town','take the bridge home','leave at midnight'][lv-1],'the wind blows over our camp and we keep the fire alive until dawn',
 Array.from({length:6},(_,j)=>j%2&&slow.length?slow[Math.floor(j/2)%slow.length].key:weak[j%weak.length]+pick(weak)+pick(weak)).join(' '),
 Array.from({length:4},()=>pick('0123456789')+pick('.,:!?')+pick('0123456789')).join(' ')]
 const words=['nova star lane beam dusk slow play','amber glow lights cabin relay earth','drift near quiet waves after rain']
 const text=mission?.text||(i===0&&lv>1?Array.from({length:Math.ceil(lv/2)},(_,j)=>words[(lv+j)%words.length]).join(' '):Array.from({length:i===2?100:1+Math.floor(lv/3)},()=>list[i]).join(' '))
 const seconds=mission?(i===1?45:0):i===1?Math.ceil(text.length/(1+lv*.39)):i===2?30+lv*10:0
 let energy=1,fireUntil=12,lastFuel=0
 const needsFuel=i===2&&!mission
 function extinguished(r:Run,t:number){
   if(!needsFuel)return false
   if(!r.hits){energy=1;fireUntil=12;lastFuel=0}
   if(t>=fireUntil){energy=0;return true}
   if(r.input.length>lastFuel){
     fireUntil=Math.min(t+12,fireUntil+1.65/(1+lv*.18))
     lastFuel=r.input.length
   }
   energy=(fireUntil-t)/12
   return false
 }
 let damage=0
 let paintBoard:ReturnType<typeof painter>|undefined
 let hitAt=-1,clearedAt=-1,lastStep=0
 const emergency=alarms[i]
 const animate=(r:Run,t:number)=>{
   if(!r.hits){damage=lastStep=0;hitAt=clearedAt=-1}
   if(r.errors>damage){
     station?.damage(.2)
     damage=r.errors
     hitAt=t
   }
   const fraction=i===2&&seconds?t/seconds:r.input.length/text.length
   const step=r.input.split(' ').length-1
   if(step>lastStep){clearedAt=t;cue(i)}
   lastStep=step
   const board=$<HTMLCanvasElement>('#playfield')
   $('#score').textContent=Math.max(0,r.input.length*10-r.errors*5)+' PTS · '+r.errors+' misses'+(mission?' · SIGNAL '+Math.round(Math.max(0,fraction*100-r.errors*2))+'%':'')
   {
     if(paintBoard?.canvas!==board)paintBoard=painter(board)
     stages[i](paintBoard,{energy,text,at:r.input.length,misses:r.errors,progress:fraction,
       clock:seconds?t/seconds:0,time:t,t:data.motion?t:0,
       hurt:data.motion?(t-hitAt)/.34:1,burst:data.motion?(t-clearedAt)/.55:1,showcase:false,level:lv})
   }
 }
 play({name:mission?.title||title+' · Lv '+pad(lv),text,strict:true,seconds,guide:i===3||!!mission,
 visual:`<div class="alarm"><b>${mission?'SIGNAL LOSS':emergency[0]}</b> ${mission?title:emergency[1]}<small id="score"></small></div>`+'<canvas id="playfield" width="480" height="108"></canvas>',
 stage:mission?(mission.assisted?'System online · 85% accuracy':'Restore the signal · 90% accuracy'):i===2?'Keep typing for '+seconds+'s · Each key feeds the fire · 90% accuracy':goal,animate,
 stop:(r,t)=>extinguished(r,t)||(!mission&&i===4&&r.errors>=3),
 pass:r=>mission?r.accuracy>=(mission.assisted?85:90)&&r.correct===text.length:i===4?r.errors<=2:i===1?r.correct===text.length:i===2?energy>0&&r.ms>=seconds*1000&&r.accuracy>=90:r.accuracy>=(i===0?95:90),
 after:(r,ok)=>{
   if(ok)mission?.earn()
   if(!mission){
     data.arcade[title]={best:Math.max(data.arcade[title]?.best||0,r.correct*10-r.errors*5),
       next:Math.max(1,Math.min(9,lv+(!ok?-1:r.accuracy>=95&&r.wpm>=15?1:0)))}
   }
   return ok?(mission?.reward||emergency[2]+' · '+Math.max(0,r.correct*10-r.errors*5)+' points'):
 mission?'Mira is still listening. Try a little slower.':i===2?'Keep adding fuel throughout the shift. Each correct key adds heat. Aim for 90% accuracy.':goal},
 button:mission?'Continue story':lv===9?'Arcade':'Next level',
 next:mission?.complete||(()=>lv===9?gamesPage():game(i,undefined,lv+1))})
}
