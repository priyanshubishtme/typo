import {SYSTEMS} from './station'
import {play} from './session'
import {analyze,finger,fingers} from './engine'
import {$,main,data,save,pad,clear,cleanups,esc} from './state'
import {keyboard} from './keyboard'
import {speak} from './sound'
import {POOLS} from './pools'
import {LESSONS,UNITS,LESSONS_PER_UNIT,LESSON_COUNT,UNIT_COUNT,type Lesson} from './lessons'

const done=(id:number)=>data.courses.includes(id)
const unitOpen=(u:number)=>u<=data.lesson||u<=data.courseStart
const lessonOpen=(l:Lesson)=>unitOpen(l.unit)&&(l.index===l.unit*LESSONS_PER_UNIT||done(l.index-1))
const nextLesson=()=>LESSONS.find(l=>!done(l.index)&&lessonOpen(l))

export function course(){
 clear()
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6)
 const next=nextLesson()
 const total=Math.floor(100*data.courses.length/LESSON_COUNT)
 main.innerHTML=`<section class="coursehead"><small>COURSE / ${UNIT_COUNT} UNITS · ${data.courses.length}/${LESSON_COUNT} LESSONS</small><h2>Learn to type</h2>
 <p>Seven units, one for each station system. Each unit has five practice lessons and one Repair run. Pass a challenge at 95% accuracy, and finish the Repair run to bring its system back online.</p></section>
 <section class="panel place">
  <div><h3>Placement test</h3><p>${esc(data.placement)||'Take a one-minute mixed test at your normal pace. We will point you to the right starting unit.'}</p></div>
  <div class="actions">${next?`<button class="btn hot" id="resume">Continue · ${esc(next.name)}</button>`:''}
  <button class="btn${next?'':' hot'}" id="place">${data.placement?'Retake placement':'Take placement test'}</button>
  ${weak.length?`<button class="btn" id="review">Weak-key drill · ${esc(weak.join(' '))}</button>`:''}</div>
 </section>
 <section class="panel overall"><div class="overallbar"><span style="width:${total}%"></span></div>
  <p><b>${data.lesson}/${UNIT_COUNT}</b> systems online · <b>${data.courses.length}</b> of ${LESSON_COUNT} lessons passed${data.placement?` · Placement: ${esc(data.placement.replace(/^(.+?) · .*?Start with (unit \d+).*$/,'$1 → $2'))}`:''}</p></section>
 ${UNITS.map((u,i)=>{
   const list=LESSONS.filter(l=>l.unit===i)
   const passed=list.filter(l=>done(l.index)).length
   const open=unitOpen(i)
   return `<section class="panel unit${open?'':' locked'}" data-unit="${i}">
    <header class="unithead"><div><small>UNIT ${pad(i+1)} · ${esc(u.short.toUpperCase())}</small><h3>${esc(u.name)}</h3>
    <span class="system" style="color:${SYSTEMS[i].color}">${SYSTEMS[i].name} · ${i<data.lesson?'ONLINE':'OFFLINE'}</span></div>
    <div class="unitprog"><b>${passed}/${LESSONS_PER_UNIT}</b><div class="ubar"><span style="width:${Math.floor(100*passed/LESSONS_PER_UNIT)}%"></span></div></div></header>
    <p class="unitkeys"><code>${esc(u.keys)}</code></p>
    <div class="lessons">${list.map(l=>{
      const ok=done(l.index),can=lessonOpen(l),cur=next===l
      return `<button class="lesson${ok?' passed':''}${cur?' current':''}${l.repair?' repair':''}" data-l="${l.index}" ${can?'':'disabled'}>
      <small>${pad(l.index+1)} / ${LESSON_COUNT} · ${ok?'PASSED':cur?'READY':can?'OPEN':'LOCKED'}</small><b>${esc(l.name)}</b>${l.repair?`<span>Restores ${SYSTEMS[i].name}</span>`:''}</button>`
    }).join('')}</div>
   </section>`
 }).join('')}`
 if($('#resume'))$('#resume').onclick=()=>lesson(next!.index)
 main.querySelectorAll<HTMLButtonElement>('.lesson').forEach(b=>b.onclick=()=>lesson(Number(b.dataset.l)))
 $('#place').onclick=()=>{
   let target=0
   play({name:'Placement test',text:POOLS.Sentences.Easy.slice(0,6).join(' '),seconds:60,premium:true,back:'course',
    stage:'Type at your normal pace. The test ends at 1:00 or at the last word.',
    after:r=>{
      target=r.accuracy<90?0:r.wpm<25?0:r.wpm<40?1:r.wpm<55?2:r.wpm<75?3:r.wpm<100?4:5
      const label=r.accuracy<90?'Accuracy first':r.wpm<25?'Foundation':r.wpm<40?'Building':r.wpm<55?'Steady':r.wpm<75?'Quick':'Fluent'
      data.placement=`${label} · ${r.wpm.toFixed(1)} WPM at ${r.accuracy.toFixed(0)}%. Start with unit ${pad(target+1)} · ${UNITS[target].name}.`
      data.courseStart=Math.max(data.courseStart,target)
      save()
      return data.placement
    },
    button:'Start this unit',next:()=>lesson(target*LESSONS_PER_UNIT)})
 }
 if($('#review'))$('#review').onclick=()=>{
   const drill=Array.from({length:6},(_,i)=>weak.slice(i%weak.length).concat(weak.slice(0,i%weak.length)).join('')).join(' ')
   play({name:'Key review',text:drill,guide:true,strict:true,back:'course',stage:'Only your weak keys. Take them slowly.',button:'Back to course',next:course})
 }
}

function lesson(index:number){
 clear()
 const l=LESSONS[index]
 if(!l)return course()
 main.innerHTML=`<div class="row"><small>UNIT ${pad(l.unit+1)} · LESSON ${pad(index%LESSONS_PER_UNIT+1)} / ${pad(LESSONS_PER_UNIT)} · DEMO</small><button class="backlink" id="all">← All lessons</button></div>
 <h2>${esc(l.name)}</h2><p>${esc(l.tip)}</p>
 <div class="row"><button class="btn hot" id="guide">Guided practice</button><code class="demokeys"></code></div><div id="desk"></div>`
 $('#all').onclick=course
 speak('Vela',l.tip)
 const update=keyboard($('#desk'))
 let at=0
 function show(){
   const k=l.demo[at++%l.demo.length]
   update('',k)
   $('.demokeys').textContent=(k===' '?'Space':k)+' · '+fingers[finger(k)]
 }
 show()
 const timer=setInterval(show,data.placement.startsWith('Fluent')?520:data.placement.startsWith('Steady')?760:1100)
 cleanups.add(()=>clearInterval(timer))
 $('#guide').onclick=()=>play({name:`Lesson ${pad(index+1)} · ${l.name} · Guided`,text:l.text,guide:true,strict:true,back:'course',
  stage:'Follow the highlighted key. Mistakes wait for you.',button:'Take the challenge',
  next:()=>challenge(index)})
}

function challenge(index:number){
 const l=LESSONS[index]
 play({name:`Lesson ${pad(index+1)} · ${l.name} · Challenge`,text:l.text,strict:true,back:'course',
  stage:`Reach 95% accuracy to pass.${l.repair?' This restores '+SYSTEMS[l.unit].name+'.':''}`,
  pass:r=>r.accuracy>=95,
  after:(_,pass)=>{
    if(!pass)return 'Take your time. Aim for 95% accuracy and the keys will settle.'
    if(!done(index))data.courses.push(index)
    if(l.repair)data.lesson=Math.max(l.unit+1,data.lesson)
    save()
    return l.repair?(l.unit===UNIT_COUNT-1?'Course complete! All seven systems are online.':'Unlocked unit '+pad(l.unit+2)+' · '+UNITS[l.unit+1].name):'Lesson complete. Keep this rhythm.'
  },
  button:l.repair?(l.unit===UNIT_COUNT-1?'Back to course':'Next unit'):'Next lesson',
  next:l.repair?(l.unit===UNIT_COUNT-1?course:()=>lesson((l.unit+1)*LESSONS_PER_UNIT)):()=>lesson(index+1)})
}
