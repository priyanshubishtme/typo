import {entriesFor} from './practice'
import {groups,activity} from './activity'
import {routine} from './arrival'
import {keymap} from './keymap'
import {coach,summary,play} from './session'
import {$,main,link,esc,data,pad} from './state'
import {timeCharts,duration} from './trends'
export function progress(){
 const bank=Array.from({length:7},(_,i)=>entriesFor(i)).flat()
 const now=new Date()
 const pick=(Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)*37)%bank.length
 const [title,text]=bank[pick]
 const tests=data.history.filter(h=>h.name.startsWith('Test'))
 const best=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 main.innerHTML=`<div class="flight">
 <div class="logRow logHead"><div><h2>Flight log</h2></div>
 <div class="logStrip">
 <div><b>${best?best.toFixed(1):'—'}</b>Best test WPM</div><div><b>${tests[0]?tests[0].accuracy.toFixed(1)+'%':'—'}</b>Last test</div>
 <div><b>${data.lesson}/7</b>Lessons</div><div><b>${data.chapter+(data.extra.undertow||0)}/14</b>Chapters</div></div></div>
 <section id="routine"></section>
 <section class="panel todayDrill"><div><small>TODAY’S PRACTICE · ${pad(pick+1)} / ${bank.length}</small><h3>${esc(title)}</h3><p>${esc(text.slice(0,80))}</p></div>
 <div class="actions"><button class="btn hot" id="tryDrill">Start exercise</button>${link('course/library','All '+bank.length+' exercises ↗')}</div></section>
 <div id="coachSpot"></div><div id="timePanels"></div>
 <section class="panel" id="keyboardLog"></section>
 <section class="panel" id="history">
 <div class="logRow"><h3>Session history</h3></div>
 <p class="logNote">Last 100 finished sessions</p>
 ${tests.length>1?`<small>LAST ${Math.min(20,tests.length)} TESTS · WPM</small>
 <div class="trend">${tests.slice(0,20).reverse().map(t=>`<div title="${esc(t.name)} · ${t.wpm.toFixed(1)} WPM" style="height:${Math.max(2,t.wpm*100/Math.max(best,1))}%"></div>`).join('')}</div>`:''}
 <p id="noResults" hidden>No sessions in this category.</p>
 ${data.history.map((h,i)=>`<details><summary><span>${new Date(h.date).toLocaleString()} · ${esc(h.name)}</span>
 <span>${h.passed===undefined?'Earlier':h.passed?'Passed':'Failed'} · ${duration(h.ms)} · ${h.wpm.toFixed(1)} WPM · ${h.accuracy.toFixed(1)}%</span></summary><div id="record${i}"></div></details>`).join('')||link('test','Take your first test','btn hot')}</section></div>`
 coach($('#coachSpot'))
 routine()
 $('#tryDrill').onclick=()=>play({name:'Practice · '+title,text,strict:true,guide:true,back:'progress',stage:'Follow the highlighted key. Retry missed letters.'})
 timeCharts()
 keymap()
 const filter=document.createElement('select')
 filter.ariaLabel='Filter results'
 groups.forEach((label,i)=>{
   if(i!==5||data.experimental)filter.add(new Option(label,String(i)))
 })
 if(data.history.length)$('#history .logRow').append(filter)
 filter.onchange=()=>{
  main.querySelectorAll<HTMLDetailsElement>('#history details').forEach((d,i)=>{
   const n=data.history[i].name
   const group=activity(n)
   d.hidden=!!filter.selectedIndex&&Number(filter.value)!==group
  })
  $('#noResults').hidden=!!main.querySelector('#history details:not([hidden])')
 }
 main.querySelectorAll<HTMLDetailsElement>('#history details').forEach((d,i)=>d.ontoggle=()=>{$('#record'+i).innerHTML=d.open?summary(data.history[i])+link("results/"+data.history[i].date,"Full report ↗"):''})
}
