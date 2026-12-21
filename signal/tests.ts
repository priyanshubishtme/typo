import {analyze,rows,fingers,finger} from './engine'
import {play,summary} from './session'
import {$,main,link,esc,data,colors} from './state'
const words='light deep blue moon star sky wave coast desk map home type signal quiet lake after spring rain train ocean bird radio cloud glass paper green red car yellow little call under sea keep walk look night summer fast still story near the last open read far dream water word from here land down wind turn new coast west hand sound door carry chair day only one way line hill first sun warm when go'.split(' ')
const sentences=[
 'The first radio on the island belonged to a cook.',
 'Every morning at six, a cat appeared on the counter.',
 'When the light turned green, we sent a single word.',
 'Take the last train to the edge of town.',
 'Is anyone still listening on the other side?',
 'I found a red notebook in the rain.',
 'From orbit, the city looked like a handful of stars.'
]
const code=['const signal = 42;', 'if (ready) send(message);','for (let i = 0; i < 5; i++) { pulse(i); }',
 'function sum(a, b) { return a + b; }','const keys = ["A", "B"];','let power = Math.max(0, level - 1);']
const pick=(pool:string[])=>pool[Math.floor(Math.random()*pool.length)]
export function tests(){
 const modes=['Words','Sentences','Paragraphs','Code','Custom']
 let mode=0,seconds=60
 main.innerHTML=`<small>TRANSMISSION / EARTH</small><h2>Typing test</h2><p>Send a flight log to Earth. Complete each word to keep the link clear.</p>
 <section class="panel lab"><div class="row">${modes.map(m=>`<button class="btn mode">${m}</button>`).join('')}</div>
 <p>Duration</p><div class="row">${['15 sec','60 sec','3 min','5 min'].map(m=>`<button class="btn duration">${m}</button>`).join('')}</div>
 <textarea hidden maxlength="12000" aria-label="Custom text" placeholder="Paste your own text here"></textarea>
 <p id="sample"></p><div class="row"><button class="btn hot" id="begin">Start test →</button><small id="best"></small></div>
 </section><p>Time starts on your first key. Use Backspace to correct a word. Every missed key counts toward accuracy.</p>
 ${link('progress','View test history →')}`
 const area=$<HTMLTextAreaElement>('textarea')
 let text='',name=''
 function update(){
   area.hidden=mode!==4
   const pool=[words,sentences,[sentences.slice(0,3).join(' '),sentences.slice(3).join(' ')],code][mode]
   text=mode===4?area.value.replace(/\s+/g,' ').trim():Array.from({length:mode===0?2400:260},()=>pick(pool)).join(' ')
   name=`Test · ${modes[mode]} · ${seconds}s`
   $('#sample').textContent=mode===4?'Use standard keyboard characters. The test ends at the time limit or the last character.':text.slice(0,100)+'…'
   $('#best').textContent='BEST · '+(data.best[name]?.toFixed(1)??'—')+' WPM'
   $<HTMLButtonElement>('#begin').disabled=!text||/[^ -~]/.test(text)
   main.querySelectorAll('.mode').forEach((b,i)=>b.classList.toggle('hot',mode===i))
   main.querySelectorAll('.duration').forEach((b,i)=>b.classList.toggle('hot',seconds===[15,60,180,300][i]))
 }
 main.querySelectorAll<HTMLButtonElement>('.mode').forEach((b,i)=>b.onclick=()=>{mode=i;update()})
 main.querySelectorAll<HTMLButtonElement>('.duration').forEach((b,i)=>b.onclick=()=>{seconds=[15,60,180,300][i];update()})
 area.oninput=update
 $('#begin').onclick=()=>play({name,text,seconds,stage:'Earth link · Begin typing to transmit. Backspace repairs the last character.'})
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
 for(const label of ['All sessions','Earth transmissions','Training','Emergencies','Story'])filter.add(new Option(label))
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
