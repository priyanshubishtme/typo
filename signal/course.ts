import {SYSTEMS} from './station'
import {play} from './session'
import {analyze,finger,fingers} from './engine'
import {$,main,data,save,pad,clear,cleanups,esc} from './state'
import {keyboard} from './keyboard'
import {speak} from './sound'
const lessons=[
 ['Home row','asdfg hjkl;','sad lad had a flask; all fall; a glad dad;','Feel the bumps on F and J. Keep both index fingers there between reaches.'],
 ['Top row','qwer tyui op','quiet water pretty tower power play','Reach up with one finger, then return it to the home row.'],
 ['Bottom row','zxcv bnm','mix velvet boxes zoom back calm','Curl your fingers toward your palms. Keep your wrists level.'],
 ['Capitals & punctuation','Aa Jj , . ? !','Mira, can you hear me? Yes, Kabir!','Hold Shift with the hand opposite the letter.'],
 ['Numbers','12345 67890','gate 27 bus 109 dock 845 at 0630','Reach above each letter column. Use your index fingers for 4 through 7.'],
 ['Symbols','!@#$ %^&* ()','send #4 @ 50% (a+b) * $2 & ^3!','Hold Shift for the upper symbol on each number key.'],
 ['Speed','light over the bay','The last light over the bay is still on. I can hear your voice from here.','Look one word ahead. Let a steady beat carry you through the spaces.']
]
export function course(){
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6)
 main.innerHTML=`<small>SYSTEM REPAIRS · ${data.lesson}/7</small><h2>Restore the station</h2>
 <section class="panel"><h3>Placement test</h3><p>${esc(data.placement)||'Find your starting pace. Each challenge unlocks the next at 95% accuracy.'}</p>
 <div class="actions"><button class="btn hot" id="place">${data.placement?'Retake':'Find my level'}</button>
 ${weak.length?`<button class="btn" id="review">Review ${esc(weak.join(' '))}</button>`:''}</div></section>
 <div class="grid">${lessons.map(([name,demo],i)=>`<button class="tile" data-l="${i}" ${i>data.lesson?'disabled':''}>
 <small>${pad(i+1)} / ${i<data.lesson?'PASSED':i===data.lesson?'READY':'LOCKED'}</small><h3>${name}</h3><span class="system" style="color:${SYSTEMS[i].color}">${SYSTEMS[i].name}</span><code>${demo}</code></button>`).join('')}</div>`
 $('#place').onclick=()=>play({name:'Placement',text:'Ask Mira to send 5 short waves, then wait for a reply.',
 after:r=>{
   const level=r.accuracy<95?'Accuracy first':r.wpm<30?'Foundation':r.wpm<60?'Steady':'Fluent'
   data.placement=`${level} · ${r.wpm.toFixed(1)} WPM. ${r.accuracy<95?'Start slowly and review missed keys.':'Keep this rhythm through your next challenge.'}`
   save()
   return data.placement
 },next:()=>lesson(Math.min(data.lesson,6)),button:'Start lesson'})
 if($('#review'))$('#review').onclick=()=>play({name:'Key review',text:Array.from({length:6},(_,i)=>weak.slice(i%weak.length).concat(weak.slice(0,i%weak.length)).join('')).join(' '),guide:true,strict:true})
 main.querySelectorAll<HTMLButtonElement>('[data-l]').forEach(b=>b.onclick=()=>lesson(Number(b.dataset.l)))
}
function lesson(i:number){
 clear()
 const [name,demo,target,tip]=lessons[i]
 main.innerHTML=`<small>LESSON ${pad(i+1)} · ${SYSTEMS[i].name} · DEMO</small><h2>${name}</h2><p>${tip}</p>
 <div class="row"><button class="btn hot" id="guide">Guided practice</button><code></code></div><div id="desk"></div>`
 speak('Vela',tip)
 const update=keyboard($('#desk'))
 let index=0
 function show(){
   const k=demo[index++%demo.length]
   update('',k)
   $('code').textContent=(k===' '?'Space':k)+' · '+fingers[finger(k)]
 }
 show()
 const timer=setInterval(show,data.placement.startsWith('Fluent')?520:data.placement.startsWith('Steady')?760:1100)
 cleanups.add(()=>clearInterval(timer))
 $('#guide').onclick=()=>play({name:name+' · Guided',text:Array(data.placement.startsWith('Accuracy')?3:2).fill(demo).join(' '),guide:true,strict:true,
 stage:'Follow the highlighted key. Mistakes wait for you.',button:'Take challenge',
 next:()=>play({name:name+' · Challenge',text:target,repair:i,stage:'Reach 95% accuracy to restore '+SYSTEMS[i].name+'.',
 pass:r=>r.accuracy>=95,after:(_,pass)=>{
   if(pass)data.lesson=Math.max(i+1,data.lesson)
   return pass?(i===6?'Course complete!':'Unlocked · '+lessons[i+1][0]):'Take your time. Aim for 95% accuracy.'
 },button:i===6?'Back to course':'Next lesson',next:()=>i===6?course():lesson(i+1)})})
}
