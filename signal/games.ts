import {reef,garden} from './arcade/tides'
import {targetView} from './arcade/target'
import {courier} from './arcade/courier'
import {deliveries} from './arcade/deliveries'
import {challenge,goalFor} from './arcade/rounds'
import {balloons} from './arcade/balloons'
import {lock} from './arcade/lock'
import {keeper} from './arcade/keeper'
import {camp} from './arcade/camp'
import {express} from './arcade/express'
import {swarm} from './arcade/swarm'
import {painter,type PixelStage} from './arcade/paint'
import {createElement,Bug,Bus,Flame,KeyRound,Orbit,Play,CloudSun,Plane} from 'lucide'
import {cleanups} from './state'
import {station} from './station'
import {play} from './session'
import {type Run} from './engine'
import {$,main,data,pad,save} from './state'
import {cue} from './sound'
import './arcade.css'
export const games=[
 ['Static swarm','Accuracy','Type each word, then Space. Keep the air meter above the target.'],
 ['Night express','Burst speed','Beat the red bus in 20-second sprints. Win at least half.'],
 ['Camp relay','Endurance','Each key fuels the camp. Keep the fire lit until sunrise.'],
 ['Key keeper','Weak keys','Type the keys under Dot to unlock the drawers.'],
 ['Orbit lock','Numbers & punctuation','A miss costs a shield. Finish a coordinate to repair one. Dock with a shield.'],
 ['Sky mail','Shift & symbols','Pop the gold target. Use the opposite Shift key for upper symbols.'],
 ['Comet courier','Capital letters','Type a city and Space without a miss to deliver cargo. Three clean cities trigger a boost.'],
 ['Reef pilot','Double letters','Type the repeated letters, then Space. Light all six beacons to guide the sub home.'],
 ['Moon garden','Word endings','Type each word and Space to grow twelve flowers. Look ahead for matching endings.']
]
const alarms=[
 ['Oxygen leak','Static has crossed the air sensors. Break each cluster with a clean word.','Air pressure steady.'],
 ['Evacuation','Send the departure order before the warning light reaches the gate.','All passengers accounted for.'],
 ['Power failure','Keep the ground relay burning until sunrise.','Backup power is stable.'],
 ['Damaged circuits','Reconnect the keys that drop out most often.','Keyboard circuits restored.'],
 ['Docking alert','Enter the approach coordinates through the rings.','Docking clamps engaged.'],
 ['Weather window','Pop the highlighted balloon.','Air mail delivered.'],
 ['Night freight','Route the next shipment to its city.','All shipments delivered.'],
 ['Deep dive','Chart the reef.','Reef mapped.'],
 ['Pollination','Help the night bees.','Garden restored.']
]
const stages:PixelStage[]=[swarm,express,camp,keeper,lock,balloons,courier,reef,garden]
const samples=['star glow wave moon home sky','run fly go zip','the wind over the camp','fdjklspa','42.5 67:8','~_+[{]}','Delhi Lima Oslo Pune','reef deep shell','growing glowing blooming']
const colors=['#fa956b','#89ddce','#fcc774','#efa2da','#93b6f5','#83d8f1','#82e6d7','#85e9d0','#ffabc9']
const icons=[Bug,Bus,Flame,KeyRound,Orbit,CloudSun,Plane,Orbit,Flame]
function unlockedLevel(i:number){
 const existing=data.arcade[games[i][0]]?.next||1
 return Math.min(9,Math.max(existing,Math.floor(data.extra['arcadeLevel'+i]||1)))
}
function difficulty(i:number){
 return data.arcade[games[i][0]]?.next??1
}
export function gamesPage(){
 let selected=0
 main.innerHTML=`<div class="arcadeHeading"><h2>Typo Arcade</h2><a href="#insights">Scores ↗</a></div>
 <section class="machine">
 <div class="slots" role="group" aria-label="Choose a game">${games.map(([title,skill],i)=>`<button class="cartridge" data-game="${i}" style="--rail:${colors[i]}">
 <canvas class="cover" aria-hidden="true"></canvas>${createElement(icons[i]).outerHTML}<span>${title}<small>${skill}</small></span>
 <code>LV ${pad(difficulty(i))}</code></button>`).join('')}</div>
 <div class="cabinet">
 <div class="row selection"><small class="screenTitle"></small>
 <select id="gameSelect" aria-label="Choose game">${games.map(([title],j)=>`<option value="${j}">${title}</option>`).join('')}</select></div>
 <div class="inset"><canvas></canvas></div>
 <div class="row" aria-live="polite"><h3></h3><code id="record"></code></div><p id="rules"></p>
 <div id="roundTargets" aria-live="polite"></div>
 <div class="chainGoal"><span>Clean streak</span><b id="chainAim"></b></div>
 <div class="row gameOptions"><button class="btn hot" id="launch">${createElement(Play).outerHTML} Play</button>
 <label>Round <select id="length"><option value="120">2 min</option><option value="180">3 min</option><option value="300">5 min</option></select></label>
 <label>Level <select id="level">${Array.from({length:9},(_,i)=>`<option value="${i+1}">${pad(i+1)}</option>`).join('')}</select></label></div>
 <div class="screenOptions"><a id="myGame">My runs ↗</a><label><input type="checkbox" id="bezel" ${data.arcadeFrame?'checked':''}> Retro frame</label>
 <label><input type="checkbox" id="scan" title="Overlay subtle horizontal lines on the display" ${data.scanlines?'checked':''}> Scanlines</label></div>

 </div></section>`
 const p=painter($<HTMLCanvasElement>('.inset canvas'))
 const level=$<HTMLSelectElement>('#level')
 const length=$<HTMLSelectElement>('#length')
 length.value=String([120,180,300].includes(data.roundLength)?data.roundLength:120)
 function targets(){
   const {pace,quota,accuracy,required}=goalFor(selected,+level.value,+length.value)
   const extra=selected===1?' · '+Math.ceil(+length.value/40)+' sprints':required?' · '+required+' deliveries':''
   $('#roundTargets').innerHTML=`<span>${pace} WPM pace</span> <span>${quota} keys</span> <span>${accuracy}% accuracy</span>${extra}`
 }
 length.onchange=()=>{data.roundLength=Number(length.value);save();targets()}
 level.onchange=()=>{targets();render()}
 const bezel=$<HTMLInputElement>('#bezel')
 const scan=$<HTMLInputElement>('#scan')
 function display(){
   scan.disabled=!bezel.checked
   $('.inset').classList.toggle('tubes',bezel.checked&&scan.checked)
   $('.inset').classList.toggle('flatScreen',!bezel.checked)
 }
 bezel.onchange=scan.onchange=()=>{data.arcadeFrame=bezel.checked;data.scanlines=scan.checked;display();save()}
 display()
 const render=()=>stages[selected](p,{energy:.88,text:samples[selected],at:0,misses:0,progress:.35,clock:.5,time:0,t:data.motion?performance.now()/1000:0,hurt:1,burst:1,showcase:true,level:+level.value})
 const picker=$<HTMLSelectElement>('#gameSelect')
 picker.onchange=()=>select(+picker.value)
 const controls=Array.from(main.querySelectorAll<HTMLButtonElement>('.cartridge'))
 function select(i:number){
   selected=i
   picker.value=String(i)
   $('.selection').dataset.slide=(i+1)+' / '+games.length
   const [title,,goal]=games[i]
   const previous=data.history.filter(h=>h.name.startsWith(title))
   const high=Math.max(data.arcade[title]?.best||0,...previous.map(h=>h.score))
   const bestChain=data.extra['combo'+i]||0
   $('#chainAim').textContent=bestChain>=50?'★ ★ ★   ·   All stars earned':'Type '+(bestChain>=25?50:bestChain>=10?25:10)+' keys without a miss for '+(bestChain>=25?'★★★':bestChain>=10?'★★':'★')
   $('.machine').style.setProperty('--accent',colors[i])
   $('.screenTitle').textContent='0'+(i+1)+'  /  '+alarms[i][0].toUpperCase()
   $('.cabinet h3').textContent=title
   $('#rules').textContent=goal
   $('#record').textContent=previous.length||high?'BEST  '+high+' PTS':'FIRST RUN'
   if(data.extra['combo'+i])$('#record').textContent+=' · '+data.extra['combo'+i]+' CLEAN'
   $('#launch').title='Play '+title
   $('#launch').setAttribute('aria-label','Play '+title)
   $<HTMLAnchorElement>('#myGame').href='#insights/'+(i>=7?i+9:i===6?13:i+6)
   const unlocked=unlockedLevel(i)
   for(const option of level.options){
     option.disabled=Number(option.value)>unlocked
     option.textContent=pad(Number(option.value))+(option.disabled?' · Locked':'')
   }
   level.title=unlocked<9?'Clear level '+unlocked+' to unlock the next level':'All levels open'
   level.value=String(difficulty(i))
   if(!level.value)level.value='1'
   targets()
   controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   render()
 }
 controls.forEach((b,i)=>{
   stages[i](painter(b.querySelector('canvas')!),{energy:.8,text:samples[i],at:0,misses:0,progress:.5,clock:.5,time:0,t:0,hurt:1,burst:1,showcase:true,level:difficulty(i)})
   b.title='Select '+games[i][0]
   b.onclick=()=>{if(i!==selected)select(i);}
   b.onkeydown=e=>{
     const cols=matchMedia('(max-width:960px)').matches?3:1
     const delta=({ArrowUp:-cols,ArrowDown:cols,ArrowLeft:-1,ArrowRight:1} as Record<string,number>)[e.key]
     if(!delta)return
     e.preventDefault()
     const j=(i+delta+controls.length)%controls.length
     controls[j].focus()
     select(j)
   }
 })
 select(Number(location.hash.split("/")[1]) in games?Number(location.hash.split("/")[1]):0)
 $('#launch').onclick=()=>game(selected,undefined,+level.value,+length.value)
 if(data.motion){
   const timer=setInterval(()=>{if(!document.hidden)render()},80)
   cleanups.add(()=>clearInterval(timer))
 }
}
type Mission={objective:string,title:string,text:string,reward:string,assisted:boolean,earn:()=>void,complete:()=>void}
export function game(i:number,mission?:Mission,level?:number,duration=120){
 const [title,,goal]=games[i]
 const lv=mission?level??difficulty(i):Math.min(level||difficulty(i),unlockedLevel(i))
 const seconds=mission?0:duration
 const {text:stream,quota,accuracy,pace,required}=challenge(i,lv,seconds,data.stats)
 const text=mission?.text??stream
 let ledger=deliveries(text)
 let delivery={total:0,chain:0,required}
 const boundaries=new Uint16Array(text.length+1)
 for(let j=0;j<text.length;j++)boundaries[j+1]=boundaries[j]+Number(text[j]===' ')
 const tokens=text.split(' ')
 const minimum=mission?(mission.assisted?85:90):accuracy
 const sprint=20,legs=seconds/sprint
 let leg=0,won=0,base=0
 let energy=1,lastFuel=0,shield=3,lastMiss=0,lastTime=0
 function update(r:Run,t:number){
   if(!r.hits){
     if(i===6&&lastFuel)ledger=deliveries(text)
     leg=won=base=lastFuel=lastMiss=lastTime=0
     shield=3
     energy=1
   }
   if(i===6)delivery={...ledger(r.input.length,r.missed),required}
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
 let targetDisplay:ReturnType<typeof targetView>
 let damage=0
 let paintBoard:ReturnType<typeof painter>|undefined
 let hitAt=-1,clearedAt=-1,lastStep=0
 const emergency=alarms[i]
 let streakStart=0,lastMilestone=0,longest=0
 const animate=(r:Run,t:number)=>{
   if(!r.hits||r.errors>damage){streakStart=r.input.length;lastMilestone=0}
   const chain=Math.max(0,r.input.length-streakStart)
   if(!r.hits)longest=0
   longest=Math.max(longest,chain)
   const milestone=chain>=50?3:chain>=25?2:chain>=10?1:0
   const stars=$('#chainStars')
   if(!mission){
     if(stars.dataset.rank!==String(milestone)){
       stars.dataset.rank=String(milestone)
       stars.textContent='★'.repeat(milestone)+'☆'.repeat(3-milestone)
       if(milestone>lastMilestone&&data.motion){
         stars.animate([{transform:'scale(1.32)',filter:'brightness(2)'},{transform:'none'}],{duration:400})
         $('.field').animate([{boxShadow:'inset 0 0 32px #fc6'},{boxShadow:'none'}],{duration:500})
       }
     }
     stars.style.setProperty('--charge',Math.min(100,chain*2)+'%')
   }
   const badge=$('#combo')
   badge.hidden=chain<5
   if(!badge.hidden)badge.textContent=chain+(milestone===3?' clean':' / '+[10,25,50][milestone])
   if(milestone>lastMilestone&&data.motion){
     badge.animate([{transform:'scale(1.18)',color:'#fff'},{transform:'scale(1)'}],{duration:320})
   }
   lastMilestone=milestone
   if(!r.hits){damage=lastStep=0;hitAt=clearedAt=-1}
   if(r.errors>damage){
     station?.damage(.2)
     damage=r.errors
     hitAt=t
   }
   const elapsed=seconds?Math.min(1,t/seconds):0
   const quotaProgress=mission?0:Math.min(1,r.input.length/quota)
   // A sprint is a checkpoint on one continuous trip. Banking extra keys
   // can build a lead, but only the last second opens the finish gate.
   const fraction=mission?r.input.length/text.length:i===2?elapsed:
     (i===1||i===4) ? .65*elapsed+.35*quotaProgress:quotaProgress
   const step=i===5||i===3?r.input.length:boundaries[r.input.length]
   if(step>lastStep){clearedAt=t;cue(i)}
   lastStep=step
   const board=$<HTMLCanvasElement>('#playfield')
   const count=r.input.length
   const pct=r.hits?100*(r.hits-r.errors)/r.hits:100
   $('#score').textContent=mission?'Signal '+Math.round(fraction*100)+'%':Math.max(0,count*10-r.errors*5)+' pts'
   $('#goal').textContent=mission?'Type the highlighted message · '+minimum+'% accuracy':
     (i===7?Math.floor(fraction*6)+'/6 lights · ':i===8?Math.floor(fraction*12)+'/12 flowers · ':'')+
     count+'/'+quota+' keys  ·  '+pct.toFixed(1)+'% / '+minimum+'%'+(i===1?'  ·  '+won+'/'+Math.ceil(legs/2)+' wins':'')
   $('#goal').classList.toggle('warning',pct<minimum)
   {
     if(paintBoard?.canvas!==board){
       paintBoard=painter(board)
       targetDisplay=targetView($('#target'),i,text)
     }
     const race=i===1&&!mission
     targetDisplay(count,step,data.motion?t:0)
     stages[i](paintBoard,{delivery,energy:i===0?pct/100:energy,text,tokens,step,at:count,misses:i===4?3-shield:r.errors,progress:fraction,
       sprint:race?{number:leg+1,keys:Math.max(0,count-base),target:Math.floor(quota/legs),remaining:Math.ceil(sprint-t%sprint)}:undefined,
       clock:elapsed,time:t,t:data.motion?t:0,
       hurt:data.motion?(t-hitAt)/.34:1,burst:data.motion?(t-clearedAt)/.55:1,showcase:false,level:lv})
   }
 }
 const target=mission?mission.objective:goal
 play({name:mission?.title||title+' · Lv '+pad(lv)+' · '+seconds/60+' min',text,strict:true,seconds,guide:true,
 visual:`<div class="viewport game${i} ${mission?'storyTask':''}" style="--accent:${colors[i]}">
 <div class="instruments"><span><span id="score"></span> <b id="combo" hidden></b></span>${mission?'':'<span id="chainStars" title="Stars at 10, 25 and 50 consecutive correct keys"></span>'}<span id="goal"></span><time id="gameTime"></time></div>
 <div class="field"><canvas id="playfield" width="480" height="108"></canvas><div id="target"></div>
 <div class="freeze">Paused</div></div>
 <div class="directive"><span id="instruction">${target}</span><span id="keyCue"></span></div></div>`,
 stage:target,animate,
 stop:(r,t)=>{update(r,t);return false},
 pass:r=>r.accuracy>=minimum&&(mission?r.correct===text.length:
   r.ms>=seconds*1000&&r.correct>=quota&&(i!==1||won>=Math.ceil(legs/2))&&(i!==2||energy>0)&&(i!==4||shield>0)&&(i!==6||delivery.total>=required)),
 after:(r,ok)=>{
   if(ok)mission?.earn()
   if(!mission){
     data.extra['combo'+i]=Math.max(data.extra['combo'+i]||0,longest)
     data.extra['arcadeLevel'+i]=Math.max(unlockedLevel(i),Math.min(9,lv+Number(ok)))
     data.arcade[title]={best:Math.max(data.arcade[title]?.best||0,r.correct*10-r.errors*5),
       next:Math.max(1,Math.min(9,lv+(ok?1:-1)))}
   }
   return ok?(mission?.reward||emergency[2]+' · '+Math.max(0,r.correct*10-r.errors*5)+' points · Best chain '+longest+' · '+[10,25,50].filter(n=>longest>=n).length+'/3 stars'):
 mission?'Mira is still listening. Try a little slower.':r.correct<quota?'You reached '+r.correct+' of '+quota+' keys. Aim for '+pace+' WPM.':r.accuracy<minimum?'Slow down a little. Aim for '+minimum+'% accuracy.':i===1?'You won '+won+' sprints. Win '+Math.ceil(legs/2)+' to advance.':i===2?'Keep the fire lit until sunrise.':i===6?'Delivered '+delivery.total+' of '+required+' packages. Try each city slowly, including Space.':'Finish with at least one shield.'},
 button:mission?'Continue story':lv===9?'Arcade':'Next level',
 next:mission?.complete||(()=>lv===9?gamesPage():game(i,undefined,lv+1,duration))})
}
