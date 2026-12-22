import {relay} from './relay'
import {play} from './session'
import {$,main,link,data} from './state'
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
