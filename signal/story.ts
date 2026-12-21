import {sceneChapter,SYSTEMS} from './station'
import {portrait} from './portraits'
import {memory,points} from './memories'
import {main,$,data,link,pad,save,clear,cleanups} from './state'
import {speak,fx,silence} from './sound'
import {game} from './games'
import {chapters,earthMessages} from './transcript'
import './story.css'

export function world(){
 clear()
 silence()
 main.innerHTML=`<small>THE LAST SIGNAL · ${data.chapter}/7 CLUES</small><h2>Island map</h2>
 <div class="case"><div class="island">${chapters.map((c,i)=>`<button title="${c.name}" aria-label="${c.name}" style="left:${points[i][0]}%;top:${points[i][1]}%" data-id="${i}" ${i>data.chapter?'disabled':''}>${i+1}</button>`).join('')}</div>
 <div class="board">${chapters.map((c,i)=>`<button data-id="${i}" ${i>data.chapter?'disabled':''}>${pad(i+1)} · ${i<data.chapter?c.clue:i===data.chapter?c.name:'Locked'}</button>`).join('')}</div></div>
 <section class="panel letters"><small>INBOX / EARTH</small>
 ${data.mail.map(i=>`<p>${pad(i+1)} &nbsp; ${earthMessages[i]}</p>`).join('')||'<p>Send ten correct characters in a typing test to receive a message from Earth.</p>'}
 <div class="actions">${link('test','Send a transmission')}${link('story',data.chapter===7?'See ending':'Continue story','btn hot')}</div></section>`
 memory($('.island'),4,true)
 main.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(b=>b.onclick=()=>story(Number(b.dataset.id)))
}
export function story(index=data.chapter){
 clear()
 if(index>=7){
   main.innerHTML=`<section class="reunion"><div class="island"></div><div>
   <small>07 / 07 · SIGNAL RESTORED</small><h2>Welcome home</h2>
   <p>The capsule lands beside the lighthouse. At the Night Owl, the cook puts a saucer on the counter. Dot is already there.</p>
   <p>Two knocks on the window. You make her wait three seconds, then tap twice.</p>
   <h3>Mira</h3><p>“You kept the light on.”</p>
   <div class="actions">${link('map','Replay a chapter','btn hot')}${link('course','Station repairs')}</div></div></section>`
   memory($('.island'),7)
   speak('Mira','You kept the light on.')
   return
 }
 const chapter=chapters[index]
 const restored=data.lesson>index
 let line=index===data.chapter?Math.min(data.storyLine,chapter.lines.length-1):0
 let timer=0,awaiting=false
 main.innerHTML=`<div class="sceneTitle"><div><small>CHAPTER ${pad(index+1)} / 07</small><h2>${chapter.name}</h2></div>
 <button id="map" class="btn">Island map ↗</button></div>
 <div class="monitor"></div>
 <section class="dialogue"><div class="portrait"></div><div class="row"><small id="who"></small>
 <span class="soundbars" aria-hidden="true">${Array.from({length:11},(_,i)=>`<i style="--bar:${i}"></i>`).join('')}</span>
 <small id="position"></small></div>
 <p id="words"></p><div class="actions">
 <button id="advance" class="btn hot"></button><button id="repeat">Replay voice</button>
 <button id="log">Transcript</button><span class="online">${restored?SYSTEMS[index].name+' online · +5% assist':chapter.place}</span></div></section>
 <dialog class="paper"><form method="dialog"><button class="btn">Close ×</button></form><small>RADIO LOG / ${pad(index+1)}</small><article></article></dialog>`
 const display=portrait($('.portrait'))
 const log=$<HTMLDialogElement>('dialog')
 $('#map').onclick=()=>{if(location.hash==='#map')world();else location.hash='map'}
 function logbook(){
   const heard=chapter.lines.slice(0,line+1)
   $('article').innerHTML=heard.map(s=>`<p><b>${s.split('|')[0]}</b> ${s.split('|')[1]}</p>`).join('')+
   '<small>RECOVERED CLUES</small>'+chapters.slice(0,index).map(c=>`<p>${c.clue}</p>`).join('')
   log.showModal()
 }
 $('#log').onclick=logbook
 function advanceKey(e:KeyboardEvent){
   if(e.repeat||log.open||awaiting||e.altKey||e.ctrlKey||e.metaKey)return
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
 memory($('.monitor'),index)
 sceneChapter(index)
 function show(){
   if(index===data.chapter){data.storyLine=line;save()}
   const [who,text]=chapter.lines[line].split('|')
   $('.dialogue').dataset.speaker=who
   $('#position').textContent=pad(line+1)+' / '+pad(chapter.lines.length)
   display(who)
   $('#who').textContent=who
   const words=$('#words')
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
   $('#repeat').onclick=()=>speak(who,text)
   $('#advance').textContent=line+1<chapter.lines.length?'Next →':chapter.puzzle?'Solve clue →':'Transmit →'
   $('#advance').onclick=()=>{
     if(line+1<chapter.lines.length){line++;show()}
     else if(chapter.puzzle)puzzle()
     else transmit()
   }
 }
 function puzzle(){
   silence()
   awaiting=true
   clearInterval(timer)
   const [question,answers,right,hint]=chapter.puzzle!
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
   game(chapter.game,{title:'Chapter '+(index+1)+' · '+chapter.name,text:chapter.text,reward:chapter.clue,assisted:restored,complete:()=>{
     if(index===data.chapter){
       data.chapter++
       data.storyLine=0
       save()
     }
     story(index+1)
   }})
 }
 show()
}
