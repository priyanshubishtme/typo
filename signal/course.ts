import {speak,silence} from './sound'
import {century} from './century'
import {keyPath} from './key-path'
import {basics} from './basics'
import {library} from './practice'
import {record} from './analytics'
import {drills,reviewText} from './drills'
import {createElement,LockKeyhole,Check,Play,Activity} from 'lucide'
import './course.css'
import {SYSTEMS} from './station'
import {play} from './session'
import {analyze} from './engine'
import {$,main,data,save,pad,clear,cleanups,esc} from './state'
import {keyboard} from './keyboard'
import {finger,fingers,base} from './engine'
const lessons=[
 ['Home row','asdf jkl; fg jh','ask lad sad fall; flag glass flash glad dash flask salad;','Feel the bumps on F and J. Keep both index fingers there between reaches.'],
 ['Top row','fr ju de ki sw lo aq ;p ft jy','quiet water pretty tower power light flight radio jet sky','Reach up with one finger, then return it to the home row.'],
 ['Bottom row','fv jm dc kn sx lb az fb jn','mix velvet boxes zoom back calm cabin menu signal voice','Curl your fingers toward your palms. Keep your wrists level.'],
 ['Capitals & punctuation','Aa Jj , . ? !','Mira, can you hear me? Yes, Kabir!','Hold Shift with the hand opposite the letter.'],
 ['Numbers','12345 67890','gate 27 bus 109 dock 845 at 0630','Reach above each letter column. Use your index fingers for 4 through 7.'],
 ['Symbols','!@#$ %^&* ()','send #4 @ 50% (a+b) * $2 & ^3!','Hold Shift for the upper symbol on each number key.'],
 ['Speed','light over the bay','The last light over the bay is still on. I can hear your voice from here.','Look one word ahead. Let a steady beat carry you through the spaces.']
]
export function course(){
 if(location.hash==='#course/plan')return century()
 if(location.hash.startsWith('#course/path'))return keyPath()
 if(location.hash==='#course/basics')return basics()
 if(location.hash==='#course/start')return lesson(0)
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6)
 const focus=Number(location.hash.split('/')[1])-1
 const current=Number.isInteger(focus)&&focus>=0&&focus<7?focus:Math.min(6,data.lesson)
 if(location.hash.startsWith('#course/library')){library(lessons,drill);return}
 const technique=[
   'Rest A S D F under the left little, ring, middle and index fingers. Mirror them on J K L ;. Start with F and J, then add one pair at a time.',
   'Move F up to R and J up to U. Let the index fingers also reach T and Y. Practise the return trip before joining words.',
   'Use the left index for V and B, the right for N and M. Alternate F V F and J M J. Keep your other fingers close to home.',
   'Capital A uses right Shift with the left little finger. For a question mark hold left Shift and tap slash with the right little finger.',
   'Use the same finger columns as the letters. Try F 4 F, then J 7 J. Add pairs of digits before entering times and dates.',
   'On a US keyboard, read the upper legend while holding the opposite Shift. Practise ! and ? separately, then alternate them.',
   'Practise a short phrase in even bursts. Read one word ahead. If accuracy falls under 95%, slow down and repeat the missed pair.'
 ]
 const icon=(i:typeof Check)=>createElement(i).outerHTML
 main.innerHTML=`<div class="repairTitle"><div><small>${data.lesson} / 7 LESSONS COMPLETE</small><h2>Typing course</h2></div><div class="actions practiceLinks"><a href="#course/place" id="place">Placement test</a></div>
 </div>
 <section class="plans"><div><small>CHOOSE YOUR ROUTINE</small><h3>Daily practice</h3></div>
 ${[['routine','30-day challenge','Build a habit with one drill, game or lesson a day.',Math.min(30,Object.values(data.log).filter(d=>d.runs>0).length),30],['course/plan','100-day course','Pass one new exercise a day at 95% accuracy.',data.extra.studyDays||0,100]].map(([route,title,copy,count,total])=>`<a href="#${route}"><strong>${title} ↗</strong><span>${copy}</span><progress aria-label="${title}" max="${total}" value="${count}"></progress><b>${count} / ${total} days</b></a>`).join('')}</section>
 <a class="foundation"  href="#course/basics"><span><small>FIRST TIME AT A KEYBOARD?</small><strong>Learn A S D F with your left hand</strong>Then add the right hand, spaces and your first words.</span><b>${data.extra.basics===8?'Review':data.extra.basics?'Resume':'Start'} · ${data.extra.basics||0}/8 →</b></a>
 <a class="pathOpen" href="#course/path">Guided practice <span>Single keys → Pairs → Words → Paragraphs</span> ↗</a><div class="studyRoutes"><a href="#course/library">All 100 exercises</a><a href="#test">Typing test →</a></div><div class="syllabus"><div class="sequence">${lessons.map(([name],i)=>`<button class="tile ${i===current?'focus':''}" data-l="${i}" ${i>data.lesson?'disabled':''}>
 <span class="unit" style="--lamp:${SYSTEMS[i].color}">${pad(i+1)}</span>
 <span class="unitTitle">${name}<small>${SYSTEMS[i].name}</small></span>
 <span class="milestone">${i<data.lesson?'PASSED':i===data.lesson?'READY':'LOCKED'} ${icon(i<data.lesson?Check:i===data.lesson?Play:LockKeyhole)}</span></button>`).join('')}</div>
 <aside class="training">
 <section class="panel warm"><small>${icon(Activity)} ${SYSTEMS[current].name.toUpperCase()} · ${current>data.lesson?'LOCKED':'WARM-UP'}</small>
 <h3>${lessons[current][0]}</h3>
 <p>${current>data.lesson?'Pass '+lessons[current-1][0]+' with 95% accuracy to unlock these exercises.':lessons[current][3]}</p>
 <details class="handTip"><summary>Finger placement</summary><p>${technique[current]}</p><button class="btn" id="showFingers" ${current>data.lesson?'disabled':''}>Watch the keys light up →</button></details>
 ${current<=data.lesson?`<a class="focusDrill" href="#course/library/${current+1}">Practice library · ${lessons[current][0]} and all 100 exercises ↗</a>`:''}
 <ol class="lessonSteps"><li>Watch</li><li>Practise</li><li>Score 95%</li></ol>
 <button class="btn hot" id="continue">${current>data.lesson?'Go to '+lessons[data.lesson][0]:current<data.lesson?'Repeat lesson':'Start lesson'} →</button></section>
 <div class="placementNote">${esc(data.placement)||'New here? The placement test recommends a starting pace.'}</div>
 ${weak.length?`<button class="btn" id="review">Review missed keys · ${esc(weak.join(' '))}</button>`:''}</aside></div>`
 $('#showFingers').onclick=()=>lesson(Math.min(data.lesson,current))
 $('#continue').onclick=()=>lesson(Math.min(data.lesson,current))
 main.querySelectorAll<HTMLButtonElement>('[data-drill]').forEach(b=>b.onclick=()=>drill(current,Number(b.dataset.drill)))
 if(location.hash==='#course/place')return play({name:'Placement',back:'course',guide:true,text:'Ask Mira to send 5 short waves, then wait for a reply.',
 after:r=>{
   const level=r.accuracy<95?'Accuracy first':r.wpm<30?'Foundation':r.wpm<60?'Steady':'Fluent'
   data.placement=`${level} · ${r.wpm.toFixed(1)} WPM. ${r.accuracy<95?'Start slowly and review missed keys.':'Keep this rhythm through your next challenge.'}`
   save()
   return data.placement
 },next:()=>{history.replaceState(null,'','#course');lesson(Math.min(data.lesson,6))},button:'Start lesson'})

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
 },button:j<2?'Next drill':i<=data.lesson?'Start lesson':'Back to training',next:()=>j<2?drill(i,j+1):i<=data.lesson?lesson(i):window.dispatchEvent(new Event('hashchange'))})
}
function lesson(i:number){
 clear()
 const [name,demo,target,tip]=lessons[i]
 main.innerHTML=`<section class="lessonScreen"><div class="lessonHead"><button id="lessonList">← Course</button> <small>LESSON ${pad(i+1)} · ${SYSTEMS[i].name} · STEP 1 / 3 · WATCH</small><button id="hearStep" class="btn">Hear instructions</button></div><h2>${name}</h2><p>${tip} Tap Space once for ␣.</p>
 <div class="lessonRoll"><div class="demoCopy"><b></b></div><span id="reach"></span></div>
 <div class="lessonStep"><progress max="${demo.length}" aria-label="Demo progress"></progress><code></code></div>
 <div class="row"><button class="btn hot" id="guide">Guided practice →</button><button id="watch" class="btn">Pause demo</button><button id="nextKey" class="btn">Next key</button><label>Speed <select id="tempo" aria-label="Demo speed"><option value="950">Slow</option><option value="520">Normal</option><option value="270">Fast</option></select></label></div>
 <div class="lessonTip">Type <b>${esc(demo[0])}</b> to start. Guided practice waits for each correct key.</div></section><div id="desk"></div><div class="actions prep"><button id="allDrills">All ${i===6?16:14} exercises →</button>${drills[i].map(([title],j)=>`<button data-practice="${j}">${title} ↗</button>`).join('')}</div>`
 $('#lessonList').onclick=()=>{
   if(location.hash==='#course')window.dispatchEvent(new Event('hashchange'))
   else location.hash='course'
 }
 $('#allDrills').onclick=()=>{
   const route='#course/library/'+(i+1)
   if(location.hash===route)window.dispatchEvent(new Event('hashchange'))
   else location.hash=route
 }

 const update=keyboard($('#desk'))
 let index=0,hold=false
 $('#hearStep').onclick=()=>{
   if(!hold)$('#watch').click()
   speak('Vela',tip+' Watch the highlighted letter. '+$('#reach').textContent+'. Tap the space bar once for each gap. Choose guided practice to try the sequence yourself.')
 }
 cleanups.add(()=>silence())
 $('#watch').onclick=()=>{hold=!hold;track();$('#watch').textContent=hold?'Play demo':'Pause demo'}
 main.querySelectorAll<HTMLButtonElement>('[data-practice]').forEach(b=>b.onclick=()=>drill(i,Number(b.dataset.practice)))
 $('#nextKey').onclick=()=>{
   if(!hold)$('#watch').click()
   show(true)
 }
 function show(manual=false){
   if((hold&&!manual)||document.hidden)return
   const step=index++%demo.length,k=demo[step]
   const home='asdf jkl;'[finger(k)]
   const move=k===' '?'Tap Space once':base(k)!==k?'Hold the opposite Shift and tap '+base(k).toUpperCase():base(k)===home?'Tap '+home.toUpperCase()+' from rest':'Reach from '+home.toUpperCase()+' to '+base(k).toUpperCase()+' and return'
   $('#reach').textContent=fingers[finger(k)]+'  ·  '+move
   const visible=(v:string)=>esc(v.replaceAll(' ','␣'))
   $('.demoCopy b').innerHTML=visible(demo.slice(0,step))+'<mark>'+visible(k)+'</mark>'+visible(demo.slice(step+1))
   $('.lessonStep code').textContent=(step+1)+' / '+demo.length
   $<HTMLProgressElement>('.lessonStep progress').value=step+1
   update('',k)
 }
 show()
 if(!data.motion){hold=true;$('#watch').textContent='Play demo'}
 const tempo=$<HTMLSelectElement>('#tempo')
 tempo.value=data.placement.startsWith('Fluent')?'520':'950'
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
   if(e.key===demo[0]&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&!(e.target as HTMLElement|null)?.closest?.('select,#dialPopup')){
     e.preventDefault()
     $('#guide').click()
     window.dispatchEvent(new KeyboardEvent('keydown',{key:e.key}))
   }
 }
 window.addEventListener('keydown',ready)
 cleanups.add(()=>window.removeEventListener('keydown',ready))
 const tap=(event:Event)=>{
   const k=(event as CustomEvent<string>).detail
   if(k===base(demo[0]))ready(new KeyboardEvent('keydown',{key:demo[0]}))
 }
 window.addEventListener('deskkey',tap)
 cleanups.add(()=>window.removeEventListener('deskkey',tap))
 $('#guide').onclick=()=>play({name:name+' · Guided',text:[demo,...(data.placement.startsWith('Accuracy')?[demo]:[]),[
   'fad sad ask; hall dash flag', 'pet jet queue write power', 'cab van mix zinc box', 'Go, Jo! May I?', '10 20 35 48 69 71 82', '5% $8 #1 (abc) @home', 'look ahead and keep a steady pace'
 ][i]].join(' '),guide:true,strict:true,
 stage:'Step 2 / 3 · '+tip,button:'Take challenge',
 next:()=>play({name:name+' · Challenge',text:target,repair:i,stage:'Reach 95% accuracy to restore '+SYSTEMS[i].name+'.',
 pass:r=>r.accuracy>=95,after:(_,pass)=>{
   if(pass)data.lesson=Math.max(i+1,data.lesson)
   return pass?(i===6?'Course complete!':'Unlocked · '+lessons[i+1][0]):'Take your time. Aim for 95% accuracy.'
 },button:i===6?'Back to course':'Next lesson',next:()=>i===6?course():lesson(i+1)})})
}
