import {routes,traceRoute} from './parcel'
import {$,data,main,save,cleanups} from './state'
import {fx} from './sound'
import './lab.css'

export const nextParcel=()=>routes.findIndex((_,i)=>!data.extra['parcel'+i])
export const available=(i:number)=>!!data.extra['parcel'+i]||i===nextParcel()
export const deliveries=()=>routes.filter((_,i)=>data.extra['parcel'+i]).length
export function codeLab(place:HTMLElement,id:number,onDone?:(path:number[])=>void){
 const mission=routes[id],key='parcel'+id
 let animation=0
 const cancel=()=>{window.clearTimeout(animation);cleanups.delete(cancel)}
 cleanups.add(cancel)
 if(onDone)place.closest('dialog')?.addEventListener('close',cancel,{once:true})
 const find=<T extends HTMLElement=HTMLElement>(selector:string)=>place.querySelector<T>(selector)!
 place.innerHTML=`<div class="labTitle"><small>DRONE LAB · ${id+1} / 6</small><h2>${mission.name}</h2><p>${mission.goal}</p></div>
 <div class="labPlay"><div><div class="labBoard" role="group" aria-label="Drone grid, north is up">${Array.from({length:25},(_,i)=>{
   const tile=mission.blocks.includes(i)?'wall':mission.end===i?'goal':mission.start===i?'origin':'open'
   return `<span role="img" class="${tile}" aria-label="Row ${1+Math.floor(i/5)}, column ${1+i%5}, ${tile}">${({origin:'◆',goal:'★',wall:'×',open:''})[tile]}</span>`
 }).join('')}</div><p class="legend">◆ Start　 ★ Drop　 × Closed</p></div>
 <section class="labConsole"><small>01 / PREDICT</small><h3>${mission.quiz}</h3>
 ${mission.choices.map((c,i)=>`<button type="button" class="choice" data-answer="${i}">${c}</button>`).join('')}
 <output role="status"></output></section></div>`
 const panel=find('.labConsole')
 function editor(){
   panel.innerHTML=`<small>02 / WRITE A ROUTE</small>
   <p>${mission.why}</p><p>Use up to ${mission.budget} lines. Type one move per line, from 1 to 4 squares. North is up.</p>
   <div class="commands">${['north','west','east','south'].map(s=>`<button>${s}(1)</button>`).join('')}</div>
   <textarea aria-label="Drone commands" rows="5" spellcheck="false" maxlength="160" autocapitalize="off" placeholder="east(2)"></textarea>
   <div class="actions"><button class="btn hot" data-run>Run route</button><button data-clear>Clear</button></div>
   <output role="status">${data.extra[key]?'Best delivery · '+data.extra[key]+' steps':'Only the four movement commands run here.'}</output>`
   const area=find<HTMLTextAreaElement>('textarea'),run=find<HTMLButtonElement>('[data-run]')
   const cells=Array.from(place.querySelectorAll<HTMLElement>('.labBoard span'))
   const status=find('output')
   const reset=()=>{
     window.clearTimeout(animation);run.disabled=false
     cells.forEach(cell=>cell.classList.remove('visited','current'))
     status.textContent=''
   }
   area.oninput=reset
   panel.querySelectorAll<HTMLButtonElement>('.commands button').forEach(b=>b.onclick=()=>{
     reset()
     if(area.value.trimEnd().split('\n').length>=mission.budget&&area.value.trim()){
       status.textContent='Line limit reached. Edit a distance or clear the route.'
       return
     }
     area.value=(area.value.trimEnd()?area.value.trimEnd()+'\n':'')+b.textContent
     area.focus()
     area.setSelectionRange(area.value.length-2,area.value.length-1)
   })
   find('[data-clear]').onclick=()=>{reset();area.value='';area.focus()}
   area.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run.click()}}
   run.onclick=()=>{
     reset()
     const result=traceRoute(id,area.value)
     run.disabled=true
     function draw(i:number){
       if(!run.isConnected||onDone&&!place.closest('dialog[open]'))return
       if(i)cells[result.path[i-1]].classList.remove('current')
       cells[result.path[i]].classList.add('visited','current')
       if(i+1<result.path.length){animation=window.setTimeout(()=>draw(i+1),data.motion?155:0);return}
       run.disabled=false;status.textContent=result.message
       if(!result.ok){fx('retry');area.focus();return}
       fx('win')
       data.extra[key]=Math.min(data.extra[key]||Infinity,result.path.length-1)
       save()
       status.textContent+=' '+deliveries()+' / 6 delivered.'
       if(onDone)onDone(result.path)
       else{
         const next=routes.findIndex((_,j)=>!data.extra['parcel'+j])
         const a=document.createElement('a')
         a.href=next<0?'#insights':'#lab/'+(next+1)
         a.textContent=next<0?'View completed routes →':'Next delivery →'
         status.append(a)
         find<HTMLButtonElement>('.btn').textContent='Run again'
         document.querySelector('.labTabs [aria-current]')?.classList.add('solved')
       }
     }
     draw(0)
   }
   area.focus({preventScroll:true})
 }
 panel.querySelectorAll<HTMLButtonElement>('.choice').forEach((b,i)=>b.onclick=()=>{
   if(i===mission.answer){editor();return}
   b.disabled=true
   find('output').textContent=mission.why+' Try again.'
 })
}
export function labPage(){
 const current=Math.max(0,nextParcel())
 const index=Number(location.hash.split('/')[1]||current+1)-1
 if(!available(index)){location.replace('#lab/'+(current+1));return}
 document.title='Typo • Drone lab'
 main.innerHTML=`<section class="labPage"><h2>Drone lab</h2><p>Answer the programming quiz, then code a safe route. Deliver the parcel to open the next stop.</p><div class="labTabs">${routes.map((m,i)=>!available(i)?`<span>${i+1} · ${m.name} · Locked</span>`:`<a class="${data.extra['parcel'+i]?'solved':''}" href="#lab/${i+1}" ${i===index?'aria-current="page"':''}>${i+1} · ${m.name}</a>`).join('')}</div>
 <section class="labCard panel"></section><a href="#home">← Station</a></section>`
 codeLab($('.labCard'),index)
}
