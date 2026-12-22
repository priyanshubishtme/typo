import {reviewText} from './drills'
import {analyze,rows,fingers,finger} from './engine'
import {play,summary} from './session'
import {$,main,link,esc,data,colors,permanent} from './state'
import {timeCharts} from './trends'
export function progress(){
 const {weak,pairs,speed}=analyze(data.stats)
 const fast=speed.find(f=>f.count>=3)
 const tests=data.history.filter(h=>h.name.startsWith('Test'))
 const best=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 main.innerHTML=`<div class="flight">
 <div class="logRow logHead"><div><small>OPERATOR RECORD &nbsp; / &nbsp; ${permanent?'LOCAL SAVE':'SESSION ONLY'}</small><h2>Flight log</h2></div>
 <div class="logStrip">
 <div><b>${best?best.toFixed(1):'—'}</b>Best test WPM</div><div><b>${tests[0]?tests[0].accuracy.toFixed(1)+'%':'—'}</b>Last test</div>
 <div><b>${data.lesson}/7</b>Lessons</div><div><b>${data.chapter}/7</b>Chapters</div></div></div>
 <div id="timePanels"></div>
 <div class="panel"><div class="fingerReport"><div><h3>Fastest finger · ${fast?.name??'Keep typing'}</h3>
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
 ${data.history.map((h,i)=>`<details><summary>${new Date(h.date).toLocaleDateString()} · ${esc(h.name)} · ${h.wpm.toFixed(1)} WPM · ${h.accuracy.toFixed(1)}%</summary><div id="record${i}"></div></details>`).join('')||link('test','Take your first test','btn hot')}</div>`
 timeCharts()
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
