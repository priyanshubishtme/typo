import {record} from './analytics'
import {power,SYSTEMS,pageView,station,stationView} from './station'
import {speak} from './sound'
import {Run,weakKeys,combine,analyze,type Result} from './engine'
import {keyboard} from './keyboard'
import {fx,keySound,silence} from './sound'
import {$,main,data,cleanups,clear,save,clock,esc,link} from './state'
import './session.css'
type Round={
 repair?:number,name:string,text:string,seconds?:number,strict?:boolean,guide?:boolean,stage?:string,
 pass?:(r:Result)=>boolean,after?:(r:Result,pass:boolean)=>string,next?:()=>void,
 stop?:(run:Run,seconds:number)=>boolean,button?:string,visual?:string,animate?:(run:Run,seconds:number)=>void,back?:string
}
export function graph(r:Result){
 const pace=r.pace||[]
 const peak=Math.max(10,...r.series,...pace)
 const width=600/Math.max(r.series.length,1)
 const miss=new Map((r.mistakes||[]).map(([i,count])=>[i,count]))
 const path=pace.map((v,i)=>`${i?'L':'M'}${(i+.5)*width} ${75-v*69/peak}`).join('')
 return `<div class="legend"><span>Raw WPM · peak ${Math.max(0,...r.series)}</span>
 ${pace.length?'<span>Running WPM</span>':''}<span>◆ Error</span><time>${(r.ms/1000).toFixed(1)} s</time></div>
 <svg class="graph" viewBox="0 0 600 80" preserveAspectRatio="none" role="img" aria-label="Raw speed by second, running word speed and mistakes">
 ${r.series.map((v,i)=>`<g><title>${i+1}s · ${v} raw WPM · ${pace[i]??'—'} WPM · ${miss.get(i)||0} errors</title>
 <rect x="${width*i}" y="0" width="${width}" height="80" fill="transparent"/>
 <rect x="${width*(i+.06)}" y="${75-v*69/peak}" width="${width*.88}" height="${1+v*69/peak}" fill="#629c77"/>
 ${miss.has(i)?`<path transform="translate(${width*(i+.5)} 75)" d="M-3 0L0 -4L3 0L0 4Z" fill="#ff9a67"/>`:''}</g>`).join('')}
 <path d="${path}" pointer-events="none" fill="none" stroke="#fff4ca" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`
}
export function summary(r:Result){
 return `<div class="numbers">${Object.entries({'WPM':r.wpm,'Raw WPM':r.raw,'Accuracy %':r.accuracy,
 'Consistency %':r.consistency,'Correct':r.correct,'Incorrect':r.incorrect,'Errors':r.errors,'Seconds':r.ms/1000})
 .map(([label,n])=>`<div><b>${+n.toFixed(1)}</b>${label}</div>`).join('')}</div>${graph(r)}`
}
export function play(o:Round){
 clear()
 silence()
 fx('start')
 const run=new Run(o.text)
 const limit=(o.seconds||0)*1000
 main.innerHTML=`<section class="console"><div class="row">
 <small>${esc(o.name)}</small><button id="pause">Pause</button><button id="restart">Restart</button>
 ${link(o.back||location.hash.slice(1),'Exit','exit')}</div>
 ${o.visual||''}
 <div class="crt"><div class="row"><span id="live"></span><span id="hint"></span></div>
 <div class="telemetry" id="metrics"></div><div id="line" aria-label="Typing prompt"></div><progress aria-label="Session progress" max="1" value="0"></progress>
 <div id="cue">${o.stage||'Type to begin'}</div></div>
 <div id="desk"></div></section>`
 $('.exit').onclick=()=>{if(!o.back)window.dispatchEvent(new Event('hashchange'))}
 const guide=keyboard($('#desk'))
 const line=$('#line'),hint=$('#hint'),live=$('#live'),bar=$<HTMLProgressElement>('progress')
 let windowChars=20
 const measure=()=>{windowChars=Math.floor(line.clientWidth/parseFloat(getComputedStyle(line).fontSize)*.48)}
 measure()
 window.addEventListener('resize',measure)
 cleanups.add(()=>window.removeEventListener('resize',measure))
 let animation=0
 let paused=false,offset=0,since=0,ended=false
 const now=()=> (paused?since:performance.now())-offset
 const elapsed=()=>run.started===null?0:Math.max(0,now()-run.started)
 function draw(k='',ok=true){
   const pos=run.input.length
   const ch=o.text[pos]||''
   // Move by complete chunks. Keep the typing line fixed between shifts.
   const stride=Math.max(1,windowChars)
   const left=pos<stride*2?0:(Math.floor(pos/stride)-1)*stride
   const prev=run.input.slice(left).split('').map((c,i)=>c===o.text[left+i]?esc(c):`<mark>${esc(o.text[left+i])}</mark>`).join('')
   line.innerHTML=`<span>${prev}</span><strong>${esc(ch)}</strong>${esc(o.text.slice(pos+1,pos+160))}`
   if(data.motion&&k&&k.length===1&&(!o.strict||ok)){
     const span=line.querySelector('span')!
     // Only animate the new glyph. The caret and its neighbours never reflow.
     if(span.lastChild?.nodeType===Node.TEXT_NODE){
       const tail=span.lastChild as Text
       const ink=document.createElement('i')
       ink.textContent=tail.data.slice(-1)
       tail.deleteData(tail.length-1,1)
       span.append(ink)
     }
   }
   const finger=guide(k,o.guide?ch:'',ok)
   hint.textContent=finger
   if(o.visual){
     $('#keyCue').textContent=ok?finger:'Retry · '+finger
     $('#keyCue').classList.toggle('warning',!ok)
   }
   line.dataset.cursor=String(pos)
   if(!k)return
   if(!limit||o.strict)bar.value=pos/o.text.length
   if(!o.stage)$('#cue').textContent='Backspace to correct · Esc to pause'
 }
 function finish(){
   if(ended)return
   ended=true
   const ms=Math.max(1,limit?Math.min(limit,elapsed()):elapsed())
   const r=run.result(ms)
   const passed=o.pass?.(r)??true
   const score=Math.max(0,r.correct*10-r.errors*5)
   const msg=o.after?.(r,passed)??''
   combine(data.stats,run.stats)
   const date=Date.now()
   record(data.log,new Date(date),passed?'passed':'failed',ms,r,run.stats)
   data.history.unshift({...r,name:o.name,date,score,passed})
   data.history.length=Math.min(100,data.history.length)
   const best=Math.max(data.best[o.name]||0,r.wpm)
   data.best[o.name]=best
   if(o.name.startsWith('Test')&&r.correct>=10&&!data.mail.includes(Math.min(data.chapter,6)))data.mail.push(Math.min(data.chapter,6))
   save()
   clear()
   fx(passed?'win':'retry')
   const {weak,pairs}=analyze(run.stats)
   main.innerHTML=`<section class="panel"><small>${esc(o.name)} · BEST ${best.toFixed(1)} WPM</small>
   <h2>${passed?'Transmission sent':'Almost there'}</h2>
   <h3>${msg}</h3>${summary(r)}
   <p>Weak keys · ${esc(weak.slice(0,6).join(' · ').replaceAll(' ','␣')||'No misses')} &nbsp; Slow pairs · ${esc(pairs.slice(0,4).map(p=>p.key.replaceAll(' ','␣')+' '+p.time+'ms').join(' / ')||'—')}</p>
   <div class="actions">${passed&&o.next?`<button class="btn hot" id="next">${o.button||'Continue'}</button>`:''}
   <button class="btn" id="restart">Try again</button>${link('progress','Progress')}
   <button id="back">Return</button></div></section>`
   if(o.name.startsWith('Test')){
     stationView('window')
     station?.transmit()
     $('h2').textContent='Transmission sent'
     $('h3').textContent=`Earth received ${r.correct} correct characters. ${r.wpm===best?'Personal best for this mode.':''}`
   }
   if(o.name.startsWith('Test')&&r.correct>=10)$('h3').insertAdjacentHTML('afterend','<a class="mailLink" href="#map">Earth replied · Open the island chart ↗</a>')
   if(o.repair!==undefined&&passed){
     const system=SYSTEMS[o.repair]
     power(o.repair)
     const panel=$('.panel')
     panel.classList.add('restored')
     $('h2').textContent=system.name+' online'
     $('h3').insertAdjacentHTML('beforebegin',`<p>${system.onlineLine}</p>`)
     speak('Vela',system.onlineLine)
     cleanups.add(()=>{silence();pageView()})
   }
   if($('#next'))$('#next').onclick=o.next!
   $('#restart').onclick=()=>play(o)
   $('#back').onclick=()=>window.dispatchEvent(new Event('hashchange'))
 }
 function tick(){
   if(ended||paused)return
   const ms=elapsed()
   if(o.stop?.(run,Math.min(ms,limit||ms)/1000)||limit&&ms>=limit)return finish()
   const r=run.result(ms)
   live.textContent=clock(limit?Math.ceil((limit-ms)/1000):Math.floor(ms/1000))+'  ·  '+(ms<1000?'—':Math.round(r.wpm))+' WPM  ·  '+r.accuracy.toFixed(1)+'%'
   if(o.visual){
     $('#gameTime').textContent=limit?clock(Math.ceil((limit-ms)/1000)):clock(Math.floor(ms/1000))
     o.animate?.(run,ms/1000)
     return
   }
   const misses=weakKeys(run.stats).slice(0,3).map(k=>k===' '?'Space':k).join(' ')
   $('#metrics').textContent=`Raw ${ms<1000?'—':Math.round(r.raw)} WPM   ·   Consistency ${Math.round(r.consistency)}%   ·   Characters ${r.correct}✓ ${r.incorrect}✗   ·   Errors ${r.errors}   ·   Weak keys ${misses||'—'}`
   if(limit&&!o.strict)bar.value=ms/limit
   o.animate?.(run,ms/1000)
 }
 function pause(){
   if(paused)offset+=performance.now()-since
   else since=performance.now()
   paused=!paused
   run.last=-1
   fx('pause')
   $('#pause').textContent=paused?'Resume':'Pause'
   $('.console').classList.toggle('halted',paused)
   line.style.visibility=paused?'hidden':'visible'
   live.textContent=paused?'Paused':''
   if(!paused)tick()
 }
 $('#pause').onclick=pause
 $('#restart').onclick=()=>play(o)
 function key(e:KeyboardEvent){
   if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
   if(e.repeat&&e.key!=='Backspace'){e.preventDefault();return}
   if(e.key==='Escape'){e.preventDefault();return pause()}
   if(paused||(e.key.length!==1&&e.key!=='Backspace'))return
   e.preventDefault()
   if(limit&&elapsed()>=limit){o.stop?.(run,limit/1000);return finish()}
   const t=now()
   const ok=run.key(e.key,t,o.strict)
   if(o.strict&&!ok&&e.key!=='Backspace'){
     if(data.motion)line.animate([{transform:'translateX(-5px)',color:'#ff6a89'},{}],140)
     $('#cue').textContent='Try '+(o.text[run.input.length]===' '?'Space':o.text[run.input.length])+' again · '+(o.stage||'')
   }else if(o.stage)$('#cue').textContent=o.stage
   keySound(ok||e.key==='Backspace',e.key)
   draw(e.key,ok||e.key==='Backspace')
   if(run.input.length===o.text.length||o.stop?.(run,elapsed()/1000))finish()
   else if(o.animate&&!animation)animation=requestAnimationFrame(()=>{
     animation=0
     if(!ended&&!paused)o.animate?.(run,elapsed()/1000)
   })
 }
 const blur=()=>{if(run.hits&&!paused&&!o.name.startsWith('Test'))pause()}
 window.addEventListener('blur',blur)
 window.addEventListener('keydown',key)
 const timer=setInterval(tick,100)
 // Keep the arcade moving between keypresses, independently of HTML metrics.
 const scene=o.animate&&data.motion?setInterval(()=>{
   if(!ended&&!paused&&run.hits&&!document.hidden)o.animate?.(run,elapsed()/1000)
 },42):undefined
 function interrupt(){
   if(ended||!run.hits)return
   ended=true
   const ms=elapsed()
   record(data.log,new Date(),'incomplete',limit?Math.min(limit,ms):ms)
   save()
 }
 function leave(e:PageTransitionEvent){
   if(!e.persisted)interrupt()
   else if(!paused)pause()
 }
 window.addEventListener('pagehide',leave)
 cleanups.add(()=>{
   window.removeEventListener('pagehide',leave)
   interrupt()
   ended=true
   cancelAnimationFrame(animation)
   clearInterval(timer)
   clearInterval(scene)
   window.removeEventListener('blur',blur)
   window.removeEventListener('keydown',key)
 })
 draw()
 tick()
}
