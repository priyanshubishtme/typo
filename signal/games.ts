import {challenge} from './arcade/rounds'
import {balloons} from './arcade/balloons'
import {lock} from './arcade/lock'
import {keeper} from './arcade/keeper'
import {camp} from './arcade/camp'
import {express} from './arcade/express'
import {swarm} from './arcade/swarm'
import {painter,type PixelStage} from './arcade/paint'
import {createElement,Bug,Bus,Flame,KeyRound,Orbit,Play,CloudSun} from 'lucide'
import {cleanups} from './state'
import {station} from './station'
import {play} from './session'
import {type Run} from './engine'
import {$,main,data,pad} from './state'
import {cue} from './sound'
import './arcade.css'
const games=[
 ['Static swarm','Accuracy','Type each word, then Space. Keep the air meter above the target.'],
 ['Night express','Burst speed','Beat the red bus in 20-second sprints. Win at least half.'],
 ['Camp relay','Endurance','Each key fuels the camp. Keep the fire lit until sunrise.'],
 ['Key keeper','Weak keys','Type the keys under Dot to unlock the drawers.'],
 ['Orbit lock','Numbers & punctuation','A miss costs a shield. Finish a coordinate to repair one. Dock with a shield.'],
 ['Sky mail','Shift & symbols','Pop the gold target. Use the opposite Shift key for upper symbols.']
]
const alarms=[
 ['Oxygen leak','Static has crossed the air sensors. Break each cluster with a clean word.','Air pressure steady.'],
 ['Evacuation','Send the departure order before the warning light reaches the gate.','All passengers accounted for.'],
 ['Power failure','Keep the ground relay burning until sunrise.','Backup power is stable.'],
 ['Damaged circuits','Reconnect the keys that drop out most often.','Keyboard circuits restored.'],
 ['Docking alert','Enter the approach coordinates through the rings.','Docking clamps engaged.'],
 ['Weather window','Pop the highlighted balloon.','Air mail delivered.']
]
const stages:PixelStage[]=[swarm,express,camp,keeper,lock,balloons]
const samples=['star glow wave moon home sky','run fly go zip','the wind over the camp','fdjklspa','42.5 67:8','~_+[{]}']
const colors=['#fa956b','#89ddce','#fcc774','#efa2da','#93b6f5','#83d8f1']
const icons=[Bug,Bus,Flame,KeyRound,Orbit,CloudSun]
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
 <label>Round <select id="length"><option value="120">2 min</option><option value="180">3 min</option><option value="300">5 min</option></select></label>
 <label>Level <select id="level">${Array.from({length:9},(_,i)=>`<option value="${i+1}">${pad(i+1)}</option>`).join('')}</select></label></div>
 </div></section>`
 const p=painter($<HTMLCanvasElement>('.inset canvas'))
 const level=$<HTMLSelectElement>('#level')
 const length=$<HTMLSelectElement>('#length')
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
   b.onclick=()=>game(i,undefined,i===selected?+level.value:difficulty(i),+length.value)
   b.onkeydown=e=>{
     if(!['ArrowUp','ArrowDown'].includes(e.key))return
     e.preventDefault()
     controls[(i+(e.key==='ArrowUp'?controls.length-1:1))%controls.length].focus()
   }
 })
 select(0)
 $('#launch').onclick=()=>game(selected,undefined,+level.value,+length.value)
 if(data.motion){
   const timer=setInterval(()=>{if(!document.hidden)render()},80)
   cleanups.add(()=>clearInterval(timer))
 }
}
type Mission={objective:string,title:string,text:string,reward:string,assisted:boolean,earn:()=>void,complete:()=>void}
export function game(i:number,mission?:Mission,level?:number,duration=120){
 const [title,,goal]=games[i]
 const lv=level??difficulty(i)
 const seconds=mission?0:duration
 const {text:stream,quota,accuracy,pace}=challenge(i,lv,seconds,data.stats)
 const text=mission?.text??stream
 const minimum=mission?(mission.assisted?85:90):accuracy
 const sprint=20,legs=seconds/sprint
 let leg=0,won=0,base=0
 let energy=1,lastFuel=0,shield=3,lastMiss=0,lastTime=0
 function update(r:Run,t:number){
   if(!r.hits){
     leg=won=base=lastFuel=lastMiss=lastTime=0
     shield=3
     energy=1
   }
   if(!mission&&i===1){
     while(leg<legs&&t>=(leg+1)*sprint){
       if(r.input.length-base>=Math.floor(quota/legs))won++
       base=r.input.length
       leg++
     }
   }
   const gain=r.input.length-lastFuel
   if(!mission&&i===2){
     energy=Math.max(0,Math.min(1,energy-(t-lastTime)/12+Math.max(0,gain)/(8+lv)))
   }
   if(i===4){
     shield=Math.max(0,shield-(r.errors-lastMiss))
     if(gain>0&&r.input.endsWith(' '))shield=Math.min(3,shield+1)
   }
   lastMiss=r.errors
   lastTime=t
   lastFuel=r.input.length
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
   const fraction=Math.min(1,r.input.length/(mission?text.length:quota))
   const step=i===5?r.input.length:r.input.split(' ').length-1
   if(step>lastStep){clearedAt=t;cue(i)}
   lastStep=step
   const board=$<HTMLCanvasElement>('#playfield')
   const count=r.input.length
   const pct=r.hits?100*(r.hits-r.errors)/r.hits:100
   $('#score').textContent=mission?'Signal '+Math.round(fraction*100)+'%':Math.max(0,count*10-r.errors*5)+' pts'
   $('#goal').textContent=mission?'Type the highlighted message · '+minimum+'% accuracy':
     count+'/'+quota+' keys  ·  '+pct.toFixed(1)+'% / '+minimum+'%'+(i===1?'  ·  '+won+'/'+Math.ceil(legs/2)+' wins':'')
   $('#goal').classList.toggle('warning',pct<minimum)
   const boardText=$('#target')
   const stamp=count+'-'+r.errors
   if(boardText.dataset.stamp!==stamp){
     boardText.dataset.stamp=stamp
     const start=i===5?count:text.lastIndexOf(' ',count-1)+1
     const end=i===5?count+1:text.indexOf(' ',count)
     const wordEnd=end===-1?text.length:end
     const word=text.slice(start,wordEnd)
     const preview=text.slice(wordEnd+1,wordEnd+21).split(' ',2).join(' ')
     const offset=count-start
     boardText.replaceChildren()
     const typed=document.createElement('span'),cursor=document.createElement('b'),ahead=document.createElement('em')
     if(i===0||i===3||i===5){
       boardText.style.left=(i===0?(40+80*(step%6)):i===3?(33+59*(count%8)):(35+68*(count%7)))/4.8+'%'
       if(i===0){
         boardText.style.fontSize=Math.min(2.8,19/word.length)+'cqw'
         typed.textContent=word.slice(0,offset)
         cursor.textContent=word[offset]??''
         boardText.append(typed,cursor,word.slice(offset+1))
       }else boardText.textContent=text[count]===' '?'SPC':text[count]
     }else{
       typed.textContent=word.slice(0,offset)
       cursor.textContent=word[offset]??'·'
       ahead.textContent=' '+preview
       boardText.append(typed,cursor,word.slice(offset+1),ahead)
     }
   }
   {
     if(paintBoard?.canvas!==board)paintBoard=painter(board)
     const race=i===1&&!mission
     if(i===5)boardText.style.top=((41+11*Math.sin((data.motion?t:0)*1.9+count%7*1.7))/1.08)+'%'
     stages[i](paintBoard,{energy:i===0?pct/100:energy,text,at:count,misses:i===4?3-shield:r.errors,progress:race?Math.min(1,(count-base)/Math.floor(quota/legs)):fraction,
       clock:race?t%sprint/sprint:seconds?t/seconds:0,time:t,t:data.motion?t:0,
       hurt:data.motion?(t-hitAt)/.34:1,burst:data.motion?(t-clearedAt)/.55:1,showcase:false,level:lv})
   }
 }
 const target=mission?mission.objective:goal
 play({name:mission?.title||title+' · Lv '+pad(lv)+' · '+seconds/60+' min',text,strict:true,seconds,guide:true,
 visual:`<div class="viewport game${i} ${mission?'storyTask':''}" style="--accent:${colors[i]}">
 <div class="instruments"><span id="score"></span><span id="goal"></span><time id="gameTime"></time></div>
 <div class="field"><canvas id="playfield" width="480" height="108"></canvas><div id="target"></div>
 <div class="freeze">Paused</div></div>
 <div class="directive"><span id="instruction">${target}</span><span id="keyCue"></span></div></div>`,
 stage:target,animate,
 stop:(r,t)=>{update(r,t);return false},
 pass:r=>r.accuracy>=minimum&&(mission?r.correct===text.length:
   r.ms>=seconds*1000&&r.correct>=quota&&(i!==1||won>=Math.ceil(legs/2))&&(i!==2||energy>0)&&(i!==4||shield>0)),
 after:(r,ok)=>{
   if(ok)mission?.earn()
   if(!mission){
     data.arcade[title]={best:Math.max(data.arcade[title]?.best||0,r.correct*10-r.errors*5),
       next:Math.max(1,Math.min(9,lv+(!ok?-1:r.accuracy>=95&&r.wpm>=15?1:0)))}
   }
   return ok?(mission?.reward||emergency[2]+' · '+Math.max(0,r.correct*10-r.errors*5)+' points'):
 mission?'Mira is still listening. Try a little slower.':r.correct<quota?'You reached '+r.correct+' of '+quota+' keys. Aim for '+pace+' WPM.':r.accuracy<minimum?'Slow down a little. Aim for '+minimum+'% accuracy.':i===1?'You won '+won+' sprints. Win '+Math.ceil(legs/2)+' to advance.':i===2?'Keep the fire lit until sunrise.':'Finish with at least one shield.'},
 button:mission?'Continue story':lv===9?'Arcade':'Next level',
 next:mission?.complete||(()=>lv===9?gamesPage():game(i,undefined,lv+1,duration))})
}
