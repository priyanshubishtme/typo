import {Run} from './engine'
import {data,link} from './state'
import {day,offset} from './analytics'
import './radar.css'

// No synthetic history. The visitor can rehearse the actual scoring rule
// without polluting a personal best or writing anything to storage.
export function radar(host:HTMLElement){
 const target='the last train leaves at nine'
 let run=new Run(target),elapsed=0
 const recent=Array.from({length:7},(_,i)=>{
   const date=offset(new Date(),i-6)
   const d=data.log[day(date)]
   return {name:date.toLocaleDateString('en',{weekday:'short'}),runs:d?.runs||0}
 })
 const peak=Math.max(1,...recent.map(r=>r.runs))
 const days=recent.reduce((n,r)=>n+Number(r.runs>0),0)
 const sessions=recent.reduce((n,r)=>n+r.runs,0)
 host.innerHTML=`<div class="firstRun">
 <small>TRY A LINE</small><h2>See every keystroke.</h2>
 <p>Type the line below. Backspace fixes the text. Each missed key still counts toward your accuracy.</p>
 <label class="testDrive"><span class="miniLine"></span><input aria-label="Type the sample line" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${target.length}"></label>
 <div class="demoLive"><b></b><b></b><button>Reset</button></div>
 <p class="demoHelp" role="status"></p></div>
 <aside><small>YOUR LAST 7 DAYS</small>
 <h3>${sessions} session${sessions===1?'':'s'} · ${days} active day${days===1?'':'s'}</h3>
 <div class="tinyBars">${recent.map(r=>`<div><b>${r.runs}</b><i style="height:${Math.max(2,78*r.runs/peak)}px"></i>${r.name}</div>`).join('')}</div>
 <p>${sessions?'Open a chart to see how your speed and accuracy changed.':'Finish a test, lesson or game to start your chart.'}</p>
 <div class="actions">${link('insights','Insights ↗','')}${link('progress','Flight log ↗','')}</div></aside>`
 const input=host.querySelector('input')!,line=host.querySelector<HTMLElement>('.miniLine')!
 const [speed,accuracy]=host.querySelectorAll('.demoLive b')
 const help=host.querySelector('.demoHelp')!
 function draw(){
   const pos=run.input.length
   line.replaceChildren(...Array.from(target,(letter,i)=>{
     const s=document.createElement('span')
     s.className=i<pos?letter===run.input[i]?'hit':'miss':i===pos?'aim':''
     s.textContent=letter
     return s
   }))
   const metrics=run.live(elapsed)
   speed.textContent=(elapsed>=1000?Math.round(metrics.wpm):'—')+' WPM'
   accuracy.textContent=(run.hits?+metrics.accuracy.toFixed(1)+'%':'—')+' accuracy'
   help.textContent=pos===target.length?run.input===target?'Line complete. Try a timed test next.':'Use Backspace to correct the highlighted letters.':
     pos?'Speed counts complete, correct words.':'Click the line to begin. This demo stays out of your history.'
 }
 input.onpaste=e=>e.preventDefault()
 input.ondrop=e=>e.preventDefault()
 input.oninput=()=>{
   const now=performance.now()
   const value=input.value
   let i=0
   while(i<value.length&&value[i]===run.input[i])i++
   while(run.input.length>i)run.key('Backspace',now)
   for(;i<value.length;i++)run.key(value[i],now)
   elapsed=now-(run.started??now)
   draw()
 }
 host.querySelector('button')!.onclick=()=>{input.value='';elapsed=0;run=new Run(target);draw();input.focus()}
 draw()
}

