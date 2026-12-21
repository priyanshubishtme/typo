import {relay} from './relay'
import {reviewText} from './drills'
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
 'From orbit, the city looked like a handful of stars.',
 'In winter the ocean freezes against the harbour wall.',
 'Our little ferry is the only boat that still comes here.',
 'At the bus stop, someone had drawn a star on the glass.',
 'He kept a spare key in the pocket of his coat.',
 'On clear nights we can see the station from our roof.',
 'The engine hummed and a tiny blue light came on.',
 'I put the headphones down and listened to the rain.'
]
const code=['const signal = 42;', 'if (ready) send(message);','for (let i = 0; i < 5; i++) { pulse(i); }',
 'function sum(a, b) { return a + b; }','const keys = ["A", "B"];','let power = Math.max(0, level - 1);']
// Shuffle a deck before repeating a sentence. Keep the current sample when changing duration.
function deck(pool:string[],count:number){
 const output:string[]=[]
 while(output.length<count){
   const stack=[...pool]
   while(stack.length){
     const i=Math.floor(Math.random()*stack.length)
     if(stack.length>1&&stack[i]===output.at(-1))continue
     output.push(...stack.splice(i,1))
   }
 }
 return output.join(' ')
}
export function tests(){
 const modes=['Words','Sentences','Paragraphs','Code','Custom']
 let mode=0,seconds=60
 main.innerHTML=`<small>KESTREL 09 &nbsp; / &nbsp; EARTH UPLINK</small><h2>Typing test</h2>
 <div class="uplink"><section class="panel lab">
 <small>01 / MESSAGE</small><div class="row">${modes.map(m=>`<button class="btn mode">${m}</button>`).join('')}</div>
 <small>02 / DURATION</small><div class="row">${['15 sec','60 sec','3 min','5 min'].map(m=>`<button class="btn duration">${m}</button>`).join('')}</div>
 <textarea hidden maxlength="12000" aria-label="Custom text" placeholder="Type or paste a passage"></textarea>
 <div class="copy"><small>PREVIEW <button id="shuffle">↻ Shuffle</button></small><p id="sample"></p></div>
 <div class="row"><button class="btn hot" id="begin">Start test →</button><small id="best"></small></div>
 </section><aside class="panel receiver"><small><i></i> EARTH · RX 09</small><div id="orbit"></div>
 <h3>Ready to transmit</h3><p>The clock starts on your first key. Only complete, correct words count toward WPM.</p><p>Backspace fixes a word. Each miss still counts toward accuracy.</p>
 ${link('progress','View flight log ↗')}</aside></div>`
 relay($('#orbit'))
 const area=$<HTMLTextAreaElement>('textarea')
 let text='',name=''
 function update(deal=true){
   area.hidden=mode!==4
   const pool=[words,sentences,[0,3,6,9].map(i=>sentences.slice(i,i+(i===9?5:3)).join(' ')),code][mode]
   $('#shuffle').hidden=mode===4
   if(deal)text=mode===4?area.value.replace(/\s+/g,' ').trim():deck(pool,mode===0?3000:320)
   name=`Test · ${modes[mode]} · ${seconds}s`
   $('#sample').textContent=mode===4?(/[^ -~]/.test(text)?'Please replace non-US keyboard characters.':text.length+' characters · Whitespace is combined. Stops at the end of the text or the time limit.'):text.slice(0,100)+'…'
   $('#best').textContent='BEST · '+(data.best[name]?.toFixed(1)??'—')+' WPM'
   $<HTMLButtonElement>('#begin').disabled=!text||/[^ -~]/.test(text)
   main.querySelectorAll('.mode').forEach((b,i)=>b.setAttribute('aria-pressed',String(b.classList.toggle('hot',mode===i))))
   main.querySelectorAll('.duration').forEach((b,i)=>b.setAttribute('aria-pressed',String(b.classList.toggle('hot',seconds===[15,60,180,300][i]))))
 }
 main.querySelectorAll<HTMLButtonElement>('.mode').forEach((b,i)=>b.onclick=()=>{mode=i;update()})
 main.querySelectorAll<HTMLButtonElement>('.duration').forEach((b,i)=>b.onclick=()=>{seconds=[15,60,180,300][i];update(false)})
 $('#shuffle').onclick=()=>update()
 area.oninput=()=>update()
 $('#begin').onclick=()=>play({name,text,seconds,stage:'Earth link · Begin typing to transmit. Backspace repairs the last character.'})
 update()
}
export function progress(){
 const {weak,pairs,speed}=analyze(data.stats)
 const fast=speed.find(f=>f.count>=3)
 const tests=data.history.filter(h=>h.name.startsWith('Test'))
 const best=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 main.innerHTML=`<small>OPERATOR RECORD / LOCAL SAVE</small><h2>Flight log</h2>
 <div class="panel">
 <div class="numbers scoreboard"><div><b>${best.toFixed(1)}</b>Best test WPM</div><div><b>${tests[0]?.accuracy.toFixed(1)??'—'}%</b>Last test</div>
 <div><b>${data.lesson}/7</b>Lessons</div><div><b>${data.chapter}/7</b>Chapters</div></div>
 ${tests.length>1?`<small>TEST HISTORY · NET WPM · LAST ${Math.min(20,tests.length)}</small>
 <div class="trend">${tests.slice(0,20).reverse().map(t=>`<div title="${esc(t.name)} · ${t.wpm.toFixed(1)} WPM" style="height:${Math.max(2,t.wpm*100/Math.max(best,1))}%"></div>`).join('')}</div>`:''}
 <div class="fingerReport"><div><h3>Fastest finger · ${fast?.name??'Keep typing'}</h3>
 <p>Estimated from US QWERTY assignments. We rank fingers after three clean transitions and ignore pauses over two seconds.</p><p>${fast?'Average time into this finger · '+fast.time+' ms':'Complete a few words to begin.'}</p></div><div>
 ${speed.map(f=>`<div class="meter" title="${f.count} transitions">${f.name}<span style="background:${colors[fingers.indexOf(f.name)]};width:${Math.min(100,100*(speed[0].time||1)/(f.time||1))}%"></span>${f.time} ms</div>`).join('')}
 </div></div></div>
 <div class="panel matrix"><small>KEY MATRIX</small><h3>What follows a key?</h3>
 <p>Select a key to see its transitions. Orange marks keys with errors.</p>
 ${rows.map(row=>`<div>${[...row].map(k=>`<button class="${weak.includes(k)?'miss':''}">${k===' '?'Space':k}</button>`).join('')}</div>`).join('')}
 <p id="pairs" aria-live="polite"></p><section id="nextPairs"></section>
 <p>Slow pairs · ${esc(pairs.slice(0,5).map(p=>p.key.replaceAll(' ','␣')+' '+p.time+'ms').join(' / '))||'None yet'}</p>
 ${weak.some(k=>k!==' ')?'<button class="btn hot" id="weak">Practise missed keys →</button>':link('course','Continue training →')}</div>
 <h3>History · last 100 sessions</h3>
 ${data.history.map((h,i)=>`<details><summary>${new Date(h.date).toLocaleDateString()} · ${esc(h.name)} · ${h.wpm.toFixed(1)} WPM · ${h.accuracy.toFixed(1)}%</summary><div id="record${i}"></div></details>`).join('')||link('test','Take your first test','btn hot')}`
 if($('#weak'))$('#weak').onclick=()=>play({name:'Flight log · Review',guide:true,strict:true,text:reviewText(weak.filter(k=>k!==' ').slice(0,5))})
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
 main.querySelectorAll<HTMLButtonElement>('.matrix>div>button').forEach((b,i)=>{
   const k=rows.join('')[i]
   b.title=fingers[finger(k)]
   b.onclick=()=>{
     main.querySelector('.selected')?.classList.remove('selected')
     b.classList.add('selected')
     const s=data.stats[k]
     $('#pairs').textContent=`${b.textContent} · ${b.title} · ${s?.errors||0} misses in ${s?.hits||0} attempts.`
     const list=pairs.filter(p=>p.key[0]===k)
     const host=$('#nextPairs')
     host.innerHTML=list.map(p=>`<button class="transition">${esc(p.key.replaceAll(' ','␣'))} <b>${p.time}ms</b> ×${p.n} ↗</button>`).join('')||'No clean pairs yet'
     host.querySelectorAll('button').forEach((button,j)=>{
       const pair=list[j].key
       button.title='Practice '+pair.replaceAll(' ','Space')
       button.onclick=()=>play({name:'Pair drill · '+pair,guide:true,strict:true,
         text:Array(8).fill(pair.includes(' ')?'f'+pair+'j':pair).join(' '),
         stage:'Release the first key as the next finger moves.'})
     })
   }
   if(k==='a')b.click()
 })
}
