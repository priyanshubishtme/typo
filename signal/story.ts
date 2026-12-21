import {sceneChapter,talking,station} from './station'
import {receiver} from './receiver'
import {play} from './session'
import {game} from './games'
import {main,$,data,link,pad,save,clear,cleanups,esc} from './state'
import {speak,fx,silence} from './sound'
import {CHAPTERS,CLUE_COUNT} from './chapters'
import './story.css'

const SPEAKERS:Record<string,{color:string,glyph:string}> = {
 Kabir:{color:'#ff9761',glyph:'K'},Mira:{color:'#72f8ca',glyph:'M'},Vela:{color:'#b6abff',glyph:'V'},
 Cook:{color:'#ffe388',glyph:'C'},Dot:{color:'#f5c99b',glyph:'D'}
}

function still(frame:number){
 return frame===-1?'background:#071b21':`background-position:${frame%2*100}% ${[0,48,100][Math.floor(frame/2)]}%`
}
function rail(active:number,extra=''){
 return `<nav class="rail" aria-label="Chapters">${CHAPTERS.map((c,i)=>`<button data-ch="${i}" class="${i===active?'on':i<data.chapter?'done':''}" ${i>data.chapter?'disabled':''} title="${esc(c.name)}${i>data.chapter?' · locked':''}">${i<data.chapter?'✓':pad(i+1)}</button>`).join('')}${extra}</nav>`
}
function wireRail(){
 main.querySelectorAll<HTMLButtonElement>('.rail [data-ch]').forEach(b=>b.onclick=()=>{fx('tap');story(Number(b.dataset.ch))})
}
function sceneScreen(frame:number){
 const el=$('.monitor')
 if(!el)return
 if(frame<0){
   const {canvas,render}=receiver()
   el.append(canvas)
   if(data.motion){
     const timer=setInterval(()=>{if(canvas.isConnected)render(performance.now()/1000)},80)
     cleanups.add(()=>clearInterval(timer))
   }
 }
}

export function world(){
 clear()
 silence()
 main.innerHTML=`<small>THE LAST SIGNAL · ${Math.min(7,data.chapter)} / 7 CLUES</small><h2>The island map</h2>
 <p>Every chapter leaves one clue. Find all seven and read where Mira is.</p>
 <div class="case">
  <div><div class="island" style="${still(3)}">${CHAPTERS.map((c,i)=>`<button title="${esc(c.name)}${i>data.chapter?' · locked':''}" class="${i<data.chapter?'done':i===data.chapter?'next':''}" style="left:${[8,23,33,46,57,71,89][i]}%;top:${[65,49,70,37,52,35,25][i]}%" data-id="${i}" ${i>data.chapter?'disabled':''}>${i<data.chapter?'✓':i+1}</button>`).join('')}
   <span class="pin pin-office" style="left:12%;top:74%">office</span><span class="pin" style="left:38%;top:44%">bus stop</span><span class="pin" style="left:62%;top:44%">diner</span><span class="pin" style="left:84%;top:20%">coast</span>
  </div>
  <div class="board">${CHAPTERS.map((c,i)=>`<button data-id="${i}" class="${i<data.chapter?'done':''}" ${i>data.chapter?'disabled':''}><b>${pad(i+1)}</b> ${i<data.chapter?esc(c.clue.label)+' · '+esc(c.clue.value):i===data.chapter?'Chapter '+(i+1)+' · '+esc(c.name):'Locked'}</button>`).join('')}</div></div>
 <section class="panel clues"><small>CASE FILE</small><h3>What we know about the signal</h3>
  <ol>${CHAPTERS.map((c,i)=>`<li class="${i<data.chapter?'found':''}"><span>${i<data.chapter?esc(c.clue.value):i===data.chapter?'still listening…':'?'}</span><em>${esc(c.clue.label)}</em></li>`).join('')}</ol>
  ${data.chapter>=7?`<p class="answer">The route: <b>East coast · 06:00 · Channel 2</b>. ${link('story','Read the ending','btn hot')}</p>`:`<p>${link('story',data.chapter?`Continue chapter ${pad(data.chapter+1)}`:'Start chapter 01','btn hot')} ${link('course','Practice keys','btn')}</p>`}
 </section>`
 main.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(b=>b.onclick=()=>{fx('tap');story(Number(b.dataset.id))})
}

function ending(){
 clear()
 silence()
 sceneChapter(5)
 cleanups.add(()=>sceneChapter(-1))
 speak('Mira','Kabir. Thank you. I made it home.')
 main.innerHTML=`<small>07 / 07 · SIGNAL RESTORED</small><h2>Welcome home</h2>
 <div class="monitor" style="${still(5)}"></div>
 <section class="dialogue" data-speaker="Mira"><small id="who">Mira</small><p>Kabir. Thank you. I made it home.</p></section>
 <section class="panel clues ending"><h3>The case file, solved</h3>
  <p class="route">East coast <b>·</b> 06:00 <b>·</b> Channel 2</p>
  <p>The capsule lands beside the lighthouse. At the diner, the cook sets out two coffees and a saucer of milk for Dot. Vela stays on the desk, rings turning slowly, waiting for the next voice.</p>
  <ol>${CHAPTERS.map(c=>`<li class="found"><span>${esc(c.clue.value)}</span><em>${esc(c.clue.label)}</em></li>`).join('')}</ol>
  <div class="actions">${link('story','Play it again','btn hot')} ${link('test','Try the speed test','btn')} ${link('map','Island map','btn')}</div>
 </section>`
 const first=main.querySelector<HTMLAnchorElement>('.actions a')
 if(first)first.onclick=e=>{e.preventDefault();story(0)}
 return
}

export function story(index=data.chapter){
 clear()
 silence()
 if(index>=CLUE_COUNT){ending();return}
 if(index>data.chapter){
   main.innerHTML=`<div class="row"><small>CHAPTER ${pad(index+1)} / 07</small><button id="map">Island map ↗</button></div>
   <h2>Locked</h2><section class="panel"><h3>${esc(CHAPTERS[index].name)}</h3>
   <p>Finish chapter ${pad(data.chapter+1)} first. Each chapter unlocks the next, and every chapter leaves one clue.</p>
   <div class="actions">${link('story','Go to chapter '+pad(data.chapter+1),'btn hot')} ${link('map','See the case file','btn')}</div></section>`
   $('#map').onclick=()=>{if(location.hash==='#map')world();else location.hash='map'}
   return
 }
 const c=CHAPTERS[index]
 let line=0,timer=0
 sceneChapter(c.scene)
 cleanups.add(()=>{clearInterval(timer);silence();talking('',false);sceneChapter(-1)})
 main.innerHTML=`<div class="row"><small>CHAPTER ${pad(index+1)} / 07 · ${esc(c.place.toUpperCase())}</small><button id="map">Island map ↗</button></div>
 <h2>${esc(c.name)}</h2>
 ${rail(index)}<p class="plot">${esc(c.plot)}</p>
 <div class="monitor" style="${still(c.scene)}"></div>
 <section class="dialogue"><small id="who"></small><p id="words"></p><div class="actions">
 <button id="advance" class="btn hot"></button><button id="repeat">Replay voice</button><span class="keys">${esc(c.keys)}</span></div></section>`
 $('#map').onclick=()=>{if(location.hash==='#map')world();else location.hash='map'}
 wireRail()
 sceneScreen(c.scene)
 function show(){
   const [who,text]=c.lines[line]
   const badge=SPEAKERS[who]??SPEAKERS.Kabir
   const box=$('.dialogue')
   box.dataset.speaker=who
   box.style.setProperty('--who',badge.color)
   $('#who').innerHTML=`<i style="background:${badge.color};color:#1b1328">${badge.glyph}</i>${esc(who)}`
   const words=$('#words')
   words.textContent=''
   clearInterval(timer)
   let count=0
   if(data.motion)timer=window.setInterval(()=>{
     words.textContent=text.slice(0,++count)
     if(count>=text.length)clearInterval(timer)
   },22)
   else words.textContent=text
   talking(who,true)
   speak(who,text)
   $('#repeat').onclick=()=>{talking(who,true);speak(who,text)}
   $('#advance').textContent=line+1<c.lines.length?'Next →':index===6?'Open the channel · final test →':'Open the channel →'
   $('#advance').onclick=()=>{
     if(++line<c.lines.length)show()
     else{clearInterval(timer);talking('',false);startPractice()}
   }
 }
 function startPractice(){
   fx('tap')
   const last=index===6
   play({name:last?'Final speed test · The last message':`Chapter ${pad(index+1)} · ${c.name} · Signal practice`,text:c.practice.text,strict:true,guide:!last,seconds:c.practice.seconds,back:'story',
    stage:last?'Every key · Type the whole message before 2:00 runs out':`${c.practice.label} · Type the signal`,
    pass:r=>r.correct===c.practice.text.length,
    after:(r,ok)=>ok?(last?`${r.wpm.toFixed(1)} WPM at ${r.accuracy.toFixed(0)}% accuracy. The message is whole.`:'Clean signal. Now open the mission.'):c.mission.fail,
    button:last?'Solve the case':'Open the mission',
    next:last?puzzle:startMission})
 }
 function startMission(){
   game(c.game,{title:`Chapter ${pad(index+1)} · ${c.name} · ${c.mission.title}`,text:c.mission.text,reward:c.mission.reward,fail:c.mission.fail,complete:()=>finish()})
 }
 function puzzle(){
   clear()
   silence()
   sceneChapter(c.scene)
   cleanups.add(()=>{silence();talking('',false);sceneChapter(-1)})
   const options=['West hill · 06:00 · Channel 1','East coast · 06:00 · Channel 2','East coast · 00:00 · Channel 3']
   main.innerHTML=`<div class="row"><small>CHAPTER 07 / 07 · THE COAST ROAD</small><button id="map">Island map ↗</button></div>
   <h2>Solve the case</h2>
   ${rail(index)}<p class="plot">The final line is ready. Which tower, time and channel belong together?</p>
   <div class="monitor" style="${still(c.scene)}"></div>
   <section class="dialogue" data-speaker="Vela" style="--who:#b6abff"><small id="who"><i style="background:#b6abff;color:#1b1328">V</i>Vela</small>
   <p id="answer">Choose the route that fits every clue. The mug shows a lighthouse. The watch stopped at sunrise. Channel two carries a heartbeat.</p>
   <div class="actions">${options.map((x,i)=>`<button class="btn route-opt" data-i="${i}">${x}</button>`).join('')}</div></section>
   <p class="hintline">Not sure? Check the case file on the island map.</p>`
   $('#map').onclick=()=>{if(location.hash==='#map')world();else location.hash='map'}
   wireRail()
   sceneScreen(c.scene)
   talking('Vela',true)
   main.querySelectorAll<HTMLButtonElement>('.route-opt').forEach(b=>b.onclick=()=>{
     if(b.dataset.i==='1'){fx('win');talking('Kabir',true);startMission()}
     else{fx('retry');$('#answer').textContent='Not that one. Look toward the sunrise, and listen for the second heartbeat.'}
   })
 }
 function finish(){
   data.chapter=Math.max(index+1,data.chapter)
   save()
   clear()
   fx('win')
   sceneChapter(c.scene)
   cleanups.add(()=>{silence();talking('',false);sceneChapter(-1)})
   station?.celebrate()
   speak('Vela',c.mission.rewardVoice)
   const last=index===6
   main.innerHTML=`<div class="row"><small>CHAPTER ${pad(index+1)} / 07 · CLUE FOUND</small><button id="map">Island map ↗</button></div>
   <h2>${esc(c.mission.rewardVoice)}</h2>
   ${rail(index)}<div class="monitor" style="${still(c.scene)}"></div>
   <section class="reward">
    <small>${esc(c.clue.label.toUpperCase())}</small><p class="clue">${esc(c.clue.value)}</p>
    <p>${esc(c.mission.reward)}</p>
    <div class="actions"><button class="btn hot" id="next">${last?'See the ending →':'Next chapter →'}</button>${link('map','Case file','btn')}</div>
   </section>`
   $('#map').onclick=()=>{if(location.hash==='#map')world();else location.hash='map'}
   wireRail()
   sceneScreen(c.scene)
   $('#next').onclick=()=>{fx('tap');story(index+1)}
 }
 show()
}

