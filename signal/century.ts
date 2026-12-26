import {main,data,save,clear,esc} from './state'
import {entriesFor} from './practice'
import {play} from './session'

function today(){
 const d=new Date()
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
export function century(){
 const plan=Array.from({length:7},(_,i)=>entriesFor(i)).flat()
 const done=Math.min(plan.length,Math.floor(data.extra.studyDays||0))
 const ready=()=>done<plan.length&&today()>(data.extra.studyDate||0)
 const next=ready()?done:Math.max(0,done-1)
 const status=done===plan.length?'Course complete':ready()?'Ready for today':'Next exercise opens tomorrow'
 main.innerHTML=`<section class="century"><a href="#course">← Course</a>
 <h2>100-day course</h2><small>${done} / ${plan.length} · ${status}</small>
 <p>Follow the lit keys. Reach 95% accuracy to complete a day. A new exercise opens on the next local date. Missed days never reset your progress.</p>
 <progress max="${plan.length}" value="${done}" aria-label="Study days completed"></progress>
 <button class="btn hot" data-day="${next}">${ready()?'Start':'Replay'} day ${next+1} · ${esc(plan[next][0])}</button>
 <div>${plan.map(([name],i)=>`<button data-day="${i}" ${i>next?'disabled':i===done?'aria-current="step"':''} aria-label="Day ${i+1} ${esc(name)}" title="${esc(name)}">${i+1}${i<done?' ✓':''}</button>`).join('')}</div>
 <a href="#course/library">Practise any exercise without the daily limit →</a></section>`
 main.querySelectorAll<HTMLButtonElement>('[data-day]').forEach(button=>button.onclick=()=>{
   const i=Number(button.dataset.day)
   if(i>next)return
   const [label,text]=plan[i]
   play({name:'Day '+(i+1)+' · '+label,text,guide:true,strict:true,back:'course/plan',
     pass:r=>r.accuracy>=95,after:(_,passed)=>{
       if(!passed)return 'Try again slowly. Aim for 95% correct keypresses.'
       if(i!==(data.extra.studyDays||0)||!ready())return 'Review complete. Your daily progress stays saved.'
       data.extra.studyDays=i+1
       data.extra.studyDate=today()
       save()
       return i===plan.length-1?'All 100 days complete!':'Day complete. Come back tomorrow for '+plan[i+1][0]+'.'
     },button:'View course',next:()=>{clear();century()}})
 })
}
