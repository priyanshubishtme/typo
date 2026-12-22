import {workshop,library} from './practice'
import {record} from './analytics'
import {drills,reviewText} from './drills'
import {createElement,LockKeyhole,Check,Play,Activity} from 'lucide'
import './course.css'
import {SYSTEMS} from './station'
import {play} from './session'
import {analyze} from './engine'
import {$,main,data,save,pad,clear,cleanups,esc} from './state'
import {keyboard} from './keyboard'
import {speak} from './sound'
const lessons=[
 ['Home row','asdf jkl;','sad lad flask ask fall dad salad;','Feel the bumps on F and J. Keep both index fingers there between reaches.'],
 ['Top row','qwer tyui op','quiet water pretty tower power light flight radio jet sky','Reach up with one finger, then return it to the home row.'],
 ['Bottom row','zxcv bnm','mix velvet boxes zoom back calm cabin menu signal voice','Curl your fingers toward your palms. Keep your wrists level.'],
 ['Capitals & punctuation','Aa Jj , . ? !','Mira, can you hear me? Yes, Kabir!','Hold Shift with the hand opposite the letter.'],
 ['Numbers','12345 67890','gate 27 bus 109 dock 845 at 0630','Reach above each letter column. Use your index fingers for 4 through 7.'],
 ['Symbols','!@#$ %^&* ()','send #4 @ 50% (a+b) * $2 & ^3!','Hold Shift for the upper symbol on each number key.'],
 ['Speed','light over the bay','The last light over the bay is still on. I can hear your voice from here.','Look one word ahead. Let a steady beat carry you through the spaces.']
]
export function course(){
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6)
 const focus=Number(location.hash.split('/')[1])-1
 const current=Number.isInteger(focus)&&focus>=0&&focus<7?focus:Math.min(6,data.lesson)
 const stars=Object.values(data.medals).reduce((sum,s)=>sum+s,0)
 const icon=(i:typeof Check)=>createElement(i).outerHTML
 main.innerHTML=`<div class="repairTitle"><div><small>TRAINING · ${data.lesson}/7 SYSTEMS ONLINE · 42 EXERCISES</small><h2>Restore the station</h2></div>
 <button class="btn hot" id="browse">All 42 exercises ↓</button><span class="medal">★ ${stars} / 63</span></div>
 <div class="syllabus"><div class="sequence">${lessons.map(([name],i)=>`<button class="tile ${i===current?'focus':''}" data-l="${i}" ${i>data.lesson?'disabled':''}>
 <span class="unit" style="--lamp:${SYSTEMS[i].color}">${pad(i+1)}</span>
 <span class="unitTitle">${name}<small>${SYSTEMS[i].name}</small></span>
 <span class="milestone">${i<data.lesson?'PASSED':i===data.lesson?'READY':'LOCKED'} ${icon(i<data.lesson?Check:i===data.lesson?Play:LockKeyhole)}</span></button>`).join('')}</div>
 <aside class="training">
 <section class="panel warm"><small>${icon(Activity)} ${SYSTEMS[current].name.toUpperCase()} · ${current>data.lesson?'LOCKED':'WARM-UP'}</small>
 <h3>${lessons[current][0]}</h3>
 <p>${current>data.lesson?'Pass '+lessons[current-1][0]+' with 95% accuracy to unlock these exercises.':lessons[current][3]}</p>
 ${drills[current].map(([title,demo],j)=>`<button data-drill="${j}" ${current>data.lesson?'disabled':''}><span>${title}<code>${demo}</code></span><span class="medal">${'★'.repeat(data.medals[current+'-'+j]||0)}${'☆'.repeat(3-(data.medals[current+'-'+j]||0))}</span></button>`).join('')}
 <button class="btn hot" id="continue">${current>data.lesson?'Go to '+lessons[data.lesson][0]:current<data.lesson?'Repeat lesson':'Start lesson'} →</button></section>
 <section class="panel practiceShelf"><button id="workshop" aria-expanded="false">Practise ${lessons[Math.min(current,data.lesson)][0]} <span>6 exercises ＋</span></button><div class="workbench" hidden></div></section>
 <section class="panel placement"><h3>Placement test</h3><p>${esc(data.placement)||'Check your pace. Reach 95% accuracy in each lesson challenge to unlock the next system.'}</p>
 <div class="actions"><button class="btn" id="place">${data.placement?'Retake':'Find my level'}</button>
 ${weak.length?`<button class="btn" id="review">Review ${esc(weak.join(' '))}</button>`:''}</div></section></aside></div>`
 $('.syllabus').before($('.placement'))
 library(lessons,drill)
 const unlocked=Math.min(current,data.lesson)
 workshop(unlocked,lessons[unlocked][0],j=>drill(unlocked,j))
 $('#continue').onclick=()=>lesson(Math.min(data.lesson,current))
 main.querySelectorAll<HTMLButtonElement>('[data-drill]').forEach(b=>b.onclick=()=>drill(current,Number(b.dataset.drill)))
 $('#place').onclick=()=>play({name:'Placement',guide:true,text:'Ask Mira to send 5 short waves, then wait for a reply.',
 after:r=>{
   const level=r.accuracy<95?'Accuracy first':r.wpm<30?'Foundation':r.wpm<60?'Steady':'Fluent'
   data.placement=`${level} · ${r.wpm.toFixed(1)} WPM. ${r.accuracy<95?'Start slowly and review missed keys.':'Keep this rhythm through your next challenge.'}`
   save()
   return data.placement
 },next:()=>lesson(Math.min(data.lesson,6)),button:'Start lesson'})
 if(location.hash==='#course/place'){history.replaceState(null,'','#course');$('#place').click()}
 if($('#review'))$('#review').onclick=()=>play({name:'Key review',text:reviewText(weak),guide:true,strict:true})
 main.querySelectorAll<HTMLButtonElement>('[data-l]').forEach(b=>b.onclick=()=>lesson(Number(b.dataset.l)))
}
function drill(i:number,j:number){
 const [title,,text,tip]=drills[i][j]
 const key=i+'-'+j
 play({name:title,text,guide:true,strict:true,stage:tip,after:r=>{
   const earned=r.accuracy>=100?3:r.accuracy>=95?2:1
   data.medals[key]=Math.max(earned,data.medals[key]||0)
   return '★'.repeat(earned)+(earned===3?'  Perfect technique!':'  Try a slower rhythm for three stars.')
 },button:j<2?'Next drill':i<=data.lesson?'Start lesson':'Back to training',next:()=>j<2?drill(i,j+1):i<=data.lesson?lesson(i):course()})
}
function lesson(i:number){
 clear()
 const [name,demo,target,tip]=lessons[i]
 main.innerHTML=`<small>LESSON ${pad(i+1)} · ${SYSTEMS[i].name} · DEMO</small><h2>${name}</h2><p>${tip}</p>
 <div class="row"><button class="btn hot" id="guide">Guided practice →</button><button id="watch" class="btn">Hold demo</button><label>Speed <select id="tempo" aria-label="Demo speed"><option value="950">Slow</option><option value="520">Normal</option><option value="270">Fast</option></select></label><code></code></div>
 <div class="demoCopy">${demo} <span>Type ${demo[0]} to start</span></div><div class="actions prep"><button id="allDrills">All 6 exercises →</button>${drills[i].map(([title],j)=>`<button data-practice="${j}">${title} ↗</button>`).join('')}</div><div id="desk"></div>`
 $('#allDrills').onclick=()=>{
   clear()
   history.replaceState(null,'','#course/'+(i+1))
   course()
   $('#workshop').click()
 }
 speak('Vela',tip)
 const update=keyboard($('#desk'))
 let index=0,hold=false
 $('#watch').onclick=()=>{hold=!hold;track();$('#watch').textContent=hold?'Play demo':'Hold demo'}
 main.querySelectorAll<HTMLButtonElement>('[data-practice]').forEach(b=>b.onclick=()=>drill(i,Number(b.dataset.practice)))
 function show(){
   if(hold||document.hidden)return
   const k=demo[index++%demo.length]
   $('code').textContent=update('',k)
 }
 show()
 if(!data.motion){hold=true;$('#watch').textContent='Play demo'}
 const tempo=$<HTMLSelectElement>('#tempo')
 tempo.value=data.placement.startsWith('Fluent')?'270':'520'
 let timer=setInterval(show,+tempo.value)
 tempo.onchange=()=>{
   clearInterval(timer)
   timer=setInterval(show,+tempo.value)
 }
 let start:number|null=hold||document.hidden?null:performance.now()
 function track(stop=false){
   const now=performance.now()
   if(start!==null){
     record(data.log,new Date(),'learning',now-start)
     save()
   }
   start=stop||hold||document.hidden?null:now
 }
 const visibility=()=>track()
 const leave=()=>track(true)
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('pagehide',leave)
 cleanups.add(()=>{
   leave()
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',leave)
   clearInterval(timer)
 })
 const ready=(e:KeyboardEvent)=>{
   if(e.key===demo[0]&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!(e.target as HTMLElement).closest?.('select')){
     e.preventDefault()
     $('#guide').click()
     window.dispatchEvent(new KeyboardEvent('keydown',{key:e.key}))
   }
 }
 window.addEventListener('keydown',ready)
 cleanups.add(()=>window.removeEventListener('keydown',ready))
 $('#guide').onclick=()=>play({name:name+' · Guided',text:Array(data.placement.startsWith('Accuracy')?3:2).fill(demo).join(' '),guide:true,strict:true,
 stage:'Follow the highlighted key. Mistakes wait for you.',button:'Take challenge',
 next:()=>play({name:name+' · Challenge',text:target,repair:i,stage:'Reach 95% accuracy to restore '+SYSTEMS[i].name+'.',
 pass:r=>r.accuracy>=95,after:(_,pass)=>{
   if(pass)data.lesson=Math.max(i+1,data.lesson)
   return pass?(i===6?'Course complete!':'Unlocked · '+lessons[i+1][0]):'Take your time. Aim for 95% accuracy.'
 },button:i===6?'Back to course':'Next lesson',next:()=>i===6?course():lesson(i+1)})})
}
