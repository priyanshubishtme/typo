import {phoneInput} from './mobile-input'
import {main,$,data,save,cleanups,esc} from './state'
import {keyboard} from './keyboard'
import {finger,fingers} from './engine'
import {keySound,fx,speak,silence} from './sound'

const steps=[
 ['Find the bumps','Rest your index fingers on the bumps on F and J. Keep your wrists loose. Tap F with your left index, then J with your right.','fjfj'],
 ['Place your left hand','Leave your index on F. Put your middle finger on D, ring on S and pinky on A. Roll from pinky to index, one tap at a time.','asdf'],
 ['Roll back','Start on F this time. Keep the other fingertips near their keys. Return from index to pinky.','fdsa'],
 ['Place your right hand','Rest the right index on J, middle on K, ring on L and pinky on semicolon. Roll outwards.','jkl;'],
 ['Match the fingers','Alternate the same finger on each hand. Start with both index fingers, then middle, ring and pinky.','fjdksla;'],
 ['Add a space','Use a thumb for the gap between groups. After Space, leave your fingers on the home row.','asdf jkl;'],
 ['Read a word','Try one word at a time. Keep your eyes on the letters. Let the right middle finger reach K.','sad ask dad'],
 ['Join the words','Keep an even rhythm through the spaces. You can type every letter here without leaving home row.','a sad lad asks dad']
]
export function basics(){
 let step=Math.min(steps.length-1,Math.max(0,Math.trunc(data.extra.basics||0))),at=0,misses=0
 main.innerHTML=`<section class="primer"><div class="row"><a href="#course">← Course</a><small></small><button id="readPrimer" class="btn">Hear step</button></div>
 <h2></h2><p></p><div class="roll"></div><output aria-live="polite"></output>
 <div class="actions"><button id="earlier" class="btn">Previous</button><button id="again" class="btn">Repeat</button><button class="btn hot" id="forward">Next</button></div><div id="desk"></div></section>`
 const update=keyboard($('#desk')),next=$<HTMLButtonElement>('#forward')
 const label=(c:string)=>c===' '?'Space':c.toUpperCase()
 function show(){
   const [title,tip,text]=steps[step]
   $('.primer small').textContent='HOME ROW   '+(step+1)+' / '+steps.length
   $('.primer h2').textContent=title;$('.primer p').textContent=tip
   $<HTMLButtonElement>('#earlier').disabled=step===0
   next.disabled=at!==text.length
   next.textContent=step===steps.length-1?'Open lesson 1':'Next →'
   $('.roll').innerHTML=Array.from(text,(c,i)=>`<b class="${i<at?'hit':i===at?'now':''}">${esc(c===' '?'␣':c)}</b>`).join('')
   const c=text[at]
   $('.primer output').textContent=c?label(c)+' · '+fingers[finger(c)]+' · '+at+'/'+text.length:
     'Complete · '+Math.round(100*at/(at+misses))+'% accuracy · Enter to continue'
   update('',c||'')
 }
 function start(i:number){step=i;at=misses=0;show()}
 $('#readPrimer').onclick=()=>speak('Vela',steps[step][1]+' Start with '+label(steps[step][2][at]||steps[step][2][0])+'.')
 cleanups.add(()=>silence())
 $('#earlier').onclick=()=>start(Math.max(0,step-1))
 $('#again').onclick=()=>start(step)
 next.onclick=()=>{if(step===steps.length-1)location.hash='course/start';else start(step+1)}
 function press(key:string){
   const text=steps[step][2],c=text[at]
   if(!c||key.length!==1)return
   const ok=key===c
   keySound(ok,key);update(key,c,ok)
   if(!ok){
     misses++;$('.primer output').textContent=(key!==key.toLowerCase()?'Use lowercase. ':'Try again. ')+label(c)+' · '+fingers[finger(c)]
     return
   }
   if(++at===text.length){
     data.extra.basics=Math.max(step+1,data.extra.basics||0);save();fx('win')
   }
   show()
 }
 const physical=(e:KeyboardEvent)=>{
   if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.repeat||document.querySelector('dialog[open]'))return
   if(e.key==='Enter'&&!next.disabled){e.preventDefault();next.click();return}
   if(e.key.length===1){e.preventDefault();press(e.key)}
 }
 const virtual=(e:Event)=>{const k=(e as CustomEvent<string>).detail;press(k==='Space'?' ':k)}
 phoneInput($('#desk'),press)
 window.addEventListener('keydown',physical);window.addEventListener('deskkey',virtual)
 cleanups.add(()=>{window.removeEventListener('keydown',physical);window.removeEventListener('deskkey',virtual)})
 show()
}
