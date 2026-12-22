import {analyze,rows,fingers,finger} from './engine'
import {play,summary} from './session'
import {$,main,link,esc,data,colors,save,clock} from './state'
import {LEVELS,MODES,DURATIONS,durationLabel,buildTest,testName,levelProblem,type Level,type Mode,type TestMode} from './pools'

type Preset={name:string,mode:Mode,level:Level,seconds:number,blind?:boolean,note:string}
const PRESETS:Preset[]=[
 {name:'1 Minute Test',mode:'Words',level:'Easy',seconds:60,note:'The classic pace test. Everyday words, common marks.'},
 {name:'Benchmark',mode:'Paragraphs',level:'Easy',seconds:120,note:'Two minutes of full sentences. Compare your pace over time.'},
 {name:'Certificate',mode:'Sentences',level:'Easy',seconds:180,note:'Three minutes of sentences. A steady, careful run.'},
 {name:'Tricky spelling',mode:'Words',level:'Hard',seconds:60,note:'Long words, numbers and marks that catch fast hands.'},
 {name:'Blind typing',mode:'Words',level:'Easy',seconds:60,blind:true,note:'No key hints. Trust your fingers and keep the rhythm.'},
 {name:'Story typing',mode:'Quotes',level:'Easy',seconds:60,note:'Lines from The Last Signal. Type the story back to life.'},
 {name:'Professional',mode:'Code',level:'Hard',seconds:120,note:'Code and symbols for working hands. Hold Shift with care.'},
 {name:'Quick 15',mode:'Words',level:'Soft',seconds:15,note:'Short, kind words. A fast warm-up before a long run.'}
]

export function tests(){
 const saved=data.test
 let mode:Mode=saved.mode as Mode, level:Level=saved.level as Level, seconds:number=saved.seconds
 let text='', name='', custom='', blind=false
 main.innerHTML=`<section class="testhead"><small>TRANSMISSION / EARTH</small><h2 id="title">Typing test</h2>
 <p id="sub">Check your speed and accuracy. The clock starts on your first key.</p></section>
 <section class="panel testsetup">
  <div class="presets" role="group" aria-label="Test presets">${PRESETS.map((p,i)=>`<button class="preset" data-p="${i}"><b>${p.name}</b><span>${durationLabel(p.seconds)} · ${p.level}</span></button>`).join('')}</div>
  <div class="flow">
   <button class="btn hot startbtn" id="begin"><span>START<br>TYPING</span><i>▶</i></button>
   <div class="doc">
    <div class="docbar"><span class="clockbox" id="clock">01:00</span><span id="modename"></span><span id="levelname"></span><span id="timename"></span><span class="best-chip" id="best"></span></div>
    <div id="sample" class="doctext" aria-hidden="true"></div>
    <p id="note"></p>
   </div>
  </div>
  <div class="labrow"><small>MODE</small><div class="row modes">${MODES.map(m=>`<button class="btn" data-m="${m.id}">${m.name}</button>`).join('')}</div></div>
  <div class="labrow"><small>LEVEL</small><div class="row levels">${LEVELS.map(l=>`<button class="btn" data-lv="${l.id}" title="${esc(l.note)}">${l.name}</button>`).join('')}</div></div>
  <div class="labrow"><small>TIME</small><div class="row times">${DURATIONS.map(s=>`<button class="btn" data-s="${s}">${durationLabel(s)}</button>`).join('')}</div></div>
  <textarea hidden maxlength="12000" aria-label="Custom text" placeholder="Paste your own text here. Standard keyboard characters only."></textarea>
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
   $('#title').textContent=mode==='Custom'?'Custom typing test':seconds%60===0?`${seconds/60} Minute${seconds>60?'s':''} Typing Test`:`${seconds} Second Typing Test`
   $('#sub').textContent='Check your speed and accuracy. The clock starts on your first key.'
   $('#clock').textContent=clock(seconds)
   $('#modename').textContent=mode==='Custom'?'Custom':mode
   $('#levelname').textContent=mode==='Custom'?'Your text':level+' text'
   $('#timename').textContent=durationLabel(seconds)
   $('#sample').innerHTML=text?`<span>${esc(text.slice(0,Math.min(24,text.length)))}</span>${esc(text.slice(24,118))}${text.length>118?' …':''}`:'…'
   $('#best').textContent='BEST · '+(data.best[name]?.toFixed(1)??'—')+' WPM'
   const ready=mode==='Custom'?text.length>=10&&!levelProblem(text,'Hard'):text.length>0
   $<HTMLButtonElement>('#begin').disabled=!ready
   main.querySelectorAll<HTMLButtonElement>('.modes .btn').forEach(b=>b.classList.toggle('hot',b.dataset.m===mode))
   main.querySelectorAll<HTMLButtonElement>('.levels .btn').forEach(b=>b.classList.toggle('hot',b.dataset.lv===level))
   main.querySelectorAll<HTMLButtonElement>('.times .btn').forEach(b=>b.classList.toggle('hot',Number(b.dataset.s)===seconds))
   main.querySelectorAll<HTMLButtonElement>('.preset').forEach(b=>{
     const p=PRESETS[Number(b.dataset.p)]
     b.classList.toggle('on',!!p&&p.mode===mode&&p.level===level&&p.seconds===seconds&&!blind)
   })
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
   play({name,text,seconds,blind,premium:true,stage:blind?'Blind typing · No key hints. Follow your fingers.':'Start typing. The clock starts on your first key.',back:'test',
    after:r=>{
      const grade=r.accuracy>=98&&r.wpm>=50?'Sharp and steady. The link is crystal clear.'
       :r.accuracy>=95?'Clean transmission. Keep this rhythm.'
       :r.accuracy>=90?'Good pace. A little more care will raise your accuracy.'
       :'Slow down a touch next time. Accuracy lifts WPM.'
      return grade
    },
    again:mode==='Custom'?undefined:{label:'New text',go:()=>{text=buildTest(mode as TestMode,level,seconds);start()}}})
 }
 main.querySelectorAll<HTMLButtonElement>('.modes .btn').forEach(b=>b.onclick=()=>{mode=b.dataset.m as Mode;if(mode==='Custom')blind=false;update()})
 main.querySelectorAll<HTMLButtonElement>('.levels .btn').forEach(b=>b.onclick=()=>{level=b.dataset.lv as Level;update()})
 main.querySelectorAll<HTMLButtonElement>('.times .btn').forEach(b=>b.onclick=()=>{seconds=Number(b.dataset.s);update()})
 main.querySelectorAll<HTMLButtonElement>('.preset').forEach(b=>b.onclick=()=>{
   const p=PRESETS[Number(b.dataset.p)]
   mode=p.mode;level=p.level;seconds=p.seconds;blind=!!p.blind;update()
 })
 area.oninput=()=>{custom=area.value;update()}
 $('#begin').onclick=start
 update()
}

type Point={v:number,label:string}
function chart(points:Point[],color:string,unit:string){
 if(points.length<2)return `<p class="muted">${points.length?'Take one more test to draw this line.':'No test runs yet. Take a test to start your chart.'}</p>`
 const W=640,H=170,P=28
 const hi=Math.max(...points.map(p=>p.v))*1.15||1
 const x=(i:number)=>P+i*(W-2*P)/(points.length-1)
 const y=(v:number)=>H-P-(v/hi)*(H-2*P)
 const line=points.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')
 const area=`${line} L${x(points.length-1).toFixed(1)},${H-P} L${P},${H-P} Z`
 const last=points[points.length-1]
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${unit} over recent tests">
  ${[0,.5,1].map(f=>`<line x1="${P}" x2="${W-P}" y1="${(H-P-f*(H-2*P)).toFixed(1)}" y2="${(H-P-f*(H-2*P)).toFixed(1)}" stroke="#ffffff18"/><text x="4" y="${(H-P-f*(H-2*P)+4).toFixed(1)}" class="ax">${(hi*f).toFixed(0)}</text>`).join('')}
  <path d="${area}" fill="${color}22"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
  ${points.map((p,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${i===points.length-1?4.5:3}" fill="${i===points.length-1?color:'#0e1725'}" stroke="${color}" stroke-width="2"><title>${esc(p.label)} · ${p.v.toFixed(1)} ${unit}</title></circle>`).join('')}
  <text x="${x(points.length-1)-4}" y="${Math.max(12,y(last.v)-10).toFixed(1)}" text-anchor="end" class="lastval" fill="${color}">${last.v.toFixed(1)} ${unit}</text>
 </svg>`
}
type HeatMetric='errors'|'speed'|'volume'
function heatColor(metric:HeatMetric,k:string){
 const s=data.stats[k]
 if(!s||!s.hits)return '#151b2d'
 const rate=s.errors/s.hits
 if(metric==='errors')return rate<=0?'#1f5a54':`hsl(${Math.round(165-165*Math.min(1,rate/.2))} 62% ${Math.round(30+Math.min(1,rate/.2)*17)}%)`
 if(metric==='volume'){const f=Math.min(1,Math.log(1+s.hits)/Math.log(120));return `hsl(168 55% ${Math.round(20+22*f)}%)`}
 let ms=0,n=0
 for(const [t,c] of Object.values(s.pairs)){ms+=t;n+=c}
 if(!n)return '#28344a'
 const avg=ms/n
 return avg<=190?'#2f8f7c':avg<=280?'#4c7c6c':avg<=380?'#8a7a3f':'#9a4c46'
}
export function progress(){
 const {weak,pairs,speed}=analyze(data.stats)
 const fast=speed.find(f=>f.count>=3)
 const tests=data.history.filter(h=>h.name.startsWith('Test'))
 const best=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 const avgAcc=tests.length?tests.slice(0,10).reduce((a,t)=>a+t.accuracy,0)/Math.min(10,tests.length):0
 const totalMs=data.history.reduce((a,h)=>a+h.ms,0)
 const totalWords=data.history.reduce((a,h)=>a+h.correct/5,0)
 const days=new Map<string,number>()
 for(const h of data.history){const k=new Date(h.date).toDateString();days.set(k,(days.get(k)||0)+1)}
 const cells=Array.from({length:84},(_,i)=>{
   const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(83-i))
   const n=days.get(d.toDateString())||0
   const lvl=n===0?0:n===1?1:n<=3?2:n<=6?3:4
   return `<i class="l${lvl}" title="${d.toLocaleDateString()} · ${n} session${n===1?'':'s'}"></i>`
 }).join('')
 const hist=tests.slice(0,24).reverse()
 let metric:HeatMetric='errors'
 main.innerHTML=`<small>OPERATOR RECORD / LOCAL SAVE</small><h2>Progress</h2>
 <div class="statgrid">
  <div class="stat"><small>BEST TEST</small><b>${best.toFixed(1)}</b><span>WPM</span></div>
  <div class="stat"><small>AVG ACCURACY</small><b>${avgAcc?avgAcc.toFixed(1)+'%':'—'}</b><span>last ${Math.min(10,tests.length)||0} tests</span></div>
  <div class="stat"><small>TEST RUNS</small><b>${tests.length}</b><span>${data.history.length} sessions total</span></div>
  <div class="stat"><small>TIME TYPED</small><b>${totalMs>=60000?(totalMs/60000).toFixed(1):Math.round(totalMs/1000)}</b><span>${totalMs>=60000?'minutes':'seconds'} · ${Math.round(totalWords)} words</span></div>
 </div>
 <div class="dashgrid">
  <section class="panel chartcard"><div class="phead"><h3>Speed over time</h3><small>WPM · LAST ${hist.length} TESTS</small></div>${chart(hist.map(t=>({v:t.wpm,label:new Date(t.date).toLocaleDateString()+' · '+t.name})),'#72f8ca','WPM')}</section>
  <section class="panel chartcard"><div class="phead"><h3>Accuracy over time</h3><small>% · LAST ${hist.length} TESTS</small></div>${chart(hist.map(t=>({v:t.accuracy,label:new Date(t.date).toLocaleDateString()+' · '+t.name})),'#ff9761','%')}</section>
 </div>
 <section class="panel heatcard"><div class="phead"><h3>Activity</h3><small>LAST 12 WEEKS · ${data.history.length} SESSIONS</small></div>
  <div class="heatmap" aria-label="Daily activity for the last 12 weeks">${cells}</div>
  <div class="heatlegend">Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</div></section>
 <section class="panel kbcore"><div class="phead"><h3>Keyboard heatmap</h3><div class="heatopts" role="group" aria-label="Heatmap measure">
  <button data-h="errors" class="on">Errors</button><button data-h="speed">Speed</button><button data-h="volume">Use</button></div></div>
  <p class="muted">Select a key to see its finger, misses and what follows it. Dark means no data yet.</p>
  <div class="kbheat">${rows.map(row=>`<div class="kbrow">${[...row].map(k=>`<button data-k="${k===' '?'␣':esc(k)}" style="background:${heatColor(metric,k)}" title="${esc(k===' '?'Space':k)}">${k===' '?'SPACE':esc(k.toUpperCase())}</button>`).join('')}</div>`).join('')}</div>
  <div class="heatlegend" id="heatlegend"></div>
  <div class="inspector"><b id="pairs"></b><span id="pairnote">Pick any key above.</span></div>
  <div class="actions">${weak.length?`<button class="btn" id="weakbtn">Practice weak keys</button>`:''}${link('course','Open the course →')}</div></section>
 <div class="dashgrid">
  <section class="panel"><div class="phead"><h3>Fingers</h3><small>FASTEST ${fast?esc(fast.name.toUpperCase()):'—'}</small></div>
   <p class="muted">Average gap before each clean key, in milliseconds. Lower is faster. Pauses over two seconds are ignored.</p>
   ${speed.length?speed.map(f=>`<div class="meter"><span>${f.name}</span><i><b style="background:${colors[fingers.indexOf(f.name)]};width:${Math.min(100,100*(speed[0].time||1)/(f.time||1))}%"></b></i><em>${f.time} ms</em></div>`).join(''):'<p class="muted">Type a few lines to see each finger speed.</p>'}
   <h3 style="margin-top:22px">Weak keys</h3>
   <div class="keychips">${weak.length?weak.slice(0,10).map(k=>`<span>${esc(k===' '?'Space':k.toUpperCase())} · ${data.stats[k]?.errors||0} miss${(data.stats[k]?.errors||0)===1?'':'es'}</span>`).join(''):'<span class="muted">No misses yet. Keep it clean.</span>'}</div>
  </section>
  <section class="panel"><div class="phead"><h3>Slow pairs</h3><small>LETTERS THAT TAKE TOO LONG</small></div>
   <p class="muted">The slowest two-key moves in your typing. A long gap between a pair often points to a reach problem.</p>
   ${pairs.length?`<div class="pairlist">${pairs.slice(0,10).map(p=>`<div><b>${esc(p.key.replaceAll(' ','␣'))}</b><span>${p.time} ms</span><i style="width:${Math.min(100,p.time/6)}%"></i><em>×${p.n}</em></div>`).join('')}</div>`:'<p class="muted">No clean pairs yet.</p>'}
  </section>
 </div>
 <div class="historyhead"><h3>History · last 100 sessions</h3></div>
 ${data.history.length?data.history.map((h,i)=>`<details><summary><span>${new Date(h.date).toLocaleDateString()}</span> · ${esc(h.name)} · <b>${h.wpm.toFixed(1)} WPM</b> · ${h.accuracy.toFixed(1)}%</summary><div id="record${i}"></div></details>`).join(''):link('test','Take your first test','btn hot')}`
 if(data.history.length){
   const filter=document.createElement('select')
   filter.ariaLabel='Filter results'
   for(const label of ['All sessions','Tests','Training','Arcade','Story'])filter.add(new Option(label))
   $('.historyhead').append(filter)
   filter.onchange=()=>main.querySelectorAll('details').forEach((d,i)=>{
     const n=data.history[i].name
     const group=n.startsWith('Test')||/^Lesson|^Placement|Key review/.test(n)?1:n.startsWith('Chapter')?4:n.includes('Lv ')?3:2
     d.hidden=!!filter.selectedIndex&&filter.selectedIndex!==group
   })
 }
 const filterRow=(i:number)=>{const d=main.querySelectorAll('details')[i];if(d)d.ontoggle=()=>{$('#record'+i).innerHTML=d.open?summary(data.history[i]):''}}
 data.history.forEach((_,i)=>filterRow(i))
 const legend=()=>{
   $('#heatlegend').innerHTML=metric==='errors'?'<i style="background:#1f5a54"></i> clean <i style="background:#8a7a3f"></i> some misses <i style="background:#9a4c46"></i> many misses'
    :metric==='speed'?'<i style="background:#2f8f7c"></i> fast <i style="background:#8a7a3f"></i> medium <i style="background:#9a4c46"></i> slow'
    :'<i style="background:#1e2c38"></i> few keys <i style="background:#2f8f7c"></i> more keys'
 }
 const select=(k:string,b:HTMLButtonElement)=>{
   main.querySelector('.kbheat .selected')?.classList.remove('selected')
   b.classList.add('selected')
   const s=data.stats[k]
   const fp=fingers[finger(k)]
   $('#pairs').textContent=`${k===' '?'SPACE':k.toUpperCase()} · ${fp} · ${s?.errors||0} misses in ${s?.hits||0} attempts`
   const next=pairs.filter(p=>p.key[0]===k)
   $('#pairnote').textContent=next.length?' Next → '+next.map(p=>`${p.key[1]===' '?'Space':p.key[1].toUpperCase()} ${p.time}ms (×${p.n})`).join(' · '):' No clean pairs yet.'
 }
 const wireKeys=()=>main.querySelectorAll<HTMLButtonElement>('.kbheat button').forEach(b=>{
   const k=b.dataset.k==='␣'?' ':b.dataset.k!
   b.onclick=()=>select(k,b)
 })
 const paint=()=>{
   main.querySelectorAll<HTMLButtonElement>('.kbheat button').forEach(b=>{
     const k=b.dataset.k==='␣'?' ':b.dataset.k!
     b.style.background=heatColor(metric,k)
   })
   main.querySelectorAll<HTMLButtonElement>('.heatopts button').forEach(b=>b.classList.toggle('on',b.dataset.h===metric))
   legend()
 }
 main.querySelectorAll<HTMLButtonElement>('.heatopts button').forEach(b=>b.onclick=()=>{metric=b.dataset.h as HeatMetric;paint()})
 paint();wireKeys()
 const first=main.querySelector<HTMLButtonElement>('.kbheat button[data-k="␣"]')
 if(first)select(' ',first)
 if($('#weakbtn'))$('#weakbtn').onclick=()=>{
   const w=weak.filter(k=>k!==' ').slice(0,6)
   const drill=Array.from({length:6},(_,i)=>w.slice(i%w.length).concat(w.slice(0,i%w.length)).join('')).join(' ')
   import('./session').then(({play})=>play({name:'Key review',text:drill,guide:true,strict:true,back:'progress',stage:'Only your weak keys. Take them slowly.',button:'Back to progress',next:()=>progress()}))
 }
}
