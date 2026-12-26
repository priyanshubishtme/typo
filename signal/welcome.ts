import {createElement,Keyboard,Map,Radio,ArrowRight,BookOpen,GraduationCap,Gamepad2,ChartSpline} from 'lucide'
import {data,$,main,save,cleanups,link} from './state'
import {games} from './games'
import {speak,keySound,fx,silence} from './sound'

const icon=(shape:typeof Map)=>createElement(shape).outerHTML
const steps=[
 ['Your first five minutes','Tap a gold key or type it on a connected keyboard. Choose Course for step-by-step lessons, Arcade for a game or Media to type along. Insights shows your progress.','home'],
 ['Find your home keys','Feel the bumps on F and J. Rest an index finger on each. Tap or type the glowing keys, using either thumb for Space.','course'],
 ['Learn one row at a time','Choose Home row in Course. Watch the hand demonstration, follow the highlighted keys, then score 95% in the challenge to advance. Choose the 100-day course for one daily exercise, or use the library to practise freely.','course'],
 ['Measure your speed','Choose a time and text style. Your first character starts the clock. Backspace repairs the text. The original miss stays in keypress accuracy. Finish for a printable certificate.','test'],
 ['Rescue or investigate','Story opens the island. Read the clues and send seven messages to bring Mira home. Finish the rescue to unlock Act II beneath the harbour. In Drone Lab, answer a quiz and write one move per line, such as east(3). For Titan Hunt, open the station computer. Read Inbox, check Files or Radio, then type your answer in Terminal.','titan'],
 ['Nine arcade games','Pick any cartridge and time, then Play. Clear the goal to open the next level. Type the gold key. Red means retry. Escape pauses. Select a game below to see its setup.','games'],
 ['Type to the beat','Choose a song, film or file. Press Play and type the highlighted line. Wait for me pauses between lines. My files accepts matching subtitles. Drag the 3D tape to seek.','music'],
 ['Find the difficult keys','Flight log shows your practice time and typing patterns. Pick a key and choose After to see what happens when you type the next letter. Click a pair for a drill.','progress'],
 ['Compare your runs','Open Flight log → Insights. Choose an activity. Compare speed and accuracy across sessions and open a report. Visit Daily practice to find tomorrow’s drill.','insights']
]
export function welcome(){
 const button=$('#firstTour')
 const dialog=document.createElement('dialog')
 dialog.className='welcome'
 dialog.ariaLabel='How to play Typo'
 main.append(dialog)
 const target='fj jf'
 let step=0,pos=0,seen=Math.min(steps.length-1,data.extra.guideStep||0)
 function progress(){
   $('#tourKeys').innerHTML=[...target].map((k,i)=>`<kbd role="button" data-letter="${k}" class="${i===pos?'now':i<pos?'complete':''}">${k===' '?'Space':k.toUpperCase()}</kbd>`).join('')
   $('#tourHint').textContent=pos===target.length?'Connected! Your first message is through.':target[pos]===' '?'Use a thumb for Space.':target[pos]==='f'?'Left index finger':'Right index finger'
   $<HTMLButtonElement>('#nextTour').disabled=pos!==target.length
   if(pos===target.length)fx('win')
 }
 dialog.addEventListener('toggle',()=>{if(!dialog.open)dialog.querySelector('video')?.pause()})
 function show(){
   const [title,body]=steps[step]
   dialog.innerHTML=`<div class="walkRow"><small>${icon([Radio,Keyboard,GraduationCap,Keyboard,Map,Gamepad2,Radio,BookOpen,ChartSpline][step])} GUIDE · 0${step+1} / 09</small><button id="skip">Close ×</button></div>
   <h2>${title}</h2><p>${body}</p>
   ${step===5?'<div class="guideGames">'+games.map(([title,,goal],i)=>'<a href="#games/'+i+'"><b>'+title+' ↗</b>'+goal+'</a>').join('')+'</div>' : ''}
   ${step===4?'<div class="guideGames"><a href="#map">Rescue route ↗</a><a href="#sky">Night Sky ↗</a><a href="#lab">Drone lab ↗</a><a href="#missions">Night missions ↗</a><a href="#nightline">Night Line ↗</a></div>':''}
   ${step===1?
    '<div id="tourKeys"></div><p id="tourHint" role="status"></p>':
    `<div class="startChoices">${step?link(steps[step][2],'Open '+['','Course','Course','Typing test','Titan Hunt','Arcade','Media','Flight log','Insights'][step]+' ↗'):''}<select id="tourJump" aria-label="Guide topic">${steps.map(([name],i)=>'<option '+(i>seen?'disabled ':'')+(i===step?'selected':'')+'>'+name+'</option>').join('')}</select></div>`}
   <div class="walkRow">${step?'<button id="prevTour">← Back</button>':'<button id="voiceTour">Read aloud</button>'}
   <button id="nextTour" class="btn hot">${step===0?'Try the keys':step<steps.length-1?'Next':'Finish'} ${icon(ArrowRight)}</button></div>`
   if(step===1){
     $('#tourKeys').onclick=e=>{
       const letter=(e.target as HTMLElement).dataset.letter
       if(letter)key(new KeyboardEvent('keydown',{key:letter}))
     }
     progress()
   }
   else $('#tourJump').onchange=()=>{silence();step=$<HTMLSelectElement>('#tourJump').selectedIndex;show()}
   $('#skip').onclick=()=>dialog.close()
   if(step)$('#prevTour').onclick=()=>{silence();step--;show()}
   else $('#voiceTour').onclick=()=>speak('Vela',body)
   $('#nextTour').onclick=()=>{
     silence()
     if(step===steps.length-1){dialog.close();return}
     step++
     if(step>seen){data.extra.guideStep=seen=step;save()}
     show()
   }
   dialog.scrollTop=0
   if(step!==1)$('#nextTour').focus({preventScroll:true})
 }
 function key(e:KeyboardEvent){
   if(!dialog.open||step!==1||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1||pos===target.length)return
   e.preventDefault()
   if(e.repeat)return
   const ok=e.key===target[pos]
   keySound(ok,e.key)
   if(ok){pos++;progress()}
   else $('#tourHint').textContent='Try '+(target[pos]===' '?'Space':target[pos].toUpperCase())+' again. Take your time.'
 }
 function finish(){
   silence()
   if(step===steps.length-1)data.intro=1
   save()
   if(document.body.dataset.page==='home')button.textContent='Guide'
 }
 dialog.onclose=finish
 dialog.onclick=e=>{if((e.target as HTMLElement).closest('a'))dialog.close()}
 button.onclick=()=>{pos=step=0;show();dialog.showModal()}
 window.addEventListener('keydown',key)
 cleanups.add(()=>{
   window.removeEventListener('keydown',key)
   if(dialog.open)dialog.close()
 })
}
