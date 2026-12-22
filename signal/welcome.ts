import {createElement,Keyboard,Map,Radio,ArrowRight,BookOpen,GraduationCap,Gamepad2} from 'lucide'
import {data,$,main,save,cleanups,link} from './state'
import {speak,keySound,fx,silence} from './sound'

const icon=(shape:typeof Map)=>createElement(shape).outerHTML
const steps=[
 ['Welcome to Typo','You’re Kabir, the radio operator. Your sister Mira is stranded. Answer her calls in Story or open Titan Hunt on the desk computer. Read the evidence, enter your answer in Terminal and type the recovery command.'],
 ['Find your home keys','Feel the bumps on F and J. Rest an index finger on each. Type the glowing keys on your keyboard.'],
 ['Choose your first mission','In the arcade, type the highlighted target and press Space between words. Escape pauses a round. Click the desk radio to tune it. Drag the mug or books to lift them. Flight log tracks individual keys. Insights compares your sessions.']
]
export function welcome(){
 const button=$('#firstTour')
 const dialog=document.createElement('dialog')
 dialog.className='welcome'
 dialog.ariaLabel='How to play Typo'
 main.append(dialog)
 const target='fj jf'
 let step=0,pos=0
 function progress(){
   $('#tourKeys').innerHTML=[...target].map((k,i)=>`<kbd class="${i===pos?'now':i<pos?'complete':''}">${k===' '?'Space':k.toUpperCase()}</kbd>`).join('')
   $('#tourHint').textContent=pos===target.length?'Connected! Your first message is through.':target[pos]===' '?'Use a thumb for Space.':target[pos]==='f'?'Left index finger':'Right index finger'
   if(pos===target.length)fx('win')
 }
 dialog.addEventListener('toggle',()=>{if(!dialog.open)dialog.querySelector('video')?.pause()})
 function show(){
   const [title,body]=steps[step]
   dialog.innerHTML=`<div class="walkRow"><small>${icon([Radio,Keyboard,Map][step])} GUIDE · 0${step+1} / 03</small><button id="skip">Close ×</button></div>
   <h2>${title}</h2><p>${body}</p>
   ${step===0?`<details class="flightGuide"><summary>Watch the walkthrough or read the steps</summary>
   <video controls preload="none" playsinline src="./first-flight.webm" aria-label="First flight"></video>
   <ol><li>Choose 2D for a quiet page or 3D for the station desk. Try the F and J exercise below.</li>
   <li>In Course, try placement or begin with the home row. Follow the highlighted finger. Score 95% accuracy to advance.</li>
   <li>In Typing test, choose a duration and text style. Your first character starts the clock. Backspace fixes text, but the original error counts.</li>
   <li>In Arcade, follow the lit target. Use Escape to pause. In Story, listen to Mira and use clues on the island chart.</li>
   <li>Open Flight log and choose Practise to work on a missed key or slow letter pair.</li></ol></details>
   <div class="introPaths"><span>${icon(BookOpen)} Solve clues in Story</span><span>${icon(GraduationCap)} Learn touch typing in Course</span><span>${icon(Keyboard)} Measure your pace in Typing test</span></div>`:step===1?
    '<div id="tourKeys"></div><p id="tourHint" role="status"></p>':
    `<div class="startChoices">${link('story','Answer Mira →','btn hot')}${link('course','Start training') }${link('titan','Titan Hunt')}${link('map/hunt','Find treasure')}${link('games',icon(Gamepad2)+' Arcade')}</div>`}
   <div class="walkRow">${step?'<button id="prevTour">← Back</button>':'<button id="voiceTour">Read aloud</button>'}
   <button id="nextTour" class="btn hot">${step===0?'Try the keys':step===1?'Continue':'Finish'} ${icon(ArrowRight)}</button></div>`
   if(step===1)progress()
   $('#skip').onclick=()=>dialog.close()
   if(step)$('#prevTour').onclick=()=>{silence();step--;show()}
   else $('#voiceTour').onclick=()=>speak('Vela',body)
   $('#nextTour').onclick=()=>{
     silence()
     if(step===2){dialog.close();return}
     step++;show()
   }
   $('#nextTour').focus()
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
   data.intro=1
   save()
   button.textContent='How to play'
 }
 dialog.onclose=finish
 dialog.onclick=e=>{if((e.target as HTMLElement).closest('a'))dialog.close()}
 button.onclick=()=>{pos=step=0;dialog.showModal();show()}
 window.addEventListener('keydown',key)
 cleanups.add(()=>{
   window.removeEventListener('keydown',key)
   if(dialog.open)dialog.close()
 })
}
