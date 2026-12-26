import {repeatPerformance,frameDialogue,sceneChapter,SYSTEMS} from './station'
import {portrait} from './portraits'
import {memory} from './memories'
import {expedition} from './expedition'
import {main,$,data,pad,save,clear,cleanups} from './state'
import {speak,fx,silence} from './sound'
import {game} from './games'
import {chapters} from './transcript'
import {drift} from './drift'
import {episodes} from './after'
import {play} from './session'
import './story.css'

export function world(){
 clear()
 silence()
 expedition()
}
export function story(index=data.chapter,episode=-1,second=false){
 clear()
 const finale=index>=7
 const series=second?drift:episodes
 const seriesName=second?'Undertow':'After hours'
 const route=second?'undertow/':'after/'
 const special=series[episode]
 const chapter=special?{...special}:(finale?{
   name:'Welcome home',place:'Night Owl diner',objective:'Mira has landed. At sunrise, the crew meets over coffee.',
   lines:[
     'Norman|I signed the report. I left the training line open. I should have told you as soon as I knew.',
     data.titan>=4?'Mira|I brought the Titan recording. Put it in the report, Norman. No one else gets to fly with that switch.':'Mira|The recording is still on Titan. Seal that switch before another crew takes off.',
     'Norman|I will. I kept your booth by the window. Dot’s been saving your seat.',
     'Mira|There you are, Dot. Coffee first, Norman. Then we rebuild it together. Did you hear three bells under the floor?',
     'Vela|A distress call from the south pier. Mira, someone below the harbour is waiting for you to answer.'
   ]
 }:chapters[index])
 if(!second&&special&&episode===5&&data.extra.relayVisit){
   chapter.lines=[...chapter.lines]
   chapter.lines[1]='Norman|That is the relay you brought online. Its beam is sweeping the windows. We can send the brake order through it.'
 }
 if(!second&&special&&episode===0&&data.extra.relayEnding){
   chapter.lines=[...chapter.lines]
   chapter.lines[0]=data.extra.relayEnding===2?
     'Mira|I followed the golden kite here. The till printed four reports and a bill for a hundred and six coffees. I ordered one.':
     'Mira|I took the cloud lift down for one coffee. The till just charged me for a hundred and six.'
 }
 const restored=data.lesson>index
 let line=second?Math.min(data.extra['underLine'+episode]||0,chapter.lines.length-1):!finale&&index===data.chapter?Math.min(data.storyLine,chapter.lines.length-1):0
 let timer=0,awaiting=false,wide=false
 main.innerHTML=`<div class="sceneTitle"><div><small>${special?seriesName.toUpperCase()+' · '+(episode+1)+' / '+pad(series.length):finale?'07 / 07 · SIGNAL RESTORED':'CHAPTER '+pad(index+1)+' / 07'}</small><h2>${chapter.name}</h2></div>
 <p class="missionBrief">${chapter.objective}</p>
 <button id="map" class="btn">${special&&!second&&data.graphics!=='2D'?'Night Owl':'Rescue route'} ↗</button></div>
 <div class="monitor"></div>
 <section class="dialogue"><div class="portrait"></div><div class="row"><small id="who"></small>
 <span class="soundbars" aria-hidden="true">${Array.from({length:11},(_,i)=>`<i style="--bar:${i}"></i>`).join('')}</span>
 <small id="position"></small></div>
 <p id="words"></p><div class="actions">
 <button id="rewind" class="btn">← Previous</button><button id="advance" aria-keyshortcuts="Enter ArrowRight" title="Enter or right arrow" class="btn hot"></button><button id="repeat">Replay voice</button><button id="stopVoice" aria-label="Stop narration" title="Stop narration">■</button>
 <button id="shot" aria-pressed="false">Wide shot</button><button id="log">Transcript</button><span class="online">${restored?SYSTEMS[index].name+' online · +5% assist':chapter.place}</span></div></section>
 <dialog class="paper"><form method="dialog"><button class="btn">Close ×</button></form><small>${special?seriesName.toUpperCase():'RADIO LOG'} / ${pad(special?episode+1:index+1)}</small><article></article></dialog>`
 const display=portrait($('.portrait'))
 const log=$<HTMLDialogElement>('dialog')
 $('#map').onclick=()=>{if(special&&!second&&data.graphics!=='2D'){location.hash='diner';return}if(location.hash==='#map')world();else location.hash='map'}
 function logbook(){
   silence()
   const heard=chapter.lines.slice(0,line+1)
   if(special&&episode>0)heard.unshift('Last dispatch|'+series[episode-1].result)
   $('article').innerHTML=heard.map(s=>`<p><b>${s.split('|')[0]}</b> ${s.split('|')[1]}</p>`).join('')+
   (special||!index?'':'<small>RECOVERED CLUES</small>'+chapters.slice(0,index).map(c=>`<p>${c.clue}</p>`).join(''))
   log.showModal()
 }
 $('#log').onclick=logbook
 function advanceKey(e:KeyboardEvent){
   if(e.repeat||log.open||awaiting||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();$(e.key==='ArrowRight'?'#advance':'#rewind')?.click();return
   }
   if((e.key==='Enter'||e.key===' ')&&!((e.target as HTMLElement)?.closest?.('button,a'))){
     e.preventDefault()
     $('#advance')?.click()
   }
 }
 document.addEventListener('keydown',advanceKey)
 cleanups.add(()=>{
   clearInterval(timer)
   document.removeEventListener('keydown',advanceKey)
   silence()
   sceneChapter(-1)
 })
 memory($('.monitor'),second?8+episode:index)
 sceneChapter(index)
 function show(){
   if(second){data.extra['underLine'+episode]=line;save()}
   if(!finale&&index===data.chapter){data.storyLine=line;save()}
   const [who,text]=chapter.lines[line].split('|')
   $<HTMLButtonElement>('#rewind').disabled=!line
   $('#rewind').onclick=()=>{if(line){line--;show()}}
   $('.dialogue').dataset.speaker=who
   $('#position').textContent=pad(line+1)+' / '+pad(chapter.lines.length)
   const frame=()=>frameDialogue(who,line,wide)
   $('#shot').onclick=()=>{
     wide=!wide
     $('#shot').ariaPressed=String(wide)
     $('#shot').textContent=wide?'Close-up':'Wide shot'
     frame()
   }
   frame()
   display(who,index,line)
   $('#who').textContent=who
   const words=$('#words')
   if(data.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
     words.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180})
   $('#stopVoice').onclick=()=>{silence();clearInterval(timer);words.textContent=text}
   words.setAttribute('aria-label',text)
   words.textContent=''
   clearInterval(timer)
   let count=0
   if(data.motion)timer=window.setInterval(()=>{
     words.textContent=text.slice(0,++count)
     if(count>=text.length)clearInterval(timer)
   },21)
   else words.textContent=text
   speak(who,text)
   $('#repeat').onclick=()=>{repeatPerformance();speak(who,text)}
   if(special&&line===chapter.lines.length-1){$('#advance').textContent='Solve clue →';$('#advance').onclick=puzzle;return}
   if(finale&&line===chapter.lines.length-1){
     $('#advance').textContent='Continue to Undertow →'
     $('#advance').onclick=()=>{location.hash='undertow/'+Math.min(7,1+(data.extra.undertow||0))}
     return
   }
   $('#advance').textContent=line+1<chapter.lines.length?'Next ↵':chapters[index].puzzle?'Solve clue →':'Transmit →'
   $('#advance').onclick=()=>{
     if(line+1<chapter.lines.length){line++;show()}
     else if(chapters[index].puzzle)puzzle()
     else transmit()
   }
 }
 function puzzle(){
   silence()
   awaiting=true
   frameDialogue('Vela',line,true)
   clearInterval(timer)
   const [question,answers,right,hint]=special?[special.question,special.answers,special.right,special.hint] as const:chapters[index].puzzle!
   $('.dialogue').innerHTML=`<small>DECODE / ${chapter.place.toUpperCase()}</small><p id="answer" aria-live="polite">${question}</p>
   <div class="actions">${answers.map(x=>`<button class="btn" data-answer>${x}</button>`).join('')}<button id="log">Transcript</button></div>`
   $('#log').onclick=logbook
   main.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach((b,i)=>b.onclick=()=>{
     if(i===right)return transmit()
     fx('retry')
     $('#answer').textContent='Try again. '+hint
     speak('Vela',hint)
   })
   speak('Vela',question)
 }
 function transmit(){
   if(special){
     play({name:(second?'Chapter '+(episode+8)+' · Undertow':'After hours')+' · '+special.name,text:special.text,guide:true,strict:true,back:route+(episode+1),
       stage:'Type the dispatch with 95% accuracy.',pass:r=>r.accuracy>=95,
       after:(_,ok)=>{
         if(!ok)return 'The line is still open. Try the message again at a steady pace.'
         if(second){data.extra.undertow=Math.max(episode+1,data.extra.undertow||0);data.extra['underLine'+episode]=0}
         else data.afterHours=Math.max(episode+1,data.afterHours)
         save()
         return special.result
       },button:episode===series.length-1?(second||data.graphics==='2D'?'Return to stories':'Return to diner'):'Next chapter',next:()=>{location.hash=episode===series.length-1?(second||data.graphics==='2D'?'map':'diner'):route+(episode+2)}})
     return
   }
   const chapter=chapters[index]
   game(chapter.game,{title:'Chapter '+(index+1)+' · '+chapter.name,text:chapter.text,objective:chapter.objective,reward:chapter.clue,assisted:restored,complete:()=>{location.hash="story/"+(index+2)},earn:()=>{
     if(index===data.chapter){
       data.chapter++
       data.storyLine=0
     }
   }})
 }
 show()
}
