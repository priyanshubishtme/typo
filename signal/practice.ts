import {esc,data,main,pad} from './state'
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

// Eight targeted repetitions per topic plus two mixed final challenges.
const focus=[
 'ask dad|lad lass|flash glass|add half|sad salad|fall flask|hall ash|dash flag',
 'red rose|quiet street|upper gate|their right|true light|soft dust|tower top|write poetry',
 'box van|jump back|crisp mix|brown fox|buzz zone|next move|quick zip|climb down',
 'Hello, Dot!|Can I go?|Yes, Mira.|At noon.|Why now?|Wait! Stop!|Dear Noor,|She said, "Go!"',
 '13 31 41|24 42 25|56 65 60|78 87 98|09 90 01|18:45 19:05|03/25 04/26|32.5 44.8',
 'a+b=c|id_3 @desk|[x] {y}|50% $25|a && b|x != y|#1 (top)|a/b > c',
 'on the way|one more time|as soon as|at the end|side by side|by the sea|out of sight|from now on'
]
focus.forEach((row,i)=>{
 const sets=row.split('|')
 sets.forEach((phrase,j)=>practice[i].push(['Fluency · '+phrase, [phrase,phrase,sets[(j+1)%8],phrase,sets[(j+4)%8]].join(' ')]))
})
practice[6].push(['Dispatch','At 07:15, the south pier opens. Bring two lights, a radio and the key to gate 6.'],
 ['Final report','Three boats returned safely. The fourth, call sign R-29, is still waiting for a pilot. Can you reach the crew?'])
export const entriesFor=(i:number)=>[...drills[i].map(([name,,text])=>[name,text]),...practice[i]]
export function library(lessons:string[][],open:(i:number,j:number)=>void){
 const section=document.createElement('section')
 section.className='library exercises'
 section.innerHTML=`<a href="#course">← Guided course</a><h2>Exercise library</h2>
 <p>Choose a skill for extra practice. These drills earn stars. Guided challenges unlock the next lesson.</p>
 <div class="actions exerciseTabs">${lessons.map(([lesson],i)=>`<button class="btn" data-topic="${i}">${lesson}</button>`).join('')}</div>
 ${lessons.map(([lesson],i)=>`<article><h4>${lesson}</h4><div class="blocks">${entriesFor(i).map(([title,text],j)=>{
   const result=data.extra[i+'-'+j]
   const stars=j<3?data.medals[i+'-'+j]||0:result?result===100?3:result>=95?2:1:0
   return `<button data-i="${i}" data-j="${j}" data-block="${j<6?i*6+j:42+i*8+j-6}" title="${text.length} keystrokes"><small>${pad(i*14+j+1)}</small><span>${title}</span><code>${esc(text.slice(0,22))}${text.length>22?'…':''}</code>
   <span class="stars">${'★'.repeat(stars)}<i>${'☆'.repeat(3-stars)}</i></span></button>`
 }).join('')}</div></article>`).join('')}`
 main.append(section)
 section.querySelectorAll<HTMLButtonElement>('[data-block]').forEach(button=>button.onclick=()=>{
   const i=Number(button.dataset.i),j=Number(button.dataset.j)
   if(j<3)open(i,j)
   else startPractice(i,j,lessons[i][0])
 })
 const tabs=section.querySelectorAll<HTMLButtonElement>('[data-topic]')
 tabs.forEach((b,i)=>b.onclick=()=>{
   section.querySelectorAll('article').forEach((a,k)=>{a.hidden=k!==i;tabs[k].ariaPressed=String(i===k)})
 })
 const topic=Number(location.hash.split('/')[2])-1
 ;(tabs[topic]||tabs[Math.min(data.lesson,6)]).click()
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
     },button:j===entries.length-1?'Back to training':'Next exercise',next:()=>j===entries.length-1?window.dispatchEvent(new Event('hashchange')):start(j+1)})
 }
 start(j)
}


