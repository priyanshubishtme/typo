import {phoneInput} from './mobile-input'
import {createElement,MonitorDot,Award,Pause,Play,RotateCcw,ChartColumn,Keyboard,X,Volume2,VolumeX} from 'lucide'
import {displayZoom} from './display-zoom'
import {cabinet} from './cabinet'
import {plan} from './coach'
import {record} from './analytics'
import {power,SYSTEMS,pageView,station,stationView} from './station'
import {speak} from './sound'
import {shiftKey,Run,combine,analyze,type Result} from './engine'
import {keyboard} from './keyboard'
import {fx,keySound,silence} from './sound'
import {$,main,data,cleanups,clear,save,clock,esc,link} from './state'
import './session.css'
type Round={
 ghost?:number,blind?:boolean,repair?:number,name:string,text:string,seconds?:number,strict?:boolean,guide?:boolean,stage?:string,
 pass?:(r:Result)=>boolean,after?:(r:Result,pass:boolean)=>string,next?:()=>void,
 stop?:(run:Run,seconds:number)=>boolean,button?:string,visual?:string,animate?:(run:Run,seconds:number)=>void,back?:string
}
export function graph(r:Result){
 const pace=r.pace||[]
 const peak=Math.max(20,Math.ceil(Math.max(...r.series,...pace)/20)*20)
 const n=Math.max(1,r.series.length)
 const width=960/n
 const miss=new Map((r.mistakes||[]).map(([i,count])=>[i,count]))
 const path=(values:number[])=>values.map((v,i)=>`${i?'L':'M'}${(i+.5)*width} ${143-v*134/peak}`).join('')
 const speed=path(pace)
 return `<div class="speedPlot"><div class="plotKey"><span>━ WPM</span><span>┄ Raw WPM</span><span>× Error</span></div>
 <div class="speedAxis">${[peak,peak/2,0].map(v=>`<span>${v}</span>`).join('')}</div>
 <svg class="graph" viewBox="0 0 960 153" preserveAspectRatio="none" role="img" aria-label="Running WPM, per-second raw speed and error locations">
 ${[9,42.5,76,109.5,143].map(y=>`<path d="M0 ${y}H960" stroke="#c6c7ed24"/>`).join('')}
 <path d="${path(r.series)}" fill="none" stroke="#d5baa3" stroke-dasharray="5 5" stroke-width="1.8" vector-effect="non-scaling-stroke"/>
 <path d="${speed}" fill="none" stroke="#ffd07b" stroke-width="3" vector-effect="non-scaling-stroke"/>
 ${r.series.map((v,i)=>`<g><title>${i+1}s · ${v} raw WPM · ${pace[i]??'—'} WPM · ${miss.get(i)||0} errors</title>
 <rect x="${width*i}" y="0" width="${width}" height="153" fill="transparent"/>
 ${pace.length&&n<=60?`<circle cx="${width*(i+.5)}" cy="${143-pace[i]*134/peak}" r="3" fill="#ffd07b"/>`:''}
 ${miss.has(i)?`<path transform="translate(${width*(i+.5)} ${143-v*134/peak})" d="M-5 -5L5 5M5 -5L-5 5" stroke="#ff777e" stroke-width="3"/>`:''}</g>`).join('')}
 </svg><div class="speedTicks">${Array.from({length:Math.min(6,n)+1},(_,i)=>`<span>${+(r.ms*i/Math.min(6,n)/1000).toFixed(1)}s</span>`).join('')}</div></div>`
}
export function summary(r:Result){
 const item=(label:string,n:number,unit='')=>`<div>${label}<b>${+n.toFixed(1)}${unit}</b></div>`
 return `<section class="breakdown"><div class="headlines">${item('WPM',r.wpm)}${item('Keypress accuracy',r.accuracy,'%')}</div>${graph(r)}
 <p class="accuracyNote"><b>Adjusted accuracy · ${r.correct+r.incorrect?(100*r.correct/(r.correct+r.incorrect)).toFixed(1)+'%':'—'}</b> &nbsp; Final text after edits. ${r.corrections!=null?r.corrections+' corrected positions.':''} Keypress accuracy includes every mistake, even after Backspace.</p>
 <div class="numbers">${item('Raw WPM',r.raw)}${item('Consistency',r.consistency,'%')}${item('Correct',r.correct)}${item('Incorrect',r.incorrect)}${item('Errors',r.errors)}${item('Time',r.ms/1000,' s')}</div></section>`
}
function control(target:string,title:string,shape:typeof Pause){
 const el=$(target)
 el.title=title
 el.setAttribute('aria-label',title)
 el.replaceChildren(createElement(shape))
}
export function coach(parent:HTMLElement,stats=data.stats){
 const assignment=plan(stats)
 const coach=document.createElement('aside')
 coach.className='nextPractice'
 const caption=document.createElement('div')
 caption.innerHTML='<small>PERSONAL PRACTICE</small><strong>'+esc(assignment.tip)+'</strong>'
 const start=document.createElement('button')
 start.className='btn'
 start.id='targeted'
 start.textContent='Practise '+assignment.name+' →'
 start.onclick=()=>play({
   name:'Practice · '+assignment.name,text:assignment.prompt,strict:true,guide:true,
   stage:assignment.tip,pass:r=>r.accuracy>=95,
   after:(_,passed)=>passed?'Practice complete. Try the next exercise in your course.':'Repeat slowly. Every corrected key still counts towards accuracy.'
 })
 coach.append(caption,start)
 parent.append(coach)
}
function certificate(r:Result,name:string,date:number,short:boolean){
 const ms=r.ms
     if(!short){
       const stars=1+[80,90,95,98].filter(v=>r.accuracy>=v).length
       $('h3').insertAdjacentHTML('afterend',`<section class="award">
         <div class="awardBrand">${createElement(MonitorDot).outerHTML} typo</div>
         <small>FLIGHT SCHOOL &nbsp; / &nbsp; ${new Date(date).toLocaleDateString()}</small>
         <h4>Certificate of typing practice</h4>
         <strong aria-label="${stars} of 5 stars">${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</strong>
         <div class="recipient"></div>
         <div>${esc(name)} · ${(ms/1000).toFixed(1)} seconds</div>
         <div class="awardScores"><div><b>${r.wpm.toFixed(1)}</b>WPM</div>
         <div><b>${r.accuracy.toFixed(1)}%</b>Keypress accuracy</div>
         <div><b>${r.correct+r.incorrect?(100*r.correct/(r.correct+r.incorrect)).toFixed(1)+'%':'—'}</b>After edits</div></div>
         <div class="ribbon">${createElement(Award).outerHTML}</div>
         <p>One star for completion. Extra stars at 80%, 90%, 95% and 98% accuracy.</p>
         <div class="actions"><input aria-label="Name for certificate" maxlength="60" placeholder="Your name (optional)" autocomplete="off"><button id="certificate" class="btn">Print or save PDF</button></div>
       </section>`)
       const field=$<HTMLInputElement>('.award input')
       field.oninput=()=>$('.recipient').textContent=field.value.trim()
       $('#certificate').onclick=()=>window.print()
     }

}
export function resultPage(date:number){
 const result=data.history.find(h=>h.date===date)
 if(!result)return false
 main.innerHTML=`<section class="panel report"><small>${esc(result.name)}</small><h2>Session report</h2><h3>${new Date(date).toLocaleString()}</h3>${summary(result)}
 <div class="actions">${link('insights','Insights')}${link('test','New test')}</div></section>`
 if(result.name.startsWith('Test'))certificate(result,result.name,date,result.ms<1000||(result.hits??result.correct+result.incorrect)<5)
 return true
}
export function play(o:Round){
 const origin=location.hash
 clear()
 silence()
 fx('start')
 const run=new Run(o.text)
 const limit=(o.seconds||0)*1000
 main.innerHTML=`<section class="console ${data.largeText?'bigPrompt':''}"><div class="row">
 <small>${esc(o.name)}</small>${o.visual?'<button id="cabinetMode"></button><button id="expandGame"></button><button id="theatre" aria-pressed="false" title="Focus on the playfield">Focus</button>':''}<button id="displayZoom"></button><button id="guideHands" aria-label="Show or hide hands" title="Show or hide hands">Hands</button><button id="soundRound"></button><button id="pause"></button><button id="restart"></button>
 ${o.visual?'':'<button id="hideKeys" aria-pressed="false"></button><button id="details" aria-pressed="false"></button>'}
 ${link(o.back||location.hash.slice(1),'','exit')}</div>
 ${o.visual||''}
 ${o.visual?'<div id="screenStatus" role="status"></div>':''}
 <div class="crt"><div class="row"><span id="live"></span><span id="hint"></span></div>
 <div class="telemetry" id="metrics"></div><div id="line" aria-label="Typing prompt"></div><progress aria-label="Session progress" max="1" value="0"></progress>
 ${o.visual?'':'<aside id="rating"></aside>'}
 <div id="cue">${o.stage||'Type to begin'}</div></div>
 <div id="desk"></div></section>`
 if(o.visual)cabinet()
 const soundIcon=()=>control('#soundRound',data.mute?'Unmute':'Mute',data.mute?VolumeX:Volume2)
 soundIcon()
 window.addEventListener('typoaudio',soundIcon)
 cleanups.add(()=>window.removeEventListener('typoaudio',soundIcon))
 control('#pause','Pause (Esc)',Pause)
 control('#restart','Restart',RotateCcw)
 control('.exit','Exit',X)
 if(!o.visual){
   control('#details','Toggle live WPM and accuracy',ChartColumn)
   control('#hideKeys','Hide keyboard',Keyboard)
 }
 $('.exit').append(' Exit')
 $('.exit').onclick=e=>{
   e.preventDefault()
   const target=o.back?'#'+o.back:origin
   if(target===location.hash)window.dispatchEvent(new Event('hashchange'))
   else location.hash=target
 }
 const guide=keyboard($('#desk'))
 if(o.visual)$('#theatre').onclick=()=>{
   const on=$('.console').classList.toggle('theatre')
   $('#theatre').ariaPressed=String(on)
   $('#theatre').textContent=on?'Desk':'Focus'
 }
 displayZoom()
 $('#guideHands').ariaPressed=String(data.hands)
 $('#guideHands').onclick=()=>{
   data.hands=!data.hands
   $('#guideHands').ariaPressed=String(data.hands)
   station?.setHandsVisible(data.hands)
   save()
 }
 const line=$('#line'),hint=$('#hint'),live=$('#live'),bar=$<HTMLProgressElement>('progress')
 const metrics=$('#metrics'),rating=$('#rating')
 metrics.hidden=true
 if(rating){rating.hidden=!data.liveRating;$('#details').ariaPressed=String(data.liveRating)}
 const controls=(selector:string,el:HTMLElement)=>{
   const button=$(selector)
   if(button)button.onclick=()=>{
     el.hidden=!el.hidden

     button.ariaPressed=String(!el.hidden)
     draw()
     tick()
   }
 }
 if($('#hideKeys'))$('#hideKeys').onclick=()=>{
   const hidden=$('.console').classList.toggle('focusText')
   $('#hideKeys').ariaPressed=String(hidden)
   control('#hideKeys',hidden?'Show keyboard':'Hide keyboard',Keyboard)
   station?.setHandsVisible(!hidden&&data.hands)
   measure()
 }

 if(rating)controls('#details',rating)
 let follow=0
 function scrollCaret(){
   follow=0
   const caret=line.querySelector('strong')
   if(!caret)return
   const h=parseFloat(getComputedStyle(line).lineHeight)
   const row=Math.floor(caret.offsetTop/h)
   line.scrollTop=Math.max(0,Math.round((row-1)*h))
 }
 cleanups.add(()=>cancelAnimationFrame(follow))
 let windowChars=20
 const measure=()=>{windowChars=Math.max(84,Math.floor(line.clientWidth/parseFloat(getComputedStyle(line).fontSize)*2));if(!o.visual&&!follow)follow=requestAnimationFrame(scrollCaret)}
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
   const chunk=pos<stride*2?0:(Math.floor(pos/stride)-1)*stride
   const left=chunk?Math.max(chunk-16,o.text.lastIndexOf(' ',chunk)+1):0
   const prev=run.input.slice(o.visual?Math.max(0,pos-32):left).split('').map((c,i)=>o.blind?'•':o.visual?esc(c):c===o.text[left+i]?run.repaired.has(left+i)?`<u class="fixedKey">${esc(c)}</u>`:esc(c):`<mark>${esc(o.text[left+i])}</mark>`).join('')
   line.innerHTML=`<span>${prev}</span><strong class="${ch===' '&&o.guide&&!o.visual?'spaceTarget':''}">${esc(ch)}</strong>${esc(o.text.slice(pos+1,pos+(o.visual?160:660)))}`
   if(!o.visual&&!follow)follow=requestAnimationFrame(scrollCaret)
   if(!o.visual&&data.motion&&k&&k.length===1&&(!o.strict||ok)){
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
   if(o.strict&&!o.visual&&o.guide&&ch&&ok){
     $('#cue').textContent='Key '+(pos+1)+' of '+o.text.length+'  ·  '+(ch===' '?'Tap Space with a thumb':finger+'  ·  Return to home position')
   }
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
   let msg=o.after?.(r,passed)??''
   if(o.name==='Practice · Even spacing'){
     const space=run.stats[' ']
     const attempts=space?.hits||0
     const clean=Object.values(space?.pairs||{}).reduce(([ms,n],[time,count])=>[ms+time,n+count],[0,0])
     const times=Object.values(run.stats).flatMap(s=>s.pairs[' ']?[s.pairs[' ']]:[])
     const [total,count]=times.reduce(([ms,n],[t,c])=>[ms+t,n+c],[0,0])
     const before=clean[1]?Math.round(clean[0]/clean[1]):0
     const after=count?Math.round(total/count):0
     msg=`Space · ${attempts-(space?.errors||0)} correct out of ${attempts} attempts. `+
       (before&&after?`Into Space ${before} ms · Next letter ${after} ms. `+(after>before*1.4?'Read the next word before tapping Space.':before>after*1.4?'Keep your thumb close to Space.':'Keep this steady beat.'):'Try linking two words without a pause.')
   }
   combine(data.stats,run.stats)
   const date=Date.now()
   record(data.log,new Date(date),passed?'passed':'failed',ms,r,run.stats)
   data.history.unshift({...r,name:o.name,date,score,passed,hits:run.hits})
   data.history.length=Math.min(100,data.history.length)
   const short=o.name.startsWith('Test')&&(ms<1000||run.hits<5)
   const previous=data.best[o.name]||0
   const best=short?previous:Math.max(previous,r.wpm)
   if(!short)data.best[o.name]=best
   const dispatch=Math.min(data.chapter,6)
   const newMail=o.name.startsWith('Test')&&r.correct>=10&&!data.mail.includes(dispatch)
   if(newMail){data.mail.push(dispatch);data.extra['dispatchDate'+dispatch]=date}
   save()
   if(o.name.startsWith('Test')){
     history.pushState({typoVisit:true,typoPrevious:true},'','#results/'+date)
     document.title='Typo • Test results'
   }
   clear()
   fx(passed?'win':'retry')
   const {weak,pairs}=analyze(run.stats)
   main.innerHTML=`<section class="panel report"><small>${esc(o.name)} · ${short?'SHORT SAMPLE':'BEST '+best.toFixed(1)+' WPM'}</small>
   <h2>${passed?'Transmission sent':'Almost there'}</h2>
   <h3>${msg}</h3>${summary(r)}
   <p>Weak keys · ${esc(weak.slice(0,6).join(' · ').replaceAll(' ','␣')||'No misses')} &nbsp; Slow pairs · ${esc(pairs.slice(0,4).map(p=>p.key.replaceAll(' ','␣')+' '+p.time+'ms').join(' / ')||'—')}</p>
   <div class="actions">${passed&&o.next?`<button class="btn hot" id="next">${o.button||'Continue'}</button>`:''}
   <button class="btn" id="restart">Try again</button>${link('progress','Progress')}
   <button id="back">Return</button></div></section>`
   if(o.name.startsWith('Test')){
     const review=document.createElement('details')
     review.className='transmission'
     review.innerHTML='<summary>Review typed text</summary><p>'+[...run.input].map((c,i)=>c===o.text[i]?esc(c):`<mark>${esc(c)} → ${esc(o.text[i])}</mark>`).join('')+'</p>'
     $('.report').append(review)
     certificate(r,o.name,date,short)
     stationView('window')
     station?.transmit()
     $('h2').textContent='Transmission sent'
     $('h3').textContent=`Earth received ${r.correct} correct characters. ${short?'Too short for a personal best. Try a longer passage.':r.wpm>previous?'Personal best for this mode.':''}`
   }
   if(newMail)$('h3').insertAdjacentHTML('afterend','<a class="mailLink" href="#map/inbox">Earth replied · Read the new dispatch ↗</a>')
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
   if(!o.visual&&!o.name.startsWith('Chapter')&&!o.name.startsWith('Practice · '))coach($('.report'),run.stats)
   if($('#next'))$('#next').onclick=o.next!
   $('#restart').onclick=()=>{history.replaceState(null,'',origin);play(o)}
   $('#back').onclick=()=>{
     const destination=o.back?'#'+o.back:origin
     if(destination===location.hash)window.dispatchEvent(new Event('hashchange'))
     else location.hash=destination
   }
 }
 function tick(){
   if(ended||paused)return
   const ms=elapsed()
   if(o.stop?.(run,Math.min(ms,limit||ms)/1000)||limit&&ms>=limit)return finish()
   if(o.visual){
     $('#gameTime').textContent=limit?clock(Math.ceil((limit-ms)/1000)):clock(Math.floor(ms/1000))
     if(!run.hits||!data.motion)o.animate?.(run,ms/1000)
     return
   }
   const pace=run.live(ms)
   if(o.ghost){
     const delta=Math.round((pace.wpm-o.ghost)*ms/12000)
     if(!bar.parentElement?.classList.contains('paceTrack')){
       const track=document.createElement('div')
       track.className='paceTrack'
       bar.replaceWith(track);track.append(bar)
     }
     bar.parentElement!.style.setProperty('--you',Math.max(2,Math.min(98,50+delta*2))+'%')
     const message='Ghost '+o.ghost.toFixed(1)+' WPM · '+(ms<1000?'Start typing':!delta?'Level':Math.abs(delta)+(Math.abs(delta)===1?' character ':' characters ')+(delta>0?'ahead':'behind'))+' · Esc to pause'
     if($('#cue').textContent!==message)$('#cue').textContent=message
   }
   live.textContent=clock(limit?Math.ceil((limit-ms)/1000):Math.floor(ms/1000))
   const value=`<span><b>${ms<1000?'—':Math.round(pace.wpm)}</b> WPM</span><span><b>${pace.accuracy.toFixed(1)}%</b> Accuracy</span><span class="keyCount"><b>${run.input.length}</b> chars</span>`
   if(rating.dataset.last!==value){rating.innerHTML=value;rating.dataset.last=value}
   if(limit&&!o.strict)bar.value=ms/limit
 }
 function pause(){
   if(paused)offset+=performance.now()-since
   else since=performance.now()
   paused=!paused
   run.last=-1
   fx('pause')
   control('#pause',paused?'Resume (Esc)':'Pause (Esc)',paused?Play:Pause)
   $('.console').classList.toggle('halted',paused)
   line.style.visibility=paused?'hidden':'visible'
   live.textContent=paused?'Paused':''
   if(!paused)tick()
 }
 $('#soundRound').onclick=()=>$('#mute').click()
 $('#pause').onclick=pause
 $('#restart').onclick=()=>play(o)
 function key(e:KeyboardEvent){
   if(document.querySelector('header .drawer[open]'))return
   if(ended||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||(e.target as HTMLElement)?.closest?.('#dialPopup'))return
   if(e.repeat&&e.key!=='Backspace'){e.preventDefault();return}
   if(e.key==='Escape'){e.preventDefault();return pause()}
   if(e.key===' '&&paused&&(e.target as HTMLElement)?.closest?.('button,a'))return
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
 let caps=false,shift=false
 function virtual(e:Event){
   const k=(e as CustomEvent<string>).detail
   station?.keyboard.pressKey(k,true)
   if(k==='CapsLock'||k.startsWith('Shift')){
     if(k==='CapsLock')caps=!caps
     else shift=!shift
     $('.console').dataset.modifier=[caps?'Caps lock':'',shift?'Shift':''].filter(Boolean).join(' + ')
     return
   }
   if(k==='Enter'){if(paused)pause();else if(o.text[run.input.length]===' ')key(new KeyboardEvent('keydown',{key:' '}));else pause();return}
   const letter=k==='Space'?' ':k
   if(letter.length!==1&&letter!=='Backspace')return
   const upper=letter.length===1&&(/[a-z]/.test(letter)?caps!==shift:shift)
   key(new KeyboardEvent('keydown',{key:upper?shiftKey(letter):letter}))
   shift=false
   if(!ended)$('.console').dataset.modifier=caps?'Caps lock':''
 }
 phoneInput($('#desk'),letter=>key(new KeyboardEvent('keydown',{key:letter})))
 window.addEventListener('deskkey',virtual)
 cleanups.add(()=>window.removeEventListener('deskkey',virtual))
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
