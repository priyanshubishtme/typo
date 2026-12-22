import {$,data,main,pad} from './state'
import {play} from './session'
import {drills} from './drills'

const practice=[
 [
  ['Home anchors','fj dk sl a; jf kd ls ;a fjdk sl;a'],
  ['Same finger','fg gf jh hj gh hg flag glass dash flask'],
  ['Home stretch','ask dad; add half a glass; fall gala flask sad lad']
 ],[
  ['High vowels','io eu oi ue eye oil tie loop rope tree idea'],
  ['Change rows','slow growth quiet shore right light pilot radio rose'],
  ['Word ladder','we were there the other day to hear the old radio play']
 ],[
  ['Quick returns','aza sxs dcd fvf fbf jnj jmj zax cab mix vex'],
  ['Awkward pairs','zinc exact next move between jump black cabin brave'],
  ['Full alphabet','five boxing wizards jump quickly over the lazy brown dog']
 ],[
  ['Proper names','Kabir Mira Vela Dot Leo Nia East Pier Night Owl'],
  ['Quoted speech','"Are you there?" she asked. "Yes, I am!"'],
  ['Punctuation run',"Mira's note: Don't wait; call me at dawn. Is that clear?"]
 ],[
  ['Times and dates','09:45 14:30 03/08/2026 11/02/2027 00:00'],
  ['Radio channels','RX 102.5 FM 88.9 CH 45 TX 107.3 Gate 06'],
  ['Manifest','Pier 12, locker 307, code 8461. Depart at 19:25.']
 ],[
  ['Shift pairs','1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0) -_ =+'],
  ['Pipes and paths','a/b c\\d e|f <g> [h] {i} `j` ~k~ +2 -3'],
  ['Code practice','if (x >= 0 && y < 9) { send("OK!"); }']
 ],[
  ['Repeated pairs','there their these those through thread three trees'],
  ['A steady paragraph','A white bird landed on the roof. I looked up from the radio. For a moment the whole harbour stood still.'],
  ['Radio bulletin','Station 09 to Earth. The ship is 52 km out, bearing 128 degrees. Please confirm clearance for landing.']
 ]
]

const entriesFor=(i:number)=>[...drills[i].map(([name,,text])=>[name,text]),...practice[i]]
export function library(lessons:string[][],open:(i:number,j:number)=>void){
 const section=document.createElement('section')
 section.className='library'
 section.innerHTML=`<h3 tabindex="-1">Free practice · 42 exercises</h3>
 <p>Choose any block. Pass guided lesson challenges above to restore station systems.</p>
 ${lessons.map(([lesson],i)=>`<h4>${lesson}</h4><div class="blocks">${entriesFor(i).map(([title,text],j)=>{
   const result=data.extra[i+'-'+j]
   const stars=j<3?data.medals[i+'-'+j]||0:result?result===100?3:result>=95?2:1:0
   return `<button data-block="${i*6+j}" title="${text.length} keystrokes"><small>${pad(i*6+j+1)}</small><span>${title}</span>
   <span class="stars">${'★'.repeat(stars)}<i>${'☆'.repeat(3-stars)}</i></span></button>`
 }).join('')}</div>`).join('')}`
 main.append(section)
 section.querySelectorAll('button').forEach((button,n)=>button.onclick=()=>{
   const i=Math.floor(n/6),j=n%6
   if(j<3)open(i,j)
   else startPractice(i,j,lessons[i][0])
 })
 $('#browse').onclick=()=>{section.scrollIntoView();section.querySelector('h3')!.focus({preventScroll:true})}
}
function startPractice(i:number,j:number,lesson:string){
 const entries=entriesFor(i)
 function start(j:number){
   const [title,text]=entries[j]
   const code=i+'-'+j
   play({name:lesson+' · '+title,text,guide:true,strict:true,
     stage:'Keep a steady rhythm. Reach 95% accuracy to pass.',
     pass:r=>r.accuracy>=95,
     after:(r,ok)=>{
       data.extra[code]=Math.max(data.extra[code]||0,r.accuracy)
       return ok?'Exercise passed. Return to the same row for a faster run.':'Repeat this pattern slowly before adding speed.'
     },button:j===5?'Back to training':'Next exercise',next:()=>j===5?window.dispatchEvent(new Event('hashchange')):start(j+1)})
 }
 start(j)
}

export function workshop(i:number,lesson:string,open:(j:number)=>void){
 const tab=$<HTMLButtonElement>('#workshop')
 const tray=$('.workbench')
 const entries=entriesFor(i)
 const start=(j:number)=>j<3?open(j):startPractice(i,j,lesson)
 tray.innerHTML=entries.map(([name,text],j)=>{
   const id=i+'-'+j
   const result=j<3?data.medals[id]?'★'.repeat(data.medals[id]):'':data.extra[id]?data.extra[id].toFixed(1)+'%':''
   return `<button data-exercise="${j}"><span>${pad(j+1)} · ${name}</span><code>${text.length} keys</code><b>${result||'→'}</b></button>`
 }).join('')
 main.querySelectorAll<HTMLButtonElement>('[data-exercise]').forEach((b,j)=>b.onclick=()=>start(j))
 tab.onclick=()=>{
   tray.hidden=!tray.hidden
   tab.ariaExpanded=String(!tray.hidden)
   if(!tray.hidden)tray.scrollIntoView({block:'nearest'})
 }
}
