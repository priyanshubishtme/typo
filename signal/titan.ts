import {createElement,Mail,FolderOpen,Radio,Terminal,Minus,X,Monitor,Gamepad2,Map} from 'lucide'
import {main,$,data,save,clear,link,pad,cleanups} from './state'
import {play} from './session'
import {speak,fx,silence} from './sound'
import {stars,surface} from './landscape'
import {portrait} from './portraits'
import './titan.css'

const cases=[
 {title:'The black box',who:'Mira',
 message:'Kabir, my flight recorder says Norman cut my engine. He says he never touched it. Find the recorder that was actually on my ship.',
 file:'Launch ledger',evidence:['T-14  ·  Training deck','T-41  ·  Mira / launch 06:14','T-44  ·  Norman / ground control'],
 question:'Enter Mira’s recorder ID.',answer:'T-41',hint:'Read the launch ledger in Files. Include the dash.',
 command:'mount T-41 as read only',result:'A shutdown packet was signed with Norman’s key. Check its timestamp.'},
 {title:'A borrowed voice',who:'Norman',
 message:'I recorded that order during a drill. Listen to the receiver. My real call ends with two knocks. The copy drops the second one.',
 file:'Receiver notes',evidence:['Select Radio. Tune each frequency.','The archive repeats a single knock.','Live pilots send two.'],
 question:'Which frequency is live? Enter the number in MHz.',answer:'108.4',hint:'Listen or read the caption on each radio preset. Look for two knocks.',
 command:'isolate 108.4 MHz and trace source',result:'The second signal came from a simulator called Titan.'},
 {title:'Six minutes missing',who:'Mira',
 message:'Norman’s voice is on the recording, but he was talking before I even launched. Find the delay between the two orders.',
 file:'Titan event history',evidence:['06:08  ·  Drill order stored','06:14  ·  Mira lifted off','06:20  ·  Same order sent again'],
 question:'Minutes from the original order to its replay?',answer:'12',hint:'Subtract 08 from 20. Ignore the launch time.',
 command:'reject packets older than 12 minutes',result:'The simulator was still forwarding drills to flight control.'},
 {title:'One way home',who:'Norman',
 message:'I wired the simulator to the wrong antenna. I can pull the cable, but we need a safe backup for Mira first. Find the only relay that can reach her.',
 file:'Relay status',evidence:['WEST   ·  simulator only','NORTH  ·  no power','EAST   ·  live, isolated'],
 question:'Which relay can carry the rescue signal?',answer:'east',hint:'Find the live relay in Files.',
 command:'switch to EAST, disconnect Titan, restore thrust.',result:'The rescue channel is clear. Mira has control again.'}
]
const channels=[
 ['88.5','Vela','Weather buoy. Wind from the north.'],
 ['96.2','Norman','Stop the engine. [Knock]'],
 ['108.4','Norman','Mira, hold your course. [Knock] [Knock]']
]
const apps=['Inbox','Files','Radio','Terminal']
const icons=[Mail,FolderOpen,Radio,Terminal]
const glyph=(icon:typeof Mail)=>createElement(icon).outerHTML
function dusk(){
 const c=surface(600,330)
 const sky=c.createLinearGradient(0,0,0,330)
 sky.addColorStop(0,'#201821');sky.addColorStop(.6,'#903f37');sky.addColorStop(1,'#efa14c')
 c.fillStyle=sky;c.fillRect(0,0,600,330);stars(c,380,15)
 for(let j=-78;j<=78;j++){
   const w=Math.floor(Math.sqrt(78*78-j*j))
   c.fillStyle=j%8||j<0?'#ffcf82':'#d88254'
   c.fillRect(449-w,139+j,w*2,1)
 }
 for(let n=0;n<5;n++){
   c.fillStyle=['#af5844','#924035','#682d2e','#442127','#27161c'][n]
   for(let x=0;x<600;x++){
     const y=186+n*26+Math.sin(n*9+x*.023)*24+Math.cos(x*.074+n)*6+Math.sin(x*7)*2
     c.fillRect(x,Math.floor(y),1,330)
   }
 }
 c.canvas.className='sunset'
 c.canvas.ariaHidden='true'
 return c.canvas
}
function draggable(win:HTMLElement,desk:HTMLElement){
 const bar=win.querySelector<HTMLElement>('.titleBar')!
 let x=0,y=0
 bar.onpointerdown=e=>{
   if((e.target as Element).closest('button')||e.button!==0)return
   x=e.clientX-win.offsetLeft;y=e.clientY-win.offsetTop
   bar.setPointerCapture(e.pointerId)
 }
 bar.onpointermove=e=>{
   if(!bar.hasPointerCapture(e.pointerId))return
   win.style.left=Math.max(0,Math.min(desk.clientWidth-win.offsetWidth,e.clientX-x))+'px'
   win.style.top=Math.max(0,Math.min(desk.clientHeight-win.offsetHeight,e.clientY-y))+'px'
 }
}
export function desktop(){
 clear()
 silence()
 const n=data.titan
 const mission=cases[n]
 const solved=n===cases.length
 main.innerHTML=`<section class="terminalOS">
 <div class="osMenu"><b>${glyph(Monitor)} Titan Hunt</b><span>${pad(n)} / 04 solved</span>${link('home','Return to station ↗','')}</div>
 <div class="workspace">
 <div class="launchpad">${apps.map((a,i)=>`<button data-app="${i}">${glyph(icons[i])}${a}</button>`).join('')}
 ${link('games',glyph(Gamepad2)+'Arcade','') }${link('map',glyph(Map)+'Map','')}</div></div>
 <div class="taskbar">${apps.map((a,i)=>`<button hidden data-task="${i}">${glyph(icons[i])}${a}</button>`).join('')}<time></time></div>
 </section>`
 const desk=$('.workspace')
 desk.prepend(dusk())
 const time=$('main time')
 function clock(){time.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
 clock()
 const timer=setInterval(clock,30000)
 cleanups.add(()=>clearInterval(timer))
 const windows:HTMLElement[]=[]
 let top=2
 function open(i:number){
   const win=windows[i]
   win.hidden=false
   win.style.zIndex=String(++top)
   $('button[data-task="'+i+'"]').hidden=false
   if(i===3&&!solved)$('#command').focus()
   else win.focus({preventScroll:true})
 }
 for(const [i,name] of apps.entries()){
   const win=document.createElement('section')
   windows.push(win)
   win.hidden=true
   win.tabIndex=-1
   win.className='osWindow'
   win.ariaLabel=name
   win.style.setProperty('--app',String(i))
   win.innerHTML=`<div class="titleBar">${glyph(icons[i])}${name}
   <button aria-label="Minimise ${name}">${glyph(Minus)}</button><button aria-label="Close ${name}">${glyph(X)}</button></div><div class="appBody"></div>`
   desk.append(win)
   draggable(win,desk)
   const task=$('[data-task="'+i+'"]')
   win.onpointerdown=()=>{win.style.zIndex=String(++top)}
   win.onkeydown=e=>{if(e.key==='Escape'){win.hidden=true;task.focus()}}
   win.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
     win.hidden=true
     if(j)task.hidden=true
     if(i===2)silence()
     $(j?'[data-app="'+i+'"]':'[data-task="'+i+'"]').focus()
   })
   task.onclick=$('[data-app="'+i+'"]').onclick=()=>open(i)
 }
 const [inbox,files,radio,consoleApp]=windows.map(w=>w.querySelector<HTMLElement>('.appBody')!)
 radio.innerHTML=`<small>Receiver · MHz</small><div class="row">${channels.map(([hz])=>`<button class="btn">${hz}</button>`).join('')}</div>
 <p id="tuned" aria-live="polite">Choose a frequency to hear the signal.</p>
 <button class="btn" id="stopSignal">Stop voice</button>`
 radio.querySelectorAll('.row button').forEach((b,i)=>b.addEventListener('click',()=>{
   const [hz,who,caption]=channels[i]
   $('#tuned').textContent=hz+' · '+who+' — '+caption
   speak(who,caption.replaceAll('[Knock]','Knock.'))
 }))
 $('#stopSignal').onclick=silence
 if(solved){
   inbox.innerHTML=`<small>Case closed · Mira</small><h3>Manual control restored</h3>
   <p>“Norman told me everything. I asked him to stay on the line. He’s been reading me the bus timetable for twenty minutes.”</p>
   ${link('story','Follow the rescue →','btn hot')}`
   files.innerHTML=cases.map(c=>`<p>✓ ${c.result}</p>`).join('')
   consoleApp.innerHTML='<p>Titan isolated. All commands accepted.</p><button id="replayCase" class="btn">Replay investigation</button>'
   $('#replayCase').onclick=()=>{data.titan=0;save();desktop()}
 }else{
   inbox.innerHTML=`<div id="sender"></div><small>Case ${pad(n+1)} · ${mission.who}</small><h3>${mission.title}</h3>
   <p>${mission.message}</p><button id="listen">▷ Play message</button>
   <p>${mission.question}</p><div class="row"><button id="evidence" class="btn hot">Open ${n===1?'radio':'files'}</button><button class="btn" id="reply">Terminal ↗</button></div>`
   portrait($('#sender'))(mission.who)
   $('#listen').onclick=()=>speak(mission.who,mission.message)
   $('#evidence').onclick=()=>open(n===1?2:1)
   $('#reply').onclick=()=>open(3)
   files.innerHTML=`<small>Recovery / case ${pad(n+1)}</small><h3>${mission.file}</h3>
   ${mission.evidence.map(line=>`<pre>${line}</pre>`).join('')}
   <button id="send" class="btn hot">Open terminal →</button>`
   $('#send').onclick=()=>open(3)
   consoleApp.innerHTML=`<small>Diagnosis · ${pad(n+1)} / 04</small>
   <form><label for="command">${mission.question}</label><input id="command" required maxlength="40" autocomplete="off" spellcheck="false">
   <div class="row"><button class="btn hot">Verify ↵</button><button type="button" id="hintCase">Show hint</button></div>
   <p role="status"></p></form>`
   const status=consoleApp.querySelector('p')!
   $('#hintCase').onclick=()=>status.textContent=mission.hint
   $('form').onsubmit=e=>{
     e.preventDefault()
     if($<HTMLInputElement>('#command').value.trim().toLowerCase()!==mission.answer.toLowerCase()){
       fx('retry')
       status.textContent='Check the evidence and try again. '+mission.hint
       return
     }
     play({name:'Titan Hunt · '+mission.title,guide:true,text:mission.command,strict:true,
       stage:'Type the recovery command with at least 95% accuracy.',
       pass:r=>r.accuracy>=95,after:(_,ok)=>{
         if(ok)data.titan=Math.max(n+1,data.titan)
         return ok?mission.result:'The command is safe to retry. Check your punctuation.'
       },button:n===3?'Read Mira’s reply':'Next case',next:desktop})
   }
 }
 open(0)
 if(!solved&&innerWidth>980)open(3)
}

