import {dispatchLog} from './dispatch-log'
import {cases,totalCases} from './cases'
import {createElement,Mail,FolderOpen,Radio,Terminal,Notebook,Film,Database,Minus,X,Monitor} from 'lucide'
import {main,$,data,save,clear,link,pad,cleanups} from './state'
import {play} from './session'
import {speak,fx,silence} from './sound'
import {stars,surface} from './landscape'
import {portrait} from './portraits'
import './titan.css'

const channels=[
 ['88.5','Vela','Weather buoy. Wind from the north.'],
 ['96.2','Norman','Stop the engine. [Knock]'],
 ['108.4','Norman','Mira, hold your course. [Knock] [Knock]']
]
const apps=['Inbox','Files','Radio','Terminal','Notes','Cinema','Records']
const icons=[Mail,FolderOpen,Radio,Terminal,Notebook,Film,Database]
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
 <div class="osMenu"><b>${glyph(Monitor)} Titan Hunt</b><span>${pad(n)} / ${pad(totalCases)} solved</span><button id="zoomTitan" aria-pressed="false">Maximise</button>${link('home','Station ↗','')}</div>
 <div class="workspace">
 <div class="launchpad">${apps.map((a,i)=>`<button data-app="${i}">${glyph(icons[i])}${a}</button>`).join('')}</div></div>
 <div class="taskbar">${apps.map((a,i)=>`<button hidden data-task="${i}">${glyph(icons[i])}${a}</button>`).join('')}<time></time></div>
 </section>`
 const desk=$('.workspace')
 const zoom=$('#zoomTitan')
 function fit(){
   for(const win of windows){
     if(win.hidden)continue
     if(win.offsetLeft+win.offsetWidth>desk.clientWidth)win.style.left=Math.max(0,desk.clientWidth-win.offsetWidth)+'px'
     if(win.offsetTop+win.offsetHeight>desk.clientHeight)win.style.top=Math.max(0,desk.clientHeight-win.offsetHeight)+'px'
   }
 }
 zoom.onclick=()=>{
   const big=$('.terminalOS').classList.toggle('enlarged')
   zoom.ariaPressed=String(big)
   zoom.textContent=big?'Restore':'Maximise'
   fit()
 }
 window.addEventListener('resize',fit)
 cleanups.add(()=>window.removeEventListener('resize',fit))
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
   if(innerWidth<=980)windows.forEach(w=>w.hidden=true)
   win.hidden=false
   fit()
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
 const [inbox,files,radio,consoleApp,notes,cinema,records]=windows.map(w=>w.querySelector<HTMLElement>('.appBody')!)
 dispatchLog(records)
 const caseId=Math.min(n,totalCases-1)
 notes.innerHTML='<label>Case notes <select></select></label><textarea rows="7" maxlength="1600" placeholder="Record clues, frequencies or a theory…"></textarea><small>Saved with this profile</small>'
 const picker=notes.querySelector('select')!, memo=notes.querySelector('textarea')!
 cases.slice(0,caseId+1).forEach((c,i)=>picker.add(new Option(c.title,String(i))))
 picker.selectedIndex=caseId
 function readNote(){memo.value=data.caseNotes[picker.selectedIndex]||''}
 picker.onchange=readNote
 readNote()
 memo.onchange=()=>{data.caseNotes[picker.selectedIndex]=memo.value;save()}
 cinema.innerHTML='<small>Projection room · Big Buck Bunny</small><video controls playsinline preload="none" style="width:100%" src="./films/bunny.mp4"></video><a href="#music">Open the film library and credits →</a>'
 const film=cinema.querySelector('video')!
 new MutationObserver(()=>{if(windows[5].hidden)film.pause()}).observe(windows[5],{attributes:true,attributeFilter:['hidden']})
 cleanups.add(()=>film.pause())
 radio.innerHTML=`<small>Receiver · MHz</small><div class="row">${channels.map(([hz])=>`<button class="btn">${hz}</button>`).join('')}</div>
 <p id="tuned" aria-live="polite">Choose a frequency to hear the signal.</p><button class="btn hot" id="radioReply">Open terminal →</button>
 <button class="btn" id="stopSignal">Stop voice</button>`
 radio.querySelectorAll('.row button').forEach((b,i)=>b.addEventListener('click',()=>{
   const [hz,who,caption]=channels[i]
   $('#tuned').textContent=hz+' · '+who+' — '+caption
   speak(who,caption.replaceAll('[Knock]','Knock.'))
 }))
 $('#stopSignal').onclick=silence
 $('#radioReply').onclick=()=>open(3)
 if(solved){
   inbox.innerHTML=`<small>Case closed · Mira</small><h3>Paper Moon recovered</h3>
   <p>“All those years I thought I’d lost my first ship. Come to the hangar on Saturday. I’ll show you how to land her.”</p>
   ${link('story','Follow the rescue →','btn hot')}`
   files.innerHTML=cases.map(c=>`<p>✓ ${c.result}</p>`).join('')
   consoleApp.innerHTML='<p>Titan isolated. All commands accepted.</p><button id="replayCase" class="btn">Replay investigation</button>'
   $('#replayCase').onclick=()=>{if(confirm('Start again from case one? Past reports stay in Insights.')){data.titan=0;data.caseDates=[];data.investigation=2;save();desktop()}}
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
   consoleApp.innerHTML=`<small>Diagnosis · ${pad(n+1)} / ${pad(totalCases)}</small>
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
         if(ok&&n===data.titan){data.caseDates.push(Date.now());data.titan=data.caseDates.length}
         return ok?mission.result:'The command is safe to retry. Check your punctuation.'
       },button:n===totalCases-1?'Read Mira’s reply':'Next case',next:desktop})
   }
 }
 open(0)
 if(!solved){inbox.insertAdjacentHTML('beforeend','<p class="titanStep">Find the clue, enter your answer in Terminal, then type the command at 95% accuracy.</p>')}
}

