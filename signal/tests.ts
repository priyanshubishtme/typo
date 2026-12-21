import {analyze,rows,fingers,finger} from './engine'
import {play,summary} from './session'
import {$,main,link,esc,data,colors,save} from './state'
import {LEVELS,MODES,DURATIONS,durationLabel,buildTest,testName,levelProblem,type Level,type Mode,type TestMode} from './pools'

export function tests(){
 const saved=data.test
 let mode:Mode=saved.mode as Mode, level:Level=saved.level as Level, seconds:number=saved.seconds
 let text='', name='', custom=''
 main.innerHTML=`<small>TRANSMISSION / EARTH</small><h2>Typing test</h2>
 <p>Send a flight log to Earth. Choose the words, the level and the time. The clock starts on your first key.</p>
 <section class="panel lab">
  <div class="labrow"><small>MODE</small><div class="row modes">${MODES.map(m=>`<button class="btn" data-m="${m.id}">${m.name}</button>`).join('')}</div></div>
  <div class="labrow"><small>LEVEL</small><div class="row levels">${LEVELS.map(l=>`<button class="btn" data-lv="${l.id}" title="${esc(l.note)}">${l.name}</button>`).join('')}</div></div>
  <div class="labrow"><small>TIME</small><div class="row times">${DURATIONS.map(s=>`<button class="btn" data-s="${s}">${durationLabel(s)}</button>`).join('')}</div></div>
  <p id="note"></p>
  <textarea hidden maxlength="12000" aria-label="Custom text" placeholder="Paste your own text here. Standard keyboard characters only."></textarea>
  <p id="sample"></p>
  <div class="row"><button class="btn hot" id="begin">Start test →</button><small id="best"></small></div>
 </section>
 <details class="panel guide"><summary>How the numbers work</summary><dl class="metric-help">
  <dt>WPM</dt><dd>Correct characters divided by five, then divided by minutes. Only fully correct words count.</dd>
  <dt>Raw WPM</dt><dd>Every key you press, right or wrong, divided by five and minutes.</dd>
  <dt>Accuracy</dt><dd>Correct key presses divided by all key presses. Backspace does not erase a miss.</dd>
  <dt>Consistency</dt><dd>How steady your speed is from second to second. 100% is a perfect metronome.</dd>
  <dt>Errors</dt><dd>Wrong keys. Weak keys and slow letter pairs are listed after each run.</dd>
  <dt>Levels</dt><dd>Soft is lowercase with full stops. Easy adds capitals and common marks. Hard adds numbers, symbols and quotes.</dd>
 </dl></details>
 <details class="panel guide"><summary>Your bests · <span id="bestmode"></span></summary><div id="bests"></div></details>
 ${link('progress','View test history →')}`
 const area=$<HTMLTextAreaElement>('textarea')
 function bestName(){ return mode==='Custom'?`Test · Custom · ${seconds}s`:testName(mode as TestMode,level,seconds) }
 function update(){
   area.hidden=mode!=='Custom'
   $('.levels').parentElement!.hidden=mode==='Custom'
   if(mode==='Custom'){ text=custom.replace(/\s+/g,' ').trim() }
   else{ text=buildTest(mode as TestMode,level,seconds) }
   name=bestName()
   const note=$('#note')
   if(mode==='Custom'){
     const problem=custom&&text?levelProblem(text,'Hard'):''
     note.textContent=problem||(text?'Custom text. The test ends at the time limit or the last character.':'Paste or type your own text above.')
   }else{
     note.textContent=MODES.find(m=>m.id===mode)!.note+' '+LEVELS.find(l=>l.id===level)!.note
   }
   $('#sample').textContent=text?text.slice(0,110)+(text.length>110?'…':''):'…'
   $('#best').textContent='BEST · '+(data.best[name]?.toFixed(1)??'—')+' WPM'
   const ready=mode==='Custom'?text.length>=10&&!levelProblem(text,'Hard'):text.length>0
   $<HTMLButtonElement>('#begin').disabled=!ready
   main.querySelectorAll<HTMLButtonElement>('.modes .btn').forEach(b=>b.classList.toggle('hot',b.dataset.m===mode))
   main.querySelectorAll<HTMLButtonElement>('.levels .btn').forEach(b=>b.classList.toggle('hot',b.dataset.lv===level))
   main.querySelectorAll<HTMLButtonElement>('.times .btn').forEach(b=>b.classList.toggle('hot',Number(b.dataset.s)===seconds))
   $('#bestmode').textContent=mode
   const table=$('#bests')
   if(mode==='Custom'){ table.innerHTML='<p>Custom text keeps one best for each time.</p>' }
   else{
     table.innerHTML=`<table class="bests"><thead><tr><th></th>${DURATIONS.map(s=>`<th>${durationLabel(s)}</th>`).join('')}</tr></thead><tbody>
     ${LEVELS.map(l=>`<tr><th>${l.name}</th>${DURATIONS.map(s=>{
       const v=data.best[testName(mode as TestMode,l.id,s)]
       return `<td><button data-lv="${l.id}" data-s="${s}" title="Best ${l.name} ${durationLabel(s)}: ${v?v.toFixed(1)+' WPM':'not tried yet'}" class="${l.id===level&&s===seconds?'on':''}">${v?v.toFixed(1):'—'}</button></td>`
     }).join('')}</tr>`).join('')}</tbody></table>
     <p>Best WPM for each level and time. Select a cell to use that setting.</p>`
     table.querySelectorAll<HTMLButtonElement>('button').forEach(b=>b.onclick=()=>{level=b.dataset.lv as Level;seconds=Number(b.dataset.s);update()})
   }
 }
 function start(){
   data.test={mode,level,seconds}
   save()
   play({name,text,seconds,stage:'Earth link · Begin typing to transmit. Backspace repairs the last character.',
    after:r=>{
      const grade=r.accuracy>=98&&r.wpm>=50?'Sharp and steady. The link is crystal clear.'
       :r.accuracy>=95?'Clean transmission. Keep this rhythm.'
       :r.accuracy>=90?'Good pace. A little more care will raise your accuracy.'
       :'Slow down a touch next time. Accuracy lifts WPM.'
      return grade
    },
    again:mode==='Custom'?undefined:{label:'New text',go:()=>{text=buildTest(mode as TestMode,level,seconds);start()}}})
 }
 main.querySelectorAll<HTMLButtonElement>('.modes .btn').forEach(b=>b.onclick=()=>{mode=b.dataset.m as Mode;update()})
 main.querySelectorAll<HTMLButtonElement>('.levels .btn').forEach(b=>b.onclick=()=>{level=b.dataset.lv as Level;update()})
 main.querySelectorAll<HTMLButtonElement>('.times .btn').forEach(b=>b.onclick=()=>{seconds=Number(b.dataset.s);update()})
 area.oninput=()=>{custom=area.value;update()}
 $('#begin').onclick=start
 update()
}

export function progress(){
 const {weak,pairs,speed}=analyze(data.stats)
 const fast=speed.find(f=>f.count>=3)
 const tests=data.history.filter(h=>h.name.startsWith('Test'))
 const best=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 main.innerHTML=`<small>OPERATOR RECORD / LOCAL SAVE</small><h2>Progress</h2>
 <div class="panel">
 <div class="numbers"><div><b>${best.toFixed(1)}</b>Best test WPM</div><div><b>${tests[0]?.accuracy.toFixed(1)??'—'}%</b>Last test</div>
 <div><b>${data.lesson}/7</b>Lessons</div><div><b>${data.chapter}/7</b>Chapters</div></div>
 ${tests.length>1?`<small>TEST HISTORY · NET WPM · LAST ${Math.min(20,tests.length)}</small>
 <div class="trend">${tests.slice(0,20).reverse().map(t=>`<div title="${esc(t.name)} · ${t.wpm.toFixed(1)} WPM" style="height:${Math.max(2,t.wpm*100/Math.max(best,1))}%"></div>`).join('')}</div>`:''}
 <h3>Fastest finger · ${fast?.name??'Keep typing'}</h3>
 <p>Estimated from US QWERTY assignments. We rank fingers after three clean transitions and ignore pauses over two seconds.</p>
 ${speed.map(f=>`<div class="meter">${f.name}<span style="background:${colors[fingers.indexOf(f.name)]};width:${Math.min(100,100*(speed[0].time||1)/(f.time||1))}%"></span>${f.time} ms</div>`).join('')}
 </div>
 <div class="panel matrix"><small>KEY MATRIX</small><h3>What follows a key?</h3>
 <p>Select a key to see its transitions. Orange marks keys with errors.</p>
 ${rows.map(row=>`<div>${[...row].map(k=>`<button class="${weak.includes(k)?'miss':''}">${k===' '?'Space':k}</button>`).join('')}</div>`).join('')}
 <p id="pairs"></p>
 <p>Slow pairs · ${esc(pairs.slice(0,5).map(p=>p.key.replaceAll(' ','␣')+' '+p.time+'ms').join(' / '))||'None yet'}</p>
 ${link('course','Practice weak keys →')}</div>
 <h3>History · last 100 sessions</h3>
 ${data.history.map((h,i)=>`<details><summary>${new Date(h.date).toLocaleDateString()} · ${esc(h.name)} · ${h.wpm.toFixed(1)} WPM · ${h.accuracy.toFixed(1)}%</summary><div id="record${i}"></div></details>`).join('')||link('test','Take your first test','btn hot')}`
 const filter=document.createElement('select')
 filter.ariaLabel='Filter results'
 for(const label of ['All sessions','Tests','Training','Arcade','Story'])filter.add(new Option(label))
 main.querySelector('details')?.before(filter)
 filter.onchange=()=>main.querySelectorAll('details').forEach((d,i)=>{
   const n=data.history[i].name
   const group=n.startsWith('Test')?1:n.startsWith('Chapter')?4:n.includes('Lv ')?3:2
   d.hidden=!!filter.selectedIndex&&filter.selectedIndex!==group
 })
 main.querySelectorAll('details').forEach((d,i)=>d.ontoggle=()=>{$('#record'+i).innerHTML=d.open?summary(data.history[i]):''})
 main.querySelectorAll<HTMLButtonElement>('.matrix button').forEach((b,i)=>{
   const k=rows.join('')[i]
   b.title=fingers[finger(k)]
   b.onclick=()=>{
     main.querySelector('.selected')?.classList.remove('selected')
     b.classList.add('selected')
     const s=data.stats[k]
     $('#pairs').textContent=`${b.textContent} · ${b.title} · ${s?.errors||0} misses in ${s?.hits||0} attempts. Next → `+
      (pairs.filter(p=>p.key[0]===k).map(p=>`${p.key[1]===' '?'Space':p.key[1]} ${p.time}ms (×${p.n})`).join(' / ')||'No clean pairs yet')
   }
   if(k==='a')b.click()
 })
}
