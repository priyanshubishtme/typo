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
 stop?:(run:Run)=>boolean,button?:string,visual?:string,animate?:(run:Run,seconds:number,now:number)=>void,back?:string,
 onKey?:(run:Run,ok:boolean,key:string)=>void,again?:{label:string,go:()=>void},blind?:boolean,premium?:boolean
}
export function graph(r:Result){
 const peak=Math.max(10,...r.series)
 return `<small>RAW WPM · PEAK ${peak}</small><svg class="graph" viewBox="0 0 600 80" preserveAspectRatio="none" aria-label="Raw speed by second">
 ${r.series.map((v,i)=>`<rect x="${600*i/r.series.length}" y="${79-76*v/peak}" width="${570/r.series.length}" height="${1+76*v/peak}" fill="currentColor"><title>${i+1}s · ${v} raw WPM</title></rect>`).join('')}</svg>`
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
 main.innerHTML=`<section class="console${o.premium?' premium':''}"><div class="row">
 <small>${esc(o.name)}</small><button id="pause">Pause</button><button id="restart">Restart</button>
 ${link(o.back||location.hash.slice(1),'Exit','exit')}</div>
 ${o.visual||''}
 <div class="crt"><div class="row"><span id="live"></span><span id="hint"></span></div>
 <div class="telemetry" id="metrics"></div><div id="line" aria-label="Typing prompt"></div><progress aria-label="Session progress" max="1" value="0"></progress>
 <div id="cue">${o.stage||'Type to begin'}</div></div>
 <div id="desk"></div></section>`
 $('.exit').onclick=e=>{
   e.preventDefault()
   const h='#'+(o.back||location.hash.slice(1))
   if(location.hash===h)window.dispatchEvent(new Event('hashchange'))
   else location.hash=h
 }
 const guide=keyboard($('#desk'),o.blind)
 const line=$('#line'),hint=$('#hint'),live=$('#live'),bar=$<HTMLProgressElement>('progress')
 line.dataset.target=o.text
 let windowChars=20
 const measure=()=>{windowChars=Math.max(16,Math.floor(line.clientWidth/(parseFloat(getComputedStyle(line).fontSize)*.62)*(o.premium||o.blind?2.2:1)))}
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
   const left=Math.max(0,pos-windowChars)
   let start=left
   if(start>0){const sp=o.text.lastIndexOf(' ',start);start=sp<0?0:sp+1}
   const prev=o.text.slice(start,pos).split('').map((c,i)=>run.input[start+i]===c?esc(c):`<mark>${esc(c)}</mark>`).join('')
   const ahead=o.text.slice(pos+1,pos+1+Math.ceil(windowChars*(o.premium?2.1:1.3)))
   line.innerHTML=`<span>${prev}</span><strong>${esc(ch)}</strong>${esc(ahead)}`
   const finger=guide(k,o.guide?ch:'',ok)
   hint.textContent=finger
   if(!k)return
   bar.value=Math.max(0,(pos-run.errors*.25)/o.text.length)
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
   data.history.unshift({...r,name:o.name,date:Date.now(),score})
   data.history.length=Math.min(100,data.history.length)
   const best=Math.max(data.best[o.name]||0,r.wpm)
   data.best[o.name]=best
   save()
   clear()
   fx(passed?'win':'retry')
   const {weak,pairs}=analyze(run.stats)
   main.innerHTML=`<section class="panel result${o.premium?' premium':''}"><small>${esc(o.name)} · BEST ${best.toFixed(1)} WPM</small>
   <h2>${passed?'Transmission sent':'Almost there'}</h2>
   <h3>${msg}</h3>${summary(r)}
   <p>Weak keys · ${esc(weak.slice(0,6).join(' · ').replaceAll(' ','␣')||'No misses')} &nbsp; Slow pairs · ${esc(pairs.slice(0,4).map(p=>p.key.replaceAll(' ','␣')+' '+p.time+'ms').join(' / ')||'—')}</p>
   <div class="actions">${passed&&o.next?`<button class="btn hot" id="next">${o.button||'Continue'}</button>`:''}
   ${o.again?`<button class="btn" id="again">${esc(o.again.label)}</button>`:''}
   <button class="btn" id="restart">Try again</button>${link('progress','Progress')}
   <button id="back">Return</button></div></section>`
   if(o.name.startsWith('Test')){
     stationView('window')
     station?.transmit()
     $('h2').textContent='Transmission sent'
     $('h3').textContent=`Earth received ${r.correct} correct characters. ${r.wpm===best?'Personal best for this mode.':''}`
   }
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
   if(o.again&&$('#again'))$('#again').onclick=o.again.go
   $('#restart').onclick=()=>play(o)
   $('#back').onclick=()=>window.dispatchEvent(new Event('hashchange'))
 }
 function tick(){
   if(ended||paused)return
   const ms=elapsed()
   if(limit&&ms>=limit)return finish()
   const r=run.result(ms)
   live.innerHTML=o.premium?`<b>${clock(limit?Math.ceil((limit-ms)/1000):Math.floor(ms/1000))}</b><i>·</i><b>${ms<1000?'—':Math.round(r.wpm)}</b> WPM<i>·</i><b>${r.accuracy.toFixed(1)}</b>%`
     :clock(limit?Math.ceil((limit-ms)/1000):Math.floor(ms/1000))+'  ·  '+(ms<1000?'—':Math.round(r.wpm))+' WPM  ·  '+r.accuracy.toFixed(1)+'%'
   const misses=weakKeys(run.stats).slice(0,3).map(k=>k===' '?'Space':k).join(' ')
   $('#metrics').textContent=`Raw ${ms<1000?'—':Math.round(r.raw)} WPM   ·   Consistency ${Math.round(r.consistency)}%   ·   Characters ${r.correct}✓ ${r.incorrect}✗   ·   Errors ${r.errors}   ·   Weak keys ${misses||'—'}`
   if(limit&&!o.strict)bar.value=ms/limit
   o.animate?.(run,ms/1000,now())
   if(o.stop?.(run))return finish()
 }
 function pause(){
   if(paused)offset+=performance.now()-since
   else since=performance.now()
   paused=!paused
   run.last=-1
   fx('pause')
   $('#pause').textContent=paused?'Resume':'Pause'
   line.style.visibility=paused?'hidden':'visible'
   live.textContent=paused?'Paused':''
 }
 $('#pause').onclick=pause
 $('#restart').onclick=()=>play(o)
 function key(e:KeyboardEvent){
   if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
   if(e.repeat&&e.key!=='Backspace'){e.preventDefault();return}
   if(e.key==='Escape'){e.preventDefault();return pause()}
   if(paused||(e.key.length!==1&&e.key!=='Backspace'))return
   e.preventDefault()
   if(limit&&elapsed()>=limit)return finish()
   const t=now()
   const ok=run.key(e.key,t,o.strict)
   if(o.strict&&!ok&&e.key!=='Backspace'){
     if(data.motion)line.animate([{transform:'translateX(-5px)',color:'#ff6a89'},{}],140)
     $('#cue').textContent='Try '+(o.text[run.input.length]===' '?'Space':o.text[run.input.length])+' again · '+(o.stage||'')
   }else if(o.stage)$('#cue').textContent=o.stage
   keySound(ok||e.key==='Backspace')
   draw(e.key,ok||e.key==='Backspace')
   o.onKey?.(run,ok||e.key==='Backspace',e.key)
   if(run.input.length===o.text.length||o.stop?.(run))finish()
   else if(o.animate&&!animation)animation=requestAnimationFrame(()=>{
     animation=0
     if(!ended&&!paused)o.animate?.(run,elapsed()/1000,now())
   })
 }
 const blur=()=>{if(run.hits&&!paused&&!o.name.startsWith('Test'))pause()}
 window.addEventListener('blur',blur)
 window.addEventListener('keydown',key)
 const timer=setInterval(tick,100)
 cleanups.add(()=>{
   ended=true
   cancelAnimationFrame(animation)
   clearInterval(timer)
   window.removeEventListener('blur',blur)
   window.removeEventListener('keydown',key)
 })
 draw()
 tick()
}
