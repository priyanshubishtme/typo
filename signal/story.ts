import {sceneChapter} from './station'
import {receiver} from './receiver'
import {main,$,data,link,pad,save,clear,cleanups} from './state'
import {speak,fx,silence} from './sound'
import {game} from './games'
import './story.css'
const chapters=[
 {name:'The listening desk',scene:0,game:0,text:'a sad lad asks; a flask',clue:'Call sign · Mira',
 lines:['Kabir|I used to close the office at six. Tonight the station went silent at six. Even the air stopped.',
 'Vela|Kabir, listen. Someone is tapping on the emergency channel.',
 'Mira|K ... a ... Can you hear me? I can see your window. Please leave the light on.',
 'Kabir|I hear you. I only have the home row, but I can tap back.']},
 {name:'An island in the noise',scene:-1,game:3,text:'quiet road east relay',clue:'Relay · Island',
 lines:['Kabir|Two taps, then a pause. My sister and I used to knock like that through the wall.',
 'Vela|Dot heard it too. Look where he put his paw. The island relay.',
 'Mira|Two taps meant stay awake. Remember, Kabir? I need the coordinates of our old stop.']},
 {name:'The missing bus',scene:1,game:1,text:'take the last bus east',clue:'Direction · East',
 lines:['Kabir|That stop outside the office. You drew it on the back of a receipt.',
 'Mira|The last eastbound bus never came. Remember where we walked instead?',
 'Kabir|The diner. Dot followed us all the way there.']},
 {name:'Coffee for two',scene:2,game:0,text:'Two cups, one road.',clue:'Landmark · Lighthouse',
 lines:['Cook|Same order? Two coffees and a saucer of milk?',
 'Kabir|Just one tonight. Did Mira leave anything here?',
 'Cook|Her mug. Hold it up to the lamp. See the little lighthouse in the glaze?']},
 {name:'First light',scene:3,game:4,text:'06:00, 200 km.',clue:'Time · 06:00',
 lines:['Vela|The island relay is 200 km from the capsule. Two towers are in range.',
 'Mira|My watch stopped at six. I could see the sunrise behind the tower.',
 'Kabir|The lighthouse flashes at dawn. The inland tower starts at midnight.']},
 {name:'A broken orbit',scene:4,game:3,text:'link #2 @ 100%',clue:'Frequency · Channel 2',
 lines:['Mira|I can see the coast road. My ship is passing over it now.',
 'Vela|Channel one is only an echo. Channel two carries a heartbeat.',
 'Kabir|I hear you, Mira. Hold on. I have to aim the rescue beam.']},
 {name:'The road home',scene:5,game:2,text:'Follow the light to the coast road. I am here.',clue:'Rescue · Home',
 lines:['Vela|One transmission left. Which tower, time and channel belong together?',
 'Kabir|The diner mug, the sunrise, the second heartbeat. I know where to send it.']}
]
function screen(frame:number){
 const el=$('.monitor')
 if(frame<0){
   const {canvas,render}=receiver()
   el.append(canvas)
   if(data.motion){
     const timer=setInterval(()=>{if(canvas.isConnected)render(performance.now()/1000)},80)
     cleanups.add(()=>clearInterval(timer))
   }
 }

}
function still(frame:number){
 return frame===-1?'background:#071b21':
 `background-position:${frame%2*100}% ${[0,48,100][Math.floor(frame/2)]}%`
}
export function world(){
 clear()
 silence()
 main.innerHTML=`<small>THE LAST SIGNAL · ${data.chapter}/7 CLUES</small><h2>Island map</h2>
 <div class="case"><div class="island" style="${still(3)}">${chapters.map((c,i)=>`<button title="${c.name}" style="left:${[8,23,33,46,57,71,89][i]}%;top:${[65,49,70,37,52,35,25][i]}%" data-id="${i}" ${i>data.chapter?'disabled':''}>${i+1}</button>`).join('')}</div>
 <div class="board">${chapters.map((c,i)=>`<button data-id="${i}" ${i>data.chapter?'disabled':''}>${pad(i+1)} · ${i<data.chapter?c.clue:i===data.chapter?c.name:'Locked'}</button>`).join('')}</div></div>`
 main.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(b=>b.onclick=()=>story(Number(b.dataset.id)))
}
export function story(index=data.chapter){
 clear()
 if(index>=7){
   main.innerHTML=`<small>07 / 07 · SIGNAL RESTORED</small><h2>Welcome home</h2>
   <div class="island" style="${still(5)}"></div><h3>Mira · “Kabir. Thank you.”</h3>
   <p>The capsule touches down beside the lighthouse. At the diner, two coffees are still warm. Dot gets his saucer of milk.</p>${link('map','Replay a chapter','btn hot')}`
   speak('Mira','Kabir. Thank you. I made it home.')
   return
 }
 const c=chapters[index]
 let line=0,timer=0
 main.innerHTML=`<div class="row"><small>CHAPTER ${pad(index+1)} / 07</small><button id="map">Island map ↗</button></div>
 <h2>${c.name}</h2><div class="monitor" style="${still(c.scene)}"></div>
 <section class="dialogue"><small id="who"></small><p id="words"></p><div class="actions">
 <button id="advance" class="btn hot"></button><button id="repeat">Replay voice</button></div></section>`
 $('#map').onclick=()=>{if(location.hash==='#map')world();else location.hash='map'}
 cleanups.add(()=>{clearInterval(timer);silence()})
 sceneChapter(index)
 cleanups.add(()=>sceneChapter(-1))
 screen(c.scene)
 function show(){
   const [who,text]=c.lines[line].split('|')
   $('.dialogue').dataset.speaker=who
   $('#who').textContent=who
   const words=$('#words')
   words.textContent=''
   clearInterval(timer)
   let count=0
   if(data.motion)timer=window.setInterval(()=>{
     words.textContent=text.slice(0,++count)
     if(count>=text.length)clearInterval(timer)
   },24)
   else words.textContent=text
   speak(who,text)
   $('#repeat').onclick=()=>speak(who,text)
   $('#advance').textContent=line+1<c.lines.length?'Next →':index===6?'Solve the case':'Transmit →'
   $('#advance').onclick=()=>{
     if(++line<c.lines.length)show()
     else if(index===6)puzzle()
     else transmit()
   }
 }
 function puzzle(){
   silence()
   clearInterval(timer)
   $('.dialogue').innerHTML=`<small>RESCUE FREQUENCY</small><p id="answer">Choose the route that fits the clues.</p>
   <div class="actions">${['West hill · 06:00 · CH 2','East coast · 06:00 · CH 2','East coast · 00:00 · CH 1'].map(x=>`<button class="btn">${x}</button>`).join('')}</div>`
   main.querySelectorAll<HTMLButtonElement>('.dialogue button').forEach((b,i)=>b.onclick=()=>{
     if(i===1)return transmit()
     fx('retry')
     $('#answer').textContent='Try again. Look toward sunrise and listen for the second heartbeat.'
   })
 }
 function transmit(){
   game(c.game,{title:'Chapter '+(index+1)+' · '+c.name,text:c.text,reward:c.clue,complete:()=>{
     data.chapter=Math.max(index+1,data.chapter)
     save()
     story(index+1)
   }})
 }
 show()
}
