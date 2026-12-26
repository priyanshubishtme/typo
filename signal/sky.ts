import {data,main,$,save,cleanups} from './state'
import {fx} from './sound'
import './sky.css'

const stars=[[13,42],[30,18],[39,70],[55,35],[69,76],[84,24],[90,58]]
const paths=[[0,1,3],[2,1,3,5,6],[0,2,4,3,1,5,6]]
const stops=['Market','River bridge','Upper loop']
export function nightSky(){
 document.title='Typo • Night Sky'
 function numberKey(e:KeyboardEvent){
   if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||!/^\d$/.test(e.key))return
   main.querySelectorAll<HTMLButtonElement>('.starChart button')[Number(e.key)-1]?.click()
 }
 window.addEventListener('keydown',numberKey)
 cleanups.add(()=>window.removeEventListener('keydown',numberKey))
 const power=Math.min(3,Math.floor(data.extra.nightLine||0))
 let lit=Math.min(power,Math.floor(data.extra.beacons||0))
 let timer=0
 cleanups.add(()=>clearTimeout(timer))
 function show(i:number){
   clearTimeout(timer)
   const path=paths[i]
   const available=i<power
   main.innerHTML=`<section class="skyWatch">
    <div class="row"><a href="#home">← Station</a><a href="#missions">Mission guide</a><small>NIGHT SKY · ${lit}/3 LIT</small><a href="#nightline">Night Line ↗</a></div>
    <h2>${stops[i]}</h2>
    <p>Noor’s drawing is a signal chart. Each Night Line train powers one beacon. Watch the numbered flashes. Type their numbers in order or tap the stars to guide the crew.</p>
    <div class="starChart">
     <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#76efe6" stroke-width=".7"/></svg>
     ${stars.map(([x,y],j)=>`<button disabled style="left:${x}%;top:${y}%" aria-label="Star ${j+1}">${j+1}</button>`).join('')}
    </div>
    <div class="actions"><button class="btn hot" id="pulse">Play signal</button><span id="signalNote" role="status"></span></div>
    <div class="actions">${stops.map((name,j)=>`<button class="btn" aria-pressed="${i===j}" ${j>lit?'disabled':''}>${j<lit?'✓ ':''}${name}</button>`).join('')}</div>
   </section>`
   main.querySelectorAll<HTMLButtonElement>('.skyWatch .actions:last-child button').forEach((b,j)=>b.onclick=()=>show(j))
   const note=$('#signalNote'),start=$('#pulse')
   const lamps=Array.from(main.querySelectorAll<HTMLButtonElement>('.starChart button'))
   const wire=main.querySelector('polyline')!
   let step=0
   function link(text:string,href:string,title:string){
     note.innerHTML=text+' <a href="#'+href+'">'+title+' ↗</a>'
   }
   if(!available){
     start.remove()
     link('No power yet. Connect route '+(i+1)+' in Night Line.','nightline','Route train')
     return
   }
   note.textContent=i<lit?'Beacon lit. Replay to practise.':'Watch '+path.length+' stars. Then select them in order.'
   function lock(value:boolean){lamps.forEach(b=>b.disabled=value)}
   start.onclick=()=>{
     clearTimeout(timer)
     lock(true);step=0;wire.setAttribute('points','')
     lamps.forEach(b=>b.className='')
     start.textContent='Replay signal'
     function blink(j:number){
       if(j===path.length){
         lock(false);note.textContent='Type the numbers · 0 / '+path.length
         return
       }
       const lamp=lamps[path[j]]
       lamp.className='pulse'
       note.textContent='Watch · Star '+(path[j]+1)
       timer=window.setTimeout(()=>{lamp.className='';timer=window.setTimeout(()=>blink(j+1),180)},760)
     }
     blink(0)
   }
   lamps.forEach((lamp,j)=>lamp.onclick=()=>{
     if(j!==path[step]){
       lock(true);lamp.className='miss';fx('retry')
       note.textContent='Signal lost on flash '+(step+1)+'. Replay to try again.'
       start.focus()
       return
     }
     lamp.className='pulse'
     wire.setAttribute('points',path.slice(0,++step).map(k=>stars[k].join(',')).join(' '))
     note.textContent='Your turn · '+step+' / '+path.length
     if(step!==path.length)return
     lock(true);fx('win')
     data.extra.beacons=lit=Math.max(lit,i+1)
     save()
     $('.skyWatch small').textContent='NIGHT SKY · '+lit+'/3 LIT'
     main.querySelectorAll<HTMLButtonElement>('.skyWatch .actions:last-child button').forEach((b,k)=>{
       b.disabled=k>lit
       b.textContent=(k<lit?'✓ ':'')+stops[k]
     })
     if(i===2)link('All three lights are on. The morning crew has crossed safely.','home','Station')
     else if(i+1>=power)link(stops[i]+' lit. Power the next beacon.','nightline','Route train')
     else note.textContent=stops[i]+' lit. Select '+stops[i+1]+' below.'
   })
 }
 show(Math.min(lit,2))
}
