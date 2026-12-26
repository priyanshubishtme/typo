import {main,data,save,esc} from './state'
import {play} from './session'

const topics=[
 ['Left hand','Keep A under your little finger. Roll towards F without moving the wrist.',
 'a s d f f d s a','a ad add d da dad','as ad fa da sa af','sad dad fad add dads','a cat rests at a tree as a red star fades'],
 ['Both hands','Start with your index fingers on F and J. Tap Space with a thumb.',
 'j k l ; f j g h','h ha had f fa fad','as al ah ha la fa','ask fall glass dash shall','a lad asks dad; dad has a flask; a glass falls; all dash'],
 ['Top row','Move up one row and come straight back. Keep the other hand relaxed.',
 'q w e r t y u i o p','r re red t to top','we it up or to is','quiet water tower power route','we wait at the old tower as the sky grows red. the last ferry is due at eight. we light the way for the pilot.'],
 ['Lower row','Curl down one row for each letter. Use the right index for N and M.',
 'z x c v b n m','v va van b bo box','by my in on an no','cabin velvet zoom calm move','a blue van moves past the cabin. six boxes bounce in the back. a small cat runs beside it and vanishes into the mist.'],
 ['Shift and stops','Hold the opposite Shift, tap the letter, then release Shift.',
 'A S D F J K L ; , . ?','M Mi Mira B Be Bell','Is It We No Go On','Mira, Bell, Norman. Where?','Mira, can you hear the bell? The train is early. We have five minutes to walk to the platform. Keep the lantern with you.'],
 ['Numbers and symbols','Use the number row. Hold the opposite Shift for the upper symbol.',
 '1 2 3 4 5 6 7 8 9 0 # %','1 10 10am 2 2nd','09 14 20 31 42 55','gate 12 at 09:45 on #4','At 09:45, gate #4 opens. We have 12 tickets and 3 bags. The battery reads 85%. Please call desk 27 before the last train leaves.']
]
const names=['Single keys','Build a word','Two-letter pairs','Words','Paragraph']
const notes=['Tap each highlighted key, including the spaces.','Keep adding one letter to the same start.','Read each pair together before moving.','Look at the next word while finishing this one.','Settle into an even pace. No time limit.']
export function keyPath(){
 const part=location.hash.split('/')
 let cursor=0
 const complete=(n:number)=>!!data.extra['path'+Math.floor(n/5)+'_'+n%5]
 while(cursor<30&&complete(cursor))cursor++
 const group=cursor===30?1:1+Math.floor(cursor/5)
 const allowed=(n:number)=>n<=cursor||complete(n)
 const i=Number(part[2]||group)-1,j=Number(part[3]||0)-1
 if(!allowed(i*5+Math.max(0,j))){
   location.replace('#course/path/'+group)
   return
 }
 const [title,tip,...texts]=topics[i]
 const address='course/path/'+(i+1)
 const id=(step:number)=>'path'+i+'_'+step
 if(j>=0){
   const name='Guided · '+title+' · '+names[j]
   const prior=data.history.find(h=>h.name===name)
   return play({name,text:texts[j],guide:true,strict:true,back:address,stage:notes[j],
     after:r=>{
       data.extra[id(j)]=Math.max(data.extra[id(j)]||0,Math.round(r.accuracy*10))
       save()
       const delta=prior?' · '+(r.accuracy>=prior.accuracy?'+':'')+(r.accuracy-prior.accuracy).toFixed(1)+' accuracy points since last try':''
       return (r.errors===0?'Clean run.':r.errors+' retries. '+tip)+delta
     },button:j<4?'Next · '+names[j+1]:i<5?'Next · '+topics[i+1][0]:'Review course',
     next:()=>{location.hash=j<4?address+'/'+(j+2):i<5?'course/path/'+(i+2):'course'}})
 }
 main.innerHTML=`<section class="keyPath"><a href="#course">← Course</a>
 <h2>Guided practice</h2><nav aria-label="Key groups">${topics.map(([name],n)=>!allowed(n*5)?`<span>${name} · Locked</span>`:`<a href="#course/path/${n+1}" ${n===i?'aria-current="page"':''}>${name}</a>`).join('')}</nav>
 <p>${tip}</p>
 ${names.map((name,n)=>!allowed(i*5+n)?`<div class="pathRow lockedStep"><small>0${n+1}</small><strong>${name}</strong><b>Locked</b></div>`:`<a class="pathRow" href="#${address}/${n+1}"><small>0${n+1}</small><strong>${name}</strong><code>${esc(texts[n])}</code><b>${data.extra[id(n)]?'Best '+data.extra[id(n)]/10+'%':'Start'} →</b></a>`).join('')}
 <p>Finish each step to unlock the next. A wrong key waits for a retry and still counts towards accuracy.</p></section>`
}
