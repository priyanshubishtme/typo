import {groups,activity} from './activity'
import {routine} from './arrival'
import {keymap} from './keymap'
import {coach,summary} from './session'
import {$,main,link,esc,data} from './state'
import {timeCharts,duration} from './trends'
export function progress(){
 const tests=data.history.filter(h=>h.name.startsWith('Test'))
 const best=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 main.innerHTML=`<div class="flight">
 <div class="logRow logHead"><div><h2>Flight log</h2></div>
 <div class="logStrip">
 <div><b>${best?best.toFixed(1):'—'}</b>Best test WPM</div><div><b>${tests[0]?tests[0].accuracy.toFixed(1)+'%':'—'}</b>Last test</div>
 <div><b>${data.lesson}/7</b>Lessons</div><div><b>${data.chapter}/7</b>Chapters</div></div></div>
 <div class="logRow shortcuts"><button class="btn hot" id="dailyPlan">30-day challenge</button><details class="logJump"><summary>Jump to statistics</summary><button class="btn" data-find="keyboardLog">Key map</button><button class="btn" data-find="slowPairs">Slow pairs</button><button class="btn" data-find="fingerStats">Finger speeds</button><button class="btn" data-find="history">Session history</button></details></div>
 <details id="dailyPanel"><summary>Today’s practice</summary><div id="coachSpot"></div><section id="routine"></section></details><div id="timePanels"></div>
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
 const plan=$<HTMLDetailsElement>('#dailyPanel')
 plan.open=true
 $('#dailyPlan').onclick=()=>{plan.open=true;plan.scrollIntoView()}
 main.querySelectorAll<HTMLButtonElement>('[data-find]').forEach(b=>b.onclick=()=>$('#'+b.dataset.find).scrollIntoView({block:'center'}))
 timeCharts()
 keymap()
 const filter=document.createElement('select')
 filter.ariaLabel='Filter results'
 for(const label of groups)filter.add(new Option(label))
 if(data.history.length)$('#history .logRow').append(filter)
 filter.onchange=()=>{
  main.querySelectorAll<HTMLDetailsElement>('#history details').forEach((d,i)=>{
   const n=data.history[i].name
   const group=activity(n)
   d.hidden=!!filter.selectedIndex&&filter.selectedIndex!==group
  })
  $('#noResults').hidden=!!main.querySelector('#history details:not([hidden])')
 }
 main.querySelectorAll<HTMLDetailsElement>('#history details').forEach((d,i)=>d.ontoggle=()=>{$('#record'+i).innerHTML=d.open?summary(data.history[i])+link("results/"+data.history[i].date,"Full report ↗"):''})
}
